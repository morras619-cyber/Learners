/**
 * Question generators for the Grade 7 calculations check-up and teaching pack (D3, DRAFT, for
 * teacher review): working out calculations with all four operations in the right order (ATP
 * Grade 7 Term 1 p.1, G7-T1-01-01 "Calculations using all operations with whole numbers").
 *
 *  - CODE computes every right answer from the numbers it chose (evaluate below); nothing is
 *    typed by an author. Wrong options are checked to differ in VALUE from the answer.
 *  - `reveals` is EMPTY: no wrong answer is credited to a mix-up. The D3 catalogue's WN-004
 *    ("left to right") is draft research, so every journey is a general skill-gap journey
 *    (decision 268).
 *  - Numbers below 100 in every calculation, in every step of working it out and in every
 *    answer (catalogue: CAPS SP printed p.41, "familiar and smaller number ranges"); whole
 *    numbers only; every answer a whole number of 0 or more (below100).
 *  - TEACHER REVIEW (kept open, not resolved here): calculations WITHOUT brackets such as
 *    18 + 6 × 4 are the difficulty itself, so they are asked; whether Grade 7 assesses them is
 *    the teacher's call (CAPS IP p.217: in Grade 6 learners do multiple operations "with and
 *    without brackets"). "The same as" and "which calculation" answers are always bracketed,
 *    and two options bracket a × or ÷, so the bracket position alone never picks the answer.
 *  - No calculation from the D3 lessons (LESSON_CALCS) is ever asked, not even with its terms
 *    in another order (2 × 9 + 7 × 3 is 7 × 3 + 2 × 9): compared by termsKey.
 */
import { z } from "zod";
import type { Messages } from "@/i18n";
import { dpackOf } from "@/i18n/dpack";
import { pick, randomInt, shuffle, type Rng } from "@/practice/numbers";
import type { DxChoice, DxQuestion, Misconception } from "./generators";

type Generator<P extends z.ZodType> = {
  type: DxQuestion["type"];
  description: string;
  params: P;
  reveals: readonly Misconception[];
  generate: (p: z.infer<P>, rng: Rng, m: Messages) => DxQuestion;
};
const define = <P extends z.ZodType>(g: Generator<P>) => g;
const NONE: readonly Misconception[] = [];

/** Made-up South African first names for the story questions (no real children). */
const NAMES = ["Thandi", "Sipho", "Lerato", "Pieter", "Ayesha", "Bongani", "Nomsa", "Ruan"];

export type Op = "+" | "−" | "×" | "÷";
/** A calculation of numbers and operations, read as written: [a, op, b, op, c, ...]. */
export type Calc = (number | Op)[];
const strong = (op: Op) => op === "×" || op === "÷";

/** Two numbers combined; null if the result is not a whole number of 0 or more. */
function apply(a: number, op: Op, b: number): number | null {
  const r = op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : b ? a / b : NaN;
  return Number.isInteger(r) && r >= 0 ? r : null;
}

/** The value with × and ÷ first, then + and − from left to right (null: not a whole number). */
export function evaluate(c: Calc): number | null {
  const terms: (number | Op)[] = [c[0]];
  for (let i = 1; i < c.length; i += 2) {
    const op = c[i] as Op;
    const n = c[i + 1] as number;
    if (strong(op)) {
      const v = apply(terms[terms.length - 1] as number, op, n);
      if (v === null) return null;
      terms[terms.length - 1] = v;
    } else terms.push(op, n);
  }
  let v = terms[0] as number;
  for (let i = 1; i < terms.length; i += 2) {
    const r = apply(v, terms[i] as Op, terms[i + 1] as number);
    if (r === null) return null;
    v = r;
  }
  return v;
}

/** As written, strictly left to right (only to make sure a question tells the two apart). */
export function leftToRight(c: Calc): number | null {
  let v = c[0] as number;
  for (let i = 1; i < c.length; i += 2) {
    const r = apply(v, c[i] as Op, c[i + 1] as number);
    if (r === null) return null;
    v = r;
  }
  return v;
}

export const written = (c: Calc) => c.join(" ");

/** Calculations the D3 lessons show (lessons A and B, both languages): never asked. */
export const LESSON_CALCS: readonly string[] = [
  "18 + 6 × 4",
  "26 − 8 + 5",
  "15 + 3 × 7",
  "9 + 5 × 8",
  "5 × 3 + 20 ÷ 4",
  "25 − 7 + 3",
  "7 × 3 + 2 × 9",
  "50 − 6 × 7",
  "18 × 4 + 6 × 4",
];
/**
 * A calculation as an unordered set of signed terms, factors of a × in any order: "7 × 3 + 2 × 9",
 * "2 × 9 + 7 × 3" and "9 × 2 + 3 × 7" give the same key (the same sum to a child who saw it).
 */
export function termsKey(text: string): string {
  const parts = text.split(" ");
  const terms: string[] = [];
  let sign = "+";
  let cur: string[] = [];
  const flush = () => {
    const t = cur.join(" ");
    const key = /^\d+( × \d+)+$/.test(t) ? t.split(" × ").sort().join(" × ") : t;
    terms.push(`${sign}${key}`);
    cur = [];
  };
  for (const x of parts) {
    if (x === "+" || x === "−") {
      flush();
      sign = x;
    } else cur.push(x);
  }
  flush();
  return terms.sort().join(" ");
}
const LESSON_KEYS = new Set(LESSON_CALCS.map(termsKey));
const fresh = (c: Calc) => !LESSON_KEYS.has(termsKey(written(c)));

/** Every step of working the calculation out (each term, each running total) and the answer
 * stay below 100, so a Grade 7 child never meets a number of 100 or more (null: not whole). */
export function below100(c: Calc): boolean {
  const terms: number[] = [c[0] as number];
  const ops: Op[] = [];
  for (let i = 1; i < c.length; i += 2) {
    const op = c[i] as Op;
    const n = c[i + 1] as number;
    if (strong(op)) {
      const v = apply(terms[terms.length - 1], op, n);
      if (v === null) return false;
      terms[terms.length - 1] = v;
    } else {
      ops.push(op);
      terms.push(n);
    }
  }
  if (terms.some((t) => t >= 100)) return false;
  let v = terms[0];
  for (let i = 0; i < ops.length; i++) {
    const r = apply(v, ops[i], terms[i + 1]);
    if (r === null || r >= 100) return false;
    v = r;
  }
  return true;
}

/** One calculation a + b × c (or with −, ÷, or the strong part first), numbers below 100. */
function mixed(rng: Rng): Calc {
  for (;;) {
    const weak: Op = rng() < 0.6 ? "+" : "−";
    const divide = rng() < 0.3;
    const b0 = randomInt(rng, 2, 9);
    const c0 = randomInt(rng, 2, 9);
    // Division: b ÷ c with a whole-number answer, b below 100.
    const [b, op, c]: [number, Op, number] = divide ? [b0 * c0, "÷", c0] : [b0, "×", c0];
    const a = randomInt(rng, 10, 60);
    const calc: Calc = rng() < 0.7 || weak === "−" ? [a, weak, b, op, c] : [b, op, c, weak, a];
    const v = evaluate(calc);
    if (v === null || !fresh(calc) || !below100(calc)) continue;
    // Worked left to right, the answer must be different (else the question shows nothing).
    if (leftToRight(calc) === v) continue;
    return calc;
  }
}

/** The × or ÷ part of a three-number calculation, bracketed. */
function bracketed(c: Calc): string {
  const [x, o1, y, o2, z] = c;
  return strong(o2 as Op) ? `${x} ${o1} (${y} ${o2} ${z})` : `(${x} ${o1} ${y}) ${o2} ${z}`;
}

/** Plain arithmetic, fractions and negatives allowed (only to compare wrong options' values). */
const raw = (a: number, op: Op, b: number) =>
  op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b;

/** Wrong bracketings of a three-number calculation, each with its value: brackets round the
 * + or − part, and the numbers moved so the brackets go round a × or ÷ in another place. */
export function wrongBracketings(c: Calc): { label: string; value: number }[] {
  const [x, o1, y, o2, z] = c as [number, Op, number, Op, number];
  if (strong(o2))
    return [
      { label: `(${x} ${o1} ${y}) ${o2} ${z}`, value: raw(raw(x, o1, y), o2, z) },
      { label: `(${x} ${o2} ${y}) ${o1} ${z}`, value: raw(raw(x, o2, y), o1, z) },
    ];
  return [
    { label: `${x} ${o1} (${y} ${o2} ${z})`, value: raw(x, o1, raw(y, o2, z)) },
    { label: `${x} ${o2} (${y} ${o1} ${z})`, value: raw(x, o2, raw(y, o1, z)) },
  ];
}
const same = (a: number, b: number | null) => b !== null && Math.abs(a - b) < 1e-9;

/** Multiple choice with no mix-up link: the answer and distinct wrong options, shuffled. */
function choices(rng: Rng, answer: DxChoice, wrong: DxChoice[]) {
  const kept: DxChoice[] = [];
  for (const w of wrong)
    if (w.key !== answer.key && !kept.some((k) => k.key === w.key)) kept.push(w);
  return { choices: shuffle(rng, [answer, ...kept]), answer: answer.key, wrong: {} };
}
const text = (s: string): DxChoice => ({ key: s, label: s });

/** A money story: a fixed amount and a number of equal amounts (earned, or spent on pens). */
function story(rng: Rng) {
  for (;;) {
    const earns = rng() < 0.5;
    const a = randomInt(rng, earns ? 5 : 30, earns ? 60 : 90);
    const b = randomInt(rng, 2, 9);
    const c = randomInt(rng, 2, 9);
    const calc: Calc = [a, earns ? "+" : "−", b, "×", c];
    const v = evaluate(calc);
    if (v === null || v < 1 || !fresh(calc) || !below100(calc) || leftToRight(calc) === v) continue;
    return { earns, a, b, c, calc, v, name: pick(rng, NAMES) };
  }
}

export const D3_GENERATORS = {
  "ops-mixed": define({
    type: "numeric",
    description:
      "Work out a calculation of three numbers below 100 with + or − and one × or ÷ (no brackets): × and ÷ first.",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).ops;
      const c = mixed(rng);
      const [x, o1, y, o2, z] = c;
      const part = strong(o1 as Op) ? `${x} ${o1} ${y}` : `${y} ${o2} ${z}`;
      const v = String(evaluate(c));
      return {
        type: "numeric",
        prompt: d.q.workOut(written(c)),
        answer: v,
        wrong: {},
        hint: d.hint.terms,
        workedStep: d.step.terms(written(c), part, v),
      };
    },
  }),

  "ops-same-as": define({
    type: "multiple_choice",
    description:
      "Which bracketed calculation is the same as a calculation with + or − and one × or ÷ (all three options bracketed; two bracket a × or ÷)?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).ops;
      for (;;) {
        const c = mixed(rng);
        const v = evaluate(c);
        const wrong = wrongBracketings(c);
        // Every wrong option must have a different value (or none at all).
        if (wrong.some((w) => same(w.value, v))) continue;
        const right = bracketed(c);
        return {
          type: "multiple_choice",
          prompt: d.q.sameAs(written(c)),
          ...choices(
            rng,
            text(right),
            wrong.map((w) => text(w.label)),
          ),
          hint: d.hint.terms,
          workedStep: d.step.sameAs(written(c), right),
        };
      }
    },
  }),

  "ops-add-sub": define({
    type: "numeric",
    description: "Work out a − b + c (numbers below 100): only + and −, so left to right.",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).ops;
      for (;;) {
        const a = randomInt(rng, 20, 90);
        const b = randomInt(rng, 2, a - 2);
        const c = randomInt(rng, 2, 30);
        const calc: Calc = [a, "−", b, "+", c];
        if (!fresh(calc) || !below100(calc)) continue;
        const v = String(evaluate(calc));
        return {
          type: "numeric",
          prompt: d.q.workOut(written(calc)),
          answer: v,
          wrong: {},
          hint: d.hint.leftToRight,
          workedStep: d.step.leftToRight(written(calc), v),
        };
      }
    },
  }),

  "ops-story": define({
    type: "numeric",
    description:
      "A money story (an amount, then a number of equal amounts earned or spent): how much now? Typed answer.",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).ops;
      const s = story(rng);
      const ask = s.earns ? d.q.earns : d.q.buys;
      return {
        type: "numeric",
        prompt: ask(s.name, String(s.a), String(s.b), String(s.c)),
        answer: String(s.v),
        wrong: {},
        hint: d.hint.story,
        workedStep: d.step.story(bracketed(s.calc), String(s.v)),
      };
    },
  }),

  // ---- re-check forms (their own kinds, Stage 24c) ----

  "ops-two-terms": define({
    type: "numeric",
    description: "Work out a × b + c × d or a × b − c ÷ d (numbers below 100): each term first.",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).ops;
      for (;;) {
        const [a, b] = [randomInt(rng, 2, 9), randomInt(rng, 2, 9)];
        const [c, e] = [randomInt(rng, 2, 9), randomInt(rng, 2, 9)];
        const calc: Calc =
          rng() < 0.5 ? [a, "×", b, "+", c, "×", e] : [a, "×", b, "−", c * e, "÷", e];
        const v = evaluate(calc);
        if (v === null || !fresh(calc) || !below100(calc) || leftToRight(calc) === v) continue;
        const second = evaluate(calc.slice(4) as Calc);
        return {
          type: "numeric",
          prompt: d.q.workOut(written(calc)),
          answer: String(v),
          wrong: {},
          hint: d.hint.terms,
          workedStep: d.step.terms(
            written(calc),
            `${a} × ${b} = ${a * b}, ${calc.slice(4).join(" ")} = ${second}`,
            String(v),
          ),
        };
      }
    },
  }),

  "ops-story-calc": define({
    type: "multiple_choice",
    description:
      "A money story: which bracketed calculation tells it (two options bracket a ×, so the bracket position alone never decides)?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).ops;
      for (;;) {
        const s = story(rng);
        const wrong = wrongBracketings(s.calc);
        if (wrong.some((w) => same(w.value, s.v))) continue;
        // No option may be a lesson's calculation with brackets added (review N3: "(8 × 5) + 9"
        // is lesson A's 9 + 5 × 8): compared without brackets, by termsKey.
        if (wrong.some((w) => LESSON_KEYS.has(termsKey(w.label.replace(/[()]/g, ""))))) continue;
        const short = s.earns ? d.q.earnsShort : d.q.buysShort;
        const right = bracketed(s.calc);
        return {
          type: "multiple_choice",
          prompt: d.q.whichCalc(short(s.name, String(s.a), String(s.b), String(s.c))),
          ...choices(
            rng,
            text(right),
            wrong.map((w) => text(w.label)),
          ),
          hint: d.hint.story,
          workedStep: d.step.story(right, String(s.v)),
        };
      }
    },
  }),

  "ops-first": define({
    type: "multiple_choice",
    description:
      "In a calculation with + or − and one × or ÷ (no brackets), which part is worked out first?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).ops;
      const c = mixed(rng);
      const [x, o1, y, o2, z] = c;
      const first = strong(o1 as Op) ? `${x} ${o1} ${y}` : `${y} ${o2} ${z}`;
      const other = strong(o1 as Op) ? `${y} ${o2} ${z}` : `${x} ${o1} ${y}`;
      return {
        type: "multiple_choice",
        prompt: d.q.first(written(c)),
        ...choices(rng, text(first), [text(other)]),
        hint: d.hint.terms,
        workedStep: d.step.first(written(c), first),
      };
    },
  }),
} as const;
