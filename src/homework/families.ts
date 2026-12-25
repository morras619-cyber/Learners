/**
 * Homework Helper (LE6.07), step 2: the kinds of typed sums we can help with, and for which
 * grade. A kind is offered only from the first grade whose own curriculum links already teach it
 * (data/curriculum/gradeN_maths_question_templates.json); families.test.ts checks every number
 * here against those files, so nothing about the curriculum is invented here.
 *
 * "supported" means: the sum is worked out exactly by code, there is existing teaching for it,
 * and an answer can be marked exactly. Everything here is a draft until a teacher has reviewed it.
 */
import type { TemplateKey } from "@/practice/templates";
import { improper } from "@/diagnosis/fractions";
import type { Sum } from "./read";

export const REGISTRY_VERSION = "hw-1";

type Params = Record<string, unknown>;
const has = (key: string, value: unknown) => (p: Params) =>
  Array.isArray(p[key]) && (p[key] as unknown[]).includes(value);
const always = () => true;

export type Family =
  | "add"
  | "subtract"
  | "multiply"
  | "divide"
  | "divide-remainder"
  | "fraction-add-same"
  | "fraction-subtract-same"
  | "fraction-related"
  | "fraction-any"
  | "fraction-multiply"
  | "fraction-of"
  | "percent-of"
  | "decimal-add"
  | "decimal-multiply";

/** From which grade, and which existing question kinds teach it (with their settings). */
export const FAMILIES: Record<
  Family,
  {
    fromGrade: number;
    taughtBy: { key: TemplateKey; when: (params: Params) => boolean }[];
  }
> = {
  add: {
    fromGrade: 1,
    taughtBy: [
      { key: "add-subtract-within", when: has("ops", "+") },
      { key: "add", when: always },
    ],
  },
  subtract: {
    fromGrade: 1,
    taughtBy: [
      { key: "add-subtract-within", when: has("ops", "−") },
      { key: "subtract", when: always },
    ],
  },
  multiply: {
    fromGrade: 2,
    taughtBy: [
      { key: "times-table", when: always },
      { key: "multiply", when: always },
    ],
  },
  divide: {
    fromGrade: 3,
    taughtBy: [
      { key: "times-table", when: (p) => p.divide === true },
      { key: "divide", when: always },
    ],
  },
  "divide-remainder": { fromGrade: 4, taughtBy: [{ key: "divide-remainder", when: always }] },
  "fraction-add-same": {
    fromGrade: 4,
    taughtBy: [
      { key: "add-fractions", when: always },
      { key: "add-subtract-fractions", when: has("ops", "+") },
    ],
  },
  "fraction-subtract-same": {
    fromGrade: 5,
    taughtBy: [{ key: "add-subtract-fractions", when: has("ops", "−") }],
  },
  "fraction-related": {
    fromGrade: 6,
    taughtBy: [
      { key: "add-subtract-fractions", when: (p) => p.mode === "related" || p.mode === "any" },
    ],
  },
  "fraction-any": {
    fromGrade: 7,
    taughtBy: [{ key: "add-subtract-fractions", when: (p) => p.mode === "any" }],
  },
  "fraction-multiply": { fromGrade: 7, taughtBy: [{ key: "multiply-fractions", when: always }] },
  // Grade 3 learns this in words and pictures only, never with fraction symbols (CAPS FP p9).
  "fraction-of": {
    fromGrade: 4,
    taughtBy: [{ key: "fraction-of", when: (p) => p.words !== true }],
  },
  "percent-of": { fromGrade: 6, taughtBy: [{ key: "percent-of", when: always }] },
  "decimal-add": {
    fromGrade: 6,
    taughtBy: [{ key: "decimal-calc", when: (p) => has("ops", "+")(p) || has("ops", "−")(p) }],
  },
  "decimal-multiply": {
    fromGrade: 7,
    taughtBy: [{ key: "decimal-calc", when: has("ops", "×whole") }],
  },
};

/**
 * Grades 1 to 3: the largest number either official document allows in the year (sources in
 * src/practice/maths/grade-range-guards.test.ts), and the times tables the grade learns.
 */
export const YOUNG_LIMIT: Record<number, number> = { 1: 100, 2: 200, 3: 1000 };
export const YOUNG_TABLES: Record<number, number[]> = { 2: [2, 3, 4, 5], 3: [2, 3, 4, 5, 10] };

export type Support =
  { ok: true; family: Family } | { ok: false; why: "later_grade" | "too_big" | "not_yet" };

function familyOf(sum: Sum): Family | "too_big" | "not_yet" {
  switch (sum.kind) {
    case "add":
    case "subtract":
      return sum.kind;
    case "multiply":
      // The drawing breaks both numbers up by place value; past this it stops being help.
      return sum.a > 9999 || sum.b > 9999 || Math.min(sum.a, sum.b) > 999 ? "too_big" : "multiply";
    case "divide":
      if (sum.a === 0) return "not_yet";
      if (sum.a > 9999 || sum.b > 999) return "too_big";
      return sum.a % sum.b === 0 ? "divide" : "divide-remainder";
    case "fraction-add":
    case "fraction-subtract": {
      const [d1, d2] = [sum.a.d, sum.b.d];
      if (sum.a.n === 0 || sum.b.n === 0) return "not_yet"; // a whole number and a fraction
      if (improper(sum.a).n / d1 === improper(sum.b).n / d2 && sum.kind === "fraction-subtract")
        return "not_yet"; // the answer is 0
      if (d1 > 12 || d2 > 12) return "not_yet";
      if (d1 === d2)
        return sum.kind === "fraction-add" ? "fraction-add-same" : "fraction-subtract-same";
      return d1 % d2 === 0 || d2 % d1 === 0 ? "fraction-related" : "fraction-any";
    }
    case "fraction-multiply":
      // Mixed numbers times something is not in our teaching yet.
      if ((sum.a.w > 0 && sum.a.n > 0) || (sum.b.w > 0 && sum.b.n > 0)) return "not_yet";
      return sum.a.d > 12 || sum.b.d > 12 ? "not_yet" : "fraction-multiply";
    case "fraction-of":
      // Only amounts that share out exactly: the other kind has a fraction answer.
      return sum.whole % sum.d === 0 && sum.d <= 100 ? "fraction-of" : "not_yet";
    case "percent-of":
      return (sum.whole * sum.percent) % 100 === 0 ? "percent-of" : "not_yet";
    case "decimal-add":
    case "decimal-subtract":
      return "decimal-add";
    case "decimal-multiply":
      // One decimal and one single-digit whole number.
      return (sum.a.places === 0 && sum.a.units <= 9) || (sum.b.places === 0 && sum.b.units <= 9)
        ? "decimal-multiply"
        : "not_yet";
  }
}

/** Can we help this grade with this sum? */
export function support(sum: Sum, grade: number): Support {
  const family = familyOf(sum);
  if (family === "too_big" || family === "not_yet") return { ok: false, why: family };
  if (FAMILIES[family].fromGrade > grade) return { ok: false, why: "later_grade" };
  const limit = YOUNG_LIMIT[grade];
  if (limit !== undefined && "whole" in sum === false && "a" in sum && typeof sum.a === "number") {
    const { a, b } = sum as { a: number; b: number };
    const biggest = sum.kind === "add" ? a + b : sum.kind === "multiply" ? a * b : Math.max(a, b);
    if (biggest > limit) return { ok: false, why: "later_grade" };
    const tables = YOUNG_TABLES[grade] ?? [];
    if (
      sum.kind === "multiply" &&
      !((tables.includes(a) && b <= 10) || (tables.includes(b) && a <= 10))
    )
      return { ok: false, why: "later_grade" };
    if (sum.kind === "divide" && !(tables.includes(b) && a / b <= 10))
      return { ok: false, why: "later_grade" };
  }
  return { ok: true, family };
}
