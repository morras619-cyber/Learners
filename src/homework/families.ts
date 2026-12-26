/**
 * Homework Helper (LE6.07), step 2: the kinds of typed sums we can help with, and for which
 * grade. A kind is offered only from the first grade whose own curriculum links already teach it
 * (data/curriculum/gradeN_maths_question_templates.json); homework.test.ts checks every number
 * here against those files, so nothing about the curriculum is invented here.
 *
 * "supported" means: the sum is worked out exactly by code, there is existing teaching for it,
 * and an answer can be marked exactly. Everything here is a draft until a teacher has reviewed it.
 */
import type { TemplateKey } from "@/practice/templates";
import { improper } from "@/diagnosis/fractions";
import { solve, type Exact } from "./help";
import { isMore, STORY, UNITS, type Amount, type More } from "./kinds";
import type { Sum } from "./read";

export const REGISTRY_VERSION = "hw-3";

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
  | "decimal-multiply"
  // hw-2 (kinds.ts)
  | "decimal-times-ten"
  | "decimal-times-decimal"
  | "decimal-divide"
  | "steps"
  | "missing-add"
  | "missing-take"
  | "missing-times"
  | "missing-divide"
  | "equivalent"
  | "compare-whole"
  | "compare-fractions"
  | "compare-decimals"
  | "square-cube"
  | "power"
  | "root"
  | "integer"
  | "round"
  | "round-decimal"
  | "simplify"
  | "units"
  | "units-decimal"
  | "time-weeks"
  | "time-units"
  | "perimeter"
  | "area"
  | "area-triangle"
  | "volume"
  | "hcf-lcm"
  | "story-join"
  | "story-take"
  | "story-more"
  | "story-groups"
  | "story-share"
  | "story-pack";

/** Grades 1 and 2 write × and ÷ stories without the sign (CAPS FP): those are not this kind. */
const storyWith = (op: string) => (p: Params) =>
  has("ops", op)(p) &&
  !(p.noSigns === "times-divide" && (op === "×" || op === "÷")) &&
  !(p.noSigns === "divide" && op === "÷");

/**
 * From which grade, and which existing question kinds teach it (with their settings).
 * `caps`: the app's own links teach it only from `links`, but the Foundation Phase curriculum
 * (CAPS FP Mathematics Gr 1-3, 2011, printed page) has it earlier; homework is helped from there.
 */
export const FAMILIES: Record<
  Family,
  {
    fromGrade: number;
    caps?: { links: number; page: number };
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
  "decimal-times-ten": {
    fromGrade: 6,
    taughtBy: [{ key: "decimal-calc", when: has("ops", "×10") }],
  },
  "decimal-times-decimal": {
    fromGrade: 7,
    taughtBy: [{ key: "decimal-calc", when: has("ops", "×decimal") }],
  },
  "decimal-divide": {
    fromGrade: 7,
    taughtBy: [
      { key: "decimal-calc", when: (p) => has("ops", "÷whole")(p) || has("ops", "÷10")(p) },
    ],
  },
  steps: { fromGrade: 6, taughtBy: [{ key: "order-of-operations", when: always }] },
  "missing-add": { fromGrade: 1, taughtBy: [{ key: "missing-number", when: has("ops", "+") }] },
  // CAPS FP p.22: "Use appropriate symbols", with □, for + and − from Grade 1, × 2 and ÷ 3.
  "missing-take": {
    fromGrade: 1,
    caps: { links: 4, page: 22 },
    taughtBy: [{ key: "missing-number", when: has("ops", "−") }],
  },
  "missing-times": {
    fromGrade: 2,
    caps: { links: 4, page: 22 },
    taughtBy: [{ key: "missing-number", when: has("ops", "×") }],
  },
  "missing-divide": {
    fromGrade: 3,
    caps: { links: 4, page: 22 },
    taughtBy: [{ key: "missing-number", when: has("ops", "÷") }],
  },
  // Grade 3 learns equal fractions in words only ("one half = 2 quarters").
  equivalent: {
    fromGrade: 4,
    taughtBy: [{ key: "equivalent-fraction", when: (p) => p.words !== true }],
  },
  // Grades 1 and 2 compare in words, not with < and >.
  "compare-whole": {
    fromGrade: 3,
    taughtBy: [{ key: "compare-symbol", when: (p) => p.words !== true }],
  },
  "compare-fractions": { fromGrade: 4, taughtBy: [{ key: "compare-fractions", when: always }] },
  "compare-decimals": { fromGrade: 6, taughtBy: [{ key: "decimal-compare", when: always }] },
  "square-cube": { fromGrade: 7, taughtBy: [{ key: "squares-cubes", when: always }] },
  power: { fromGrade: 7, taughtBy: [{ key: "exponents", when: always }] },
  root: { fromGrade: 7, taughtBy: [{ key: "squares-cubes", when: has("kinds", "sqrt") }] },
  integer: { fromGrade: 7, taughtBy: [{ key: "integers", when: has("ops", "+") }] },
  round: { fromGrade: 4, taughtBy: [{ key: "round-off", when: always }] },
  "round-decimal": { fromGrade: 7, taughtBy: [{ key: "decimal-calc", when: has("ops", "round") }] },
  simplify: { fromGrade: 7, taughtBy: [{ key: "simplify-fraction", when: always }] },
  units: { fromGrade: 4, taughtBy: [{ key: "convert-units", when: always }] },
  "units-decimal": { fromGrade: 6, taughtBy: [{ key: "convert-decimal-units", when: always }] },
  "time-weeks": { fromGrade: 3, taughtBy: [{ key: "time-units", when: has("pairs", "week-day") }] },
  "time-units": { fromGrade: 4, taughtBy: [{ key: "time-units", when: has("pairs", "h-min") }] },
  perimeter: { fromGrade: 4, taughtBy: [{ key: "perimeter", when: always }] },
  area: { fromGrade: 6, taughtBy: [{ key: "area-formula", when: has("shapes", "rectangle") }] },
  "area-triangle": {
    fromGrade: 7,
    taughtBy: [{ key: "area-formula", when: has("shapes", "triangle") }],
  },
  volume: { fromGrade: 6, taughtBy: [{ key: "volume", when: (p) => p.cubes === false }] },
  "hcf-lcm": { fromGrade: 7, taughtBy: [{ key: "lcm-hcf", when: always }] },
  "story-join": { fromGrade: 1, taughtBy: [{ key: "word-problem", when: storyWith("+") }] },
  "story-take": { fromGrade: 1, taughtBy: [{ key: "word-problem", when: storyWith("−") }] },
  // "How many more?" is a Grade 1 word sum in CAPS FP (Compare, p.105); the app's own links ask it
  // from a picture graph first.
  "story-more": {
    fromGrade: 1,
    caps: { links: 2, page: 105 },
    taughtBy: [
      { key: "read-pictograph", when: has("asks", "difference") },
      { key: "read-bar-graph", when: has("asks", "difference") },
    ],
  },
  "story-groups": { fromGrade: 2, taughtBy: [{ key: "word-problem", when: storyWith("×") }] },
  "story-share": { fromGrade: 3, taughtBy: [{ key: "word-problem", when: storyWith("÷") }] },
  "story-pack": { fromGrade: 3, taughtBy: [{ key: "word-problem", when: storyWith("÷") }] },
};

/**
 * LE6.12: the check-up and journey skills whose own lesson teaches this kind of sum, with the
 * biggest number the lesson is about. child.ts offers one only when the child's plan has that
 * lesson as the next step and the Brain does not rest the topic.
 */
export const LESSON_SKILLS: Partial<
  Record<Family, { grade: number; skill: string; upTo?: number }[]>
> = {
  add: [
    { grade: 1, skill: "ADD1-TO5", upTo: 5 },
    { grade: 2, skill: "ADD2-TO20", upTo: 20 },
    { grade: 4, skill: "ADD4-4DIGIT" },
    { grade: 6, skill: "ADD6-6DIGIT" },
  ],
  subtract: [
    { grade: 1, skill: "ADD1-TO5", upTo: 5 },
    { grade: 2, skill: "ADD2-TO20", upTo: 20 },
    { grade: 4, skill: "ADD4-4DIGIT" },
    { grade: 6, skill: "ADD6-6DIGIT" },
  ],
  multiply: [
    { grade: 3, skill: "MUL3-TABLES" },
    { grade: 5, skill: "MUL5-3BY2" },
  ],
  steps: [{ grade: 7, skill: "OPS7-ORDER" }],
  "fraction-add-same": [
    { grade: 6, skill: "FR5-ADDSUB" },
    { grade: 6, skill: "FR6-ADDSUB" },
  ],
  "fraction-subtract-same": [
    { grade: 6, skill: "FR5-ADDSUB" },
    { grade: 6, skill: "FR6-ADDSUB" },
  ],
  "fraction-related": [{ grade: 6, skill: "FR6-ADDSUB" }],
  "fraction-of": [
    { grade: 6, skill: "FR6-OF" },
    { grade: 7, skill: "FRA7-OF" },
  ],
  equivalent: [{ grade: 6, skill: "FR6-EQUIV" }],
  "compare-fractions": [{ grade: 6, skill: "FR6-COMPARE" }],
  "compare-decimals": [{ grade: 6, skill: "DEC6-COMPARE" }],
  "percent-of": [{ grade: 7, skill: "PCT7-CHANGE" }],
};
export function lessonSkills(sum: Sum, family: Family, grade: number): string[] {
  const biggest = Math.max(0, ...numbersOf(sum));
  return (LESSON_SKILLS[family] ?? [])
    .filter((l) => l.grade === grade && biggest <= (l.upTo ?? Infinity))
    .map((l) => l.skill);
}
/** Whole numbers in a plain sum, with its total for adding (empty for the other kinds). */
function numbersOf(sum: Sum): number[] {
  if (sum.kind === "add") return [sum.a + sum.b];
  return sum.kind === "subtract" ? [sum.a] : [];
}

/**
 * Grades 1 to 3: the largest number either official document allows in the year (sources in
 * src/practice/maths/grade-range-guards.test.ts), and the times tables the grade learns.
 */
export const YOUNG_LIMIT: Record<number, number> = { 1: 100, 2: 200, 3: 1000 };
export const YOUNG_TABLES: Record<number, number[]> = { 2: [2, 3, 4, 5], 3: [2, 3, 4, 5, 10] };

export type Support =
  { ok: true; family: Family } | { ok: false; why: "later_grade" | "too_big" | "not_yet" };

/** Every kind a grade gets help with, in the registry's order (for the parent's page). */
export const familiesFor = (grade: number): Family[] =>
  (Object.keys(FAMILIES) as Family[]).filter((f) => FAMILIES[f].fromGrade <= grade);

type No = "too_big" | "not_yet" | "later_grade";
const fits = (a: Amount, b: Amount): No | Family => {
  if (a.t === "decimal" || b.t === "decimal") return "compare-decimals";
  if (a.t === "whole" && b.t === "whole") return "compare-whole";
  if (a.t !== "fraction" || b.t !== "fraction") return "not_yet";
  const [x, y] = [a.f, b.f];
  // Parts of one whole; the same parts, one part each, or one bottom number a multiple (CAPS IP p16).
  if (x.w + y.w > 0 || x.n === 0 || y.n === 0 || x.n >= x.d || y.n >= y.d) return "not_yet";
  if (x.d > 100 || y.d > 100) return "too_big";
  const related = x.d % y.d === 0 || y.d % x.d === 0;
  return related || (x.n === 1 && y.n === 1) ? "compare-fractions" : "not_yet";
};

/**
 * Grades 1 to 3: is part + other = whole (or whole − part = other, part × other = whole,
 * whole ÷ part = other) inside the grade's numbers and tables? True for every other grade.
 */
function inYoungRange(
  op: "+" | "−" | "×" | "÷",
  whole: number,
  part: number,
  other: number,
  grade: number,
): boolean {
  if (whole > (YOUNG_LIMIT[grade] ?? Infinity)) return false;
  if (YOUNG_LIMIT[grade] === undefined || op === "+" || op === "−") return true;
  const tables = YOUNG_TABLES[grade] ?? [];
  // Grade 2: "Multiply numbers 1 to 10 by 2, 5, 3, and 4"; Grade 3: "Multiply any number by 2, 3, 4,
  // 5, 10 to a total of 100", "Divide numbers up to 100 by 2, 3, 4, 5, 10" (CAPS FP p.22).
  const fits = (n: number) => (grade === 3 ? whole <= 100 : n <= 10);
  const fact = tables.includes(part) && fits(other);
  return op === "÷" ? fact : fact || (tables.includes(other) && fits(part));
}

/** The kinds in kinds.ts: which family, and what the grade's own content leaves out. */
function moreFamily(sum: More, grade: number): Family | No {
  switch (sum.kind) {
    case "missing": {
      const { op, box, known, c } = sum;
      // A box that any number fits (□ × 0 = 0) was not read as a sum at all.
      if (box === 0 && op === "÷" && c * known === 0) return "not_yet";
      const { n } = solve(sum) as { n: number };
      const family = (
        {
          "+": "missing-add",
          "−": "missing-take",
          "×": "missing-times",
          "÷": "missing-divide",
        } as const
      )[op];
      // The finished sentence must be one the grade works with, like a typed sum.
      const whole = op === "+" || op === "×" ? c : box === 0 ? n : known;
      const part = op === "+" || op === "×" || box === 0 ? known : n;
      const other = op === "+" || op === "×" ? n : c;
      return inYoungRange(op, whole, part, other, grade) ? family : "later_grade";
    }
    case "compare": {
      const limit = YOUNG_LIMIT[grade];
      const family = fits(sum.a, sum.b);
      const big = Math.max(...[sum.a, sum.b].map((x) => (x.t === "whole" ? x.n : 0)));
      return family === "compare-whole" && limit !== undefined && big > limit
        ? "later_grade"
        : family;
    }
    case "power":
      return sum.exp <= 3 ? "square-cube" : "power";
    case "decimal-divide": {
      const { a, by } = sum;
      if (by === 10 || by === 100 || by === 1000)
        return a.places + Math.log10(by) > 6 ? "too_big" : "decimal-divide";
      if (by > 9) return "not_yet";
      return a.units % by === 0 ? "decimal-divide" : "not_yet";
    }
    case "simplify":
      return sum.d > 144 ? "too_big" : "simplify";
    case "units": {
      const { a, pair, down } = sum;
      const per = 10 ** UNITS[pair].tens;
      if (a.units === 0) return "not_yet";
      const whole = a.places === 0 && (down || a.units % per === 0);
      if (!whole) return "units-decimal";
      return pair === "kl-l" && grade < 6 ? "later_grade" : "units";
    }
    case "time":
      return sum.pair === "week-day" ? "time-weeks" : "time-units";
    case "area":
      return sum.shape === "triangle" ? "area-triangle" : "area";
    case "hcf":
    case "lcm":
      return "hcf-lcm";
    case "story": {
      // The sum inside the story must be one this grade can get help with too.
      const inner = storySupport(sum, grade);
      const family = `story-${sum.story}` as const;
      return inner.ok || FAMILIES[family].fromGrade > grade ? family : inner.why;
    }
    default:
      return sum.kind;
  }
}

/**
 * Can we help this grade with the sum inside a word sum? In Grade 3 sharing in a story may leave
 * something over (CAPS FP p.79, and the app's own word problems), before it does in a typed sum.
 */
export function storySupport(s: Extract<More, { kind: "story" }>, grade: number): Support {
  const inner = storySum(s);
  if (grade === 3 && inner.kind === "divide" && s.a % s.b !== 0)
    return inYoungRange("÷", s.a, s.b, Math.floor(s.a / s.b), grade)
      ? { ok: true, family: "divide-remainder" }
      : { ok: false, why: "later_grade" };
  return support(inner, grade);
}

/** The plain sum inside a word sum. */
export function storySum(s: Extract<More, { kind: "story" }>) {
  const kind = { "+": "add", "−": "subtract", "×": "multiply", "÷": "divide" } as const;
  return { kind: kind[STORY[s.story].sign], a: s.a, b: s.b };
}

function familyOf(sum: Sum, grade: number): Family | No {
  if (isMore(sum)) return moreFamily(sum, grade);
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
    case "decimal-multiply": {
      const { a, b } = sum;
      // By 10 or 100 (Grade 6), and by 1 000 (Grade 7).
      const ten = [a, b].find((x) => x.places === 0 && [10, 100, 1000].includes(x.units));
      if (ten) return ten.units === 1000 && grade < 7 ? "later_grade" : "decimal-times-ten";
      // One decimal and one single-digit whole number.
      if ((a.places === 0 && a.units <= 9) || (b.places === 0 && b.units <= 9))
        return "decimal-multiply";
      // Two decimals, one of them with one decimal place (Grade 7, ATP p.1).
      if (a.places === 0 || b.places === 0) return "not_yet";
      return Math.min(a.places, b.places) === 1 && a.units <= 9999 && b.units <= 9999
        ? "decimal-times-decimal"
        : "not_yet";
    }
  }
}

/** The longest answer a child can be asked for: 9 digits (CAPS Grades 6 and 7), 7 decimals. */
const MAX_WHOLE = 999_999_999;
const MAX_PLACES = 7;
function tooLong(x: Exact): boolean {
  switch (x.kind) {
    case "whole":
    case "integer":
      return Math.abs(x.n) > MAX_WHOLE;
    case "remainder":
      return x.q > MAX_WHOLE;
    case "decimal":
      return x.d.places > MAX_PLACES || x.d.units / 10 ** x.d.places > MAX_WHOLE;
    case "story":
      return tooLong(x.inner);
    default:
      return false;
  }
}

/** Can we help this grade with this sum? */
export function support(sum: Sum, grade: number): Support {
  const family = familyOf(sum, grade);
  if (family === "too_big" || family === "not_yet" || family === "later_grade")
    return { ok: false, why: family };
  if (FAMILIES[family].fromGrade > grade) return { ok: false, why: "later_grade" };
  if (
    ((sum.kind === "add" || sum.kind === "multiply") &&
      !inYoungRange(
        sum.kind === "add" ? "+" : "×",
        sum.kind === "add" ? sum.a + sum.b : sum.a * sum.b,
        sum.a,
        sum.b,
        grade,
      )) ||
    ((sum.kind === "subtract" || sum.kind === "divide") &&
      !inYoungRange(sum.kind === "subtract" ? "−" : "÷", sum.a, sum.b, sum.a / sum.b, grade))
  )
    return { ok: false, why: "later_grade" };
  // Refused before the child does any work, never when the right answer is typed in.
  return tooLong(solve(sum)) ? { ok: false, why: "too_big" } : { ok: true, family };
}
