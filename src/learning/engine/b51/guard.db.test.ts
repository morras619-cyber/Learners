/**
 * A-B51-3 review item B1: the lesson guard (b51/guard.ts) costs nothing and changes nothing with
 * B51_SLICE1 off: no database query at all, so /kids/lesson/<not an id> is still "not found"
 * (lessonFor's own id check), exactly as before the slice. A database stand-in records every
 * access; any query fails the test.
 */
import { afterEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { resetConfigForTests } from "@/lib/config";
import { lessonFor } from "@/diagnosis/checkup";
import { allowedExplanations, lessonAllowed, lessonWay } from "./guard";

/** A database that records every model touched and answers nothing. */
function spyDb() {
  const touched: string[] = [];
  const db = new Proxy(
    {},
    {
      get: (_t, model: string) => {
        touched.push(model);
        return new Proxy({}, { get: () => () => Promise.reject(new Error(`query on ${model}`)) });
      },
    },
  ) as unknown as Db;
  return { db, touched };
}
const LEARNER = {
  id: "00000000-0000-4000-8000-000000000001",
  gradeNumber: 6,
  language: "en",
  homeLanguage: null,
  artForms: [],
} as unknown as Parameters<typeof lessonFor>[1];
const ID = "00000000-0000-4000-8000-000000000002";

afterEach(() => {
  delete process.env.B51_SLICE1;
  resetConfigForTests();
});

describe("lesson guard with the switch off (review B1)", () => {
  it("runs no query, for a real id or not, and asks for nothing to change", async () => {
    process.env.B51_SLICE1 = "false";
    resetConfigForTests();
    const { db, touched } = spyDb();
    for (const id of ["abc", ID]) {
      expect(await allowedExplanations(db, LEARNER.id, id)).toBeNull();
      expect(await lessonWay(db, LEARNER.id, id, 2)).toBe(2);
      expect(await lessonAllowed(db, LEARNER.id, id, 1)).toBe(true);
    }
    expect(touched).toEqual([]);
  });

  it("a non-id still reads as not found (lessonFor null), with no query", async () => {
    process.env.B51_SLICE1 = "false";
    resetConfigForTests();
    const { db, touched } = spyDb();
    const way = await lessonWay(db, LEARNER.id, "abc", 1);
    expect(way).toBe(1);
    expect(await lessonFor(db, LEARNER, "abc", false, way!)).toBeNull();
    expect(touched).toEqual([]);
  });

  it("switch on: a non-id is still never queried (the route's own check rejects it)", async () => {
    process.env.B51_SLICE1 = "true";
    resetConfigForTests();
    const { db, touched } = spyDb();
    expect(await allowedExplanations(db, LEARNER.id, "abc")).toBeNull();
    expect(touched).toEqual([]);
    // Control: a real id with the switch on does query (the guard is live).
    await expect(allowedExplanations(db, LEARNER.id, ID)).rejects.toThrow(/query on/);
    expect(touched).toContain("diagnosticSkill");
  });
});
