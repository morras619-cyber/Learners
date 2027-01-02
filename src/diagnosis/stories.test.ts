/** Reading a skill and its word problems apart (FD-0126). Pure, with made-up answers. */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { skillEvidence, wordProblemFinding, type Category, type EvidenceAttempt } from "./evidence";
import { READ_APART, storiesWait, storyApart, storyReading, withoutStories } from "./stories";

const SKILL = "DEC6-COMPARE";
const KINDS: Category[] = ["conceptual", "procedural", "application"];
const DAYS = [1, 2, 3, 5];
/** One question of each kind a day; of each kind the first so many are right. */
function answers(right: readonly number[], o: { days?: number[]; skill?: string } = {}) {
  return (o.days ?? DAYS).flatMap((day, n) =>
    KINDS.map((category, k): EvidenceAttempt => ({
      skillCode: o.skill ?? SKILL,
      itemId: category,
      category,
      correct: n < right[k],
      notSure: false,
      misconception: null,
      couldShow: [],
      multipleChoice: true,
      at: new Date(Date.UTC(2027, 0, day, 10, k)),
    })),
  );
}

describe("the skill, and its word problems", () => {
  it.each([
    ["A: only the stories go wrong", [4, 4, 0], "strong", true],
    ["B: cannot compare, calculates by rule", [0, 4, 0], "still_learning", false],
    ["C: everything is hard", [0, 1, 0], "needs_help", false],
    ["D: everything goes well", [4, 4, 4], "strong", false],
    ["E: half of the stories", [4, 4, 2], "strong", false],
    ["F: only the stories go well", [0, 0, 4], "needs_help", false],
  ] as const)("%s", (_, right, state, hurdle) => {
    const given = answers(right);
    expect(skillEvidence(withoutStories(given)).state).toBe(state);
    expect(storyReading(given).apart ?? []).toEqual(hurdle ? [SKILL] : []);
    // The old sentence, with its cause, is never said of such a skill.
    expect(storyReading(given).flagged).toBe(false);
  });

  it.each([
    ["no story answered yet", [4, 4, 0], [4, 4, 0], true],
    ["too few calculations for the rule", [3, 2, 0], [3, 2, 4], true],
    ["stories on too few days", [3, 4, 0], [3, 4, 3], true],
    ["too few stories, all right", [3, 4, 3], [3, 4, 3], false],
    ["enough stories, half right", [3, 2, 2], [3, 2, 4], false],
    ["the hurdle itself", [3, 4, 0], [3, 4, 4], false],
    ["the skill is not strong", [1, 2, 0], [3, 2, 3], false],
  ] as const)("not known yet: %s", (_, right, asked, notYet) => {
    const seen = { conceptual: 0, procedural: 0, application: 0, misconception_check: 0 };
    const given = answers(right).filter(
      (a) => seen[a.category]++ < asked[KINDS.indexOf(a.category)],
    );
    expect(storyReading(given).notYet ?? []).toEqual(notYet ? [SKILL] : []);
    expect(storyReading(given).flagged).toBe(false);
  });

  it("all on one day is not enough, for either", () => {
    const given = answers([4, 4, 0], { days: [1, 1, 1, 1] });
    expect(skillEvidence(withoutStories(given)).state).toBe("not_enough_evidence");
    expect(storyReading(given)).not.toHaveProperty("apart");
  });

  it("stories alone say nothing of the skill", () => {
    const given = answers([0, 0, 4]).filter((a) => a.category === "application");
    expect(skillEvidence(withoutStories(given)).state).toBe("not_enough_evidence");
    expect(storyReading(given)).not.toHaveProperty("apart");
  });
});

/** One more answer without a story, on a later day; or a wrong story. */
const later = (correct: boolean, day = 9, category: Category = "procedural") =>
  answers([0, 0, 0], { days: [day] })
    .filter((a) => a.category === category)
    .map((a) => ({ ...a, correct }));
const story = () => later(false, 9, "application");
/** Eight right and one wrong: still "goes well" by the rules. */
const slipped = () => [...answers([4, 4, 4]), ...later(false, 8)];

describe("the stories of a check-up wait", () => {
  it("a slip alone does not change what is said of the skill", () =>
    expect(skillEvidence(withoutStories(slipped())).state).toBe("strong"));
  it.each([
    ["nothing asked yet", [], true],
    ["everything wrong", answers([0, 0, 0]), true],
    ["only the stories right", answers([0, 0, 4]), true],
    ["still learning", answers([2, 3, 4]), true],
    ["going well on one day only", answers([4, 4, 4], { days: [1, 1, 1, 1] }), true],
    ["going well", answers([4, 4, 4]), false],
    ["going well, and the stories all wrong", answers([4, 4, 0]), false],
    ["going well, but the newest answer was wrong", slipped(), true],
    ["the same, and right again", [...slipped(), ...later(true)], false],
    ["going well, and only a story wrong since", [...answers([4, 4, 4]), ...story()], false],
  ] as const)("%s", (_, own, wait) => expect(storiesWait(own)).toBe(wait));
});

describe("only the skills on the list", () => {
  it("any other skill is read as before", () => {
    for (const right of [
      [4, 4, 0],
      [0, 4, 0],
      [4, 4, 4],
    ]) {
      const given = answers(right, { skill: "FR6-ADDSUB" });
      expect(withoutStories(given)).toEqual(given);
      expect(storyReading(given)).toEqual(wordProblemFinding(given));
    }
  });

  it("two skills in one topic do not speak for each other", () => {
    const other = answers([4, 4, 0], { skill: "FR6-ADDSUB" });
    const read = storyReading([...other, ...answers([0, 1, 0])]);
    expect(read).toEqual(wordProblemFinding(other));
    expect(read.flagged).toBe(true);
  });

  it("each code is a real skill, and never one of a fractions topic or the earlier step", () => {
    type File = { topicCode?: string; skills?: { code: string; kind?: string }[] };
    const files = ["data/diagnostics", "data/journeys"].flatMap((dir) =>
      readdirSync(dir)
        .filter((f) => f.endsWith(".json"))
        .map((f) => [f, JSON.parse(readFileSync(`${dir}/${f}`, "utf8")) as File] as const),
    );
    const codes = (of: typeof files) => of.flatMap(([, f]) => (f.skills ?? []).map((s) => s.code));
    const fractions = [
      ...codes(files.filter(([name]) => name.includes("fraction"))),
      ...codes(files).filter((c) => c.startsWith("FR")),
    ];
    expect(fractions.length).toBeGreaterThan(5);
    for (const code of fractions) {
      expect(READ_APART).not.toContain(code);
      expect(storyApart({ skillCode: code, category: "application" })).toBe(false);
    }
    for (const code of READ_APART) expect(codes(files)).toContain(code);
  });
});
