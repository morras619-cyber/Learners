/**
 * Question templates. CODE computes every answer, so the answer key cannot be wrong.
 *
 * Which template is used for which ATP objective, and with which number ranges, is DATA
 * (data/curriculum/grade4_maths_question_templates.json -> the questions table), so it can
 * be reviewed and approved like any other content. Each template here only knows how to make
 * a question of its kind, its correct answer, and a short worked step to show afterwards.
 */
import { z } from "zod";
import { formatNumber as f, pick, randomInt, shuffle, type Rng } from "./numbers";
import { DOTS_LIMIT, type Visual } from "./visuals";

/**
 * The numbers behind a question, so the tutor (tutor.ts) can show how to work it out. Kept on
 * the server with the answer; never sent to the child's screen before they answer.
 */
export type Facts =
  | { kind: "count-on"; seq: number[]; step: number; forwards: boolean }
  | { kind: "compare-numbers"; a: number; b: number; bigger: boolean }
  | { kind: "odd-even"; n: number }
  | { kind: "place-value"; n: number; digit: number; place: number }
  | { kind: "round-off"; n: number; unit: number; below: number; above: number }
  | { kind: "missing-addend"; a: number; total: number }
  | { kind: "add-zero"; n: number; zeroFirst: boolean }
  | { kind: "add"; a: number; b: number }
  | { kind: "subtract"; a: number; b: number }
  | { kind: "multiply"; a: number; b: number }
  | { kind: "multiple-of"; d: number; answer: number }
  | { kind: "factor-of"; n: number; answer: number }
  | { kind: "divide"; n: number; d: number; q: number }
  | { kind: "add-fractions"; a: number; b: number; d: number };

type Common = { prompt: string; workedStep: string; visual?: Visual; facts: Facts };

export type GeneratedQuestion =
  | ({ type: "numeric"; answer: number } & Common)
  | ({ type: "multiple_choice"; choices: string[]; answer: string /* one of choices */ } & Common);

type Template<P extends z.ZodType> = {
  type: "numeric" | "multiple_choice";
  /** Plain description for admins. */
  description: string;
  params: P;
  generate: (params: z.infer<P>, rng: Rng) => GeneratedQuestion;
};

const define = <P extends z.ZodType>(t: Template<P>) => t;

const range = z
  .object({ min: z.number().int().min(0), max: z.number().int().positive() })
  .refine((r) => r.min < r.max, { error: "min must be below max" });

const PLACE_NAMES = ["units", "tens", "hundreds", "thousands", "ten thousands"];

/** Multiple-choice options: the answer plus distinct wrong options, shuffled. */
function choicesWith(rng: Rng, answer: string, wrong: string[], count = 4): string[] {
  const distinct = [...new Set(wrong.filter((w) => w !== answer))];
  return shuffle(rng, [answer, ...shuffle(rng, distinct).slice(0, count - 1)]);
}

export const TEMPLATES = {
  "count-on": define({
    type: "numeric",
    description: "Continue a counting sequence forwards or backwards in a given step.",
    params: z.object({
      steps: z.array(z.number().int().positive()).min(1),
      max: z.number().int().positive(),
    }),
    generate: ({ steps, max }, rng) => {
      const step = pick(rng, steps);
      const forwards = rng() < 0.5;
      // Start on a multiple of the step, leaving room for 4 numbers within 0..max.
      const k = randomInt(rng, 0, Math.floor(max / step) - 3);
      const seq = [0, 1, 2, 3].map((i) => step * (k + i));
      if (!forwards) seq.reverse();
      const answer = seq[3];
      return {
        type: "numeric",
        prompt: `Count ${forwards ? "forwards" : "backwards"} in ${step}s. What number comes next?\n${seq
          .slice(0, 3)
          .map(f)
          .join(", ")}, ___`,
        answer,
        visual: { kind: "numberLine", numbers: [...seq.slice(0, 3), null], step, forwards },
        facts: { kind: "count-on", seq, step, forwards },
        workedStep: `Each number is ${step} ${forwards ? "more" : "less"} than the one before: ${f(seq[2])} ${forwards ? "+" : "−"} ${step} = ${f(answer)}.`,
      };
    },
  }),

  "compare-numbers": define({
    type: "multiple_choice",
    description: "Choose the bigger or smaller of two whole numbers.",
    params: range,
    generate: ({ min, max }, rng) => {
      const a = randomInt(rng, min, max);
      let b = a;
      while (b === a) {
        // Often keep the first digit the same so the child must look further.
        b = rng() < 0.5 ? randomInt(rng, min, max) : a + randomInt(rng, -99, 99);
        if (b < min || b > max) b = a;
      }
      const bigger = rng() < 0.5;
      const answer = bigger ? Math.max(a, b) : Math.min(a, b);
      const [sa, sb] = [String(a), String(b)];
      let place = 0;
      if (sa.length === sb.length) {
        const i = [...sa].findIndex((d, idx) => d !== sb[idx]);
        place = sa.length - 1 - i;
      }
      const why =
        sa.length !== sb.length
          ? `${f(Math.max(a, b))} has more digits, so it is bigger.`
          : `Compare from the left. The first digits that differ are in the ${PLACE_NAMES[place]}: ${
              sa[sa.length - 1 - place]
            } and ${sb[sb.length - 1 - place]}. So ${f(Math.max(a, b))} is bigger.`;
      return {
        type: "multiple_choice",
        prompt: `Which number is ${bigger ? "bigger" : "smaller"}?`,
        choices: shuffle(rng, [f(a), f(b)]),
        answer: f(answer),
        workedStep: why,
        visual: { kind: "placeValue", numbers: [a, b] },
        facts: { kind: "compare-numbers", a, b, bigger },
      };
    },
  }),

  "odd-even": define({
    type: "multiple_choice",
    description: "Say whether a whole number is odd or even.",
    params: range,
    generate: ({ min, max }, rng) => {
      const n = randomInt(rng, min, max);
      const last = n % 10;
      const answer = n % 2 === 0 ? "Even" : "Odd";
      return {
        type: "multiple_choice",
        prompt: `Is ${f(n)} odd or even?`,
        choices: ["Odd", "Even"],
        answer,
        visual:
          n <= 30
            ? { kind: "pairs", count: n }
            : { kind: "placeValue", numbers: [n], highlightPlace: 0 },
        facts: { kind: "odd-even", n },
        workedStep: `Look at the last digit: ${last}. Numbers ending in 0, 2, 4, 6 or 8 are even; numbers ending in 1, 3, 5, 7 or 9 are odd. So ${f(n)} is ${answer.toLowerCase()}.`,
      };
    },
  }),

  "place-value": define({
    type: "numeric",
    description: "Give the value of one digit in a whole number.",
    params: range,
    generate: ({ min, max }, rng) => {
      for (;;) {
        const n = randomInt(rng, min, max);
        const s = String(n);
        // Ask about a non-zero digit that appears only once, so the question is clear.
        const options = [...s]
          .map((d, i) => ({ d, place: s.length - 1 - i }))
          .filter((o) => o.d !== "0" && s.split(o.d).length === 2);
        if (options.length === 0) continue;
        const { d, place } = pick(rng, options);
        const value = Number(d) * 10 ** place;
        return {
          type: "numeric",
          prompt: `What is the value of the digit ${d} in ${f(n)}?`,
          answer: value,
          visual: { kind: "placeValue", numbers: [n], highlightPlace: place },
          facts: { kind: "place-value", n, digit: Number(d), place },
          workedStep: `The ${d} is in the ${PLACE_NAMES[place]} place, so its value is ${d} × ${f(10 ** place)} = ${f(value)}.`,
        };
      }
    },
  }),

  "round-off": define({
    type: "numeric",
    description: "Round a whole number off to the nearest 10, 100 or 1 000.",
    params: z.object({
      to: z.array(z.union([z.literal(10), z.literal(100), z.literal(1000)])).min(1),
      min: z.number().int().min(0),
      max: z.number().int().positive(),
    }),
    generate: ({ to, min, max }, rng) => {
      const unit = pick(rng, to);
      const n = randomInt(rng, min, max);
      const below = Math.floor(n / unit) * unit;
      const above = below + unit;
      const deciding = Math.floor((n % unit) / (unit / 10));
      const answer = deciding >= 5 ? above : below;
      const place = PLACE_NAMES[Math.log10(unit) - 1];
      return {
        type: "numeric",
        prompt: `Round ${f(n)} off to the nearest ${f(unit)}.`,
        answer,
        visual: { kind: "roundLine", below, above, value: n },
        facts: { kind: "round-off", n, unit, below, above },
        workedStep:
          n % unit === 0
            ? `${f(n)} is already a multiple of ${f(unit)}, so it stays ${f(n)}.`
            : `${f(n)} is between ${f(below)} and ${f(above)}. Look at the ${place} digit: ${deciding}. ${
                deciding >= 5 ? "5 or more, so round up" : "Less than 5, so round down"
              } to ${f(answer)}.`,
      };
    },
  }),

  "missing-addend": define({
    type: "numeric",
    description: "Complete an addition number sentence with a missing number.",
    params: z.object({ max: z.number().int().min(4) }),
    generate: ({ max }, rng) => {
      const total = randomInt(rng, 2, max);
      const a = randomInt(rng, 1, total - 1);
      const answer = total - a;
      return {
        type: "numeric",
        prompt: `What number goes in the box?\n${f(a)} + □ = ${f(total)}`,
        answer,
        visual: { kind: "barModel", part: a, total },
        facts: { kind: "missing-addend", a, total },
        workedStep: `${f(total)} − ${f(a)} = ${f(answer)}. Check: ${f(a)} + ${f(answer)} = ${f(total)}.`,
      };
    },
  }),

  "add-zero": define({
    type: "numeric",
    description: "Add 0 to a whole number (additive property of 0).",
    params: z.object({ max: z.number().int().positive() }),
    generate: ({ max }, rng) => {
      const n = randomInt(rng, 1, max);
      const zeroFirst = rng() < 0.5;
      return {
        type: "numeric",
        prompt: `${zeroFirst ? `0 + ${f(n)}` : `${f(n)} + 0`} = □`,
        answer: n,
        workedStep: `Adding 0 does not change a number, so the answer is ${f(n)}.`,
        facts: { kind: "add-zero", n, zeroFirst },
      };
    },
  }),

  add: define({
    type: "numeric",
    description: "Add two whole numbers from the given range.",
    params: range,
    generate: ({ min, max }, rng) => {
      const a = randomInt(rng, min, max);
      const b = randomInt(rng, min, max);
      const answer = a + b;
      const places = Math.max(String(a).length, String(b).length);
      const parts = Array.from({ length: places }, (_, i) => {
        const p = 10 ** (places - 1 - i);
        return (Math.floor(a / p) % 10) * p + (Math.floor(b / p) % 10) * p;
      });
      return {
        type: "numeric",
        prompt: `${f(a)} + ${f(b)} = □`,
        answer,
        visual: { kind: "columns", a, b, op: "+" },
        facts: { kind: "add", a, b },
        workedStep: `Break the numbers up by place value and add each part: ${parts
          .map(f)
          .join(" + ")} = ${f(answer)}.`,
      };
    },
  }),

  subtract: define({
    type: "numeric",
    description: "Subtract a smaller whole number from a bigger one in the given range.",
    params: range,
    generate: ({ min, max }, rng) => {
      let a = randomInt(rng, min, max);
      let b = randomInt(rng, min, max);
      if (a === b) a = a === max ? a : a + 1;
      if (b > a) [a, b] = [b, a];
      const answer = a - b;
      return {
        type: "numeric",
        prompt: `${f(a)} − ${f(b)} = □`,
        answer,
        visual: { kind: "columns", a, b, op: "−" },
        facts: { kind: "subtract", a, b },
        workedStep: `${f(a)} − ${f(b)} = ${f(answer)}. Check with addition: ${f(b)} + ${f(answer)} = ${f(a)}.`,
      };
    },
  }),

  multiply: define({
    type: "numeric",
    description: "Multiply two whole numbers from the given ranges.",
    params: z.object({ a: range, b: range }),
    generate: ({ a: ra, b: rb }, rng) => {
      const a = randomInt(rng, ra.min, ra.max);
      const b = randomInt(rng, rb.min, rb.max);
      const answer = a * b;
      let workedStep: string;
      if (a >= 10 && a % 10 !== 0) {
        const tens = a - (a % 10);
        const units = a % 10;
        workedStep = `Break up ${f(a)} into ${f(tens)} and ${units}: ${f(tens)} × ${f(b)} = ${f(
          tens * b,
        )} and ${units} × ${f(b)} = ${f(units * b)}. Add them: ${f(tens * b)} + ${f(units * b)} = ${f(answer)}.`;
      } else if (b >= 2) {
        workedStep = `${f(a)} × ${f(b - 1)} = ${f(a * (b - 1))}. Add one more ${f(a)}: ${f(
          a * (b - 1),
        )} + ${f(a)} = ${f(answer)}.`;
      } else {
        workedStep = `Any number times 1 stays the same: ${f(a)} × 1 = ${f(answer)}.`;
      }
      return {
        type: "numeric",
        prompt: `${f(a)} × ${f(b)} = □`,
        answer,
        workedStep,
        visual: answer <= DOTS_LIMIT ? { kind: "dots", rows: a, cols: b } : undefined,
        facts: { kind: "multiply", a, b },
      };
    },
  }),

  "multiple-of": define({
    type: "multiple_choice",
    description: "Pick the number that is a multiple of a one-digit number.",
    params: z.object({ divisor: range, max: z.number().int().positive() }),
    generate: ({ divisor, max }, rng) => {
      const d = randomInt(rng, divisor.min, divisor.max);
      const answer = d * randomInt(rng, 2, Math.floor(max / d));
      const wrong: number[] = [];
      while (wrong.length < 3) {
        const w = randomInt(rng, d + 1, max);
        if (w % d !== 0 && !wrong.includes(w)) wrong.push(w);
      }
      return {
        type: "multiple_choice",
        prompt: `Which number is a multiple of ${d}?`,
        choices: choicesWith(rng, f(answer), wrong.map(f)),
        answer: f(answer),
        workedStep: `${f(answer)} ÷ ${d} = ${f(answer / d)} with nothing left over, so ${f(answer)} is a multiple of ${d}.`,
        facts: { kind: "multiple-of", d, answer },
      };
    },
  }),

  "factor-of": define({
    type: "multiple_choice",
    description: "Pick the number that is a factor of a whole number.",
    params: range,
    generate: ({ min, max }, rng) => {
      const n = randomInt(rng, min, max);
      const pool = Array.from({ length: Math.max(10, Math.min(n, 20)) }, (_, i) => i + 1);
      const factors = pool.filter((x) => n % x === 0);
      const nonFactors = pool.filter((x) => n % x !== 0);
      const middle = factors.filter((x) => x !== 1 && x !== n);
      const answer = pick(rng, middle.length ? middle : factors);
      return {
        type: "multiple_choice",
        prompt: `Which number is a factor of ${f(n)}?`,
        choices: choicesWith(rng, f(answer), nonFactors.map(f)),
        answer: f(answer),
        workedStep: `${f(n)} ÷ ${f(answer)} = ${f(n / answer)} with nothing left over, so ${f(answer)} is a factor of ${f(n)}.`,
        facts: { kind: "factor-of", n, answer },
      };
    },
  }),

  divide: define({
    type: "numeric",
    description: "Divide a whole number exactly by a one-digit number (no remainder).",
    params: z.object({ dividend: range, divisor: range }),
    generate: ({ dividend, divisor }, rng) => {
      for (;;) {
        const d = randomInt(rng, divisor.min, divisor.max);
        const qMin = Math.ceil(dividend.min / d);
        const qMax = Math.floor(dividend.max / d);
        if (qMin > qMax) continue;
        const q = randomInt(rng, qMin, qMax);
        const n = q * d;
        return {
          type: "numeric",
          prompt: `${f(n)} ÷ ${d} = □`,
          answer: q,
          visual: n <= DOTS_LIMIT ? { kind: "dots", rows: q, cols: d } : undefined,
          facts: { kind: "divide", n, d, q },
          workedStep: `${f(n)} ÷ ${d} = ${f(q)}. Check with multiplication: ${d} × ${f(q)} = ${f(n)}.`,
        };
      }
    },
  }),

  "add-fractions": define({
    type: "multiple_choice",
    description: "Add two common fractions with the same denominator (answer less than 1).",
    params: z.object({ denominators: z.array(z.number().int().min(3)).min(1) }),
    generate: ({ denominators }, rng) => {
      const d = pick(rng, denominators);
      const a = randomInt(rng, 1, d - 2);
      const b = randomInt(rng, 1, d - 1 - a);
      const sum = a + b;
      const frac = (n: number, m: number) => `${n}/${m}`;
      const answer = frac(sum, d);
      const wrong = [
        frac(sum, d + d), // adding the denominators too (a common mistake)
        frac(a * b, d),
        frac(sum + 1, d),
        frac(Math.max(1, sum - 1), d),
        frac(Math.abs(a - b) || 1, d),
      ];
      return {
        type: "multiple_choice",
        prompt: `${frac(a, d)} + ${frac(b, d)} = ?`,
        choices: choicesWith(rng, answer, wrong),
        answer,
        visual: { kind: "fractionBars", a, b, d },
        facts: { kind: "add-fractions", a, b, d },
        workedStep: `The denominators (bottom numbers) are the same, so keep ${d} and add the numerators (top numbers): ${a} + ${b} = ${sum}. Answer: ${answer}.`,
      };
    },
  }),
} as const;

export type TemplateKey = keyof typeof TEMPLATES;

export const TEMPLATE_KEYS = Object.keys(TEMPLATES) as TemplateKey[];

export function isTemplateKey(key: string): key is TemplateKey {
  return key in TEMPLATES;
}

/** Make one question from a template. Throws if the settings (params) are invalid. */
export function generateQuestion(key: string, params: unknown, rng: Rng): GeneratedQuestion {
  if (!isTemplateKey(key)) throw new Error(`Unknown question template "${key}".`);
  const t = TEMPLATES[key] as Template<z.ZodType>;
  return t.generate(t.params.parse(params), rng);
}

export function checkTemplateParams(key: string, params: unknown) {
  if (!isTemplateKey(key)) return { ok: false as const, error: `Unknown template "${key}"` };
  const r = (TEMPLATES[key] as Template<z.ZodType>).params.safeParse(params);
  return r.success ? { ok: true as const } : { ok: false as const, error: r.error.message };
}
