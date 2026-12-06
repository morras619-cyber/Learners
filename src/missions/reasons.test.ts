import { describe, expect, it } from "vitest";
import { reasonWords, STEP_NAMES } from "./reasons";

describe("the parent's reasons for each step", () => {
  it("says why in plain words", () => {
    expect(
      reasonWords({ code: "test", eventId: "e", testTitle: "Maths test", testDay: "2027-03-12" }),
    ).toBe("Get ready for: Maths test on 12 March (study plan)");
    expect(reasonWords({ code: "revision", lastPractised: "2027-02-21", daysAgo: 8 })).toBe(
      "Revision: still learning, last practised 8 days ago",
    );
    expect(reasonWords({ code: "keep_strong", lastPractised: "2027-02-28", daysAgo: 1 })).toBe(
      "Keeping it strong: mastered, last practised 1 day ago",
    );
    expect(reasonWords({ code: "new" }, true)).toBe(
      "The next new topic of this term, in the ATP's order. Other subjects: no test soon",
    );
  });

  it("names every kind of step", () => {
    expect(Object.keys(STEP_NAMES)).toHaveLength(7);
  });
});
