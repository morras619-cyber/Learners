/**
 * How a parent signs in to the parent area of the phone app (#83, founder decision of 26 December
 * 2026: the website's one sign-in, through the phone's own browser; no second password system).
 * Off with MOBILE_PARENT_AREA, which production refuses.
 *
 * 1. The app asks to start. It gets a public request number and a secret, and opens the website's
 *    page in the browser with the request number only.
 * 2. On the website the parent logs in as always, and types the password for this. The page then
 *    shows a code of six digits.
 * 3. The parent types that code in the app. Only the app that started (it holds the secret), with the
 *    code only the parent saw, gets a token. The app keeps it in memory: closing the app ends it.
 *
 * Nothing can be caught on the way: no address leads back into the app, and neither the request
 * number, the secret nor the code is enough alone. From the approval on, everything is a row of the
 * login library's own `sessions` table, so a password reset, a deleted account and a withdrawn
 * consent end it like any other session. The rows hold one-way hashes, and no website cookie can be
 * made from them. The numbers below are DRAFT (open question 585).
 */
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { Db } from "@/db/client";
import { audit } from "./audit";
import type { AppConfig } from "./config";
import { hasCurrentConsent } from "./consent";
import { auditPhoneOut, ofPhones } from "./parent-phone-end";
import { loginRefused } from "./preview-access";
import { hitRateLimit } from "./rate-limit";

export const PARENT_PHONE = {
  /** From "start" to the password, and again from the password to the code. */
  waitMinutes: 10,
  /** After this the parent signs in again, however busy they were. */
  signedInMinutes: 30,
  codeTries: { max: 5, windowSeconds: 10 * 60 },
  /** For everyone together (no internet addresses are stored). */
  starts: { max: 120, windowSeconds: 10 * 60 },
} as const;

const REQUEST = "phone-parent:";
const PENDING = "phone-pending:";
const SIGNED_IN = "phone:";

export const RequestSchema = z.string().regex(/^[A-Za-z0-9_-]{22}$/);
export const FinishSchema = z.object({
  request: RequestSchema,
  secret: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  code: z.string().regex(/^\d{6}$/),
});

const hash = (...parts: string[]) => createHash("sha256").update(parts.join(":")).digest("hex");
const same = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const later = (now: Date, minutes: number) => new Date(now.getTime() + minutes * 60_000);

type Cfg = Pick<AppConfig, "appEnv" | "previewDayShift">;

/** The parent this row belongs to, read fresh: an ordinary parent, with consent, allowed here. */
async function allowed(db: Db, cfg: Cfg, userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { role: true, email: true, emailVerified: true },
  });
  if (!user || user.role !== "parent" || !user.emailVerified) return false;
  return !loginRefused(cfg, user.email);
}

/** Step 1. Null when too many are starting at once. */
export async function startParentPhone(db: Db, now = new Date()) {
  if (!(await hitRateLimit(db, "phoneparent:start", PARENT_PHONE.starts, now))) return null;
  // Old rows of ours: nothing else tidies them.
  await db.session.deleteMany({ where: { token: ofPhones, expiresAt: { lt: now } } });
  await db.verification.deleteMany({
    where: { identifier: { startsWith: REQUEST }, expiresAt: { lt: now } },
  });
  const request = randomBytes(16).toString("base64url");
  const secret = randomBytes(32).toString("base64url");
  await db.verification.create({
    data: {
      identifier: REQUEST + request,
      value: hash(request, secret),
      expiresAt: later(now, PARENT_PHONE.waitMinutes),
    },
  });
  return { request, secret };
}

/** Is this request still waiting for a parent? (For the page: it says nothing about who started.) */
export async function parentPhoneWaiting(db: Db, request: unknown, now = new Date()) {
  const r = RequestSchema.safeParse(request);
  if (!r.success) return false;
  return !!(await db.verification.findFirst({
    where: { identifier: REQUEST + r.data, expiresAt: { gt: now } },
    select: { id: true },
  }));
}

/** Step 2, only after the password was checked. The code, shown once; null if the request is gone. */
export async function approveParentPhone(
  db: Db,
  cfg: Cfg,
  userId: string,
  request: unknown,
  now = new Date(),
) {
  const r = RequestSchema.safeParse(request);
  if (!r.success || !(await allowed(db, cfg, userId)) || !(await hasCurrentConsent(db, userId)))
    return null;
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  return db.$transaction(async (tx) => {
    const where = { identifier: REQUEST + r.data, expiresAt: { gt: now } };
    const waiting = await tx.verification.findFirst({ where });
    // Deleted by exactly one: two approvals at once give one code.
    if (!waiting || (await tx.verification.deleteMany({ where: { id: waiting.id } })).count !== 1)
      return null;
    await tx.session.create({
      data: {
        userId,
        token: `${PENDING}${r.data}:${waiting.value}:${hash(r.data, code)}`,
        expiresAt: later(now, PARENT_PHONE.waitMinutes),
      },
    });
    return code;
  });
}

/** Step 3. The token, given once; or why not. A used, unknown or expired request all read the same. */
export async function finishParentPhone(
  db: Db,
  cfg: Cfg,
  input: z.infer<typeof FinishSchema>,
  now = new Date(),
): Promise<{ ok: true; token: string; expiresAt: Date } | { ok: false; reason: "gone" | "code" }> {
  const gone = { ok: false, reason: "gone" } as const;
  const row = await db.session.findFirst({
    where: { token: { startsWith: `${PENDING}${input.request}:` }, expiresAt: { gt: now } },
  });
  if (!row) return gone;
  const [, , secretHash, codeHash] = row.token.split(":");
  if (!same(secretHash, hash(input.request, input.secret))) return gone;
  if (!(await allowed(db, cfg, row.userId)) || !(await hasCurrentConsent(db, row.userId))) {
    await db.session.deleteMany({ where: { id: row.id } });
    return gone;
  }
  // Counted only for a request that exists, by its own number.
  if (!(await hitRateLimit(db, `phoneparent:code:${row.id}`, PARENT_PHONE.codeTries, now))) {
    await db.session.deleteMany({ where: { id: row.id } });
    return gone;
  }
  if (!same(codeHash, hash(input.request, input.code))) return { ok: false, reason: "code" };
  const token = randomBytes(32).toString("base64url");
  const expiresAt = later(now, PARENT_PHONE.signedInMinutes);
  // The same row, changed once: of two finishes at the same moment, one wins.
  const { count } = await db.session.updateMany({
    where: { id: row.id, token: row.token },
    data: { token: SIGNED_IN + hash(token), expiresAt },
  });
  if (count !== 1) return gone;
  await audit(db, {
    action: "auth.login",
    actorType: "parent",
    actorUserId: row.userId,
    targetType: "session",
    targetId: row.id,
    metadata: { door: "phone" },
  });
  return { ok: true, token, expiresAt };
}

/** Whose parent area this token opens now. Consent is the caller's to check, as on the website. */
export async function findParentPhone(db: Db, cfg: Cfg, token: string, now = new Date()) {
  const row = await db.session.findUnique({ where: { token: SIGNED_IN + hash(token) } });
  if (!row || row.expiresAt <= now || !(await allowed(db, cfg, row.userId))) return null;
  return { userId: row.userId };
}

export async function endParentPhone(db: Db, token: string) {
  const row = await db.session.findUnique({ where: { token: SIGNED_IN + hash(token) } });
  if (!row) return;
  const { count } = await db.session.deleteMany({ where: { id: row.id } });
  if (count) await auditPhoneOut(db, row.userId, row.id);
}
