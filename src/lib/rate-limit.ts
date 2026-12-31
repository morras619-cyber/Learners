/**
 * A simple fixed-window rate limit, stored in the same `rate_limits` table the login library
 * uses. Our keys start with "app:" so they never clash with the library's own.
 *
 * Keys contain only IDs (a family device, a parent or a child) or a keyed one-way code of an email address
 * (sign-in-limit.ts), never names or IP addresses.
 */
import type { Db } from "@/db/client";

export type Limit = { max: number; windowSeconds: number };

export const LIMITS = {
  /** PIN tries on one family device, across all its children. */
  pinPerDevice: { max: 20, windowSeconds: 15 * 60 },
  /** Correct log-ins on one family device: far more than a family needs, but not without end. */
  childLoginPerDevice: { max: 120, windowSeconds: 15 * 60 },
  /**
   * "Open it now" by a parent, for one child (#127). DRAFT number, open question 563: without it,
   * somebody at the parent's signed-in browser could guess five PINs, open, and guess again.
   */
  openProfilePerChild: { max: 3, windowSeconds: 24 * 60 * 60 },
  /** Data downloads per parent. */
  exportPerParent: { max: 10, windowSeconds: 60 * 60 },
  /** Phone-link codes a parent can make (Stage 41). */
  linkCodesPerParent: { max: 10, windowSeconds: 60 * 60 },
  /** Tries to use a phone-link code, for everyone together (no IP addresses stored). */
  linkCodeTries: { max: 120, windowSeconds: 10 * 60 },
  /** Tries of a signed-in parent's own password, to delete the account or change its log-in. */
  passwordChecksPerParent: { max: 5, windowSeconds: 15 * 60 },
  /**
   * Wrong passwords for one email address, from everywhere together (#129, FD-0096). A browser that
   * has logged in to that account before has its own count, so a stranger cannot shut a parent out.
   */
  signInPerAccount: { max: 10, windowSeconds: 15 * 60 },
  /** Password-reset emails per parent account, whoever asks (so nobody can flood an inbox). */
  passwordResetPerParent: { max: 3, windowSeconds: 60 * 60 },
} satisfies Record<string, Limit>;

/** Counts this request; true if it is allowed. */
export async function hitRateLimit(db: Db, key: string, limit: Limit, now = new Date()) {
  const fullKey = `app:${key}`;
  const nowMs = BigInt(now.getTime());
  const windowStart = nowMs - BigInt(limit.windowSeconds * 1000);
  // One atomic statement: start a new window if the old one has passed, otherwise add one.
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "app"."rate_limits" ("id", "key", "count", "lastRequest")
    VALUES (gen_random_uuid(), ${fullKey}, 1, ${nowMs})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "rate_limits"."lastRequest" <= ${windowStart} THEN 1
                     ELSE "rate_limits"."count" + 1 END,
      "lastRequest" = CASE WHEN "rate_limits"."lastRequest" <= ${windowStart} THEN ${nowMs}
                           ELSE "rate_limits"."lastRequest" END
    RETURNING "count"`;
  await maybePruneRateLimits(db, now);
  return rows[0].count <= limit.max;
}

/**
 * Gives back the one try counted by the `hitRateLimit` of the same moment, for a request that
 * turned out not to be a guess (a correct PIN, or a try at a profile that is closed). It takes off exactly one, never
 * below 0, and only in the window that try was counted in, so it can never reset a count.
 * Not awaited here: put it in the transaction of the work itself.
 */
export function refundRateLimit(db: Db, key: string, limit: Limit, now: Date) {
  const nowMs = BigInt(now.getTime());
  const windowStart = nowMs - BigInt(limit.windowSeconds * 1000);
  return db.$executeRaw`
    UPDATE "app"."rate_limits" SET "count" = GREATEST("count" - 1, 0)
    WHERE "key" = ${`app:${key}`} AND "lastRequest" <= ${nowMs} AND "lastRequest" > ${windowStart}`;
}

/** Starts one count again, after the parent has proved in another way who they are. */
export const clearRateLimit = (db: Pick<Db, "rateLimit">, key: string) =>
  db.rateLimit.deleteMany({ where: { key: `app:${key}` } });

/**
 * Counters older than this are deleted. The login library's counters contain IP addresses,
 * so we keep them no longer than needed. The longest limit window is 24 hours.
 */
export const RATE_LIMIT_KEEP_HOURS = 24;
const PRUNE_EVERY_MS = 10 * 60 * 1000;
let lastPrunedAt = 0;

/** Deletes counters not used for RATE_LIMIT_KEEP_HOURS. Returns how many were deleted. */
export async function pruneOldRateLimits(db: Db, now = new Date()) {
  const cutoff = BigInt(now.getTime() - RATE_LIMIT_KEEP_HOURS * 60 * 60 * 1000);
  const { count } = await db.rateLimit.deleteMany({ where: { lastRequest: { lt: cutoff } } });
  return count;
}

/**
 * Called on ordinary traffic (log-ins, PIN tries): cleans up at most once every 10 minutes per
 * server, so no separate scheduled job is needed. A failure here never blocks the request.
 */
export async function maybePruneRateLimits(db: Db, now = new Date()) {
  if (now.getTime() - lastPrunedAt < PRUNE_EVERY_MS) return;
  lastPrunedAt = now.getTime();
  try {
    await pruneOldRateLimits(db, now);
  } catch (e) {
    console.error("Could not clean up old rate-limit records", e);
  }
}
