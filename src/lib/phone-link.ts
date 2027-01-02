/**
 * Stage 41: linking a child's own phone with a one-time code from the parent's phone.
 *
 * How it works:
 *  1. A signed-in parent picks which of their children may use the phone. We make a random
 *     code of 10 letters and numbers (about 50 bits), shown as text and a QR code. We store only
 *     a SHA-256 hash of it. It works once, for 10 minutes.
 *  2. On the child's phone, the code is typed in (or the QR code opens the page with it filled
 *     in). The phone becomes a family device that shows ONLY the chosen children; the parent
 *     never logs in on it. Each child still logs in with their PIN.
 *  3. Wrong codes count towards one shared limit (no IP addresses are stored), so guessing a
 *     code is hopeless: at most 120 tries in 10 minutes against about 800 million million codes.
 *
 * Children are checked on the server: only the parent's own children, with consent not
 * withdrawn, at the moment the code is made AND when it is used.
 */
import { createHash, randomInt } from "node:crypto";
import { z } from "zod";
import type { Db } from "@/db/client";
import { audit } from "./audit";
import { hasCurrentConsent } from "./consent";
import { createFamilyDevice, loginableChild } from "./family-device";
import { hitRateLimit, LIMITS } from "./rate-limit";

export const LINK_CODE_MINUTES = 10;
export const LINK_CODE_LENGTH = 10;
/** No 0/O, 1/I/L: easy to read out and type. */
export const LINK_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** Codes are deleted this long after they end. */
const KEEP_ENDED_CODES_MS = 24 * 3600_000;

const hashCode = (code: string) => createHash("sha256").update(`link:${code}`).digest("hex");

export function newLinkCode() {
  let code = "";
  for (let i = 0; i < LINK_CODE_LENGTH; i++) {
    code += LINK_CODE_ALPHABET[randomInt(LINK_CODE_ALPHABET.length)];
  }
  return code;
}

/** What a person typed (any case, spaces or dashes) as a code, or null if it cannot be one. */
export function normaliseLinkCode(input: unknown): string | null {
  if (typeof input !== "string" || input.length > 40) return null;
  const code = input.toUpperCase().replace(/[\s-]/g, "");
  if (code.length !== LINK_CODE_LENGTH) return null;
  return [...code].every((c) => LINK_CODE_ALPHABET.includes(c)) ? code : null;
}

/** "ABCDEFGHJK" -> "ABCDE-FGHJK", easier to read out. */
export const formatLinkCode = (code: string) => `${code.slice(0, 5)}-${code.slice(5)}`;

const ChildIds = z.array(z.uuid()).min(1).max(20);

export type NewLinkCode =
  { ok: true; code: string; expiresAt: Date } | { ok: false; reason: "no_children" | "too_many" };

/** A parent makes a code for some of their own children. */
export async function createLinkCode(
  db: Db,
  parentId: string,
  childIds: string[],
  now = new Date(),
): Promise<NewLinkCode> {
  const ids = ChildIds.safeParse([...new Set(childIds)]);
  if (!ids.success) return { ok: false, reason: "no_children" };
  const mine = await db.learnerProfile.findMany({
    where: { id: { in: ids.data }, ...loginableChild(parentId) },
    select: { id: true },
  });
  // Every chosen child must be this parent's (never silently drop one).
  if (mine.length !== ids.data.length) return { ok: false, reason: "no_children" };
  if (!(await hitRateLimit(db, `linkcode:${parentId}`, LIMITS.linkCodesPerParent, now))) {
    return { ok: false, reason: "too_many" };
  }
  await deleteEndedLinkCodes(db, now);
  const code = newLinkCode();
  const expiresAt = new Date(now.getTime() + LINK_CODE_MINUTES * 60_000);
  const row = await db.deviceLinkCode.create({
    data: {
      userId: parentId,
      codeHash: hashCode(code),
      createdAt: now,
      expiresAt,
      children: { create: mine.map((c) => ({ learnerProfileId: c.id })) },
    },
  });
  await audit(db, {
    action: "device.link_code_created",
    actorType: "parent",
    actorUserId: parentId,
    targetType: "device_link_code",
    targetId: row.id,
    metadata: { children: mine.length },
  });
  return { ok: true, code, expiresAt };
}

/** Codes that ended more than a day ago are deleted (called when codes are made). */
export async function deleteEndedLinkCodes(db: Db, now = new Date()) {
  const { count } = await db.deviceLinkCode.deleteMany({
    where: { expiresAt: { lt: new Date(now.getTime() - KEEP_ENDED_CODES_MS) } },
  });
  return count;
}

export type LinkResult =
  { ok: true; token: string; deviceId: string } | { ok: false; reason: "bad_code" | "busy" };

/** On the child's phone: use a code. Gives a family-device token for the chosen children. */
export async function redeemLinkCode(
  db: Db,
  input: unknown,
  now = new Date(),
): Promise<LinkResult> {
  if (!(await hitRateLimit(db, "linkcode:tries", LIMITS.linkCodeTries, now))) {
    return { ok: false, reason: "busy" };
  }
  const code = normaliseLinkCode(input);
  if (!code) return { ok: false, reason: "bad_code" };
  const row = await db.deviceLinkCode.findUnique({
    where: { codeHash: hashCode(code) },
    include: { children: { select: { learnerProfileId: true } } },
  });
  if (!row || row.usedAt || row.expiresAt <= now) return { ok: false, reason: "bad_code" };
  // Used once only, even if two phones send the same code at the same moment.
  const { count } = await db.deviceLinkCode.updateMany({
    where: { id: row.id, usedAt: null },
    data: { usedAt: now },
  });
  if (count === 0) return { ok: false, reason: "bad_code" };
  if (!(await hasCurrentConsent(db, row.userId))) return { ok: false, reason: "bad_code" };
  // Checked again now: a child may have been deleted, or consent withdrawn, since.
  const children = await db.learnerProfile.findMany({
    where: {
      id: { in: row.children.map((c) => c.learnerProfileId) },
      ...loginableChild(row.userId),
    },
    select: { id: true },
  });
  if (children.length === 0) return { ok: false, reason: "bad_code" };
  const { token, device } = await createFamilyDevice(
    db,
    row.userId,
    children.map((c) => c.id),
  );
  await audit(db, {
    action: "device.linked_with_code",
    actorType: "anonymous",
    targetType: "family_device",
    targetId: device.id,
    metadata: { code: row.id, children: children.length },
  });
  return { ok: true, token, deviceId: device.id };
}
