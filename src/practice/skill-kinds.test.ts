/**
 * Which kinds may be asked alone (skill-kinds.ts). The maths kinds are held against the lessons that
 * are really made for every setting of the curriculum, at every level, in both languages.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetConfigForTests } from "@/lib/config";
import { HOW_TO_KINDS } from "./how-to";
import { lessons, ROWS } from "./how-to/test-lessons";
import { ofTwo } from "./one-of-two";
import {
  ALLOWED_KINDS,
  hasMethods,
  kindIn,
  skillName,
  skillSubjects,
  stepIsOn,
  taughtSkill,
} from "./skill-kinds";
import { METHODS, withoutNumbers } from "./skill-methods";

const maths = (kind: string, params: unknown) => skillName("MATH", kind, { params });
const named = (
  kind: string,
  params: unknown,
  lesson: Parameters<typeof taughtSkill>[3]["lesson"],
  own: { prompt: string; answer: string | number },
) => taughtSkill("MATH", kind, params, { lesson, own: { ...own, answer: String(own.answer) } });
const ALLOWED = Object.keys(ALLOWED_KINDS.MATH);

/** What a lesson does, without its numbers, names and pictures. */
const task = (prompt: string) => withoutNumbers(prompt);

/**
 * The example is worded in more than one way, while the steps are the same work: why, per kind. Read
 * in full against the lessons, 2 January 2027; no teacher has judged it.
 */
const SAME_WORK: Record<string, string> = {
  "order-numbers": "finds the smallest and the biggest first, whichever way the list must go",
  "expand-number": "splits the whole number into all its parts, whichever part is missing",
  "missing-number": "the whole less the part that is known; the box may stand first or second",
  "equivalent-fraction": "how many times did it grow, then the same for top or bottom",
  "share-equally": "pizzas or pancakes",
  perimeter: "adds every side once round, whatever the shape is",
  volume: "layers of cubes, with or without cm",
  "time-passed": "counts full rounds of the clock, whatever the hours are",
  "solid-properties": "counts the same thing on another solid",
  calendar: "goes on from today day by day, whichever day it is",
  "decimal-calc": "looks at the next digit, for one place or more",
  "read-pictograph": "counts the pictures of one row, whichever row it is",
};

describe("what may be asked alone", () => {
  it("is a list for maths only: no other subject has the step", () => {
    expect(skillSubjects()).toEqual(["MATH"]);
    for (const s of ["ENGHL", "ENGFAL", "AFRHL", "AFRFAL", "LS", "NS", "NST", "SSG", "EMS"])
      expect(skillName(s, "multiply", {}), s).toBeNull();
  });
  it("a new kind, or one that nobody has read, is not allowed", () => {
    for (const kind of ["a-kind-of-next-year", "toString", "constructor", "clue", "drawn grid"])
      expect(maths(kind, {}), kind).toBeNull();
    expect(skillName("constructor", "multiply", {})).toBeNull();
  });
  it.each(["word-problem", "measure-story", "position", "lcm-hcf", "squares-cubes"])(
    "%s mixes tasks in every setting: never asked alone",
    (kind) => {
      const rows = ROWS.filter((r) => r.templateKey === kind);
      expect(rows.length).toBeGreaterThan(0);
      for (const r of rows) expect(maths(kind, r.params)).toBeNull();
    },
  );
  it("a setting that mixes tasks has no skill; one that asks a single task has its name", () => {
    expect(maths("data-summary", { stats: ["mean", "median"] })).toBeNull();
    expect(maths("data-summary", { stats: ["range"] })).toBe("data-summary#range");
    expect(maths("fraction-decimal-percent", { pairs: ["fd", "df"] })).toBeNull();
    expect(maths("fraction-decimal-percent", { pairs: ["fp"] })).toBe(
      "fraction-decimal-percent#fp",
    );
    expect(maths("ratio-rate", { kinds: ["share", "rate"] })).toBeNull();
    expect(maths("decimal-calc", { ops: ["+", "−"] })).toBeNull();
    expect(maths("decimal-calc", { ops: ["×whole"] })).toBeNull();
    expect(maths("solid-properties", { ask: ["faces", "edges", "vertices"] })).toBeNull();
    expect(maths("times-table", { divide: true })).toBeNull();
    expect(maths("times-table", {})).toBeNull();
    expect(kindIn(maths("times-table", { divide: false })!)).toBe("times-table");
  });
  /** The skill of a lesson that ends with this line, about this question. */
  const ending = (kind: string, say: string, prompt: string, answer: string, params = {}) =>
    taughtSkill("MATH", kind, params, { lesson: { steps: [{ say }] }, own: { prompt, answer } });
  it("one setting, several ways of working: the way is part of the name", () => {
    const names = (kind: string, prompt: string, answer: string) =>
      METHODS[kind].map((m) => {
        const [en, af] = [m.en, m.af].map((say) => ending(kind, say, prompt, answer));
        expect(en, m.en).toBe(af);
        return en;
      });
    // A short cut for 10 × 27 or 40 × 6 does not teach the rest; an unknown line is never guessed.
    expect(names("multiply", "2 × 3 = □", "6")).toEqual([
      "multiply#break up",
      "multiply#tables",
      null,
      null,
      null,
    ]);
    expect(names("surface-area", "", "24")).toEqual(["surface-area", null]);
    expect(new Set(names("compare-symbol", "", "<"))).toEqual(
      new Set(["compare-symbol#count", "compare-symbol#tens and ones", "compare-symbol#digits"]),
    );
    expect(ending("multiply", "Now you. Something new.", "2 × 3 = □", "6")).toBeNull();
  });
  it("more or less, adding or taking away, a number or words: also part of the name", () => {
    const jump = METHODS["count-on"][0].en;
    const on = (prompt: string, answer: string) => ending("count-on", jump, prompt, answer);
    expect(on("Count on in 5s.\n9 315, 9 320, 9 325, ___", "9330")).toBe("count-on#up");
    expect(on("Tel agteruit in 50'e.\n1 000, 950, 900, ___", "850")).toBe("count-on#down");
    const jumps = METHODS["number-neighbours"][0].en;
    const near = (answer: string) =>
      ending("number-neighbours", jumps, "What is 2 more than 5?", answer);
    expect([near("7"), near("3")]).toEqual([
      "number-neighbours#up, jumps",
      "number-neighbours#down, jumps",
    ]);
    const sum = (prompt: string) => ending("add-subtract-within", jumps, prompt, "2");
    expect(sum("1 + 1 = □")).toBe("add-subtract-within#+, jumps");
    expect(sum("3 − 1 = □")).toBe("add-subtract-within#−, jumps");
    expect(sum("no sign")).toBeNull();
    const [tens] = METHODS["number-names"];
    expect(ending("number-names", tens.en, "", "25")).toBe("number-names#number, tens first");
    expect(ending("number-names", tens.en, "", "six")).toBe("number-names#words, tens first");
  });
  it.each(["circle-part", "name-solid", "name-shape", "angle-type"])(
    "%s: a lesson on one name does not teach the others, so it has no check",
    (kind) => {
      const rows = ROWS.filter((r) => r.templateKey === kind);
      expect(rows.length).toBeGreaterThan(0);
      for (const r of rows) expect(maths(kind, r.params)).toBeNull();
    },
  );
  it("a table with a far column asks the next one at the easier levels: no skill", () => {
    const rows = ROWS.filter((r) => r.templateKey === "table-rule");
    const far = rows.filter((r) => (r.params as { farTerm: boolean }).farTerm);
    expect(far.length).toBeGreaterThan(0);
    for (const r of rows)
      expect(maths("table-rule", r.params)).toBe(far.includes(r) ? null : "table-rule#next");
  });
  it.each([
    "odd-even",
    "prime-composite",
    "decimal-compare",
    "compare-measures",
    "integers",
    "name-lines",
  ])("%s with only two answers has no check", (kind) => {
    const two = new Set<string>();
    for (const { own, row } of lessons(kind, 4, ["en"]))
      if (own.type === "multiple_choice" && ofTwo(own)) two.add(JSON.stringify(row.params));
    expect(two.size).toBeGreaterThan(0);
    for (const params of two) expect(maths(kind, JSON.parse(params))).toBeNull();
  });
  it("only kinds with a written lesson that the curriculum really asks", () => {
    for (const kind of ALLOWED) {
      expect(HOW_TO_KINDS, kind).toContain(kind);
      const named = ROWS.some((r) => r.templateKey === kind && maths(kind, r.params));
      expect(named, kind).toBe(true);
    }
  });
});

describe("the same skill only if the same lesson answers both", () => {
  it.each(ALLOWED)("%s", (kind) => {
    const tasks = new Map<string, Set<string>>();
    for (const { row, lang, lesson, own } of lessons(kind, 12)) {
      const skill = named(kind, row.params, lesson, own);
      if (!skill) continue;
      const key = `${lang} ${skill}`;
      tasks.set(key, (tasks.get(key) ?? new Set()).add(task(lesson.prompt)));
    }
    expect(tasks.size).toBeGreaterThan(0);
    const mixed = [...tasks].filter(([, t]) => t.size > 1);
    if (Object.hasOwn(SAME_WORK, kind)) return;
    expect(mixed.map(([name, t]) => [name, ...t])).toEqual([]);
  });
  it("no allowed question offers only two answers", () => {
    for (const kind of ALLOWED)
      for (const { own, row } of lessons(kind, 12, ["en"]))
        if (maths(kind, row.params) && own.type === "multiple_choice")
          expect(ofTwo(own), `${kind}: ${own.prompt}`).toBe(false);
  });
  it("every reason is still needed", () => {
    for (const kind of Object.keys(SAME_WORK)) {
      const seen = new Map<string, Set<string>>();
      for (const { row, lang, lesson, own } of lessons(kind, 12)) {
        const key = `${lang} ${named(kind, row.params, lesson, own)}`;
        seen.set(key, (seen.get(key) ?? new Set()).add(task(lesson.prompt)));
      }
      expect(
        [...seen.values()].some((t) => t.size > 1),
        kind,
      ).toBe(true);
    }
  });
});

describe("the stored names stay as they are", () => {
  it("maths: a name in a child's round is never changed or used for another task", () => {
    // A kind that is named sum by sum: skill-asked.test.ts.
    const names = ROWS.filter((r) => !hasMethods("MATH", r.templateKey)).flatMap(
      (r) => maths(r.templateKey, r.params) ?? [],
    );
    expect([...new Set(names)].sort()).toMatchInlineSnapshot(`
      [
        "add-fractions",
        "add-zero",
        "calendar#daysLater",
        "compare-collections#same",
        "convert-decimal-units#kg-g",
        "count-sides#sides",
        "data-summary#mode",
        "data-summary#range",
        "decimal-calc#round",
        "decimal-calc#×10",
        "decimal-place-value",
        "divide-remainder",
        "factor-of",
        "fraction-decimal-percent#fp",
        "money#altogether",
        "multiple-of",
        "name-fraction",
        "name-lines#ends",
        "number-pattern#difference",
        "number-properties#distributive",
        "number-properties#one",
        "percent-of#part",
        "perimeter",
        "pie-chart",
        "place-value",
        "prime-factors",
        "ratio-rate#rate",
        "read-pictograph#value",
        "shape-pattern",
        "share-equally",
        "simple-interest",
        "simplify-fraction",
        "solid-properties#faces",
        "symmetry",
        "table-rule#next",
        "time-passed",
        "time-units#week-day",
        "times-table#times",
        "transformation",
        "volume",
      ]
    `);
  });
});

describe("the switch", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    resetConfigForTests();
  });
  it.each([
    ["SKILL_STEP", false],
    ["INTELLIGENT_HOME", false],
    ["ALLOW_DRAFT_CONTENT", false],
    ["", true],
  ])("off without %s", (off, on) => {
    for (const key of ["SKILL_STEP", "INTELLIGENT_HOME", "TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT"])
      vi.stubEnv(key, String(key !== off));
    resetConfigForTests();
    expect(stepIsOn("MATH")).toBe(on);
    expect(stepIsOn("ENGFAL")).toBe(false);
  });
});
