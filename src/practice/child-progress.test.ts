import { describe, expect, it } from "vitest";
import { skillState } from "./child-progress";

const brain = (level: string, pattern = "none", questionsAnswered = 9) =>
  skillState({ activity: { questionsAnswered }, understanding: { level, pattern } } as never);

/** Grade 6 fractions: the Learning Brain's own level in child words (LE7). */
describe("a fractions skill in My Progress", () => {
  it.each([
    ["can_do_alone", "none", "alone"],
    ["remembers_it", "slips", "alone"],
    ["can_do_alone", "pattern", "learning"],
    ["getting_it", "none", "learning"],
    ["not_enough_evidence", "slips", "unknown"],
    ["not_enough_evidence", "pattern", "learning"],
  ])("%s with %s: %s", (level, pattern, state) => {
    expect(brain(level, pattern)).toBe(state);
  });
  it("says nothing before the child has answered anything", () => {
    expect(brain("not_enough_evidence", "none", 0)).toBeNull();
  });
});
