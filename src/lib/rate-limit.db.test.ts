import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb, testDb } from "@/db/test-helpers";
import { hitRateLimit, maybePruneRateLimits, pruneOldRateLimits } from "./rate-limit";

const db = testDb();
const limit = { max: 3, windowSeconds: 60 };
const t0 = new Date("2026-12-03T08:00:00Z");
const later = (s: number) => new Date(t0.getTime() + s * 1000);

beforeEach(() => resetDb(db));
afterAll(() => db.$disconnect());

describe("rate limit", () => {
  it("allows up to the limit in a window, then refuses, then allows again in a new window", async () => {
    const results = [];
    for (let i = 0; i < 5; i++) results.push(await hitRateLimit(db, "test:a", limit, later(i)));
    expect(results).toEqual([true, true, true, false, false]);
    expect(await hitRateLimit(db, "test:a", limit, later(61))).toBe(true);
  });

  it("keeps different keys apart", async () => {
    for (let i = 0; i < 3; i++) await hitRateLimit(db, "test:a", limit, t0);
    expect(await hitRateLimit(db, "test:a", limit, t0)).toBe(false);
    expect(await hitRateLimit(db, "test:b", limit, t0)).toBe(true);
  });

  it("counts correctly when requests arrive at the same moment", async () => {
    const results = await Promise.all(
      Array.from({ length: 6 }, () => hitRateLimit(db, "test:c", limit, t0)),
    );
    expect(results.filter(Boolean)).toHaveLength(3);
  });
});

describe("cleaning up old counters (they can contain IP addresses)", () => {
  const hoursLater = (h: number) => new Date(t0.getTime() + h * 60 * 60 * 1000);
  const keys = async () =>
    (await db.rateLimit.findMany({ orderBy: { key: "asc" } })).map((r) => r.key);

  it("deletes counters not used for 24 hours and keeps recent ones", async () => {
    await db.rateLimit.create({
      data: { key: "203.0.113.9/sign-in/email", count: 2, lastRequest: BigInt(t0.getTime()) },
    });
    await hitRateLimit(db, "pin:recent-device", limit, hoursLater(23));
    expect(await pruneOldRateLimits(db, hoursLater(23))).toBe(0);
    expect(await pruneOldRateLimits(db, hoursLater(25))).toBe(1);
    expect(await keys()).toEqual(["app:pin:recent-device"]);
  });

  it("runs on ordinary traffic, but at most once every 10 minutes", async () => {
    const start = hoursLater(1000);
    const old = (key: string) =>
      db.rateLimit.create({ data: { key, count: 1, lastRequest: BigInt(t0.getTime()) } });
    await old("first");
    await maybePruneRateLimits(db, start);
    expect(await keys()).toEqual([]);
    await old("second");
    await maybePruneRateLimits(db, new Date(start.getTime() + 5 * 60 * 1000));
    expect(await keys()).toEqual(["second"]);
    await maybePruneRateLimits(db, new Date(start.getTime() + 11 * 60 * 1000));
    expect(await keys()).toEqual([]);
  });
});
