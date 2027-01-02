/**
 * Which kinds may be asked alone (skill-kinds.ts). The maths kinds are held against the lessons that
 * are really made for every setting of the curriculum, at every level, in both languages.
 */
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetConfigForTests } from "@/lib/config";
import { HOW_TO_KINDS } from "./how-to";
import { lessons, plain, ROWS } from "./how-to/test-lessons";
import { ofTwo } from "./one-of-two";
import {
  ALLOWED_KINDS,
  kindIn,
  skillName,
  skillSubjects,
  stepIsOn,
  taughtSkill,
} from "./skill-kinds";

const maths = (kind: string, params: unknown) => skillName("MATH", kind, { params });
const ALLOWED = Object.keys(ALLOWED_KINDS.MATH);

/** What a lesson does, without its numbers, names and pictures. */
const NAMES = /\b(Kagiso|Pieter|Lerato|Johan|Thandi|Zanele|Sipho|Ayesha)\b/g;
const task = (prompt: string) =>
  plain(prompt)
    .replace(/["“][^"”]*["”]/g, "Q")
    .replace(/\p{Extended_Pictographic}️?/gu, "E")
    .replace(NAMES, "P")
    .replace(/\d+(?: \d{3})*(?:,\d+)?/g, "N")
    .replace(/N(, N)+/g, "N")
    .replace(/(E )+E/g, "E");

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

/**
 * The line a lesson ends with ("Now you. ...") is not the same in every lesson of these skills: why
 * it is one skill all the same. The lines themselves are in the file beside it, so that a new one has
 * to be read before it can pass. No teacher has judged them (open question 621).
 */
const SAME_END: Record<string, string> = {
  "order-numbers": "look for the next one each time; counting up where the numbers are small",
  "compare-symbol": "which is more: in rows, on the number line or by place, as the numbers grow",
  "expand-number": "which part is missing: with tens and ones, or with hundreds too",
  "round-off": "which end is nearer; a number that is an end itself stays",
  add: "the same sum: by parts, by jumps or under each other, as the numbers ask",
  subtract: "the same sum: by parts, by jumps, up from the smaller or under each other",
  "missing-addend": "the whole less the part that is known, drawn or as a distance",
  multiply: "break up and add; whole tens are the easy part of the same way",
  divide: "take out groups, ten groups at a time where the number is big enough",
  "equivalent-fraction#numbers": "grow the other number as many times, top or bottom",
  "area-count": "rows times squares in a row; what sticks out is added",
  "surface-area": "all the faces together; of a cube they are all equal",
  "time-interval": "first to the full hour or full hours first, then the minutes",
  "count-objects#one by one": "counts every one; above ten from a full ten",
  "number-names#toNumber": "reads the word from its biggest part, which longer words have more of",
  "missing-number#+": "the whole less the part that is known, drawn or as a distance",
  "read-clock#minutes": "the same two hands; past the half hour the short one needs care",
};
type Ends = Record<string, Record<string, string[]>>;
const ENDS = JSON.parse(
  readFileSync("src/practice/__fixtures__/skill-lesson-ends.json", "utf8"),
) as Ends;

/** Per skill and language: the different lines its lessons end with, without the numbers. */
function endsOf(kind: string): Ends {
  const out: Record<string, Record<string, Set<string>>> = {};
  for (const { row, lang, lesson } of lessons(kind, 12)) {
    const skill = taughtSkill("MATH", kind, row.params, plain(lesson.prompt));
    if (skill) ((out[skill] ??= {})[lang] ??= new Set()).add(task(lesson.steps.at(-1)!.say));
  }
  const asList = (x: Record<string, Set<string>>) =>
    Object.fromEntries(Object.entries(x).map(([lang, lines]) => [lang, [...lines].sort()]));
  return Object.fromEntries(
    Object.entries(out).flatMap(([skill, x]) =>
      Object.values(x).some((lines) => lines.size > 1) ? [[skill, asList(x)]] : [],
    ),
  );
}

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
  it.each(["word-problem", "number-neighbours", "add-subtract-within", "lcm-hcf", "squares-cubes"])(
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
  it("the tables are not the same skill as bigger numbers, in one topic", () => {
    const sums = ROWS.filter((r) => r.templateKey === "multiply" && r.grade === 4);
    expect(sums.map((r) => maths("multiply", r.params))).toEqual([
      "multiply#tables",
      "multiply",
      "multiply",
    ]);
  });
  it("the lesson of the tables never counts as the lesson about bigger numbers", () => {
    const params = { a: { min: 10, max: 99 }, b: { min: 2, max: 9 } };
    expect(taughtSkill("MATH", "multiply", params, "5 × 4 = □")).toBe("multiply#tables");
    expect(taughtSkill("MATH", "multiply", params, "32 × 4 = □")).toBe("multiply");
    // 1 000 is written with a space.
    expect(taughtSkill("MATH", "multiply", params, "1\u00a0000 × 4 = □")).toBe("multiply");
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
    for (const { row, lang, lesson } of lessons(kind, 12)) {
      const skill = maths(kind, row.params);
      if (!skill) continue;
      const key = `${lang} ${skill}`;
      tasks.set(key, (tasks.get(key) ?? new Set()).add(task(lesson.prompt)));
    }
    expect(tasks.size).toBeGreaterThan(0);
    const ends = endsOf(kind);
    for (const skill of Object.keys(ends)) expect(Object.keys(SAME_END)).toContain(skill);
    const known = Object.entries(ENDS).filter(([skill]) => kindIn(skill) === kind);
    expect(ends).toEqual(Object.fromEntries(known));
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
    expect(Object.keys(ENDS).sort()).toEqual(Object.keys(SAME_END).sort());
    for (const kind of Object.keys(SAME_WORK)) {
      const seen = new Map<string, Set<string>>();
      for (const { row, lang, lesson } of lessons(kind, 12)) {
        const key = `${lang} ${maths(kind, row.params)}`;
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
    const names = ROWS.map((r) => maths(r.templateKey, r.params)).filter((n) => n !== null);
    expect([...new Set(names)].sort()).toMatchInlineSnapshot(`
      [
        "add",
        "add-fractions",
        "add-zero",
        "area-count",
        "calendar#daysLater",
        "compare-collections#same",
        "compare-symbol",
        "convert-decimal-units#kg-g",
        "count-objects#one by one",
        "count-sides#sides",
        "data-summary#mode",
        "data-summary#range",
        "decimal-calc#round",
        "decimal-calc#×10",
        "decimal-place-value",
        "divide",
        "divide-remainder",
        "equivalent-fraction#numbers",
        "equivalent-fraction#words",
        "expand-number",
        "factor-of",
        "fraction-decimal-percent#fp",
        "missing-addend",
        "missing-number#+",
        "money#altogether",
        "multiple-of",
        "multiply",
        "multiply#tables",
        "name-fraction",
        "name-lines#ends",
        "number-names#toNumber",
        "number-pattern#difference",
        "number-properties#distributive",
        "number-properties#one",
        "order-numbers",
        "percent-of#part",
        "perimeter",
        "pie-chart",
        "place-value",
        "prime-factors",
        "ratio-rate#rate",
        "read-clock#minutes",
        "read-pictograph#value",
        "round-off",
        "shape-pattern",
        "share-equally",
        "simple-interest",
        "simplify-fraction",
        "solid-properties#faces",
        "subtract",
        "surface-area",
        "symmetry",
        "table-rule#next",
        "time-interval",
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
