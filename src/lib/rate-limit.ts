/**
 * A simple fixed-window rate limit, stored in the same `rate_limits` table the login library
 * uses. Our keys start with "app:" so they never clash with the library's own.
 *
 * Keys contain only IDs (a family device or a parent), never names or IP addresses.
 */
import type { Db } from "@/db/client";

export type Limit = { max: number; windowSeconds: number };

export const LIMITS = {
  /** PIN tries on one family device, across all its children. */
  pinPerDevice: { max: 20, windowSeconds: 15 * 60 },
  /** Data downloads per parent. */
  exportPerParent: { max: 10, windowSeconds: 60 * 60 },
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
  return rows[0].count <= limit.max;
}
