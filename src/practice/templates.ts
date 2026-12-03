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
import { en, type Messages } from "@/i18n/en";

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
  /** `m`: the words in the child's language. Random choices never depend on the language. */
  generate: (params: z.infer<P>, rng: Rng, m: Messages) => GeneratedQuestion;
};

const define = <P extends z.ZodType>(t: Template<P>) => t;

const range = z
  .object({ min: z.number().int().min(0), max: z.number().int().positive() })
  .refine((r) => r.min < r.max, { error: "min must be below max" });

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
    generate: ({ steps, max }, rng, m) => {
      const step = pick(rng, steps);
      const forwards = rng() < 0.5;
      // Start on a multiple of the step, leaving room for 4 numbers within 0..max.
      const k = randomInt(rng, 0, Math.floor(max / step) - 3);
      const seq = [0, 1, 2, 3].map((i) => step * (k + i));
      if (!forwards) seq.reverse();
      const answer = seq[3];
      return {
        type: "numeric",
        prompt: m.q.countOn(forwards, String(step), seq.slice(0, 3).map(f).join(", ")),
        answer,
        visual: { kind: "numberLine", numbers: [...seq.slice(0, 3), null], step, forwards },
        facts: { kind: "count-on", seq, step, forwards },
        workedStep: m.q.countOnStep(forwards, String(step), f(seq[2]), f(answer)),
      };
    },
  }),

  "compare-numbers": define({
    type: "multiple_choice",
    description: "Choose the bigger or smaller of two whole numbers.",
    params: range,
    generate: ({ min, max }, rng, m) => {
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
          ? m.q.compareMoreDigits(f(Math.max(a, b)))
          : m.q.compareFromLeft(
              m.places[place],
              sa[sa.length - 1 - place],
              sb[sb.length - 1 - place],
              f(Math.max(a, b)),
            );
      return {
        type: "multiple_choice",
        prompt: m.q.compare(bigger),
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
    generate: ({ min, max }, rng, m) => {
      const n = randomInt(rng, min, max);
      const last = n % 10;
      const answer = n % 2 === 0 ? m.q.even : m.q.odd;
      return {
        type: "multiple_choice",
        prompt: m.q.oddOrEven(f(n)),
        choices: [m.q.odd, m.q.even],
        answer,
        visual:
          n <= 30
            ? { kind: "pairs", count: n }
            : { kind: "placeValue", numbers: [n], highlightPlace: 0 },
        facts: { kind: "odd-even", n },
        workedStep: m.q.oddEvenStep(String(last), f(n), n % 2 === 0),
      };
    },
  }),

  "place-value": define({
    type: "numeric",
    description: "Give the value of one digit in a whole number.",
    params: range,
    generate: ({ min, max }, rng, m) => {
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
          prompt: m.q.placeValue(d, f(n)),
          answer: value,
          visual: { kind: "placeValue", numbers: [n], highlightPlace: place },
          facts: { kind: "place-value", n, digit: Number(d), place },
          workedStep: m.q.placeValueStep(d, m.places[place], f(10 ** place), f(value)),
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
    generate: ({ to, min, max }, rng, m) => {
      const unit = pick(rng, to);
      const n = randomInt(rng, min, max);
      const below = Math.floor(n / unit) * unit;
      const above = below + unit;
      const deciding = Math.floor((n % unit) / (unit / 10));
      const answer = deciding >= 5 ? above : below;
      const place = m.places[Math.log10(unit) - 1];
      return {
        type: "numeric",
        prompt: m.q.roundOff(f(n), f(unit)),
        answer,
        visual: { kind: "roundLine", below, above, value: n },
        facts: { kind: "round-off", n, unit, below, above },
        workedStep:
          n % unit === 0
            ? m.q.roundAlready(f(n), f(unit))
            : m.q.roundStep(
                f(n),
                f(below),
                f(above),
                place,
                String(deciding),
                deciding >= 5,
                f(answer),
              ),
      };
    },
  }),

  "missing-addend": define({
    type: "numeric",
    description: "Complete an addition number sentence with a missing number.",
    params: z.object({ max: z.number().int().min(4) }),
    generate: ({ max }, rng, m) => {
      const total = randomInt(rng, 2, max);
      const a = randomInt(rng, 1, total - 1);
      const answer = total - a;
      return {
        type: "numeric",
        prompt: m.q.missingAddend(f(a), f(total)),
        answer,
        visual: { kind: "barModel", part: a, total },
        facts: { kind: "missing-addend", a, total },
        workedStep: m.q.missingAddendStep(f(total), f(a), f(answer)),
      };
    },
  }),

  "add-zero": define({
    type: "numeric",
    description: "Add 0 to a whole number (additive property of 0).",
    params: z.object({ max: z.number().int().positive() }),
    generate: ({ max }, rng, m) => {
      const n = randomInt(rng, 1, max);
      const zeroFirst = rng() < 0.5;
      return {
        type: "numeric",
        prompt: `${zeroFirst ? `0 + ${f(n)}` : `${f(n)} + 0`} = □`,
        answer: n,
        workedStep: m.q.addZeroStep(f(n)),
        facts: { kind: "add-zero", n, zeroFirst },
      };
    },
  }),

  add: define({
    type: "numeric",
    description: "Add two whole numbers from the given range.",
    params: range,
    generate: ({ min, max }, rng, m) => {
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
        workedStep: m.q.addStep(parts.map(f).join(" + "), f(answer)),
      };
    },
  }),

  subtract: define({
    type: "numeric",
    description: "Subtract a smaller whole number from a bigger one in the given range.",
    params: range,
    generate: ({ min, max }, rng, m) => {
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
        workedStep: m.q.subtractStep(f(a), f(b), f(answer)),
      };
    },
  }),

  multiply: define({
    type: "numeric",
    description: "Multiply two whole numbers from the given ranges.",
    params: z.object({ a: range, b: range }),
    generate: ({ a: ra, b: rb }, rng, m) => {
      const a = randomInt(rng, ra.min, ra.max);
      const b = randomInt(rng, rb.min, rb.max);
      const answer = a * b;
      let workedStep: string;
      if (a >= 10 && a % 10 !== 0) {
        const tens = a - (a % 10);
        const units = a % 10;
        workedStep = m.q.multiplyBreak(
          f(a),
          f(tens),
          String(units),
          f(b),
          f(tens * b),
          f(units * b),
          f(answer),
        );
      } else if (b >= 2) {
        workedStep = m.q.multiplyOneMore(f(a), f(b - 1), f(a * (b - 1)), f(answer));
      } else {
        workedStep = m.q.multiplyByOne(f(a), f(answer));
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
    generate: ({ divisor, max }, rng, m) => {
      const d = randomInt(rng, divisor.min, divisor.max);
      const answer = d * randomInt(rng, 2, Math.floor(max / d));
      const wrong: number[] = [];
      while (wrong.length < 3) {
        const w = randomInt(rng, d + 1, max);
        if (w % d !== 0 && !wrong.includes(w)) wrong.push(w);
      }
      return {
        type: "multiple_choice",
        prompt: m.q.multipleOf(String(d)),
        choices: choicesWith(rng, f(answer), wrong.map(f)),
        answer: f(answer),
        workedStep: m.q.multipleOfStep(f(answer), String(d), f(answer / d)),
        facts: { kind: "multiple-of", d, answer },
      };
    },
  }),

  "factor-of": define({
    type: "multiple_choice",
    description: "Pick the number that is a factor of a whole number.",
    params: range,
    generate: ({ min, max }, rng, m) => {
      const n = randomInt(rng, min, max);
      const pool = Array.from({ length: Math.max(10, Math.min(n, 20)) }, (_, i) => i + 1);
      const factors = pool.filter((x) => n % x === 0);
      const nonFactors = pool.filter((x) => n % x !== 0);
      const middle = factors.filter((x) => x !== 1 && x !== n);
      const answer = pick(rng, middle.length ? middle : factors);
      return {
        type: "multiple_choice",
        prompt: m.q.factorOf(f(n)),
        choices: choicesWith(rng, f(answer), nonFactors.map(f)),
        answer: f(answer),
        workedStep: m.q.factorOfStep(f(n), f(answer), f(n / answer)),
        facts: { kind: "factor-of", n, answer },
      };
    },
  }),

  divide: define({
    type: "numeric",
    description: "Divide a whole number exactly by a one-digit number (no remainder).",
    params: z.object({ dividend: range, divisor: range }),
    generate: ({ dividend, divisor }, rng, m) => {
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
          workedStep: m.q.divideStep(f(n), String(d), f(q)),
        };
      }
    },
  }),

  "add-fractions": define({
    type: "multiple_choice",
    description: "Add two common fractions with the same denominator (answer less than 1).",
    params: z.object({ denominators: z.array(z.number().int().min(3)).min(1) }),
    generate: ({ denominators }, rng, m) => {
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
        workedStep: m.q.fractionStep(String(d), String(a), String(b), String(sum), answer),
      };
    },
  }),
} as const;

export type TemplateKey = keyof typeof TEMPLATES;

export const TEMPLATE_KEYS = Object.keys(TEMPLATES) as TemplateKey[];

export function isTemplateKey(key: string): key is TemplateKey {
  return key in TEMPLATES;
}

/**
 * Make one question from a template, worded in the child's language (English if not given).
 * Throws if the settings (params) are invalid.
 */
export function generateQuestion(
  key: string,
  params: unknown,
  rng: Rng,
  m: Messages = en,
): GeneratedQuestion {
  if (!isTemplateKey(key)) throw new Error(`Unknown question template "${key}".`);
  const t = TEMPLATES[key] as Template<z.ZodType>;
  return t.generate(t.params.parse(params), rng, m);
}

export function checkTemplateParams(key: string, params: unknown) {
  if (!isTemplateKey(key)) return { ok: false as const, error: `Unknown template "${key}"` };
  const r = (TEMPLATES[key] as Template<z.ZodType>).params.safeParse(params);
  return r.success ? { ok: true as const } : { ok: false as const, error: r.error.message };
}
