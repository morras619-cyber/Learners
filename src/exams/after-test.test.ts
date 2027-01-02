/** What one practice test says about its topics: facts from the marks, nothing concluded. */
import { describe, expect, it } from "vitest";
import { topicsAfterTest } from "./after-test";

const a = (topicId: string, marksAwarded: number | null, marks = 1) => ({
  topicId,
  marks,
  marksAwarded,
  markedBy: marksAwarded === null ? "waiting" : "app",
});

describe("topicsAfterTest", () => {
  it("full marks, some marks and none, per topic", () => {
    expect(topicsAfterTest([a("x", 1), a("x", 2, 2), a("y", 1), a("y", 0), a("z", 0)])).toEqual({
      allRight: ["x"],
      someRight: ["x", "y"],
      notYet: ["y", "z"],
    });
  });
  it("part of the marks is some, not all", () => {
    expect(topicsAfterTest([a("x", 1, 2)])).toEqual({
      allRight: [],
      someRight: ["x"],
      notYet: ["x"],
    });
  });
  it("an answer waiting for a grown-up counts neither way", () => {
    expect(topicsAfterTest([a("x", 1), a("x", null, 3), a("y", null)])).toEqual({
      allRight: [],
      someRight: ["x"],
      notYet: [],
    });
  });
  it("no answers: nothing to say", () => {
    expect(topicsAfterTest([])).toEqual({ allRight: [], someRight: [], notYet: [] });
  });
});
