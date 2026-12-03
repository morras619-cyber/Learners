import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb, testDb } from "@/db/test-helpers";
import { hitRateLimit } from "./rate-limit";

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
