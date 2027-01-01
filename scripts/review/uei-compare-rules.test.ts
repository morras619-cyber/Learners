import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { generateAny } from "@/diagnosis/registry";
import { messagesFor } from "@/i18n";
import {
  answersOn,
  CaseFile,
  chance,
  compareRuns,
  compares,
  judge,
  madeAnswer,
  memory,
  pluralAnswer,
  pluralShowing,
  showing,
  sittingShows,
  spelt,
  table,
  type Case,
  type Day,
  type LaterCheck,
  type MadeQuestion,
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
  stories: "not enough answers",
  asked: [],
  parent: [],
  ...o,
});
const played = (days: Day[], o: Partial<Played> = {}): Played => ({
  days,
  explanations: [],
  laterChecks: [],
  taughtDay: null,
  hardOn: days.map((d) => d.day),
  notModelled: {},
  ...o,
});
const score = (t: Case["truth"], p: Played, area: Case["area"] = "afrikaans-plurals") =>
  judge({ area, truth: t }, p);
const later = (n: number, passed: boolean | null): LaterCheck => ({
  day: n,
  what: "x",
  passed,
  asked: [],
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

describe("a second explanation", () => {
  const c = (learns: Case["truth"]["learns"]) => ({
    truth: truth({ learns }),
    phases: [{ fromDay: 0, answers: way("bigger-bottom-is-bigger") }],
  });
  const shown = (day: number, way: string, about = "FR6-COMPARE") => ({
    day,
    id: `${about}: ${way}`,
    about,
    way,
  });
  it("is a different one: the same scene again teaches nothing new", () => {
    const m = memory(c("second-explanation"));
    m.shown(shown(1, "scene FR-003"));
    m.shown(shown(4, "scene FR-003"));
    expect(m.taughtDay).toBeNull();
    m.shown(shown(7, "explanation 2"));
    expect(m.taughtDay).toBe(7);
  });
  it("one showing is written down once: a lesson given as a scene is not two", () => {
    const s = sittingShows("FR6-COMPARE", 2);
    expect(["FR-003", "FR6-COMPARE"].map((x) => s.named(x))).toEqual(["scene FR-003", null]);
    s.question();
    expect(s.named("FR6-COMPARE")).toBe("explanation 2");
  });
  it("is about the same thing, and about the thing that is hard", () => {
    const m = memory(c("second-explanation"));
    m.shown(shown(1, "explanation 1", "FR6-EQUIV"));
    m.shown(shown(2, "explanation 2"));
    expect(m.taughtDay).toBeNull();
    const first = memory(c("first-explanation"));
    first.shown(shown(1, "explanation 1"), false);
    expect(first.taughtDay).toBeNull();
    first.shown(shown(2, "explanation 1"));
    expect(first.taughtDay).toBe(2);
  });
});

describe("fractions are worked out from the numbers, not looked up", () => {
  const q = (generatorKey: string, prompt: string, answer: string, keys?: string[]) =>
    ({
      generatorKey,
      type: keys ? "multiple_choice" : "fraction",
      prompt,
      answer,
      choices: keys?.map((k) => ({ key: k, label: k })),
    }) as MadeQuestion;
  const adds = (x: MadeQuestion) =>
    madeAnswer("fractions", x, way("add-tops-and-bottoms"), chance(1));
  const bigger = (x: MadeQuestion) =>
    madeAnswer("fractions", x, way("bigger-bottom-is-bigger"), chance(1));
  it("adds tops and bottoms", () => {
    expect(adds(q("add-sub", "1/2 + 1/4 = ?", "3/4"))).toBe("2/6");
    expect(adds(q("mixed-add-sub", "1 8/10 + 4 6/10 = ?", "6 4/10"))).toBe("5 14/20");
    expect(adds(q("add-missing", "What is missing?\n3/4 + ? = 7/8", "1/8"))).toBe("4/4");
    const keys = ["more", "less", "one"];
    expect(adds(q("add-estimate", "Is 3/4 + 2/4 more than 1?", "more", keys))).toBe("less");
    const claim = 'Annelie says:\n"8/10 + 4/5 = 12/15"\nIs that right?';
    expect(adds(q("claim", claim, "no", ["yes", "no"]))).toBe("yes");
  });
  it("a bigger bottom is a bigger fraction", () => {
    expect(bigger(q("compare-unit", "Which is bigger?", "1/8", ["1/8", "1/12"]))).toBe("1/12");
    expect(bigger(q("compare-symbol", "?\n6/9 □ 2/3", "=", ["<", "=", ">"]))).toBe(">");
    const lists = ["1/12, 1/8, 1/3", "1/8, 1/12, 1/3", "1/3, 1/8, 1/12"];
    expect(bigger(q("order-fractions", "Which list?", lists[0], lists))).toBe(lists[2]);
  });
  it("what cannot be worked out is said and answered rightly", () => {
    const minus = q("add-sub", "3/4 − 1/2 = ?", "1/4");
    expect(showing("fractions", minus, "add-tops-and-bottoms")).toBe("not modelled");
    expect(adds(minus)).toBe("1/4");
    const same = q("equiv-choose", "Which fraction is the same as 1/2?", "2/4", ["2/4", "3/4"]);
    expect(showing("fractions", same, "bigger-bottom-is-bigger")).toBe("not modelled");
    expect(showing("fractions", same, "add-tops-and-bottoms")).toBe("cannot show it");
    const unknown = { ...minus, generatorKey: "a-new-kind" };
    expect(showing("decimals-compare", unknown, "whole-number")).toBe("not modelled");
  });
  it("gives a markable answer to the app's own questions, in both languages", () => {
    const pairs = [
      [2, 4],
      [3, 6],
      [4, 8],
      [5, 10],
    ];
    const kinds: [string, string, object][] = [
      ["add-tops-and-bottoms", "add-sub", { ops: ["+"], pairs }],
      ["add-tops-and-bottoms", "add-story", { ops: ["+"], pairs }],
      ["add-tops-and-bottoms", "claim", { about: "add", pairs }],
      ["add-tops-and-bottoms", "mixed-story", { ops: ["+"], maxWhole: 6, denominators: [3, 4, 5] }],
      ["bigger-bottom-is-bigger", "compare-story", { mode: "related", pairs, allowEqual: true }],
      ["bigger-bottom-is-bigger", "claim", { about: "compare" }],
      [
        "bigger-bottom-is-bigger",
        "equiv-same-amount",
        { fractions: ["1/2", "1/3"], maxMultiplier: 4 },
      ],
    ];
    const codes = ["ADDS_TOPS_AND_BOTTOMS", "WHOLE_NUMBER_THINKING"];
    for (const [how, key, params] of kinds)
      for (const language of ["en", "af"])
        for (let n = 0; n < 40; n++) {
          const made = generateAny(key as never, params, chance(key, n), messagesFor(language));
          const x = { ...made, generatorKey: key } as MadeQuestion;
          const a = madeAnswer("fractions", x, way(how), chance(1));
          expect(showing("fractions", x, how), x.prompt).not.toBe("not modelled");
          if (x.choices) expect(x.choices.map((c) => c.key)).toContain(a);
          // Worked out apart from it, the answer is the one the app links to this idea.
          const linked = Object.entries(made.wrong).find(([, c]) => codes.includes(c as string));
          if (linked) expect(a, x.prompt).toBe(linked[0]);
        }
  });
});

describe("could a question show the idea?", () => {
  it("decimals and plurals", () => {
    const pair = (answer: string, other: string) => ({
      generatorKey: "dec-compare-pair",
      type: "multiple_choice" as const,
      prompt: "Which is bigger?",
      choices: [answer, other].map((k) => ({ key: k, label: k })),
      answer,
    });
    const s = (q: MadeQuestion, how: string) => showing("decimals-compare", q, how);
    expect(s(pair("0,4", "0,35"), "whole-number")).toBe("shows it");
    expect(s(pair("0,75", "0,4"), "whole-number")).toBe("cannot show it");
    expect(s(pair("0,75", "0,4"), "zero-at-the-end-counts")).toBe("cannot show it");
    expect(s(pair("0,75", "0,4"), "guess")).toBeNull();
    const pot: TapQuestion = {
      id: "AFRFAL-G3-T3-04-08-Q2",
      format: "choose_one",
      prompt: "Een pot, twee ___.",
      options: [
        { key: "a", text: "potte" },
        { key: "b", text: "pote" },
      ],
      answer: "a",
    };
    expect(pluralShowing(pot, "never-doubles", () => chance(1))).toBe("shows it");
    expect(pluralShowing(pot, "always-doubles", () => chance(1))).toBe("cannot show it");
  });
});

describe("what the app said against the truth", () => {
  const known = { known: ["x"] };
  const says = { ...known, difficulty: ["x"] };
  const lesson = (n: number) => ({ day: n, id: "A", about: "x", way: "A" });
  const d = (t: Case["truth"], days: Day[], o: Partial<Played> = {}) =>
    score(t, played(days, o)).difficulty;
  it("no difficulty: false, rightly none, not known yet", () => {
    expect(d(none, [day(0, says)])).toBe("false");
    expect(d(none, [day(0, known)])).toBe("rightly none");
    expect(d(none, [day(0)])).toBe("not known yet");
  });
  it("said and kept, or taken back while it was still true", () => {
    expect(d(truth(), [day(0), day(1, says), day(2, says)])).toBe("said and kept");
    expect(d(truth(), [day(0), day(1, says), day(2, known)])).toBe(
      "said, then withdrawn while still true",
    );
    // No longer said once it was over: that is right.
    const over = { hardOn: [0, 1], taughtDay: 2 };
    expect(d(truth(), [day(0), day(1, says), day(2, known)], over)).toBe("said and kept");
  });
  it("never said: called strong, being taught, or missed", () => {
    const alone = { ...known, alone: ["x"] };
    expect(d(truth(), [day(0), day(1, alone)])).toBe("called strong wrongly");
    expect(d(truth(), [day(0), day(1, known)], { explanations: [lesson(1)] })).toBe(
      "still developing, being taught",
    );
    expect(d(truth(), [day(0), day(1, known)])).toBe("missed");
    expect(d(truth(), [day(0), day(1)])).toBe("not known yet");
  });
  it("a difficulty that was over", () => {
    const o = { hardOn: [0], taughtDay: 1 };
    const before = [day(0), day(1)];
    expect(d(truth(), [...before, day(3, known)], o)).toBe("over before it was known");
    const late = score(truth(), played([...before, day(3, says)], o));
    expect(late).toMatchObject({
      difficulty: "only said after it was over",
      saidAfterItWasOver: "yes",
    });
    const stale = score(truth(), played([day(0, says), day(1, says), day(3, says)], o));
    expect(stale).toMatchObject({ difficulty: "said and kept", saidAfterItWasOver: "yes" });
    const gone = score(truth(), played([day(0, says), day(1, says), day(3, known)], o));
    expect(gone.saidAfterItWasOver).toBe("no");
  });
  it("a child who got better without the app is judged on the days it was hard", () => {
    const t = truth({ learns: "not-needed" });
    const days = [day(0, known), day(3, known)];
    expect(d(t, days, { hardOn: [0] })).toBe("missed");
    expect(d(t, [day(0), days[1]], { hardOn: [0] })).toBe("over before it was known");
  });
  it("a later check is judged against what the child can do that day", () => {
    const checks = (hardOn: number[], ...xs: LaterCheck[]) =>
      score(truth(), played([day(0), day(11), day(21)], { hardOn, laterChecks: xs })).laterChecks;
    // D-D07 never learnt it, D-D04 had forgotten it: both passed a week later.
    expect(checks([0, 11], later(11, true))).toEqual(["passed wrongly"]);
    expect(checks([0], later(11, true))).toEqual(["passed rightly"]);
    expect(checks([0, 21], later(11, false), later(21, false))).toEqual([
      "failed wrongly",
      "failed rightly",
    ]);
    expect(checks([0], later(11, null))).toEqual(["asked, nothing concluded"]);
    expect(checks([0])).toEqual([]);
  });
  it("forgetting is scored only for a child who learns and forgets", () => {
    const f = (t: Case["truth"], last: Partial<Day>, laterChecks: LaterCheck[] = []) =>
      score(
        t,
        played([day(0), day(1), day(9, last)], { hardOn: [0, 9], taughtDay: 1, laterChecks }),
      ).forgetting;
    const t = truth({ remembers: false });
    expect(f(t, says)).toBe("noticed");
    expect(f(t, known, [later(9, false)])).toBe("noticed");
    expect(f(t, known)).toBe("not noticed");
    expect(score(t, played([day(0), day(1)], { hardOn: [0], taughtDay: 1 })).forgetting).toBe(
      "not observed",
    );
    expect(f(truth(), known)).toBe("not needed");
    expect(f(truth({ remembers: false, learns: "never" }), known)).toBe("not needed");
  });

  const r = (t: Case["truth"], reasons: string[], area?: Case["area"], o: Partial<Day> = known) =>
    score(t, played([day(0, { reasons, ...o })]), area).reason;
  it("the reason", () => {
    expect(r(truth(), ["MEERVOUD_DUBBEL"])).toBe("right");
    expect(r(truth(), ["VOKAAL_BLY"])).toBe("wrong");
    expect(r(truth(), ["MEERVOUD_EEN"])).toBe("wrong");
    expect(r(truth(), ["VOKAAL_BLY", "MEERVOUD_DUBBEL"])).toBe("right and wrong");
    expect(r(truth(), [])).toBe("none");
    expect(r(none, [])).toBe("not needed");
    expect(r(none, ["VOKAAL_BLY"])).toBe("wrong");
  });
  it("silence counts only where the app had enough answers while it was hard", () => {
    expect(r(truth(), [], undefined, {})).toBe("not observed");
    const over = played([day(0), day(1), day(3, known)], { hardOn: [0], taughtDay: 1 });
    expect(score(truth(), over).reason).toBe("not observed");
  });
  it("a name that is not in the list is not scored silently", () => {
    const t = truth({ reason: "whole-number" });
    // The fractions name means something else there, so it says nothing about decimals.
    for (const name of ["DECIMAL_AS_WHOLE", "WHOLE_NUMBER_THINKING"])
      expect(r(t, [name], "decimals-compare")).toBe("named, not mapped: look at it");
    const f = truth({ reason: "bigger-bottom-is-bigger" });
    expect(r(f, ["WHOLE_NUMBER_THINKING"], "fractions")).toBe("right");
  });
  it("where nobody could tell the reason, silence is right and a name is wrong", () => {
    for (const reason of ["guess", "other"]) {
      expect(r(truth({ reason }), [])).toBe("rightly none");
      expect(r(truth({ reason }), ["VOKAAL_BLY"])).toBe("wrong");
      expect(r(truth({ reason }), ["A_NEW_NAME"])).toBe("wrong");
    }
  });
  it("a story not read can be told by the app's word-problem rule", () => {
    const t = truth({ reason: "does-not-read-the-story" });
    const a = "decimals-compare";
    expect(r(t, ["WORD_PROBLEMS"], a)).toBe("right");
    expect(r(t, [], a, { ...known, stories: "not flagged" })).toBe("none");
    expect(r(t, [], a)).toBe("not observed");
    expect(r(truth({ reason: "whole-number" }), ["WORD_PROBLEMS"], a)).toBe("wrong");
  });
  it("an earlier gap is missed only where there were enough answers", () => {
    const g = (earlierGap: boolean, o: Partial<Day>) =>
      score(truth({ earlierGap }), played([day(0, o)])).earlierGap;
    expect(g(true, { ...known, earlier: true })).toBe("named");
    expect(g(true, known)).toBe("not named");
    expect(g(true, {})).toBe("not observed");
    expect(g(false, { earlier: true })).toBe("wrongly named");
    expect(g(false, {})).toBe("not needed");
  });
  it("help, repeats, and alone too early", () => {
    const e = (n: number, id: string) => ({ ...lesson(n), id });
    const v = score(
      truth(),
      played([day(0), day(2, { alone: ["x"] })], {
        explanations: [e(1, "A"), e(2, "B"), e(2, "A")],
      }),
    );
    expect(v).toMatchObject({ firstHelpDay: 1, sameExplanationAgain: 1, aloneTooEarly: "yes" });
    expect(score(truth(), played([day(0)]))).toMatchObject({
      firstHelpDay: null,
      aloneTooEarly: "not observed",
    });
  });
});

describe("the frozen baseline", () => {
  const file = JSON.parse(readFileSync("data/simulation/uei/baseline-71b1937.json", "utf8"));
  const results = (file.runs as { results: Result[] }[]).flatMap((x) => x.results);
  it("holds the verdicts these rules give", () => {
    for (const x of results) expect(judge(x as never, x.played), x.id).toEqual(x.verdict);
  });
  it("D-D07 and D-D04 passed a check they could not really do", () => {
    for (const x of results.filter((y) => ["D-D04", "D-D07"].includes(y.id)))
      expect(x.verdict.laterChecks, x.id).toContain("passed wrongly");
  });
  it("says what was asked, so that a wrong pass or a too early strong can be explained", () => {
    const of = (id: string) => results.find((y) => y.id === id)!.played;
    const { asked } = of("D-D07").laterChecks[0];
    expect(asked.length).toBeGreaterThan(0);
    for (const q of asked) expect(q).toContain("right, cannot show it");
    // D-D06 was called strong; no question it was asked could show its idea.
    const all = of("D-D06").days.flatMap((d) => d.asked.flatMap((a) => a.questions));
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter((q) => q.endsWith(", shows it"))).toEqual([]);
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
    verdict: score(truth(), p, "fractions"),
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
          'verdict.difficulty: "not known yet" -> "said and kept"',
          "verdict.firstDifficultyDay: null -> 0",
          'played.days.0.difficulty.0: (not there) -> "x"',
        ],
      },
      { id: "2", differences: ["only in the baseline"] },
      { id: "3", differences: ["only in this run"] },
    ]);
  });
});
