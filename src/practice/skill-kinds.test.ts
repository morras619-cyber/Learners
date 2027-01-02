/**
 * Which kinds may be asked alone (skill-kinds.ts). The maths kinds are held against the lessons that
 * are really made for every setting of the curriculum, at every level, in both languages.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetConfigForTests } from "@/lib/config";
import { HOW_TO_KINDS } from "./how-to";
import { lessons, plain, ROWS } from "./how-to/test-lessons";
import { ALLOWED_KINDS, kindIn, skillName, skillSubjects, stepIsOn } from "./skill-kinds";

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
  "name-shape": "counts the sides and compares their lengths, whatever the name is",
  volume: "layers of cubes, with or without cm",
  "angle-type": "holds a square corner against the angle, drawn or in degrees",
  "time-passed": "counts full rounds of the clock, whatever the hours are",
  "solid-properties": "counts the same thing on another solid",
  calendar: "goes on from today day by day, whichever day it is",
  "decimal-calc": "looks at the next digit, for one place or more",
  integers: "the further right on the line the bigger, with or without a minus",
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
    const mixed = [...tasks].filter(([, t]) => t.size > 1);
    if (Object.hasOwn(SAME_WORK, kind)) return;
    expect(mixed.map(([name, t]) => [name, ...t])).toEqual([]);
  });
  it("every reason is still needed", () => {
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
        "angle-type",
        "area-count",
        "calendar#daysLater",
        "circle-part",
        "compare-collections#same",
        "compare-measures#kg-g",
        "compare-measures#l-ml",
        "compare-symbol",
        "convert-decimal-units#kg-g",
        "count-objects#one by one",
        "count-sides#sides",
        "data-summary#mode",
        "data-summary#range",
        "decimal-calc#round",
        "decimal-calc#×10",
        "decimal-compare",
        "decimal-place-value",
        "divide",
        "divide-remainder",
        "equivalent-fraction#numbers",
        "equivalent-fraction#words",
        "expand-number",
        "factor-of",
        "fraction-decimal-percent#fp",
        "integers#compare",
        "missing-addend",
        "missing-number#+",
        "money#altogether",
        "multiple-of",
        "multiply",
        "name-fraction",
        "name-lines#ends",
        "name-lines#pairs",
        "name-shape",
        "name-solid",
        "number-names#toNumber",
        "number-pattern#difference",
        "number-properties#distributive",
        "number-properties#one",
        "odd-even",
        "order-numbers",
        "percent-of#part",
        "perimeter",
        "pie-chart",
        "place-value",
        "prime-composite",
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
        "table-rule#times",
        "table-rule#times and add",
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
