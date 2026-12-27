/**
 * Homework Helper (LE6), step 3: help, never the answer.
 *
 * - The worked example uses DIFFERENT numbers of the same shape, taught by the app's own existing
 *   teaching (src/practice/tutor.ts and the question templates). No new teaching method here.
 * - The child then works out their own sum. We mark it exactly, and after a wrong try give a hint
 *   about their own sum. The answer is never shown and never sent to the screen (LE6.15).
 *
 * Pure: no database, nothing stored. Using it is never evidence about the child (LE6.16).
 */
import "@/practice/fair-draw";
import type { Messages } from "@/i18n/en";
import {
  addFractions,
  formatFraction,
  improper,
  parseFraction,
  sameValue,
  simplest,
  toMixed,
  type Fraction,
} from "@/diagnosis/fractions";
import { shortDecimal } from "@/practice/maths/kit";
import { formatNumber as f, pick, randomInt, type Rng } from "@/practice/numbers";
import { placesOf } from "@/practice/place-names";
import type { GeneratedQuestion } from "@/practice/template-kit";
import { generateQuestion, type TemplateKey } from "@/practice/templates";
import { explain, placeParts, type Step } from "@/practice/tutor";
import { storySum, support, YOUNG_LIMIT, YOUNG_TABLES, type Family } from "./families";
import {
  exampleMore,
  hintMore,
  languageOf,
  moreAnswerKind,
  solveMore,
  startMore,
  type MoreHint,
} from "./help-more";
import { homeworkKindsFor } from "@/i18n/homework-kinds";
import { roundWordsFor } from "@/i18n/homework-round";
import { isMore, showDecimal, showMore, writeMore } from "./kinds";
import { apart, roundShare, roundTimes } from "./round-numbers";
import { BELOW_ZERO_FROM, readHomework, samePlaces, type Decimal, type Sum } from "./read";

const dec = (d: Decimal) => (d.places === 0 ? f(d.units) : shortOrFull(d));
/** As the child wrote it: 3,40 stays 3,40. */
const shortOrFull = (d: Decimal) => {
  const s = String(d.units).padStart(d.places + 1, "0");
  return `${f(Number(s.slice(0, -d.places)))},${s.slice(-d.places)}`;
};

/** The sum as we read it, for the child to confirm. */
export function showSum(sum: Sum, of: string): string {
  if (isMore(sum)) return showMore(sum, of === "van" ? "af" : "en");
  switch (sum.kind) {
    case "add":
      return `${f(sum.a)} + ${f(sum.b)}`;
    case "subtract":
      return `${f(sum.a)} − ${f(sum.b)}`;
    case "multiply":
      return `${f(sum.a)} × ${f(sum.b)}`;
    case "divide":
      return `${f(sum.a)} ÷ ${f(sum.b)}`;
    case "fraction-add":
      return `${formatFraction(sum.a)} + ${formatFraction(sum.b)}`;
    case "fraction-subtract":
      return `${formatFraction(sum.a)} − ${formatFraction(sum.b)}`;
    case "fraction-multiply":
      return `${formatFraction(sum.a)} × ${formatFraction(sum.b)}`;
    case "fraction-of":
      return `${sum.n}/${sum.d} ${of} ${f(sum.whole)}`;
    case "percent-of":
      return `${sum.percent}% ${of} ${f(sum.whole)}`;
    case "decimal-add":
      return `${dec(sum.a)} + ${dec(sum.b)}`;
    case "decimal-subtract":
      return `${dec(sum.a)} − ${dec(sum.b)}`;
    case "decimal-multiply":
      return `${dec(sum.a)} × ${dec(sum.b)}`;
  }
}

/** The question as text the server reads again (a picked question has its own short form). */
export const writeSum = (sum: Sum, of: string) => (isMore(sum) ? writeMore(sum) : showSum(sum, of));

/** Which answer boxes the child gets. Division always shows a "left over" box from Grade 4, so
 *  the boxes never give away whether something is left over. */
export type AnswerKind =
  | "whole"
  | "remainder"
  | "fraction"
  | "decimal"
  | "integer" // with a − sign
  | "compare" // < > =
  | "story"; // which sum, then its answer: "÷ 5"
export function answerKind(sum: Sum, grade: number): AnswerKind {
  if (isMore(sum)) return moreAnswerKind(sum, grade);
  if (sum.kind === "divide") return grade >= 4 ? "remainder" : "whole";
  // From the grade that goes below 0, taking away always gets the − sign: 9 − 4 as well as 4 − 9.
  if (sum.kind === "subtract" && grade >= BELOW_ZERO_FROM) return "integer";
  if (sum.kind.startsWith("decimal")) return "decimal";
  if (sum.kind === "fraction-of" || sum.kind === "percent-of") return "whole";
  return sum.kind.startsWith("fraction") ? "fraction" : "whole";
}

/** The exact answer. Server only: never send this to a screen. */
export type Exact =
  | { kind: "whole"; n: number }
  | { kind: "remainder"; q: number; r: number }
  | { kind: "fraction"; f: Fraction }
  | { kind: "decimal"; d: Decimal }
  | { kind: "integer"; n: number }
  | { kind: "compare"; sign: "<" | ">" | "=" }
  | { kind: "simplest"; f: Fraction }
  | { kind: "story"; sign: "+" | "−" | "×" | "÷"; inner: Exact };
export function solve(sum: Sum): Exact {
  if (isMore(sum)) return solveMore(sum);
  switch (sum.kind) {
    case "add":
      return { kind: "whole", n: sum.a + sum.b };
    case "subtract":
      return { kind: "whole", n: sum.a - sum.b };
    case "multiply":
      return { kind: "whole", n: sum.a * sum.b };
    case "divide":
      return { kind: "remainder", q: Math.floor(sum.a / sum.b), r: sum.a % sum.b };
    case "fraction-add":
      return { kind: "fraction", f: addFractions(sum.a, sum.b, 1) };
    case "fraction-subtract":
      return { kind: "fraction", f: addFractions(sum.a, sum.b, -1) };
    case "fraction-multiply": {
      const [x, y] = [improper(sum.a), improper(sum.b)];
      return { kind: "fraction", f: toMixed(x.n * y.n, x.d * y.d) };
    }
    case "fraction-of":
      return { kind: "whole", n: (sum.whole / sum.d) * sum.n };
    case "percent-of":
      return { kind: "whole", n: (sum.whole * sum.percent) / 100 };
    case "decimal-add":
    case "decimal-subtract": {
      const { a, b, places } = samePlaces(sum.a, sum.b);
      return {
        kind: "decimal",
        d: { units: sum.kind === "decimal-add" ? a + b : a - b, places },
      };
    }
    case "decimal-multiply":
      return {
        kind: "decimal",
        d: { units: sum.a.units * sum.b.units, places: sum.a.places + sum.b.places },
      };
  }
}

// ---------------------------------------------------------------------------------------------
// The worked example, with other numbers

const digits = (n: number) => String(n).length;
const withDigits = (rng: Rng, k: number) =>
  randomInt(rng, k === 1 ? 1 : 10 ** (k - 1), 10 ** k - 1);

/** Does any column of the addition go past 9? */
export function carries(a: number, b: number): boolean {
  for (; a > 0 && b > 0; a = Math.floor(a / 10), b = Math.floor(b / 10))
    if ((a % 10) + (b % 10) > 9) return true;
  return false;
}
/** Does any column of the subtraction need regrouping? */
export const borrows = (a: number, b: number) => carries(a - b, b);

/** 10, 100, 1 000: times and divided by these the digits move, which is its own way of working. */
const isPower = (n: number) => /^10+$/.test(String(n));
/** A number for the example like the child's: × 100 stays × 100, and × 20 becomes × 30. */
function likeOwn(rng: Rng, own: number): number {
  if (isPower(own)) return own;
  if (round(own)) return randomInt(rng, 2, 9) * 10 ** (digits(own) - 1);
  return withDigits(rng, digits(own));
}
/** Round when the child's is round, and only then. */
const round = (n: number) => apart(n).zeros > 0;
const asRound = (n: number, own: number) => round(n) === round(own);

/** Try until the numbers fit; the last tries accept any numbers of the right size. */
function findPair(
  make: () => [number, number],
  must: (a: number, b: number) => boolean,
  nice: (a: number, b: number) => boolean,
): [number, number] {
  let spare: [number, number] | null = null;
  for (let i = 0; i < 2000; i++) {
    const p = make();
    if (!must(...p)) continue;
    if (nice(...p)) return p;
    spare ??= p;
  }
  if (spare) return spare;
  throw new Error("homework: no example numbers found");
}

/** `sum`: the example's own numbers, for the kinds in kinds.ts (never the child's). */
export type Example = { prompt: string; steps: Step[]; sum?: Sum };

/** The right answer as it could stand in an example: "317", "14,4", "3/4". */
function answerTexts(x: Exact): string[] {
  switch (x.kind) {
    case "whole":
    case "integer":
      return [String(Math.abs(x.n))];
    case "decimal":
      return [shortDecimal(x.d.units, x.d.places)];
    case "fraction":
    case "simplest": {
      const { n, d } = simplest(x.f);
      return [...new Set([`${n}/${d}`, formatFraction(toMixed(n, d)), formatFraction(x.f)])];
    }
    case "remainder":
      return [String(x.q)];
    case "compare":
      return [];
    case "story":
      return answerTexts(x.inner);
  }
}

const digitsIn = (t: string) => t.replace(/[\s\u00a0\u202f]/g, "");
/** Is the child's own answer one of the numbers in this text? */
export function saysAnswer(text: string, sum: Sum): boolean {
  // "1 317" is one number, "3 and 17" is not.
  const t = text.replace(/(\d)[\u00a0\u202f ](?=\d{3}(?!\d))/g, "$1").replace(/\u00a0/g, " ");
  return answerTexts(solve(sum)).some((a) => {
    const at = a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\u00a0/g, " ");
    return (
      new RegExp(`(?<![\\d,/])${at}(?![\\d/])(?!,\\d)`).test(t) ||
      // A long answer is not hidden inside a longer number either: 317 in 1 317.
      (/^\d{3,}$/.test(a) && digitsIn(text).includes(a))
    );
  });
}

/**
 * An example whose numbers are never the child's own answer: "Thandi has 317 marbles" gives 317
 * away. Drawn again until it fits; an answer like 3 is always somewhere in the counting, so then
 * at least the question of the example must be without it.
 */
export function workedExample(
  sum: Sum,
  family: Family,
  grade: number,
  rng: Rng,
  m: Messages,
): Example {
  let spare: Example | null = null;
  let x!: Example;
  for (let i = 0; i < 40; i++) {
    x = drawExample(sum, family, grade, rng, m);
    if (saysAnswer(x.prompt, sum)) continue;
    if (!saysAnswer(JSON.stringify(x.steps), sum)) return x;
    spare ??= x;
  }
  return spare ?? x;
}

function drawExample(sum: Sum, family: Family, grade: number, rng: Rng, m: Messages): Example {
  if (isMore(sum)) return exampleMore(sum, family, grade, rng, m);
  const limit = YOUNG_LIMIT[grade] ?? Number.MAX_SAFE_INTEGER;
  /** Grades 2 and 3: a table, and a number up to 10, or past 10 (12 × 4, 48 ÷ 4) when the child's is. */
  const tableFor = (tables: number[], own: number) =>
    pick(rng, own > 10 ? tables.filter((t) => (round(own) ? 20 : 11) * t <= 100) : tables);
  const youngFactor = (table: number, own: number) =>
    own <= 10
      ? randomInt(rng, 2, 10)
      : round(own)
        ? 10 * randomInt(rng, 2, Math.floor(10 / table))
        : randomInt(rng, 11, Math.floor(100 / table));
  const rounds = roundWordsFor(languageOf(m));
  const said = (say: string) => explain({ kind: "steps", steps: [{ say }] }, m).steps;
  /** A question from the app's own templates: never the child's own sum or the same answer. */
  const fromTemplate = (key: TemplateKey, params: unknown, op?: string): Example => {
    const own = ["of", "van"].map((of) => showSum(sum, of).replace(/\s/g, ""));
    let q: GeneratedQuestion | null = null;
    for (let i = 0; i < 500; i++) {
      const g = generateQuestion(key, params, rng, m);
      if (op && !g.prompt.includes(` ${op} `)) continue;
      const text = g.prompt.replace(/[=?□\s\u00a0]/g, "");
      if (own.includes(text) || sameAnswer(g, sum)) continue;
      q = g;
      break;
    }
    if (!q) throw new Error(`homework: no example from ${key}`);
    return { prompt: q.prompt, steps: explain(q.facts, m).steps };
  };

  switch (sum.kind) {
    case "add": {
      const total = sum.a + sum.b;
      if (total <= 20)
        return fromTemplate(
          "add-subtract-within",
          { max: Math.max(5, total <= 10 ? 10 : 20), ops: ["+"] },
          "+",
        );
      const [a, b] = findPair(
        () => [withDigits(rng, digits(sum.a)), withDigits(rng, digits(sum.b))],
        (a, b) => a + b <= limit && a + b !== total,
        (a, b) => carries(a, b) === carries(sum.a, sum.b) && digits(a + b) === digits(total),
      );
      const steps = explain({ kind: "add", a, b }, m).steps;
      // Rounding to check starts in Grade 4: younger children don't get the estimating step.
      return { prompt: `${f(a)} + ${f(b)} = ?`, steps: grade >= 4 ? steps : steps.slice(0, -1) };
    }
    case "subtract": {
      if (sum.a <= 20)
        return fromTemplate("add-subtract-within", { max: sum.a <= 10 ? 10 : 20, ops: ["−"] }, "−");
      const [a, b] = findPair(
        () => [withDigits(rng, digits(sum.a)), withDigits(rng, digits(sum.b))],
        (a, b) => a > b && a <= limit && a - b !== sum.a - sum.b,
        (a, b) => borrows(a, b) === borrows(sum.a, sum.b),
      );
      return {
        prompt: `${f(a)} − ${f(b)} = ?`,
        steps: explain({ kind: "subtract", a, b }, m).steps,
      };
    }
    case "multiply": {
      const tables = YOUNG_TABLES[grade];
      const pair = tables
        ? findPair(
            () => {
              const own = Math.max(sum.a, sum.b);
              // 7 × 10 stays × 10: that has a way of its own.
              const ten = tables.includes(10) && own === 10;
              const t = ten ? 10 : tableFor(tables, own);
              const p: [number, number] = [ten ? randomInt(rng, 2, 9) : youngFactor(t, own), t];
              return tables.includes(sum.b) ? p : [p[1], p[0]];
            },
            (a, b) => a * b !== sum.a * sum.b && support({ kind: "multiply", a, b }, grade).ok,
            (a, b) => asRound(Math.max(a, b), Math.max(sum.a, sum.b)),
          )
        : findPair(
            // 100 × 10: one of them must change, so that it is another sum.
            () => [
              isPower(sum.a) && isPower(sum.b) ? randomInt(rng, 2, 9) * sum.a : likeOwn(rng, sum.a),
              likeOwn(rng, sum.b),
            ],
            (a, b) =>
              a * b !== sum.a * sum.b &&
              asRound(a, sum.a) &&
              asRound(b, sum.b) &&
              support({ kind: "multiply", a, b }, grade).ok,
            (a, b) => a > 1 && b > 1,
          );
      // 25 × 4, not 4 × 25: the drawing breaks up the first number ("Break 4 into 4").
      const turn = pair[0] <= 10 && pair[1] > 10 && !round(pair[1]);
      const [a, b] = turn ? [pair[1], pair[0]] : pair;
      return {
        prompt: `${f(a)} × ${f(b)} = ?`,
        steps: roundTimes(a, b, rounds) ?? explain({ kind: "multiply", a, b }, m).steps,
      };
    }
    case "divide": {
      const tables = YOUNG_TABLES[grade];
      if (family === "divide-remainder" && tables) {
        const d = pick(rng, tables);
        const max = Math.min(99, sum.a / sum.b < 11 ? 11 * d - 1 : 99);
        return fromTemplate("divide-remainder", { dividend: { min: d + 1, max }, divisors: [d] });
      }
      if (family === "divide-remainder") {
        const divisors = Array.from({ length: 6 }, () =>
          Math.max(2, withDigits(rng, digits(sum.b))),
        );
        const size = Math.max(digits(sum.a), digits(sum.b));
        return fromTemplate("divide-remainder", {
          dividend: { min: size === 1 ? 2 : 10 ** (size - 1), max: 10 ** size - 1 },
          divisors,
        });
      }
      const q0 = sum.a / sum.b;
      const [d, q] = findPair(
        () => {
          const ten = tables?.includes(10) && sum.b === 10;
          const d = ten ? 10 : tables ? tableFor(tables, q0) : Math.max(2, likeOwn(rng, sum.b));
          return [d, tables ? youngFactor(d, q0) : likeOwn(rng, isPower(q0) ? 2 * q0 : q0)];
        },
        (d, q) =>
          q !== q0 &&
          q > 1 &&
          (tables ? asRound(q, q0) || q <= 10 : asRound(q, q0) && asRound(d, sum.b)) &&
          support({ kind: "divide", a: d * q, b: d }, grade).ok &&
          d * q <= (limit === Number.MAX_SAFE_INTEGER ? Math.max(9999, 10 * sum.a) : limit),
        (d, q) => digits(d * q) === digits(sum.a),
      );
      return {
        prompt: `${f(d * q)} ÷ ${f(d)} = ?`,
        steps:
          roundShare(d * q, d, rounds, m) ?? explain({ kind: "divide", n: d * q, d, q }, m).steps,
      };
    }
    case "fraction-add":
    case "fraction-subtract": {
      const same = sum.a.d === sum.b.d;
      const related = !same && (sum.a.d % sum.b.d === 0 || sum.b.d % sum.a.d === 0);
      return fromTemplate("add-subtract-fractions", {
        denominators: grade <= 4 ? [3, 4, 5, 6, 7, 8] : [2, 3, 4, 5, 6, 8, 10, 12],
        mode: same ? "same" : related ? "related" : "any",
        ops: [sum.kind === "fraction-add" ? "+" : "−"],
        mixed: sum.a.w > 0 || sum.b.w > 0,
        // Grades 4 to 6 keep the shared bottom number (CAPS IP: no rules for simplifying yet).
        ...(grade <= 6 ? { keepBottom: true } : {}),
      });
    }
    case "fraction-multiply": {
      const whole = sum.a.n === 0 || sum.b.n === 0;
      const ex = fromTemplate("multiply-fractions", {
        denominators: [2, 3, 4, 5, 6, 8, 10],
        withWhole: whole,
        withFraction: !whole,
      });
      const [, n, one] = /^(\d+) × (\d+\/\d+)/.exec(ex.prompt.replace(/\u00a0/g, " ")) ?? [];
      return n ? { ...ex, steps: [...said(rounds.why.soMany(n, one)), ...ex.steps] } : ex;
    }
    case "fraction-of":
      return fromTemplate("fraction-of", {
        denominators: grade <= 4 ? [2, 3, 4, 5, 6, 7, 8] : [2, 3, 4, 5, 6, 8, 10, 12],
        max: Math.min(Math.max(sum.whole, 24), grade <= 4 ? 100 : 1000),
      });
    case "percent-of":
      return fromTemplate("percent-of", {
        percents: [10, 20, 25, 50, 75].filter((p) => p !== sum.percent),
        max: Math.min(Math.max(sum.whole, 100), 1000),
        change: false,
      });
    case "decimal-add":
    case "decimal-subtract":
      return fromTemplate("decimal-calc", {
        ops: [sum.kind === "decimal-add" ? "+" : "−"],
        places: Math.min(2, Math.max(1, sum.a.places, sum.b.places)),
        maxWhole: 50,
      });
    case "decimal-multiply":
      if (family === "decimal-times-ten")
        return fromTemplate("decimal-calc", {
          ops: ["×10"],
          places: Math.min(3, Math.max(1, sum.a.places, sum.b.places)),
          maxWhole: 50,
          powers: [tenIn(sum)],
        });
      if (family === "decimal-times-decimal")
        return fromTemplate("decimal-calc", {
          ops: ["×decimal"],
          places: Math.min(2, Math.max(sum.a.places, sum.b.places)),
          maxWhole: 20,
        });
      return fromTemplate("decimal-calc", {
        ops: ["×whole"],
        places: Math.min(2, Math.max(1, sum.a.places, sum.b.places)),
        maxWhole: 20,
      });
  }

  function sameAnswer(g: GeneratedQuestion, s: Sum): boolean {
    const x = solve(s);
    const text = String(g.answer);
    if (x.kind === "whole") return g.type === "numeric" && g.answer === x.n;
    if (x.kind === "fraction") {
      const given = parseFraction(text);
      return given !== null && sameValue(given, x.f);
    }
    if (x.kind === "decimal") return text === shortDecimal(x.d.units, x.d.places);
    return x.kind === "remainder" && text === m.mq.remainder(f(x.q), f(x.r));
  }
}

/** Which of 10, 100 and 1 000 a decimal is multiplied by. */
const tenIn = (sum: { a: Decimal; b: Decimal }) => (sum.b.places === 0 ? sum.b : sum.a).units;

/** Only the sum: "What is 3/4 of 20?" and "3/4 of 20 = ?" are both "3/4 of 20". */
const onlySum = (prompt: string) => prompt.replace(/^\D+|\D+$/g, "");
const bare = (prompt: string) => onlySum(prompt).replace(/[\s\u00a0\u202f]/g, "");

/**
 * LE6.17: a fresh sum of the same kind for the child to do alone, made by the same maker as the
 * example (so the numbers suit the grade) and never one of the `seen` prompts. Null when no such
 * sum was found; the screen then leaves the offer out.
 */
export function freshSum(
  sum: Sum,
  family: Family,
  grade: number,
  rng: Rng,
  m: Messages,
  seen: readonly string[] = [],
): Sum | null {
  const known = new Set(seen.map(bare));
  for (let i = 0; i < 100; i++) {
    const { prompt, sum: other } = workedExample(sum, family, grade, rng, m);
    if (known.has(bare(prompt))) continue;
    if (other) {
      // The screen may have shown it as a question, not as the example's story.
      const shown = [prompt, showSum(other, "of"), showSum(other, "van")];
      if (!shown.some((s) => known.has(s) || seen.includes(s))) return other;
      continue;
    }
    const read = readHomework(onlySum(prompt));
    if (!read.ok) continue;
    const s = support(read.sum, grade);
    if (s.ok && s.family === family) return read.sum;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------
// The child's own answer

/** What the wrong answer shows, when it is certain; else just "not yet". */
export type FirstHint =
  | { kind: "sign" } // did the other operation
  | { kind: "place"; place: string } // exactly one digit is different
  | { kind: "bottoms" } // added (or took away) tops and bottoms
  | { kind: "comma" } // right digits, comma in the wrong place
  | { kind: "left_over" } // the answer is right but something is left over (or not)
  | { kind: "minus" } // the right number with the wrong sign
  | { kind: "further" } // the same amount, not yet the simplest form
  | { kind: "story" } // the sum does not fit the story
  | { kind: "story_sign" } // the right number, beside a sum that does not fit the story
  | { kind: MoreHint }
  | { kind: "general" };

export type Marked =
  | { status: "unreadable" }
  | { status: "right"; note: "simplify" | null }
  | { status: "wrong"; hint: FirstHint };

// Longer than any answer we ask for (families.ts), so that a long wrong answer is read too.
const wholeNumber = (t: string) =>
  /^\d{1,12}$/.test(t.replace(/[\s\u00a0]/g, "")) ? Number(t.replace(/[\s\u00a0]/g, "")) : null;

export function markOwn(sum: Sum, grade: number, answer: string, m: Messages): Marked {
  if (typeof answer !== "string" || answer.length > 24) return { status: "unreadable" };
  const exact = solve(sum);
  // A decimal box may have a whole number as its answer: then 3 and 3,0 are both right.
  if (exact.kind === "whole" && answerKind(sum, grade) === "decimal")
    return markExact(sum, { kind: "decimal", d: { units: exact.n, places: 0 } }, grade, answer, m);
  const below = /^[-–—−](.+)$/.exec(answer.trim());
  if (exact.kind === "whole" && below && answerKind(sum, grade) === "integer")
    return markExact(sum, { kind: "integer", n: exact.n }, grade, answer, m);
  return markExact(sum, exact, grade, answer, m);
}

function markExact(sum: Sum, exact: Exact, grade: number, answer: string, m: Messages): Marked {
  const right = (note: "simplify" | null = null): Marked => ({ status: "right", note });
  const wrong = (hint: FirstHint): Marked => ({ status: "wrong", hint });

  switch (exact.kind) {
    case "whole": {
      const n = wholeNumber(answer);
      if (n === null) return { status: "unreadable" };
      if (n === exact.n) return right();
      if (isMore(sum)) return wrong({ kind: hintMore(sum, n) ?? "general" });
      if (
        (sum.kind === "add" && n === Math.abs(sum.a - sum.b)) ||
        (sum.kind === "subtract" && n === sum.a + sum.b) ||
        (sum.kind === "multiply" && n === sum.a + sum.b)
      )
        return wrong({ kind: "sign" });
      const place = onlyDifferentPlace(n, exact.n);
      return wrong(
        place !== null && (sum.kind === "add" || sum.kind === "subtract")
          ? { kind: "place", place: placesOf(m)[place] }
          : { kind: "general" },
      );
    }
    case "remainder": {
      const parts = /^([\d\s\u00a0]+?)(?: r ([\d\s\u00a0]+))?$/.exec(answer.trim());
      const q = parts && wholeNumber(parts[1]);
      const r = parts ? (parts[2] === undefined ? 0 : wholeNumber(parts[2])) : null;
      if (q === null || r === null) return { status: "unreadable" };
      if (q === exact.q && r === exact.r) return right();
      return wrong(q === exact.q ? { kind: "left_over" } : { kind: "general" });
    }
    case "fraction": {
      const given = parseFraction(answer);
      if (!given) return { status: "unreadable" };
      if (sameValue(given, exact.f)) {
        // Only Grade 7 learns to give the simplest form; before that the shared bottom is right.
        const tidy = formatFraction(simplest(given)) === formatFraction(given);
        return right(grade >= 7 && !tidy ? "simplify" : null);
      }
      if (sum.kind === "fraction-add" || sum.kind === "fraction-subtract") {
        const [x, y] = [improper(sum.a), improper(sum.b)];
        const g = improper(given);
        const add = sum.kind === "fraction-add";
        const top = add ? x.n + y.n : x.n - y.n;
        const bottom = add ? x.d + y.d : Math.abs(x.d - y.d);
        if (bottom > 0 && top > 0 && g.n * bottom === top * g.d) return wrong({ kind: "bottoms" });
      }
      return wrong({ kind: "general" });
    }
    case "decimal": {
      const t = answer.replace(/[\s\u00a0]/g, "").replace(".", ",");
      const d = /^(\d{1,12})(?:,(\d{1,8}))?$/.exec(t);
      if (!d) return { status: "unreadable" };
      // Compared as text, so that nothing is lost however long the number is.
      const tidy = (s: string) =>
        s
          .replace(/[\s\u00a0]/g, "")
          .replace(/^0+(?=\d)/, "")
          .replace(/,0+$|(,\d*?)0+$/, "$1");
      const given = tidy(t);
      const target = tidy(shortDecimal(exact.d.units, exact.d.places));
      if (given === target) return right();
      if (isMore(sum) && sum.kind === "units" && given === tidy(showDecimal(sum.a)))
        return wrong({ kind: "unit" });
      const bare = (s: string) => s.replace(/,/g, "").replace(/^0+|0+$/g, "");
      if (isMore(sum) && sum.kind === "area" && Number(d[1]) === sum.sides[0] * sum.sides[1])
        return wrong({ kind: "half" });
      return wrong({ kind: bare(given) === bare(target) ? "comma" : "general" });
    }
    case "integer": {
      const t = /^([-–—−])?(.+)$/.exec(answer.trim());
      const size = t && wholeNumber(t[2]);
      if (!t || size === null) return { status: "unreadable" };
      const n = size * (t[1] ? -1 : 1);
      // −0 and 0 are the same number.
      if (n === exact.n || (n === 0 && exact.n === 0)) return right();
      return wrong({ kind: Math.abs(n) === Math.abs(exact.n) ? "minus" : "general" });
    }
    case "compare": {
      const t = answer.trim();
      if (!/^[<>=]$/.test(t)) return { status: "unreadable" };
      return t === exact.sign ? right() : wrong({ kind: "general" });
    }
    case "simplest": {
      const given = parseFraction(answer);
      if (!given) return { status: "unreadable" };
      if (formatFraction(given) === formatFraction(exact.f)) return right();
      return wrong({ kind: sameValue(given, exact.f) ? "further" : "general" });
    }
    case "story": {
      const t = /^([+\-–—−×x*÷:]) ?(.+)$/.exec(answer.trim());
      if (!t || !isMore(sum) || sum.kind !== "story") return { status: "unreadable" };
      const inner = storySum(sum);
      const typed = t[1].replace(/[-–—]/, "−").replace(/[x*]/, "×").replace(":", "÷");
      const marked = markExact(inner, exact.inner, grade, t[2], m);
      if (typed === exact.sign) return marked;
      // Another sum: its answer may be another sort of number (÷ 2 r 11), and is still an answer.
      const number = /^\d[\d\s\u00a0]*(?:[.,]\d+| r \d[\d\s\u00a0]*)?$/.test(t[2].trim());
      if (marked.status === "unreadable") return number ? wrong({ kind: "story" }) : marked;
      if (marked.status === "right") return wrong({ kind: "story_sign" });
      return wrong({ kind: "story" });
    }
  }
}

/** The one place where two numbers of the same length differ (0 = units), or null. */
export function onlyDifferentPlace(a: number, b: number): number | null {
  const [x, y] = [String(a), String(b)];
  if (x.length !== y.length) return null;
  const diff = [...x].flatMap((c, i) => (c === y[i] ? [] : [x.length - 1 - i]));
  return diff.length === 1 ? diff[0] : null;
}

/** 20, 300, 5 000: one digit and zeros. Breaking these up by place value says nothing. */
const isRound = (n: number) => n > 10 && placeParts(n).length === 1;

/** Starting a × or a word sum's ×: break up what can be broken up, else work with the tens. */
function startTimes(a: number, b: number, m: Messages): string {
  const k = homeworkKindsFor(languageOf(m));
  const parts = (n: number) =>
    placeParts(n)
      .map((p) => f(p.value))
      .join(" + ");
  const [small, big] = [Math.min(a, b), Math.max(a, b)];
  if (big <= 10) return m.tutor.rowsOf(f(a), f(b));
  const digit = (n: number) => Number(String(n)[0]);
  if (isRound(big) && small <= 10)
    return k.roundTimes(f(big), digit(big), String(big).length - 1, f(small));
  if (isRound(a) && isRound(b)) return k.bothRound(`${digit(a)} × ${digit(b)}`);
  const loose = [a, b].filter((n) => n > 10 && !isRound(n));
  return loose.length === 2
    ? m.tutor.breakBoth(f(a), parts(a), f(b), parts(b))
    : m.tutor.breakFactor(f(loose[0]), parts(loose[0]));
}

/** After a second wrong try: how to start the child's OWN sum. Never the answer. */
export function startHint(sum: Sum, family: Family, m: Messages): { say: string; show?: string } {
  if (isMore(sum)) return startMore(sum, m);
  const parts = (n: number) =>
    placeParts(n)
      .map((p) => f(p.value))
      .join(" + ");
  switch (sum.kind) {
    case "add":
      if (sum.a < 10 && sum.b < 10) return { say: m.mq.countOnFrom(f(sum.a), f(sum.b)) };
      return {
        say: m.tutor.addBrokenUp(),
        show: [sum.a, sum.b]
          .filter((n) => n >= 10)
          .map((n) => `${f(n)} = ${parts(n)}`)
          .join("\n"),
      };
    case "subtract":
      return { say: m.tutor.subStart(f(sum.a), f(sum.b)) };
    case "multiply":
      return { say: startTimes(sum.a, sum.b, m) };
    case "divide":
      return { say: m.mq.howManyFit(f(sum.b), f(sum.a)) };
    case "fraction-add":
    case "fraction-subtract": {
      if (family === "fraction-add-same" || family === "fraction-subtract-same")
        return { say: m.mq.sameBottomAdd };
      return { say: m.mq.makeSameBottom(f(addFractions(sum.a, sum.b, 1).d)) };
    }
    case "fraction-multiply":
      return { say: sum.a.n === 0 || sum.b.n === 0 ? m.mq.timesTop : m.mq.topsAndBottoms };
    case "fraction-of":
      return { say: m.mq.shareInto(f(sum.d)), show: `${f(sum.whole)} ÷ ${f(sum.d)}` };
    case "percent-of":
      return { say: m.mq.percentMeaning(f(sum.percent)) };
    case "decimal-add":
    case "decimal-subtract":
      return { say: m.mq.lineUpCommas };
    case "decimal-multiply":
      if (family === "decimal-times-ten")
        return { say: m.mq.digitsLeft(f(Math.log10(tenIn(sum)))) };
      return { say: m.mq.workWithoutComma(f(sum.a.places + sum.b.places)) };
  }
}
