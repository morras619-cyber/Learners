/** One skill in everyday practice (UEI3): made-up skill, any subject. */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import type { EvidenceAnswer } from "./child";
import { EVIDENCE_RULES } from "./classes";
import {
  laterCheckFor,
  newQuestions,
  practisedSkill,
  practisedSkillSchema,
} from "./practised-skill";

vi.mock("server-only", () => ({}));

const skill = practisedSkillSchema.parse({
  skill: "S",
  version: 1,
  status: "draft",
  subject: "HERE",
  objectives: { o1: ["a1", "a2", "a3", "a4"], o2: ["b1", "b2", "b3"], o3: ["c1", "c2"] },
});
const objectiveOf = (q: string) => ({ a: "o1", b: "o2", c: "o3" })[q[0]]!;

type Round = [answers: string, more?: Partial<EvidenceAnswer>];
/** "W": own and wrong, "C": own and right; the questions go round. */
const play = (...rounds: Round[]): EvidenceAnswer[] => {
  const questions = Object.values(skill.objectives).flat();
  let n = 0;
  return rounds.flatMap(([answers, more], r) =>
    [...answers].map((c, index) => {
      const question = questions[n++ % questions.length];
      return {
        id: `${r}:${index}`,
        at: new Date(Date.UTC(2027, 1, 1 + r, 10, index)),
        session: `${r}`,
        index,
        objectiveId: objectiveOf(question),
        skillId: null,
        correct: c === "C",
        base: "own",
        how: "own",
        kind: "practice",
        topicId: "t",
        subject: "HERE",
        question,
        skillCode: null,
        unaided: true,
        traced: true,
        withdrawn: false,
        mixUpOut: false,
        level: null,
        tries: [],
        seenBefore: false,
        laterCheck: false,
        ...more,
      } satisfies EvidenceAnswer;
    }),
  );
};
const says = (xs: EvidenceAnswer[]) => practisedSkill(xs, skill).says;
const HARD: Round[] = [["WWWW"], ["WWWW"]];

describe("what may be said of a skill", () => {
  it("hard in several rounds: still hard, the reason not known, and by which rules", () => {
    expect(practisedSkill(play(...HARD), skill)).toMatchObject({
      skill: "S",
      says: "still_hard",
      reason: "not_known",
      rules: EVIDENCE_RULES,
    });
    expect(says(play(["WWWWWWWW"]))).toBe("not_known");
    expect(says(play(["CCCC"], ["CCCC"]))).toBe("not_known");
  });
  it("hard on one objective is not hidden by right answers on the others", () => {
    const xs = play(["CCCCCCCC"], ["CCCCCCCC"]).map((a) =>
      a.objectiveId === "o1" ? { ...a, correct: false } : a,
    );
    expect(xs.slice(-10).filter((a) => !a.correct).length).toBeLessThan(5);
    expect(says(xs)).toBe("still_hard");
  });
  it("one answer that reaches it twice counts once", () => {
    const xs = play(["WWW"], ["WW"]);
    expect(says([...xs, ...xs])).toBe("not_known");
  });
  it("another subject's answers never count, not even for the same question", () => {
    expect(says(play(...HARD.map(([w]): Round => [w, { subject: "THERE" }])))).toBe("not_known");
    const mixed = [...play(["WWW"], ["WW"]), ...play(["WWWW", { subject: "THERE", session: "9" }])];
    expect(says(mixed)).toBe("not_known");
  });
  it("a question on no list has no skill", () => {
    expect(says(play(...HARD).map((a) => ({ ...a, question: null })))).toBe("not_known");
    expect(says(play(...HARD).map((a) => ({ ...a, question: "zz" })))).toBe("not_known");
  });
  it.each<[string, Partial<EvidenceAnswer>]>([
    ["seen before", { seenBefore: true, base: "supported", how: "supported" }],
    ["waiting, corrected or not markable", { correct: null }],
    ["without records", { traced: false, how: "not_known" }],
    ["from a test", { kind: "test" }],
    ["from a journey", { kind: "journey" }],
  ])("answers %s show no difficulty, and end none", (_, more) => {
    expect(says(play(...HARD.map(([w]): Round => [w, more])))).toBe("not_known");
    const right = { ...more, ...("correct" in more ? {} : { correct: true }) };
    const after = practisedSkill(play(...HARD, ["CCCC", right], ["CCCC", right]), skill);
    expect(after).toMatchObject({ says: "still_hard", but: [] });
    expect(after.from).toHaveLength(8);
  });
  it("right answers with help end no difficulty, and never make one", () => {
    const helped = { how: "supported", base: "supported", unaided: false } as const;
    expect(practisedSkill(play(...HARD, ["CCCCCCCC", helped]), skill)).toMatchObject({
      says: "still_hard",
      but: [],
    });
    // Four of five right, always with a hint: two wrong answers are not a difficulty.
    expect(says(play(["CCWCC", helped], ["CCWCC", helped], ["CCCWC", helped]))).toBe("not_known");
  });
  it("newer work of the child's own stands beside it", () => {
    const c = practisedSkill(play(...HARD, ["CCW"]), skill);
    expect([c.says, c.but]).toEqual(["still_hard", ["2:0", "2:1"]]);
  });
});

describe("a later check", () => {
  const all = Object.values(skill.objectives).flat();
  it("draws new questions from every objective", () => {
    expect(newQuestions(skill, new Set())).toEqual([
      "a1",
      "b1",
      "c1",
      "a2",
      "b2",
      "c2",
      "a3",
      "b3",
      "a4",
    ]);
    expect(laterCheckFor(skill, new Set(["a1", "b2"]))).toEqual({ ask: ["a2", "b1", "c1"] });
  });
  it("is refused when no new question is left, or too few, or none of one objective", () => {
    const refused = (left: string[]) =>
      laterCheckFor(skill, new Set(all.filter((q) => !left.includes(q))));
    expect(refused([])).toEqual({ refused: "no_new_question", left: 0 });
    expect(refused(["a1", "b1"])).toEqual({ refused: "too_few_new_questions", left: 2 });
    expect(refused(["a1", "a2", "b1", "b2"])).toEqual({
      refused: "not_across_objectives",
      left: 4,
    });
  });
});

describe("the list of questions", () => {
  it("has each question once, and nothing it does not know", () => {
    const ok = (x: object) => practisedSkillSchema.safeParse({ ...skill, ...x }).success;
    expect(ok({})).toBe(true);
    expect(ok({ objectives: { o1: ["a1"], o2: ["a1"] } })).toBe(false);
    expect(ok({ objectives: {} })).toBe(false);
    expect(ok({ grade: 3 })).toBe(false);
  });
});

it("nothing in the app reads this, the mix-up contract or the pilot (question 609)", () => {
  const files = ["src", "scripts", "mobile"].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((f) => /\.(ts|tsx|mjs|js)$/.test(f) && !/node_modules|\.test\.|^generated/.test(f))
      .map((f) => `${dir}/${f}`),
  );
  expect(files.length).toBeGreaterThan(500);
  const readers = files.filter((f) =>
    /evidence\/(practised-skill|mix-up)["']|\.\/(practised-skill|mix-up)["']|pilot-b|review\/uei3/.test(
      readFileSync(f, "utf8"),
    ),
  );
  expect(readers).toEqual(["src/simulation/pilot-b/pilot.ts"]);
});
