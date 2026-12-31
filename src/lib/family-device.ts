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
 *  4. 5 wrong PINs in a row close the profile for 15 minutes; five more, for 1 hour, and so on
 *     (PIN_WAITS). Never for good, and a parent can open it at once. The count is the child's, for
 *     all devices and routes together, and only the server's clock counts. A device can also try at most 20 PINs in 15 minutes, across all its children, and make at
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
import { clearRateLimit, hitRateLimit, LIMITS, refundRateLimit } from "./rate-limit";
import { hasCurrentConsent } from "./consent";
import { getChild } from "./learners";
import { verifyPin } from "./pin";

export const CHILD_SESSION_MINUTES = 120;
export const MAX_PIN_TRIES = 5;
/**
 * DRAFT times (#127, FD-0101; a security reviewer must confirm them): how many minutes the profile
 * stays closed after each five wrong PINs in a row. The last one repeats, so it never closes for
 * good: a brother or sister can play, but not shut a child out. A right PIN, a new PIN or the
 * parent's "Open it now" starts again from the first.
 */
export const PIN_WAITS = [15, 60];
/** This long after the last lock ended, the next mistake is the first again, also when there were a
 * few mistakes in between. Much longer than the longest wait, so waiting for it never gives anybody
 * more guesses. */
export const PIN_CALM_HOURS = 12;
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

/**
 * After the parent opened a profile or set a new PIN: the "too many tries" of their own devices
 * start again too, so the child can go in at once.
 */
export async function clearDeviceTries(db: Db, parentId: string) {
  const devices = await db.familyDevice.findMany({
    where: { userId: parentId, revokedAt: null },
    select: { id: true },
  });
  for (const d of devices) await clearRateLimit(db, `pin:${d.id}`);
}

/** The limit key of "Open it now". It holds the child's ID, so it goes when the child is deleted. */
export const openKey = (childId: string) => `pin-open:${childId}`;

/**
 * "Open it now": the signed-in parent ends the wait after wrong PINs and keeps the PIN (for a
 * brother or sister who was playing). Setting a new PIN does the same (resetChildPin). False when
 * the parent opened it too often today: nothing changes then, and a new PIN still works.
 */
export async function openProfile(db: Db, parentId: string, childId: string, now = new Date()) {
  const child = await getChild(db, parentId, childId); // only their own child
  if (!(await hitRateLimit(db, openKey(child.id), LIMITS.openProfilePerChild, now))) return false;
  await db.learnerProfile.update({
    where: { id: child.id },
    data: { pinFailedAttempts: 0, pinLockedUntil: null },
  });
  await clearDeviceTries(db, parentId);
  await audit(db, {
    action: "learner.updated",
    actorType: "parent",
    actorUserId: parentId,
    targetType: "learner",
    targetId: child.id,
    metadata: { fields: ["pinLock"] },
  });
  return true;
}

/** How often wrong PINs closed this child's profile in the last 7 days, for their own parent. */
export async function locksThisWeek(db: Db, parentId: string, childId: string, now = new Date()) {
  const child = await getChild(db, parentId, childId);
  return db.auditLog.count({
    where: {
      targetType: "learner",
      targetId: child.id,
      action: "learner.locked",
      createdAt: { gt: new Date(now.getTime() - 7 * 24 * 3600_000) },
    },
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
    select: {
      id: true,
      nickname: true,
      avatarKey: true,
      language: true,
      pinLockedUntil: true,
    },
  });
}

/** Whole minutes until then, at least 1; null when it has passed. */
export function minutesLeft(until: Date | null | undefined, now = new Date()) {
  const ms = until ? until.getTime() - now.getTime() : 0;
  return ms > 0 ? Math.ceil(ms / 60_000) : null;
}

export type ChildLoginResult =
  | { ok: true; sessionToken: string; expiresAt: Date }
  | { ok: false; reason: "not_found" }
  | { ok: false; reason: "locked"; until: Date; minutes: number }
  | { ok: false; reason: "device_busy" }
  | { ok: false; reason: "wrong_pin"; triesLeft: number };

/**
 * Takes one of the child's 5 tries BEFORE the PIN is looked at, in one atomic statement, so many
 * guesses at the same moment cannot all slip past the lock. The fifth try sets the lock itself; a
 * right PIN takes it off again. Null: the child is locked, and nothing may be checked.
 * If the server stops between this and the answer, the lock stands (the safe side) without its line
 * in the audit log.
 *
 * `pinFailedAttempts` counts every wrong PIN since the last right one, so it also says which wait is
 * next (5: the first, 10: the second, ...). After a lock there are always five new tries.
 * `pinLockedUntil` stays when a wait is over: it says how long ago that was, for the quiet hours.
 */
async function claimPinTry(db: Db, childId: string, now: Date) {
  // The columns hold UTC time without a zone, as Prisma stores it.
  const at = now.toISOString();
  const calm = new Date(now.getTime() - PIN_CALM_HOURS * 3600_000).toISOString();
  const rows = await db.$queryRaw<{ tries: number; pinHash: string }[]>`
    UPDATE "app"."learner_profiles" SET
      "pinFailedAttempts" = CASE WHEN "pinLockedUntil" <= ${calm}::timestamp(3) THEN 1
                                 ELSE "pinFailedAttempts" + 1 END,
      "pinLockedUntil" = CASE WHEN "pinLockedUntil" <= ${calm}::timestamp(3) THEN NULL
                              WHEN ("pinFailedAttempts" + 1) % ${MAX_PIN_TRIES}::int = 0
                              THEN ${at}::timestamp(3) + make_interval(mins =>
                                (${PIN_WAITS}::int[])[LEAST(
                                  ("pinFailedAttempts" + 1) / ${MAX_PIN_TRIES}::int,
                                  ${PIN_WAITS.length}::int)])
                              ELSE "pinLockedUntil" END
    WHERE "id" = ${childId}::uuid
      AND ("pinLockedUntil" IS NULL OR "pinLockedUntil" <= ${at}::timestamp(3))
    RETURNING "pinFailedAttempts" AS "tries", "pinHash"`;
  return rows[0] ?? null;
}

/** The wait the last of these wrong PINs set (the same sum as in claimPinTry), or null. */
const waitAfter = (tries: number) =>
  tries % MAX_PIN_TRIES === 0
    ? PIN_WAITS[Math.min(tries / MAX_PIN_TRIES, PIN_WAITS.length) - 1]
    : null;
const triesLeft = (tries: number) => MAX_PIN_TRIES - (tries % MAX_PIN_TRIES);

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
  // the PIN is looked at; a correct one gets its own try back, at the end (founder, 26 December
  // 2026: siblings who change places often were locked out), and so does a try at a closed profile,
  // where no PIN is looked at (security review of #127). Wrong tries stay counted.
  if (!(await hitRateLimit(db, `pin:${device.id}`, LIMITS.pinPerDevice, now))) {
    return { ok: false, reason: "device_busy" };
  }

  const locked = (until: Date): ChildLoginResult => ({
    ok: false,
    reason: "locked",
    until,
    minutes: minutesLeft(until, now) ?? 1,
  });
  const claim = await claimPinTry(db, child.id, now);
  if (!claim) {
    await refundRateLimit(db, `pin:${device.id}`, LIMITS.pinPerDevice, now);
    const row = await db.learnerProfile.findUnique({
      where: { id: child.id },
      select: { pinLockedUntil: true },
    });
    return locked(row?.pinLockedUntil ?? now);
  }
  /** The try was counted when it was claimed; here it is only written down and answered. */
  const wrongPin = async (): Promise<ChildLoginResult> => {
    await audit(db, {
      action: "learner.login_failed",
      actorType: "anonymous",
      targetType: "learner",
      targetId: child.id,
      metadata: { device: device.id },
    });
    const minutes = waitAfter(claim.tries);
    if (!minutes) return { ok: false, reason: "wrong_pin", triesLeft: triesLeft(claim.tries) };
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
        triesLeft: triesLeft(lockNow.pinFailedAttempts),
      };
    await audit(db, {
      action: "learner.locked",
      actorType: "system",
      targetType: "learner",
      targetId: child.id,
      metadata: { minutes, device: device.id },
    });
    return locked(new Date(now.getTime() + minutes * 60_000));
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
