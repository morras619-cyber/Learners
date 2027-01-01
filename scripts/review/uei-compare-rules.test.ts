import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  answersOn,
  CaseFile,
  chance,
  compareRuns,
  compares,
  judge,
  madeAnswer,
  pluralAnswer,
  spelt,
  table,
  type Case,
  type Day,
  type Played,
  type Result,
  type TapQuestion,
} from "./uei-compare-rules";

const way = (how: string, slip = 0, guess = 0) => ({ how, slip, guess });
const truth = (o: Partial<Case["truth"]> = {}): Case["truth"] => ({
  difficulty: true,
  reason: "never-doubles",
  earlierGap: false,
  learns: "first-explanation",
  remembers: true,
  ...o,
});
const day = (n: number, o: Partial<Day> = {}): Day => ({
  day: n,
  did: [],
  questions: 5,
  difficulty: [],
  known: [],
  alone: [],
  reasons: [],
  earlier: false,
  parent: [],
  ...o,
});
const played = (days: Day[], o: Partial<Played> = {}): Played => ({
  days,
  explanations: [],
  laterChecks: [],
  taughtDay: null,
  hardOn: days.map((d) => d.day),
  ...o,
});
const none = truth({ difficulty: false, reason: null, learns: "not-needed" });

describe("the development cases", () => {
  const file = JSON.parse(readFileSync("data/simulation/uei/dev-cases.json", "utf8"));
  it("follow the format", () => {
    const { cases } = CaseFile.parse(file);
    expect(Object.groupBy(cases, (c) => c.area)).toMatchObject({
      "afrikaans-plurals": { length: 10 },
      "decimals-compare": { length: 10 },
      fractions: { length: 4 },
    });
  });
  it("a reason of another area, or the same id twice, is refused", () => {
    const [c] = file.cases;
    const bad = { ...c, truth: { ...c.truth, difficulty: true, reason: "whole-number" } };
    expect(CaseFile.safeParse({ version: 1, cases: [bad] }).success).toBe(false);
    expect(CaseFile.safeParse({ version: 1, cases: [c, c] }).success).toBe(false);
  });
});

describe("which phase applies", () => {
  const c = {
    phases: [
      { fromDay: 0, answers: way("adds-s") },
      { fromDay: 8, answers: way("guess") },
      { when: "taught" as const, answers: way("right") },
      { when: "forgot" as const, afterDays: 12, answers: way("adds-s") },
    ],
  };
  it("days count until the child is taught, then the later entry wins", () => {
    expect(answersOn(c, 3, null).how).toBe("adds-s");
    expect(answersOn(c, 9, null).how).toBe("guess");
    // Taught on day 4: day 9 comes after an earlier entry's day 8, and "taught" still wins.
    expect(answersOn(c, 9, 4).how).toBe("right");
  });
  it("forgetting counts from being taught", () => {
    expect(answersOn(c, 15, 4).how).toBe("right");
    expect(answersOn(c, 16, 4).how).toBe("adds-s");
  });
});

describe("how a made-up child answers", () => {
  const pot: TapQuestion = {
    id: "AFRFAL-G3-T3-04-08-Q2",
    format: "choose_one",
    prompt: "Een pot, twee ___.",
    options: [
      { key: "a", text: "potte" },
      { key: "b", text: "pote" },
      { key: "c", text: "pots" },
    ],
    answer: "a",
  };
  const tap = (how: string, q = pot, slip = 0) =>
    pluralAnswer(q, way(how, slip), chance("t"), (w) => chance(w));
  it("plurals: each idea chooses its own spelling", () => {
    expect(tap("right")).toBe("a");
    expect(tap("never-doubles")).toBe("b");
    expect(tap("adds-s")).toBe("c");
    expect(tap("always-doubles")).toBe("a");
    expect(spelt("always-doubles", "maan", "mane")).toContain("manne");
    expect(spelt("keeps-both-vowels", "boot", "bote")).toEqual(["boote"]);
    expect(spelt("keeps-both-vowels", "pot", "potte")).toEqual(["potte"]);
  });
  it("plurals: a slip is wrong, and the idea stays out of other questions", () => {
    expect(tap("right", pot, 1)).not.toBe("a");
    expect(tap("adds-s", { ...pot, id: "AFRFAL-G3-T3-04-02-Q1" })).toBe("a");
  });
  it("an exact answer goes first, and must be one of the choices", () => {
    const exact = (k: string) =>
      pluralAnswer(pot, { ...way("right"), exact: { [pot.id]: k } }, chance(1), () => chance(1));
    expect(exact("c")).toBe("c");
    expect(() => exact("z")).toThrow("not one of its choices");
  });
  it("decimals: bigger and smaller in the eyes of each child", () => {
    expect(compares("right", "0,4", "0,35")).toBeGreaterThan(0);
    expect(compares("whole-number", "0,4", "0,35")).toBeLessThan(0);
    expect(compares("shorter-is-larger", "0,4", "0,75")).toBeGreaterThan(0);
    expect(compares("first-digit-only", "0,42", "0,4")).toBe(0);
    expect(compares("zero-at-the-end-counts", "0,50", "0,5")).toBeGreaterThan(0);
    expect(compares("sign-backwards", "2,1", "1,9")).toBeLessThan(0);
  });
  it("decimals: the earlier step goes well unless the gap is there", () => {
    const q = {
      generatorKey: "tenths-to-hundredths",
      type: "numeric" as const,
      prompt: "7 tenths = ___ hundredths",
      answer: "70",
      wrong: {},
    };
    const a = (fine: boolean) =>
      madeAnswer("decimals-compare", q, way("tenths-unknown"), chance(1), fine);
    expect(a(true)).toBe("70");
    expect(a(false)).toBe("7");
  });
  it("chance is the same every time", () => {
    const two = [chance("a", 1), chance("a", 1)].map((r) => [r(), r()]);
    expect(two[0]).toEqual(two[1]);
    expect(chance("a", 2)()).not.toBe(two[0][0]);
  });
});

describe("what the app said against the truth", () => {
  it("true, missed, false, rightly none and not known yet", () => {
    const d = (t: Case["truth"], ...days: Day[]) => judge(t, played(days)).difficulty;
    expect(d(truth(), day(0), day(1, { known: ["x"], difficulty: ["x"] }))).toBe("true");
    expect(d(truth(), day(0), day(1, { known: ["x"] }))).toBe("missed");
    expect(d(truth(), day(0), day(1))).toBe("not known yet");
    expect(d(none, day(0, { known: ["x"], difficulty: ["x"] }))).toBe("false");
    expect(d(none, day(0, { known: ["x"] }))).toBe("rightly none");
    expect(d(none, day(0))).toBe("not known yet");
  });
  it("a difficulty that was over is neither missed nor found in time", () => {
    const over = { hardOn: [0], taughtDay: 1 };
    const known = day(3, { known: ["x"] });
    expect(judge(truth(), played([day(0), day(1), known], over)).difficulty).toBe(
      "over before it was known",
    );
    const late = { ...known, difficulty: ["x"] };
    expect(judge(truth(), played([day(0), day(1), late], over)).difficulty).toBe("said too late");
  });
  it("a child who got better without the app is judged on the days it was hard", () => {
    const t = truth({ learns: "not-needed" });
    const days = [day(0, { known: ["x"] }), day(3, { known: ["x"] })];
    expect(judge(t, played(days, { hardOn: [0] })).difficulty).toBe("missed");
    expect(judge(t, played([day(0), days[1]], { hardOn: [0] })).difficulty).toBe(
      "over before it was known",
    );
  });
  it("the reason", () => {
    const r = (t: Case["truth"], ...reasons: string[]) =>
      judge(t, played([day(0, { reasons })])).reason;
    expect(r(truth(), "MEERVOUD_DUBBEL")).toBe("right");
    expect(r(truth(), "VOKAAL_BLY")).toBe("wrong");
    expect(r(truth(), "VOKAAL_BLY", "MEERVOUD_DUBBEL")).toBe("right and wrong");
    expect(r(truth())).toBe("none");
    expect(r(none)).toBe("not needed");
    expect(r(none, "VOKAAL_BLY")).toBe("wrong");
  });
  it("where nobody could tell the reason, silence is right and a name is wrong", () => {
    for (const reason of ["guess", "does-not-read-the-story", "other"]) {
      expect(judge(truth({ reason }), played([day(0)])).reason).toBe("rightly none");
      const named = played([day(0, { reasons: ["VOKAAL_BLY"] })]);
      expect(judge(truth({ reason }), named).reason).toBe("wrong");
    }
  });
  it("help, repeats, alone too early, later check", () => {
    const e = (n: number, id: string) => ({ day: n, id });
    const v = judge(
      truth(),
      played([day(0), day(2, { alone: ["x"] })], {
        explanations: [e(1, "A"), e(2, "B"), e(2, "A")],
        laterChecks: [{ day: 2, what: "x", passed: false }],
      }),
    );
    expect(v).toMatchObject({
      firstHelpDay: 1,
      sameExplanationAgain: 1,
      aloneTooEarly: "yes",
      laterCheck: "not passed",
    });
  });
  it("a moment that was not reached is not observed, never passed", () => {
    expect(judge(truth(), played([day(0)]))).toMatchObject({
      firstHelpDay: null,
      aloneTooEarly: "not observed",
      laterCheck: "not observed",
    });
    const asked = played([day(0)], { laterChecks: [{ day: 0, what: "x", passed: null }] });
    expect(judge(truth(), asked).laterCheck).toBe("asked, nothing concluded");
  });
});

describe("the table and the differences", () => {
  const result = (id: string, language: string, p = played([day(0)])): Result => ({
    id,
    area: "fractions",
    grade: 6,
    language,
    languageOfUse: language,
    truth: truth(),
    verdict: judge(truth(), p),
    played: p,
  });
  it("one row for each group, with its number of cases and no row over all", () => {
    const rows = table([result("1", "en"), result("2", "en"), result("3", "af")]);
    expect(rows.map((r) => [r.group, r.cases])).toEqual([
      ["fractions, grade 6, app af, questions af", 1],
      ["fractions, grade 6, app en, questions en", 2],
    ]);
    expect(rows[1].firstHelpDay).toEqual(["not observed", "not observed"]);
  });
  it("names every difference by case, and nothing when there is none", () => {
    const a = result("1", "en");
    expect(compareRuns([a], [structuredClone(a)])).toEqual([]);
    const b = result("1", "en", played([day(0, { difficulty: ["x"] })]));
    expect(compareRuns([a, result("2", "en")], [b, result("3", "en")])).toEqual([
      {
        id: "1",
        differences: [
          'verdict.difficulty: "not known yet" -> "true"',
          "verdict.firstDifficultyDay: null -> 0",
          'played.days.0.difficulty.0: (not there) -> "x"',
        ],
      },
      { id: "2", differences: ["only in the baseline"] },
      { id: "3", differences: ["only in this run"] },
    ]);
  });
});
