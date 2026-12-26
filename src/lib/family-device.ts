/**
 * Family devices and children's PIN log-in.
 *
 * How it works:
 *  1. A signed-in parent taps "Set up this device for my children". The browser gets a long,
 *     random device token in an HttpOnly cookie. We store only a SHA-256 hash of it, so a
 *     leaked database cannot be used to log in.
 *  2. On that device, children see ONLY that parent's children (nickname + picture), pick
 *     theirs and type their 4-digit PIN.
 *  3. A correct PIN starts a short child session (2 hours) for that one child only.
 *  4. 5 wrong PINs lock the profile for 15 minutes. A parent can reset the PIN, which unlocks it.
 *     A device can also try at most 20 PINs in 15 minutes, across all its children, and make at
 *     most 120 correct log-ins in that time.
 *
 * Tokens come from Node's built-in secure random generator; PINs are checked with argon2.
 * No device name, model, IP address or browser details are stored.
 */
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import type { Db } from "@/db/client";
import { Prisma } from "@/generated/prisma/client";
import { audit } from "./audit";
import { hitRateLimit, LIMITS, refundRateLimit } from "./rate-limit";
import { hasCurrentConsent } from "./consent";
import { verifyPin } from "./pin";

export const CHILD_SESSION_MINUTES = 120;
export const MAX_PIN_TRIES = 5;
export const LOCK_MINUTES = 15;
export const DEVICE_COOKIE_DAYS = 180;

const newToken = () => randomBytes(32).toString("base64url");
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// ─── Devices (parent side) ───

/**
 * A new family device. With `onlyChildren` (a phone linked with a code, Stage 41) it shows only
 * those children; without, all the parent's children ("Set up this device").
 */
export async function createFamilyDevice(db: Db, parentId: string, onlyChildren?: string[]) {
  const token = newToken();
  const device = await db.familyDevice.create({
    data: {
      userId: parentId,
      tokenHash: hashToken(token),
      ...(onlyChildren && {
        onlyChosen: true,
        children: { create: onlyChildren.map((id) => ({ learnerProfileId: id })) },
      }),
    },
  });
  await audit(db, {
    action: "device.created",
    actorType: "parent",
    actorUserId: parentId,
    targetType: "family_device",
    targetId: device.id,
  });
  return { token, device };
}

export async function listDevices(db: Db, parentId: string) {
  return db.familyDevice.findMany({
    where: { userId: parentId, revokedAt: null },
    select: {
      id: true,
      createdAt: true,
      lastUsedAt: true,
      onlyChosen: true,
      notifyOn: true,
      notifyTime: true,
      children: {
        select: { learnerProfile: { select: { nickname: true } } },
        orderBy: { learnerProfile: { createdAt: "asc" } },
      },
    },
    orderBy: { createdAt: "asc" },
  });
}

/** Stop a device working for children. Only the parent who owns it can do this. */
export async function revokeDevice(db: Db, parentId: string, deviceId: string) {
  if (!z.uuid().safeParse(deviceId).success) return false;
  const now = new Date();
  const { count } = await db.familyDevice.updateMany({
    where: { id: deviceId, userId: parentId, revokedAt: null },
    data: { revokedAt: now },
  });
  if (count === 0) return false;
  await db.learnerSession.updateMany({
    where: { familyDeviceId: deviceId, revokedAt: null },
    data: { revokedAt: now },
  });
  // Stage 47: a removed phone gets no more notifications.
  await db.pushSubscription.deleteMany({ where: { familyDeviceId: deviceId } });
  await audit(db, {
    action: "device.revoked",
    actorType: "parent",
    actorUserId: parentId,
    targetType: "family_device",
    targetId: deviceId,
  });
  return true;
}

/** Stop ALL of a parent's devices and child sessions (e.g. when consent is withdrawn). */
export async function revokeAllDevices(
  db: Pick<Db, "familyDevice" | "learnerSession" | "pushSubscription">,
  parentId: string,
) {
  const now = new Date();
  // Stage 47: no more notifications to the parent's phones or the children's phones.
  await db.pushSubscription.deleteMany({
    where: { OR: [{ userId: parentId }, { familyDevice: { userId: parentId } }] },
  });
  await db.learnerSession.updateMany({
    where: { familyDevice: { userId: parentId }, revokedAt: null },
    data: { revokedAt: now },
  });
  await db.familyDevice.updateMany({
    where: { userId: parentId, revokedAt: null },
    data: { revokedAt: now },
  });
}

// ─── On the device (child side) ───

/** The active device for this token, if its parent still has current consent. */
export async function findDevice(db: Db, token: string | undefined) {
  if (!token) return null;
  const device = await db.familyDevice.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!device || device.revokedAt) return null;
  if (!(await hasCurrentConsent(db, device.userId))) return null;
  return device;
}

/** A parent's children whose consent is not withdrawn. */
export const loginableChild = (parentId: string) => ({
  guardianLinks: { some: { userId: parentId } },
  consentRecords: {
    some: { type: "child_data_processing" as const, withdrawnAt: null, userId: parentId },
  },
});

/** Children who may log in on this device: the parent's, and if it was linked with a code,
 * only the children chosen for it. */
const childOnDevice = (device: { id: string; userId: string; onlyChosen: boolean }) => ({
  ...loginableChild(device.userId),
  ...(device.onlyChosen && { deviceChildren: { some: { familyDeviceId: device.id } } }),
});

/** What the "Who is learning?" screen shows: nickname and picture only. */
export async function childrenForDevice(db: Db, deviceToken: string | undefined) {
  const device = await findDevice(db, deviceToken);
  if (!device) return null;
  return db.learnerProfile.findMany({
    where: childOnDevice(device),
    select: { id: true, nickname: true, avatarKey: true, language: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function childForDevice(db: Db, deviceToken: string | undefined, childId: string) {
  const device = await findDevice(db, deviceToken);
  if (!device || !z.uuid().safeParse(childId).success) return null;
  return db.learnerProfile.findFirst({
    where: { id: childId, ...childOnDevice(device) },
    select: { id: true, nickname: true, avatarKey: true, language: true },
  });
}

export type ChildLoginResult =
  | { ok: true; sessionToken: string; expiresAt: Date }
  | { ok: false; reason: "not_found" }
  | { ok: false; reason: "locked"; until: Date }
  | { ok: false; reason: "device_busy" }
  | { ok: false; reason: "wrong_pin"; triesLeft: number };

/**
 * Takes one of the child's 5 tries BEFORE the PIN is looked at, in one atomic statement, so many
 * guesses at the same moment cannot all slip past the lock. The fifth try sets the lock itself; a
 * right PIN takes it off again. Null: the child is locked, and nothing may be checked.
 * If the server stops between this and the answer, the lock stands (15 minutes, the safe side)
 * without its line in the audit log.
 */
async function claimPinTry(db: Db, childId: string, now: Date, until: Date) {
  // The columns hold UTC time without a zone, as Prisma stores it.
  const [at, lock] = [now.toISOString(), until.toISOString()];
  // An old lock that has passed gives five new tries.
  const rows = await db.$queryRaw<{ tries: number; pinHash: string }[]>`
    UPDATE "app"."learner_profiles" SET
      "pinFailedAttempts" = CASE WHEN "pinLockedUntil" IS NULL THEN "pinFailedAttempts" + 1
                                 ELSE 1 END,
      "pinLockedUntil" = CASE WHEN "pinLockedUntil" IS NULL
                                AND "pinFailedAttempts" + 1 >= ${MAX_PIN_TRIES}
                              THEN ${lock}::timestamp(3) END
    WHERE "id" = ${childId}::uuid
      AND ("pinLockedUntil" IS NULL OR "pinLockedUntil" <= ${at}::timestamp(3))
    RETURNING "pinFailedAttempts" AS "tries", "pinHash"`;
  return rows[0] ?? null;
}

export async function childLogin(
  db: Db,
  deviceToken: string | undefined,
  childId: string,
  pin: string,
  now = new Date(),
): Promise<ChildLoginResult> {
  const device = await findDevice(db, deviceToken);
  if (!device || !z.uuid().safeParse(childId).success) return { ok: false, reason: "not_found" };
  const child = await db.learnerProfile.findFirst({
    where: { id: childId, ...childOnDevice(device) },
  });
  if (!child) return { ok: false, reason: "not_found" };
  // A cap on PIN tries for the whole device, across all its children (on top of the
  // per-child lock below), so nobody can work through every profile. Every try is counted before
  // the PIN is looked at; only a correct one gets its own try back, at the end (founder, 26
  // December 2026: siblings who change places often were locked out). Wrong tries stay counted.
  if (!(await hitRateLimit(db, `pin:${device.id}`, LIMITS.pinPerDevice, now))) {
    return { ok: false, reason: "device_busy" };
  }

  const until = new Date(now.getTime() + LOCK_MINUTES * 60_000);
  const claim = await claimPinTry(db, child.id, now, until);
  if (!claim) {
    const locked = await db.learnerProfile.findUnique({
      where: { id: child.id },
      select: { pinLockedUntil: true },
    });
    return { ok: false, reason: "locked", until: locked?.pinLockedUntil ?? until };
  }
  /** The try was counted when it was claimed; here it is only written down and answered. */
  const wrongPin = async (): Promise<ChildLoginResult> => {
    await audit(db, {
      action: "learner.login_failed",
      actorType: "anonymous",
      targetType: "learner",
      targetId: child.id,
    });
    if (claim.tries < MAX_PIN_TRIES)
      return { ok: false, reason: "wrong_pin", triesLeft: MAX_PIN_TRIES - claim.tries };
    // This try set the lock. A new PIN from the parent, or a right PIN at the same moment, may
    // have taken it off since: then the child is not locked, and no lock is written down.
    const lockNow = await db.learnerProfile.findUnique({
      where: { id: child.id },
      select: { pinFailedAttempts: true, pinLockedUntil: true },
    });
    if (lockNow && !lockNow.pinLockedUntil)
      return {
        ok: false,
        reason: "wrong_pin",
        triesLeft: MAX_PIN_TRIES - lockNow.pinFailedAttempts,
      };
    await audit(db, {
      action: "learner.locked",
      actorType: "system",
      targetType: "learner",
      targetId: child.id,
      metadata: { minutes: LOCK_MINUTES },
    });
    return { ok: false, reason: "locked", until };
  };
  if (!(await verifyPin(claim.pinHash, pin))) return wrongPin();

  // The PIN is right, so the child's tries start again; only if it is still the PIN (a parent may
  // have changed it while it was being checked).
  const samePin = { id: child.id, pinHash: claim.pinHash };
  const triesStartAgain = { pinFailedAttempts: 0, pinLockedUntil: null };
  // Correct log-ins have their own, generous limit, so a script cannot make sessions without end.
  if (!(await hitRateLimit(db, `login:${device.id}`, LIMITS.childLoginPerDevice, now))) {
    await db.learnerProfile.updateMany({ where: samePin, data: triesStartAgain });
    return { ok: false, reason: "device_busy" };
  }

  const sessionToken = newToken();
  const expiresAt = new Date(now.getTime() + CHILD_SESSION_MINUTES * 60_000);
  const signIn = db.$transaction([
    db.learnerProfile.update({ where: samePin, data: triesStartAgain }),
    db.familyDevice.update({ where: { id: device.id }, data: { lastUsedAt: now } }),
    db.learnerSession.create({
      data: {
        learnerProfileId: child.id,
        familyDeviceId: device.id,
        tokenHash: hashToken(sessionToken),
        createdAt: now,
        expiresAt,
      },
    }),
    refundRateLimit(db, `pin:${device.id}`, LIMITS.pinPerDevice, now),
  ]);
  try {
    await signIn;
  } catch (e) {
    // The PIN changed in between: nothing above was saved, and the old PIN no longer counts.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") return wrongPin();
    throw e;
  }
  await audit(db, {
    action: "learner.login",
    actorType: "learner",
    targetType: "learner",
    targetId: child.id,
    metadata: { device: device.id },
  });
  return { ok: true, sessionToken, expiresAt };
}

/** The child signed in with this session token, if it is still valid. */
export async function findLearnerSession(db: Db, sessionToken: string | undefined, now?: Date) {
  if (!sessionToken) return null;
  const session = await db.learnerSession.findUnique({
    where: { tokenHash: hashToken(sessionToken) },
    include: {
      familyDevice: { select: { revokedAt: true } },
      learnerProfile: {
        select: {
          id: true,
          nickname: true,
          avatarKey: true,
          gradeNumber: true,
          outfitHat: true,
          outfitBackground: true,
          language: true,
          homeLanguage: true,
          artForms: true,
        },
      },
    },
  });
  if (!session || session.revokedAt || session.familyDevice.revokedAt) return null;
  // The clock is read only after the database lookup (Next.js prefetching requires this).
  if (session.expiresAt <= (now ?? new Date())) return null;
  return {
    sessionId: session.id,
    deviceId: session.familyDeviceId,
    expiresAt: session.expiresAt,
    learner: session.learnerProfile,
  };
}

export async function endLearnerSession(db: Db, sessionToken: string | undefined) {
  const session = await findLearnerSession(db, sessionToken);
  if (!session) return;
  await db.learnerSession.update({
    where: { id: session.sessionId },
    data: { revokedAt: new Date() },
  });
  await audit(db, {
    action: "learner.logout",
    actorType: "learner",
    targetType: "learner",
    targetId: session.learner.id,
  });
}
