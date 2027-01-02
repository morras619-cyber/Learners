/**
 * Check-up question generators. CODE computes every right answer AND the typical wrong
 * answers, so a wrong answer can be linked to the misunderstanding it most likely comes from.
 *
 *  - `wrong` maps a predicted wrong answer to a misconception code (see MISCONCEPTIONS).
 *    A wrong answer that is not predicted is simply wrong: we do not guess why.
 *  - One wrong answer is only a POSSIBLE sign. The evidence rules (evidence.ts) decide when
 *    a pattern is strong enough to tell a parent.
 *  - Which generator is used for which skill, question category and ATP objective is DATA
 *    (data/diagnostics/*.json), reviewed like other content.
 *  - The language never changes which numbers are chosen (tests check this).
 */
import { z } from "zod";
import type { Messages } from "@/i18n";
import { formatNumber, pick, randomInt, shuffle, type Rng } from "@/practice/numbers";
import type { Visual } from "@/practice/visuals";
import {
  addFractions,
  compareFractions,
  formatFraction as F,
  frac,
  gcd,
  isPositive,
  mixed,
  parseFraction,
  sameValue,
  simplest,
  type Fraction,
} from "./fractions";

/** Every misunderstanding the generators can point to. Described for adults in the data file. */
export const MISCONCEPTIONS = [
  "WHOLE_NUMBER_THINKING",
  "EQUIV_ADDS_SAME_NUMBER",
  "EQUIV_CHANGES_ONE_PART",
  "ADDS_TOPS_AND_BOTTOMS",
  "NO_COMMON_DENOMINATOR",
  "MIXED_DROPS_WHOLE",
  "MIXED_SUBTRACTS_BACKWARDS",
  "MIXED_CONVERSION",
  "OF_DIVIDES_ONLY",
  "OF_MULTIPLIES_BY_BOTTOM",
  "OF_SWAPS_NUMBERS",
  "PERCENT_FROM_DIGITS",
  "PERCENT_AS_PLAIN_NUMBER",
  "PART_TO_PART",
  "FRACTION_UPSIDE_DOWN",
  "STOPS_AFTER_FIRST_STEP",
  "ANSWERS_A_DIFFERENT_QUESTION",
  "WRONG_OPERATION",
] as const;
export type Misconception = (typeof MISCONCEPTIONS)[number];

export type DxChoice = { key: string; label: string };

type Base = {
  prompt: string;
  /** Shown after answering in practice (never during a check-up). */
  workedStep: string;
  /** Shown before answering, only in "practise with hints". */
  hint: string;
  visual?: Visual;
  /** Predicted wrong answer (choice key, number, or fraction as written) -> misconception. */
  wrong: Partial<Record<string, Misconception>>;
};

export type DxQuestion =
  | (Base & { type: "multiple_choice"; choices: DxChoice[]; answer: string /* a key */ })
  | (Base & { type: "numeric"; answer: string /* digits */ })
  | (Base & {
      type: "fraction";
      answer: string /* as written */;
      allowWhole: boolean;
      /**
       * Which ways of writing the right amount count as right. By default any (2/4 for 1/2).
       * "exact": only the answer as written (for "simplest form"). "noWhole": any fraction of
       * the same amount with no whole number (for "write 2 1/3 as a fraction").
       */
      form?: "exact" | "noWhole";
    });

/** Made-up South African first names for word problems (no real children). */
const NAMES = [
  "Sipho",
  "Naledi",
  "Ayanda",
  "Thandi",
  "Mpho",
  "Lerato",
  "Bongani",
  "Zanele",
  "Kagiso",
  "Lwazi",
  "Anele",
  "Refilwe",
  "Pieter",
  "Annelie",
] as const;

function twoNames(rng: Rng): [string, string] {
  const [a, b] = shuffle(rng, NAMES);
  return [a, b];
}

const ints = z.array(z.number().int().min(2).max(100)).min(1);
const pairs = z
  .array(z.tuple([z.number().int().min(2).max(100), z.number().int().min(2).max(100)]))
  .min(1)
  .refine((ps) => ps.every(([a, b]) => b % a === 0), {
    error: "the second bottom number must be a multiple of the first",
  });
const ops = z.array(z.enum(["+", "-"])).min(1);
const fractionList = z
  .array(z.string().regex(/^\d{1,2}\/\d{1,3}$/))
  .min(1)
  .refine((fs) => fs.every((f) => Number(f.split("/")[0]) < Number(f.split("/")[1])), {
    error: "fractions must be less than 1",
  });

const parseList = (fs: string[]) => fs.map((f) => parseFraction(f)!);

/** Keep wrong answers that are real, distinct and not the right amount. */
/**
 * The wrong answers each mix-up predicts. An answer that two DIFFERENT mix-ups both predict
 * (for fractions: the same amount, so 2/6 and 1/3 clash) proves neither, so it is left out:
 * the child then gets the general hint and no mix-up is recorded (Stage 49, founder decision
 * 1: never an unsupported diagnosis).
 */
function cleanWrong(
  answer: Fraction,
  entries: [Fraction, Misconception][],
): Record<string, Misconception> {
  const kept: [Fraction, Misconception][] = [];
  const clashing: Fraction[] = [];
  for (const [f, code] of entries) {
    if (!isPositive(f) || sameValue(f, answer)) continue;
    const same = kept.find(([g]) => sameValue(f, g));
    if (!same) kept.push([f, code]);
    else if (same[1] !== code) clashing.push(f);
  }
  const out: Record<string, Misconception> = {};
  for (const [f, code] of kept) {
    if (!clashing.some((c) => sameValue(c, f))) out[F(f)] = code;
  }
  return out;
}

function cleanNumbers(answer: number, entries: [number, Misconception][]) {
  const out: Record<string, Misconception> = {};
  const clashing = new Set<string>();
  for (const [n, code] of entries) {
    if (!Number.isInteger(n) || n <= 0 || n === answer) continue;
    const key = String(n);
    if (!(key in out)) out[key] = code;
    else if (out[key] !== code) clashing.add(key);
  }
  for (const key of clashing) delete out[key];
  return out;
}

/** Multiple choice: the answer plus up to `count - 1` distinct wrong options, shuffled. */
function mc(
  rng: Rng,
  answer: DxChoice,
  wrong: { choice: DxChoice; code?: Misconception }[],
  count = 4,
): { choices: DxChoice[]; answer: string; wrong: Record<string, Misconception> } {
  const seen = new Set([answer.key]);
  const kept: { choice: DxChoice; code?: Misconception }[] = [];
  // An option two different mix-ups both lead to proves neither (see cleanWrong).
  const codes = new Map<string, Set<Misconception>>();
  for (const w of wrong) {
    if (!w.code) continue;
    codes.set(w.choice.key, (codes.get(w.choice.key) ?? new Set()).add(w.code));
  }
  const clashing = (key: string) => (codes.get(key)?.size ?? 0) > 1;
  // Options that point to a misunderstanding first, then the others.
  const ordered = [
    ...wrong.filter((w) => w.code),
    ...shuffle(
      rng,
      wrong.filter((w) => !w.code),
    ),
  ];
  for (const w of ordered) {
    if (seen.has(w.choice.key) || kept.length >= count - 1) continue;
    seen.add(w.choice.key);
    kept.push(w);
  }
  const map: Record<string, Misconception> = {};
  for (const w of kept) if (w.code && !clashing(w.choice.key)) map[w.choice.key] = w.code;
  return {
    choices: shuffle(rng, [answer, ...kept.map((k) => k.choice)]),
    answer: answer.key,
    wrong: map,
  };
}

const fc = (f: Fraction): DxChoice => ({ key: F(f), label: F(f) });

/** Two fractions where one bottom number is a multiple of the other, for + or -. */
function relatedPair(rng: Rng, ps: [number, number][], op: "+" | "-") {
  const [d1, d2] = pick(rng, ps);
  for (let tries = 0; tries < 50; tries++) {
    const firstSmallBottom = rng() < 0.5;
    const dx = firstSmallBottom ? d1 : d2;
    const dy = firstSmallBottom ? d2 : d1;
    const X = frac(randomInt(rng, 1, dx - 1), dx);
    const Y = frac(randomInt(rng, 1, dy - 1), dy);
    if (op === "-" && compareFractions(X, Y) <= 0) continue;
    return { X, Y, d1, d2 };
  }
  // Always possible: the largest fraction over the small bottom, minus 1 over the big one.
  return { X: frac(d1 - 1, d1), Y: frac(1, d2), d1, d2 };
}

/** The usual mistakes when adding or subtracting two fractions. */
function fractionSumMistakes(X: Fraction, Y: Fraction, op: "+" | "-", d2: number, d1: number) {
  const s = op === "+" ? 1 : -1;
  const tops = X.n + s * Y.n;
  const bottoms = X.d + s * Y.d;
  const list: [Fraction, Misconception][] = [];
  if (tops > 0 && bottoms > 0) list.push([frac(tops, bottoms), "ADDS_TOPS_AND_BOTTOMS"]);
  if (tops > 0) {
    list.push([frac(tops, d2), "NO_COMMON_DENOMINATOR"]);
    list.push([frac(tops, d1), "NO_COMMON_DENOMINATOR"]);
  }
  return list;
}

/** Settings shared by the "compare two fractions" re-check forms. */
const comparePairParams = z.object({
  mode: z.enum(["same-bottom", "same-top", "related"]),
  denominators: ints.optional(),
  pairs: pairs.optional(),
  /** "related" only: about 1 in 4 pairs are the same amount (2/3 and 4/6). */
  allowEqual: z.boolean().optional(),
});

/**
 * Two fractions to compare. `fooled` is the one a child would choose as bigger by looking at
 * the bigger numbers ("whole number thinking"), when that choice would be wrong; otherwise null.
 */
function comparePair(
  p: z.infer<typeof comparePairParams>,
  rng: Rng,
): { A: Fraction; B: Fraction; fooled: "A" | "B" | null } {
  const ds = [...new Set(p.denominators ?? [3, 4, 5, 6, 8, 10])];
  let A: Fraction;
  let B: Fraction;
  let fooled: Fraction | null = null;
  if (p.mode === "same-bottom") {
    const d = pick(rng, ds.filter((x) => x >= 3).length ? ds.filter((x) => x >= 3) : [5]);
    const [a, b] = shuffle(
      rng,
      Array.from({ length: d - 1 }, (_, i) => i + 1),
    );
    A = frac(a, d);
    B = frac(b, d);
  } else if (p.mode === "same-top") {
    const [x, y] = shuffle(rng, ds);
    const small = Math.min(x, y);
    const t = randomInt(rng, 1, Math.min(3, small - 1));
    A = frac(t, x);
    B = frac(t, y);
    fooled = x > y ? A : B; // bigger bottom number, smaller amount
  } else {
    const [d1, d2] = pick(rng, p.pairs ?? [[2, 4]]);
    const k = d2 / d1;
    const a = randomInt(rng, 1, d1 - 1);
    let small = frac(a, d1);
    let other = frac(a * k, d2);
    if (!(p.allowEqual && rng() < 0.25)) {
      const lo = a * k + 1;
      const hi = d2 - 1;
      // Prefer more parts but a smaller amount (e.g. 3/8 against 1/2), so the numbers mislead.
      const fewer = Array.from({ length: a * k - 1 }, (_, i) => i + 1).filter((b) => b > a);
      if (fewer.length > 0 && rng() < 0.7) other = frac(pick(rng, fewer), d2);
      else if (lo <= hi) other = frac(randomInt(rng, lo, hi), d2);
      else other = frac(randomInt(rng, 1, a * k - 1), d2);
    }
    small = frac(a, d1);
    if (compareFractions(other, small) <= 0) fooled = other;
    [A, B] = rng() < 0.5 ? [small, other] : [other, small];
  }
  return { A, B, fooled: fooled === null ? null : fooled === A ? "A" : "B" };
}

const sym = (op: "+" | "-") => (op === "+" ? "+" : "−");

type Generator<P extends z.ZodType> = {
  type: DxQuestion["type"];
  description: string;
  params: P;
  /** The misunderstandings this kind of question can show (used to pick follow-ups). */
  reveals: readonly Misconception[];
  generate: (p: z.infer<P>, rng: Rng, m: Messages) => DxQuestion;
};
const define = <P extends z.ZodType>(g: Generator<P>) => g;

export const GENERATORS = {
  "compare-unit": define({
    type: "multiple_choice",
    description: "Which is bigger: two fractions with the same top number?",
    params: z.object({ denominators: ints.min(2), sameTopUpTo: z.number().int().min(1).max(9) }),
    reveals: ["WHOLE_NUMBER_THINKING"],
    generate: ({ denominators, sameTopUpTo }, rng, m) => {
      const [a, b] = shuffle(rng, [...new Set(denominators)]);
      const small = Math.min(a, b);
      const big = Math.max(a, b);
      const top = randomInt(rng, 1, Math.min(sameTopUpTo, small - 1));
      const answer = frac(top, small);
      const other = frac(top, big);
      const r = mc(rng, fc(answer), [{ choice: fc(other), code: "WHOLE_NUMBER_THINKING" }], 2);
      return {
        type: "multiple_choice",
        prompt: m.dx.q.whichBigger,
        ...r,
        hint: m.dx.step.morePiecesHint,
        workedStep: m.dx.step.morePieces(F(answer)),
      };
    },
  }),

  "compare-related": define({
    type: "multiple_choice",
    description:
      "Which is bigger: one bottom number a multiple of the other. The fraction with the bigger top number is the smaller one when possible.",
    params: z.object({ pairs }),
    reveals: ["WHOLE_NUMBER_THINKING"],
    generate: ({ pairs: ps }, rng, m) => {
      const [d1, d2] = pick(rng, ps);
      const k = d2 / d1;
      let A = frac(1, d1);
      let B = frac(1, d2);
      for (let tries = 0; tries < 50; tries++) {
        const a = randomInt(rng, 1, d1 - 1);
        const lo = a + 1;
        const hi = Math.min(a * k - 1, d2 - 1);
        const b = lo <= hi ? randomInt(rng, lo, hi) : randomInt(rng, 1, d2 - 1);
        if (b === a * k) continue;
        A = frac(a, d1);
        B = frac(b, d2);
        break;
      }
      const bigger = compareFractions(A, B) > 0 ? A : B;
      const smaller = bigger === A ? B : A;
      // Choosing the smaller one is "whole number thinking" if its numbers are bigger.
      const fooled = smaller.n > bigger.n || smaller.d > bigger.d;
      const r = mc(
        rng,
        fc(bigger),
        [{ choice: fc(smaller), code: fooled ? "WHOLE_NUMBER_THINKING" : undefined }],
        2,
      );
      return {
        type: "multiple_choice",
        prompt: m.dx.q.whichBigger,
        ...r,
        hint: m.dx.step.sameBottomHint,
        workedStep: m.dx.step.sameBottom(F(A), F(frac(A.n * k, d2)), F(bigger)),
      };
    },
  }),

  "order-fractions": define({
    type: "multiple_choice",
    description: "Order three unit fractions (top number 1) from smallest to biggest.",
    params: z.object({ denominators: ints.min(3) }),
    reveals: ["WHOLE_NUMBER_THINKING"],
    generate: ({ denominators }, rng, m) => {
      const ds = shuffle(rng, [...new Set(denominators)]).slice(0, 3);
      const fr = ds.map((d) => frac(1, d));
      const list = (xs: Fraction[]) => xs.map(F).join(", ");
      const right = [...fr].sort(compareFractions);
      const byBottom = [...fr].sort((x, y) => x.d - y.d);
      const mixedUp = [right[1], right[0], right[2]];
      const choice = (xs: Fraction[]) => ({ key: list(xs), label: list(xs) });
      const r = mc(
        rng,
        choice(right),
        [{ choice: choice(byBottom), code: "WHOLE_NUMBER_THINKING" }, { choice: choice(mixedUp) }],
        3,
      );
      return {
        type: "multiple_choice",
        prompt: m.dx.q.whichOrder,
        ...r,
        hint: m.dx.step.morePiecesHint,
        workedStep: m.dx.step.order(list(right)),
      };
    },
  }),

  claim: define({
    type: "multiple_choice",
    description:
      "Someone makes a claim; is it right? About 4 in 10 claims are true, so 'No' is not always the answer. Saying 'yes' to a false claim shows the misunderstanding built into it.",
    params: z.object({
      about: z.enum(["compare", "equiv", "add", "mixed", "percent"]),
      pairs: pairs.optional(),
      fractions: fractionList.optional(),
    }),
    reveals: [
      "WHOLE_NUMBER_THINKING",
      "EQUIV_ADDS_SAME_NUMBER",
      "ADDS_TOPS_AND_BOTTOMS",
      "MIXED_SUBTRACTS_BACKWARDS",
      "PERCENT_FROM_DIGITS",
    ],
    generate: (p, rng, m) => {
      const [name] = twoNames(rng);
      const isTrue = rng() < 0.4;
      let said = "";
      let truth = "";
      let code: Misconception;
      switch (p.about) {
        case "compare": {
          const [a, b] = shuffle(rng, [2, 3, 4, 5, 6, 8, 10]);
          const big = frac(1, Math.min(a, b));
          const small = frac(1, Math.max(a, b));
          said = isTrue
            ? m.dx.q.claimBigger(F(big), F(small))
            : m.dx.q.claimBigger(F(small), F(big));
          truth = m.dx.q.claimBigger(F(big), F(small));
          code = "WHOLE_NUMBER_THINKING";
          break;
        }
        case "equiv": {
          const f = pick(rng, parseList(p.fractions ?? ["1/2", "2/3", "3/4", "2/5"]));
          const k = randomInt(rng, 2, 4);
          const right = frac(f.n * k, f.d * k);
          const added = frac(f.n + k, f.d + k);
          said = m.dx.q.claimSame(F(f), F(isTrue ? right : added));
          truth = m.dx.q.claimSame(F(f), F(right));
          code = "EQUIV_ADDS_SAME_NUMBER";
          break;
        }
        case "add": {
          const { X, Y, d1, d2 } = relatedPair(rng, p.pairs ?? [[2, 4]], "+");
          const sum = addFractions(X, Y, 1, d2);
          const tops = frac(X.n + Y.n, d1 + d2);
          said = m.dx.q.claimSum(F(X), "+", F(Y), F(isTrue ? sum : tops));
          truth = m.dx.q.claimSum(F(X), "+", F(Y), F(sum));
          code = "ADDS_TOPS_AND_BOTTOMS";
          break;
        }
        case "mixed": {
          const d = pick(rng, [3, 4, 5, 6, 8]);
          const x = randomInt(rng, 1, d - 2);
          const y = randomInt(rng, x + 1, d - 1);
          const w1 = randomInt(rng, 3, 6);
          const w2 = randomInt(rng, 1, w1 - 1);
          const A = mixed(w1, x, d);
          const B = mixed(w2, y, d);
          const right = addFractions(A, B, -1, d);
          const backwards = mixed(w1 - w2, y - x, d);
          said = m.dx.q.claimSum(F(A), "−", F(B), F(isTrue ? right : backwards));
          truth = m.dx.q.claimSum(F(A), "−", F(B), F(right));
          code = "MIXED_SUBTRACTS_BACKWARDS";
          break;
        }
        case "percent": {
          const f = pick(rng, parseList(p.fractions ?? ["1/4", "1/5", "1/20", "3/4", "2/5"]));
          const pct = (f.n * 100) / f.d;
          const digits = f.n === 1 ? f.d : Number(`${f.n}${f.d}`);
          const wrongPct = digits === pct ? pct + 10 : digits;
          said = m.dx.q.claimPercent(F(f), String(isTrue ? pct : wrongPct));
          truth = m.dx.q.claimPercent(F(f), String(pct));
          code = "PERCENT_FROM_DIGITS";
          break;
        }
      }
      const yes = { key: "yes", label: m.dx.q.yes };
      const no = { key: "no", label: m.dx.q.no };
      return {
        type: "multiple_choice",
        prompt: m.dx.q.claim(name, said),
        choices: [yes, no],
        answer: isTrue ? "yes" : "no",
        wrong: isTrue ? {} : { yes: code },
        hint: m.dx.step.claimHint,
        workedStep: isTrue ? m.dx.step.claimRight : m.dx.step.claimWrong(truth),
      };
    },
  }),

  "equiv-choose": define({
    type: "multiple_choice",
    description: "Which fraction is the same as a/b? (multiply top and bottom by the same number)",
    params: z.object({
      fractions: fractionList,
      maxMultiplier: z.number().int().min(2).max(10),
      picture: z.boolean().optional(),
    }),
    reveals: ["EQUIV_ADDS_SAME_NUMBER", "EQUIV_CHANGES_ONE_PART"],
    generate: ({ fractions, maxMultiplier, picture }, rng, m) => {
      const f = pick(rng, parseList(fractions));
      const k = randomInt(rng, 2, maxMultiplier);
      const answer = frac(f.n * k, f.d * k);
      const options: { choice: DxChoice; code?: Misconception }[] = [];
      const add = (g: Fraction, code?: Misconception) => {
        if (isPositive(g) && !sameValue(g, answer) && g.n < 100 && g.d < 1000)
          options.push({ choice: fc(g), code });
      };
      add(frac(f.n + k, f.d + k), "EQUIV_ADDS_SAME_NUMBER");
      add(frac(f.n + (k - 1) * f.d, f.d * k), "EQUIV_ADDS_SAME_NUMBER");
      add(frac(f.n * k, f.d), "EQUIV_CHANGES_ONE_PART");
      add(frac(f.n, f.d * k), "EQUIV_CHANGES_ONE_PART");
      add(frac(f.n * k + 1, f.d * k));
      const r = mc(rng, fc(answer), options);
      return {
        type: "multiple_choice",
        prompt: m.dx.q.sameAs(F(f)),
        ...r,
        visual: picture ? { kind: "fractionStrips", strips: [{ n: f.n, d: f.d }] } : undefined,
        hint: m.dx.step.timesBothHint,
        workedStep: m.dx.step.timesBoth(F(f), String(k), F(answer)),
      };
    },
  }),

  "equiv-missing": define({
    type: "numeric",
    description: "Fill in the missing top or bottom number of an equivalent fraction.",
    params: z.object({ fractions: fractionList, maxMultiplier: z.number().int().min(2).max(10) }),
    reveals: ["EQUIV_ADDS_SAME_NUMBER"],
    generate: ({ fractions, maxMultiplier }, rng, m) => {
      const f = pick(rng, parseList(fractions));
      const k = randomInt(rng, 2, maxMultiplier);
      const missingTop = rng() < 0.6;
      const answer = missingTop ? f.n * k : f.d * k;
      // Adding the same number to both parts instead of multiplying.
      const added = missingTop ? f.n + (f.d * k - f.d) : f.d + (f.n * k - f.n);
      return {
        type: "numeric",
        prompt: missingTop
          ? m.dx.q.missingTop(F(f), String(f.d * k))
          : m.dx.q.missingBottom(F(f), String(f.n * k)),
        answer: String(answer),
        wrong: cleanNumbers(answer, [[added, "EQUIV_ADDS_SAME_NUMBER"]]),
        hint: m.dx.step.timesBothHint,
        workedStep: m.dx.step.timesBoth(F(f), String(k), F(frac(f.n * k, f.d * k))),
      };
    },
  }),

  "equiv-same-amount": define({
    type: "multiple_choice",
    description: "Word problem: two people eat equivalent fractions of a pizza. Who ate more?",
    params: z.object({ fractions: fractionList, maxMultiplier: z.number().int().min(2).max(10) }),
    reveals: ["WHOLE_NUMBER_THINKING"],
    generate: ({ fractions, maxMultiplier }, rng, m) => {
      const f = pick(rng, parseList(fractions));
      const k = randomInt(rng, 2, maxMultiplier);
      const g = frac(f.n * k, f.d * k);
      const [p, q] = twoNames(rng);
      const pHasBig = rng() < 0.5;
      const [a, b] = pHasBig ? [g, f] : [f, g];
      const bigKey = pHasBig ? "first" : "second";
      const smallKey = pHasBig ? "second" : "first";
      return {
        type: "multiple_choice",
        prompt: m.dx.q.whoAteMore(p, F(a), q, F(b)),
        choices: [
          { key: "first", label: p },
          { key: "second", label: q },
          { key: "same", label: m.dx.q.ateSame },
        ],
        answer: "same",
        wrong: { [bigKey]: "WHOLE_NUMBER_THINKING", [smallKey]: undefined },
        hint: m.dx.step.timesBothHint,
        workedStep: m.dx.step.sameAmount(F(f), F(g)),
      };
    },
  }),

  "add-concept": define({
    type: "multiple_choice",
    description: "Which sum, written with the same bottom numbers, gives the same answer?",
    params: z.object({ pairs, ops }),
    reveals: ["NO_COMMON_DENOMINATOR"],
    generate: ({ pairs: ps, ops: os }, rng, m) => {
      const op = pick(rng, os);
      const { X, Y, d1, d2 } = relatedPair(rng, ps, op);
      const k = d2 / d1;
      const up = (f: Fraction) => (f.d === d2 ? f : frac(f.n * k, d2));
      const label = (a: Fraction, b: Fraction) => `${F(a)} ${sym(op)} ${F(b)}`;
      const c = (a: Fraction, b: Fraction) => ({ key: label(a, b), label: label(a, b) });
      const s = op === "+" ? 1 : -1;
      const options: { choice: DxChoice; code?: Misconception }[] = [
        { choice: c(frac(X.n, d2), frac(Y.n, d2)), code: "NO_COMMON_DENOMINATOR" },
      ];
      options.push({ choice: c(frac(X.n * k, d2), frac(Y.n * k, d2)) });
      // Always valid: one more part on the first fraction (never the right sum).
      options.push({ choice: c(frac(up(X).n + 1, d2), up(Y)) });
      // Never offer a wrong option that equals the right sum or has a negative answer.
      const right = addFractions(X, Y, s as 1 | -1, d2);
      const valueOf = (key: string) => {
        const [a, b] = key.split(` ${sym(op)} `).map((t) => parseFraction(t)!);
        if (!b) return a;
        if (s === -1 && compareFractions(a, b) <= 0) return null;
        return addFractions(a, b, s as 1 | -1);
      };
      const safe = options.filter((o) => {
        const v = valueOf(o.choice.key);
        return v !== null && !sameValue(v, right);
      });
      const r = mc(rng, c(up(X), up(Y)), safe);
      return {
        type: "multiple_choice",
        prompt: m.dx.q.sameSum(F(X), sym(op), F(Y)),
        ...r,
        hint: m.dx.step.addSameBottomHint,
        workedStep: sumStep(m, X, Y, op, d1, d2, right),
      };
    },
  }),

  "add-sub": define({
    type: "fraction",
    description:
      "Add or take away two fractions; one bottom number is a multiple of the other (or both the same).",
    params: z.object({ pairs, ops }),
    reveals: ["ADDS_TOPS_AND_BOTTOMS", "NO_COMMON_DENOMINATOR"],
    generate: ({ pairs: ps, ops: os }, rng, m) => {
      const op = pick(rng, os);
      const { X, Y, d1, d2 } = relatedPair(rng, ps, op);
      const answer = addFractions(X, Y, op === "+" ? 1 : -1, d2);
      return {
        type: "fraction",
        prompt: m.dx.q.sum(F(X), sym(op), F(Y)),
        answer: F(answer),
        allowWhole: true,
        wrong: cleanWrong(answer, fractionSumMistakes(X, Y, op, d2, d1)),
        hint: m.dx.step.addSameBottomHint,
        workedStep: sumStep(m, X, Y, op, d1, d2, answer),
      };
    },
  }),

  "add-story": define({
    type: "fraction",
    description: "Word problem: add (juice) or take away (cake) two fractions.",
    params: z.object({ pairs, ops }),
    reveals: ["ADDS_TOPS_AND_BOTTOMS", "NO_COMMON_DENOMINATOR", "WRONG_OPERATION"],
    generate: ({ pairs: ps, ops: os }, rng, m) => {
      const op = pick(rng, os);
      const { X, Y, d1, d2 } = relatedPair(rng, ps, op);
      const s = op === "+" ? 1 : -1;
      const answer = addFractions(X, Y, s, d2);
      const [name] = twoNames(rng);
      const list = fractionSumMistakes(X, Y, op, d2, d1);
      // Doing the other operation: adding instead of taking away, or the difference.
      const [big, small] = compareFractions(X, Y) >= 0 ? [X, Y] : [Y, X];
      list.push([
        op === "-" ? addFractions(X, Y, 1, d2) : addFractions(big, small, -1, d2),
        "WRONG_OPERATION",
      ]);
      return {
        type: "fraction",
        prompt: op === "+" ? m.dx.q.juice(name, F(X), F(Y)) : m.dx.q.cake(F(X), F(Y)),
        answer: F(answer),
        allowWhole: true,
        wrong: cleanWrong(answer, list),
        hint: m.dx.step.addSameBottomHint,
        workedStep: sumStep(m, X, Y, op, d1, d2, answer),
      };
    },
  }),

  "mixed-add-sub": define({
    type: "fraction",
    description:
      "Add or take away mixed numbers with the same bottom number. Take-aways usually need a whole broken into parts.",
    params: z.object({ denominators: ints, maxWhole: z.number().int().min(2).max(20), ops }),
    reveals: ["MIXED_DROPS_WHOLE", "MIXED_SUBTRACTS_BACKWARDS", "ADDS_TOPS_AND_BOTTOMS"],
    generate: (p, rng, m) => mixedQuestion(p, rng, m, false),
  }),

  "mixed-story": define({
    type: "fraction",
    description: "Word problem with mixed numbers: two planks together, or rope cut off.",
    params: z.object({ denominators: ints, maxWhole: z.number().int().min(2).max(20), ops }),
    reveals: [
      "MIXED_DROPS_WHOLE",
      "MIXED_SUBTRACTS_BACKWARDS",
      "ADDS_TOPS_AND_BOTTOMS",
      "WRONG_OPERATION",
    ],
    generate: (p, rng, m) => mixedQuestion(p, rng, m, true),
  }),

  "mixed-concept": define({
    type: "numeric",
    description: "How many quarters (thirds, ...) are there in a mixed number?",
    params: z.object({ denominators: ints, maxWhole: z.number().int().min(1).max(10) }),
    reveals: ["MIXED_CONVERSION"],
    generate: ({ denominators, maxWhole }, rng, m) => {
      const d = pick(rng, denominators);
      const w = randomInt(rng, 1, maxWhole);
      const n = randomInt(rng, 1, d - 1);
      const answer = w * d + n;
      return {
        type: "numeric",
        prompt: m.dx.q.howManyParts(m.fractionNames(d), F(mixed(w, n, d))),
        answer: String(answer),
        wrong: cleanNumbers(answer, [
          [w + n, "MIXED_CONVERSION"],
          [w * d, "MIXED_CONVERSION"],
          [w * n, "MIXED_CONVERSION"],
        ]),
        hint: m.dx.step.countPartsHint,
        workedStep: m.dx.step.countParts(
          String(w),
          String(d),
          String(w * d),
          String(n),
          String(answer),
        ),
      };
    },
  }),

  "of-whole": define({
    type: "numeric",
    description: "A fraction of a whole number (the answer is a whole number).",
    params: z.object({
      denominators: ints,
      maxWhole: z.number().int().min(4).max(1000),
      unitOnly: z.boolean().optional(),
    }),
    reveals: ["OF_DIVIDES_ONLY", "OF_MULTIPLIES_BY_BOTTOM", "OF_SWAPS_NUMBERS"],
    generate: (p, rng, m) => {
      const { f, N, answer, wrong } = ofWhole(p, rng);
      return {
        type: "numeric",
        prompt: m.dx.q.fractionOf(F(f), formatNumber(N)),
        answer: String(answer),
        wrong,
        hint: m.dx.step.ofWholeHint,
        workedStep: ofStep(m, f, N),
      };
    },
  }),

  "of-concept": define({
    type: "multiple_choice",
    description: "Which calculation gives a fraction of a whole number?",
    params: z.object({ denominators: ints, maxWhole: z.number().int().min(4).max(1000) }),
    reveals: ["OF_DIVIDES_ONLY", "OF_MULTIPLIES_BY_BOTTOM", "OF_SWAPS_NUMBERS"],
    generate: ({ denominators, maxWhole }, rng, m) => {
      const d = pick(
        rng,
        denominators.filter((x) => x >= 3).length
          ? denominators.filter((x) => x >= 3)
          : denominators,
      );
      const a = randomInt(rng, 2, Math.max(2, d - 1));
      const N = d * randomInt(rng, 2, Math.max(2, Math.floor(maxWhole / d)));
      const f = frac(a, d);
      const c = (s: string) => ({ key: s, label: s });
      const r = mc(rng, c(`(${N} ÷ ${d}) × ${a}`), [
        { choice: c(`(${N} ÷ ${a}) × ${d}`), code: a === d ? undefined : "OF_SWAPS_NUMBERS" },
        { choice: c(`${N} ÷ ${d}`), code: "OF_DIVIDES_ONLY" },
        { choice: c(`${N} × ${d}`), code: "OF_MULTIPLIES_BY_BOTTOM" },
      ]);
      return {
        type: "multiple_choice",
        prompt: m.dx.q.whichWay(F(f), formatNumber(N)),
        ...r,
        hint: m.dx.step.ofWholeHint,
        workedStep: ofStep(m, f, N),
      };
    },
  }),

  "of-story": define({
    type: "numeric",
    description: "Word problem: someone spends a fraction of their money (how much spent / left).",
    params: z.object({ denominators: ints, maxWhole: z.number().int().min(4).max(1000) }),
    reveals: [
      "OF_DIVIDES_ONLY",
      "OF_MULTIPLIES_BY_BOTTOM",
      "OF_SWAPS_NUMBERS",
      "STOPS_AFTER_FIRST_STEP",
      "ANSWERS_A_DIFFERENT_QUESTION",
    ],
    generate: (p, rng, m) => {
      const [name] = twoNames(rng);
      const { f, N, answer: spent, wrong } = ofWhole(p, rng);
      const asksLeft = rng() < 0.5;
      const answer = asksLeft ? N - spent : spent;
      const list: [number, Misconception][] = Object.entries(wrong).map(([k, v]) => [
        Number(k),
        v as Misconception,
      ]);
      list.push(
        asksLeft ? [spent, "STOPS_AFTER_FIRST_STEP"] : [N - spent, "ANSWERS_A_DIFFERENT_QUESTION"],
      );
      return {
        type: "numeric",
        prompt: (asksLeft ? m.dx.q.spendsLeft : m.dx.q.spends)(name, formatNumber(N), F(f)),
        answer: String(answer),
        wrong: cleanNumbers(answer, list),
        hint: m.dx.step.ofWholeHint,
        workedStep: asksLeft
          ? m.dx.step.secondStep(
              ofStep(m, f, N),
              `R${formatNumber(N)} − R${formatNumber(spent)} = R${formatNumber(answer)}`,
            )
          : ofStep(m, f, N),
      };
    },
  }),

  "percent-equiv": define({
    type: "multiple_choice",
    description: "Which percentage is the same as a fraction? (bottom numbers that divide 100)",
    params: z.object({ fractions: fractionList }),
    reveals: ["PERCENT_FROM_DIGITS"],
    generate: ({ fractions }, rng, m) => {
      const f = pick(
        rng,
        parseList(fractions).filter((x) => 100 % x.d === 0),
      );
      const pct = (f.n * 100) / f.d;
      const c = (n: number) => ({ key: String(n), label: `${n}%` });
      const r = mc(
        rng,
        c(pct),
        (
          [
            { choice: c(f.d), code: "PERCENT_FROM_DIGITS" },
            { choice: c(Number(`${f.n}${f.d}`)), code: "PERCENT_FROM_DIGITS" },
            { choice: c(f.n), code: "PERCENT_FROM_DIGITS" },
            { choice: c(100 - pct) },
            { choice: c(pct + 10) },
          ] as { choice: DxChoice; code?: Misconception }[]
        ).filter(
          (o) =>
            o.choice.key !== String(pct) && Number(o.choice.key) > 0 && Number(o.choice.key) < 1000,
        ),
      );
      return {
        type: "multiple_choice",
        prompt: m.dx.q.asPercent(F(f)),
        ...r,
        hint: m.dx.step.percentHint,
        workedStep: m.dx.step.percent(F(f), F(frac(pct, 100)), String(pct)),
      };
    },
  }),

  "percent-of": define({
    type: "numeric",
    description: "A percentage of a whole number (the answer is a whole number).",
    params: z.object({
      percents: z.array(z.number().int().min(1).max(99)).min(1),
      maxWhole: z.number().int().min(10).max(10000),
    }),
    reveals: ["PERCENT_AS_PLAIN_NUMBER"],
    generate: (p, rng, m) => {
      const { pct, N, answer } = percentOf(p, rng);
      return {
        type: "numeric",
        prompt: m.dx.q.percentOf(String(pct), formatNumber(N)),
        answer: String(answer),
        wrong: cleanNumbers(answer, [
          [N - pct, "PERCENT_AS_PLAIN_NUMBER"],
          [pct, "PERCENT_AS_PLAIN_NUMBER"],
        ]),
        hint: m.dx.step.percentOfHint,
        workedStep: m.dx.step.percentOf(String(pct), formatNumber(N), formatNumber(answer)),
      };
    },
  }),

  "percent-story": define({
    type: "numeric",
    description: "Word problem: a discount in percent (how much off / how much you pay).",
    params: z.object({
      percents: z.array(z.number().int().min(1).max(99)).min(1),
      maxWhole: z.number().int().min(10).max(10000),
    }),
    reveals: ["PERCENT_AS_PLAIN_NUMBER", "STOPS_AFTER_FIRST_STEP", "ANSWERS_A_DIFFERENT_QUESTION"],
    generate: (p, rng, m) => {
      const { pct, N, answer: off } = percentOf(p, rng);
      const asksPay = rng() < 0.5;
      const answer = asksPay ? N - off : off;
      const wrong: [number, Misconception][] = asksPay
        ? [
            [off, "STOPS_AFTER_FIRST_STEP"],
            [N - pct, "PERCENT_AS_PLAIN_NUMBER"],
          ]
        : [
            [N - off, "ANSWERS_A_DIFFERENT_QUESTION"],
            [pct, "PERCENT_AS_PLAIN_NUMBER"],
          ];
      const first = m.dx.step.percentOf(
        String(pct),
        `R${formatNumber(N)}`,
        `R${formatNumber(off)}`,
      );
      return {
        type: "numeric",
        prompt: (asksPay ? m.dx.q.discountPay : m.dx.q.discount)(formatNumber(N), String(pct)),
        answer: String(answer),
        wrong: cleanNumbers(answer, wrong),
        hint: m.dx.step.percentOfHint,
        workedStep: asksPay
          ? m.dx.step.secondStep(
              first,
              `R${formatNumber(N)} − R${formatNumber(off)} = R${formatNumber(answer)}`,
            )
          : first,
      };
    },
  }),

  "name-shaded": define({
    type: "multiple_choice",
    description: "Earlier grades: what fraction of a bar is coloured in?",
    params: z.object({ denominators: ints }),
    reveals: ["PART_TO_PART", "FRACTION_UPSIDE_DOWN"],
    generate: ({ denominators }, rng, m) => {
      const d = pick(
        rng,
        denominators.filter((x) => x >= 3).length ? denominators.filter((x) => x >= 3) : [3],
      );
      const s = randomInt(rng, 1, d - 1);
      const c = (t: string) => ({ key: t, label: t });
      const r = mc(rng, c(`${s}/${d}`), [
        { choice: c(`${s}/${d - s}`), code: "PART_TO_PART" },
        { choice: c(`${d}/${s}`), code: "FRACTION_UPSIDE_DOWN" },
        { choice: c(`${d - s}/${d}`) },
      ]);
      return {
        type: "multiple_choice",
        prompt: m.dx.q.shaded,
        ...r,
        visual: { kind: "fractionStrips", strips: [{ n: s, d }] },
        hint: m.dx.step.shadedHint,
        workedStep: m.dx.step.shaded(String(s), String(d)),
      };
    },
  }),

  "compare-same-d": define({
    type: "multiple_choice",
    description: "Earlier grades: which is bigger, two fractions with the same bottom number?",
    params: z.object({ denominators: ints }),
    reveals: [],
    generate: ({ denominators }, rng, m) => {
      const d = pick(
        rng,
        denominators.filter((x) => x >= 3).length ? denominators.filter((x) => x >= 3) : [3],
      );
      const [a, b] = shuffle(
        rng,
        Array.from({ length: d - 1 }, (_, i) => i + 1),
      );
      const big = frac(Math.max(a, b), d);
      const small = frac(Math.min(a, b), d);
      const r = mc(rng, fc(big), [{ choice: fc(small) }], 2);
      return {
        type: "multiple_choice",
        prompt: m.dx.q.whichBigger,
        ...r,
        visual: {
          kind: "fractionStrips",
          strips: [
            { n: a, d },
            { n: b, d },
          ],
        },
        hint: m.dx.step.morePiecesHint,
        workedStep: m.dx.step.morePieces(F(big)),
      };
    },
  }),
  // ---------------------------------------------------------------------------------------
  // Stage 24c: RE-CHECK question forms. Each skill gets forms that are different from the
  // ones it is practised with, so "show what you learnt" shows what stuck, not what was just
  // repeated. They are ordinary generators; the content file says which forms are re-check
  // forms for which skill ("use": "recheck").

  "compare-symbol": define({
    type: "multiple_choice",
    description:
      "Which sign goes between two fractions: <, > or =? Same bottom number, same top number, or one bottom number a multiple of the other (sometimes equal).",
    params: comparePairParams,
    reveals: ["WHOLE_NUMBER_THINKING"],
    generate: (p, rng, m) => {
      const { A, B, fooled } = comparePair(p, rng);
      const sign = (x: Fraction, y: Fraction) => ["<", "=", ">"][compareFractions(x, y) + 1];
      const right = sign(A, B);
      const wrong: Record<string, Misconception> = {};
      // Choosing by the bigger numbers: "the fraction with bigger numbers is bigger".
      if (fooled) wrong[fooled === "A" ? ">" : "<"] = "WHOLE_NUMBER_THINKING";
      if (wrong[right]) delete wrong[right];
      return {
        type: "multiple_choice",
        prompt: m.dx.q.whichSign(F(A), F(B)),
        choices: ["<", "=", ">"].map((s) => ({ key: s, label: s })),
        answer: right,
        wrong,
        hint: p.mode === "same-top" ? m.dx.step.morePiecesHint : m.dx.step.sameBottomHint,
        workedStep: m.dx.step.signIs(F(A), right, F(B)),
      };
    },
  }),

  "biggest-of-three": define({
    type: "multiple_choice",
    description:
      "Which of three fractions is the biggest? Unit fractions (top number 1), or bottom numbers that all divide the biggest one.",
    params: z.object({ denominators: ints.min(3), unitOnly: z.boolean() }),
    reveals: ["WHOLE_NUMBER_THINKING"],
    generate: ({ denominators, unitOnly }, rng, m) => {
      const ds = shuffle(rng, [...new Set(denominators)]).slice(0, 3);
      const L = ds.reduce((a, b) => (a * b) / gcd(a, b));
      let fr = ds.map((d) => frac(1, d));
      if (!unitOnly) {
        for (let tries = 0; tries < 50; tries++) {
          fr = ds.map((d) => frac(randomInt(rng, 1, d - 1), d));
          const values = new Set(fr.map((f) => (f.n * L) / f.d));
          if (values.size === 3) break;
        }
      }
      const sorted = [...fr].sort(compareFractions);
      const big = sorted[2];
      if (sameValue(sorted[1], big)) fr = ds.map((d) => frac(1, d)); // never two "biggest"
      const answer = [...fr].sort(compareFractions)[2];
      // The fraction with the biggest numbers is the "whole number thinking" choice.
      const byNumbers = [...fr].sort((x, y) => x.d - y.d || x.n - y.n)[2];
      const wrongs = fr
        .filter((f) => f !== answer)
        .map((f) => ({
          choice: fc(f),
          code: f === byNumbers ? ("WHOLE_NUMBER_THINKING" as const) : undefined,
        }));
      const r = mc(rng, fc(answer), wrongs, 3);
      const common = fr.map((f) => `${F(f)} = ${F(frac((f.n * L) / f.d, L))}`).join(", ");
      return {
        type: "multiple_choice",
        prompt: m.dx.q.whichBiggest,
        ...r,
        hint: fr.every((f) => f.n === 1) ? m.dx.step.morePiecesHint : m.dx.step.sameBottomHint,
        workedStep: fr.every((f) => f.n === 1)
          ? m.dx.step.morePieces(F(answer))
          : m.dx.step.biggestCommon(common, F(answer)),
      };
    },
  }),

  "compare-story": define({
    type: "multiple_choice",
    description: "Word problem: two children walk a fraction of a km. Who walked further?",
    params: comparePairParams,
    reveals: ["WHOLE_NUMBER_THINKING"],
    generate: (p, rng, m) => {
      const { A, B, fooled } = comparePair(p, rng);
      const [a, b] = twoNames(rng);
      const c = compareFractions(A, B);
      const answer = c > 0 ? "first" : c < 0 ? "second" : "same";
      const wrong: Record<string, Misconception> = {};
      if (fooled) {
        const k = fooled === "A" ? "first" : "second";
        if (k !== answer) wrong[k] = "WHOLE_NUMBER_THINKING";
      }
      const verdict = c === 0 ? m.dx.q.sameDistance : c > 0 ? a : b;
      return {
        type: "multiple_choice",
        prompt: m.dx.q.walkedFurther(a, F(A), b, F(B)),
        choices: [
          { key: "first", label: a },
          { key: "second", label: b },
          { key: "same", label: m.dx.q.sameDistance },
        ],
        answer,
        wrong,
        hint: p.mode === "same-top" ? m.dx.step.morePiecesHint : m.dx.step.sameBottomHint,
        workedStep: `${m.dx.step.signIs(F(A), ["<", "=", ">"][c + 1], F(B))}: ${verdict}.`,
      };
    },
  }),

  "equiv-odd-one-out": define({
    type: "multiple_choice",
    description:
      "Which fraction is NOT the same as a/b? Three are equivalent; the odd one out adds the same number to the top and bottom.",
    params: z.object({ fractions: fractionList, maxMultiplier: z.number().int().min(3).max(10) }),
    reveals: [],
    generate: ({ fractions, maxMultiplier }, rng, m) => {
      const f = pick(rng, parseList(fractions));
      const ks = shuffle(
        rng,
        Array.from({ length: maxMultiplier - 1 }, (_, i) => i + 2),
      ).slice(0, 3);
      const same = ks.map((k) => frac(f.n * k, f.d * k));
      const k = ks[0];
      const odd = frac(f.n + k, f.d + k);
      const r = mc(
        rng,
        fc(odd),
        same.map((g) => ({ choice: fc(g) })),
        4,
      );
      return {
        type: "multiple_choice",
        prompt: m.dx.q.notSameAs(F(f)),
        ...r,
        hint: m.dx.step.timesBothHint,
        workedStep: m.dx.mixUp.EQUIV_ADDS_SAME_NUMBER,
      };
    },
  }),

  simplify: define({
    type: "fraction",
    description:
      "Write a fraction in its simplest form (only the simplest form is right: 2/4 is not accepted for 1/2).",
    params: z.object({ fractions: fractionList, maxMultiplier: z.number().int().min(2).max(10) }),
    reveals: ["EQUIV_CHANGES_ONE_PART", "EQUIV_ADDS_SAME_NUMBER"],
    generate: ({ fractions, maxMultiplier }, rng, m) => {
      const f = pick(
        rng,
        parseList(fractions).filter((x) => gcd(x.n, x.d) === 1),
      );
      const k = randomInt(rng, 2, maxMultiplier);
      const g = frac(f.n * k, f.d * k);
      const list: [Fraction, Misconception][] = [
        [frac(f.n, g.d), "EQUIV_CHANGES_ONE_PART"],
        [frac(g.n, f.d), "EQUIV_CHANGES_ONE_PART"],
      ];
      // Taking the same number off the top and the bottom.
      const less = g.n - f.n;
      if (g.d - less > 0) list.push([frac(f.n, g.d - less), "EQUIV_ADDS_SAME_NUMBER"]);
      return {
        type: "fraction",
        prompt: m.dx.q.simplest(F(g)),
        answer: F(f),
        allowWhole: false,
        form: "exact",
        wrong: cleanWrong(f, list),
        hint: m.dx.step.simplestHint,
        workedStep: m.dx.step.simplest(F(g), String(k), F(f)),
      };
    },
  }),

  "equiv-story": define({
    type: "numeric",
    description:
      "Word problem: two cakes of the same size cut into different numbers of pieces. How many pieces make the same amount?",
    params: z.object({ fractions: fractionList, maxMultiplier: z.number().int().min(2).max(10) }),
    reveals: ["EQUIV_ADDS_SAME_NUMBER", "EQUIV_CHANGES_ONE_PART"],
    generate: ({ fractions, maxMultiplier }, rng, m) => {
      const f = pick(rng, parseList(fractions));
      const k = randomInt(rng, 2, maxMultiplier);
      const [a, b] = twoNames(rng);
      const answer = f.n * k;
      return {
        type: "numeric",
        prompt: m.dx.q.cakePieces(a, String(f.d), String(f.n), b, String(f.d * k)),
        answer: String(answer),
        wrong: cleanNumbers(answer, [
          [f.n + (f.d * k - f.d), "EQUIV_ADDS_SAME_NUMBER"],
          [f.n, "EQUIV_CHANGES_ONE_PART"],
        ]),
        hint: m.dx.step.timesBothHint,
        workedStep: m.dx.step.cakePieces(F(f), String(k), F(frac(answer, f.d * k))),
      };
    },
  }),

  "add-missing": define({
    type: "fraction",
    description:
      "A fraction plus a missing fraction makes a total (bottom numbers the same, or one a multiple of the other).",
    params: z.object({ pairs }),
    reveals: ["NO_COMMON_DENOMINATOR", "ADDS_TOPS_AND_BOTTOMS"],
    generate: ({ pairs: ps }, rng, m) => {
      const [d1, d2] = pick(rng, ps);
      const k = d2 / d1;
      const xs = Array.from({ length: d1 - 1 }, (_, i) => i + 1).filter((x) => x * k + 1 <= d2 - 1);
      let X = frac(1, d1);
      let T: Fraction = { w: 1, n: 0, d: 1 }; // "1/2 + ? = 1" when the bottom numbers are tiny
      if (xs.length > 0) {
        const x = pick(rng, xs);
        X = frac(x, d1);
        T = frac(randomInt(rng, x * k + 1, d2 - 1), d2);
      }
      const answer = addFractions(T, X, -1, d2);
      const list: [Fraction, Misconception][] = [];
      if (d1 !== d2) list.push([frac(T.n - X.n, d2), "NO_COMMON_DENOMINATOR"]);
      if (T.n - X.n > 0 && T.d - X.d > 0)
        list.push([frac(T.n - X.n, T.d - X.d), "ADDS_TOPS_AND_BOTTOMS"]);
      return {
        type: "fraction",
        prompt: m.dx.q.missingPart(F(X), F(T)),
        answer: F(answer),
        allowWhole: false,
        wrong: cleanWrong(answer, list),
        hint: m.dx.step.missingPartHint,
        workedStep:
          d1 === d2
            ? m.dx.step.missingPart(F(T), F(X), F(answer))
            : m.dx.step.secondStep(
                `${F(X)} = ${F(frac(X.n * k, d2))}`,
                `${F(T)} − ${F(frac(X.n * k, d2))} = ${F(answer)}`,
              ),
      };
    },
  }),

  "add-estimate": define({
    type: "multiple_choice",
    description:
      "Is the sum of two fractions more than 1, less than 1 or exactly 1? Adding tops and bottoms always gives less than 1.",
    params: z.object({ pairs }),
    reveals: ["ADDS_TOPS_AND_BOTTOMS"],
    generate: ({ pairs: ps }, rng, m) => {
      const target = pick(rng, [1, 1, 0, -1] as const);
      let X = frac(1, 2);
      let Y = frac(1, 2);
      for (let tries = 0; tries < 80; tries++) {
        const [d1, d2] = pick(rng, ps);
        const a = frac(randomInt(rng, 1, d1 - 1), d1);
        const b = frac(randomInt(rng, 1, d2 - 1), d2);
        const c = compareFractions(addFractions(a, b, 1), frac(1, 1));
        [X, Y] = rng() < 0.5 ? [a, b] : [b, a];
        if (c === target) break;
      }
      const sum = addFractions(X, Y, 1);
      const c = compareFractions(sum, frac(1, 1));
      const answer = c > 0 ? "more" : c < 0 ? "less" : "one";
      const labels = { more: m.dx.q.moreThanOne, less: m.dx.q.lessThanOne, one: m.dx.q.exactlyOne };
      return {
        type: "multiple_choice",
        prompt: m.dx.q.moreOrLessOne(F(X), F(Y)),
        choices: (["more", "less", "one"] as const).map((k) => ({ key: k, label: labels[k] })),
        answer,
        wrong: answer === "less" ? {} : { less: "ADDS_TOPS_AND_BOTTOMS" },
        hint: m.dx.step.compareToOneHint,
        workedStep: m.dx.step.compareToOne(
          `${F(X)} + ${F(Y)} = ${F(simplest(sum))}`,
          labels[answer],
        ),
      };
    },
  }),

  "difference-story": define({
    type: "fraction",
    description: "Word problem: how much further did one child walk than another?",
    params: z.object({ pairs }),
    reveals: ["ADDS_TOPS_AND_BOTTOMS", "NO_COMMON_DENOMINATOR", "WRONG_OPERATION"],
    generate: ({ pairs: ps }, rng, m) => {
      const { X, Y, d1, d2 } = relatedPair(rng, ps, "-");
      const answer = addFractions(X, Y, -1, d2);
      const [a, b] = twoNames(rng);
      const list = fractionSumMistakes(X, Y, "-", d2, d1);
      list.push([addFractions(X, Y, 1, d2), "WRONG_OPERATION"]);
      return {
        type: "fraction",
        prompt: m.dx.q.howMuchFurther(a, F(X), b, F(Y)),
        answer: F(answer),
        allowWhole: false,
        wrong: cleanWrong(answer, list),
        hint: m.dx.step.addSameBottomHint,
        workedStep: sumStep(m, X, Y, "-", d1, d2, answer),
      };
    },
  }),

  "mixed-to-improper": define({
    type: "fraction",
    description:
      "Write a mixed number as a fraction with no whole number (any fraction of the same amount with no whole number is right).",
    params: z.object({ denominators: ints, maxWhole: z.number().int().min(1).max(10) }),
    reveals: ["MIXED_CONVERSION"],
    generate: ({ denominators, maxWhole }, rng, m) => {
      const d = pick(rng, denominators);
      const w = randomInt(rng, 1, maxWhole);
      const n = pick(
        rng,
        Array.from({ length: d - 1 }, (_, i) => i + 1).filter((x) => gcd(x, d) === 1),
      ); // 1 3/4, never 1 2/4
      const A = mixed(w, n, d);
      const answer = frac(w * d + n, d);
      return {
        type: "fraction",
        prompt: m.dx.q.noWhole(F(A)),
        answer: F(answer),
        allowWhole: false,
        form: "noWhole",
        wrong: cleanWrong(answer, [
          [frac(w * n + d, d), "MIXED_CONVERSION"],
          [frac(w + n, d), "MIXED_CONVERSION"],
          [frac(Number(`${w}${n}`), d), "MIXED_CONVERSION"],
        ]),
        hint: m.dx.step.countPartsHint,
        workedStep: m.dx.step.toImproper(
          F(A),
          String(d),
          String(w * d),
          String(w * d + n),
          F(answer),
        ),
      };
    },
  }),

  "improper-to-mixed": define({
    type: "multiple_choice",
    description: "Which mixed number is the same as an improper fraction?",
    params: z.object({ denominators: ints, maxWhole: z.number().int().min(2).max(10) }),
    reveals: ["MIXED_CONVERSION"],
    generate: ({ denominators, maxWhole }, rng, m) => {
      const d = pick(
        rng,
        denominators.filter((x) => x >= 3).length ? denominators.filter((x) => x >= 3) : [3],
      );
      const w = randomInt(rng, 1, maxWhole);
      const n = pick(
        rng,
        Array.from({ length: d - 1 }, (_, i) => i + 1).filter((x) => gcd(x, d) === 1),
      ); // 1 3/4, never 1 2/4
      const imp = frac(w * d + n, d);
      const answer = mixed(w, n, d);
      const options: { choice: DxChoice; code?: Misconception }[] = [];
      const add = (g: Fraction, code?: Misconception) => {
        if (g.n > 0 && g.n < g.d && g.w > 0 && !sameValue(g, answer))
          options.push({ choice: fc(g), code });
      };
      // The wholes and the parts left over swapped round.
      add(mixed(n, w, d), "MIXED_CONVERSION");
      add(mixed(w + 1, n, d));
      add(mixed(w, d - n, d));
      add(mixed(Math.max(1, w - 1), n, d));
      const r = mc(rng, fc(answer), options);
      return {
        type: "multiple_choice",
        prompt: m.dx.q.mixedSameAs(F(imp)),
        ...r,
        hint: m.dx.step.toMixedHint,
        workedStep: m.dx.step.toMixed(F(imp), String(w), String(n), F(answer)),
      };
    },
  }),

  "mixed-compare": define({
    type: "multiple_choice",
    description:
      "Which is more: a mixed number or a fraction bigger than 1 (same bottom number)? Sometimes they are the same.",
    params: z.object({ denominators: ints, maxWhole: z.number().int().min(1).max(6) }),
    reveals: ["MIXED_CONVERSION"],
    generate: ({ denominators, maxWhole }, rng, m) => {
      const d = pick(
        rng,
        denominators.filter((x) => x >= 3).length ? denominators.filter((x) => x >= 3) : [3],
      );
      const w = randomInt(rng, 1, maxWhole);
      const n = pick(
        rng,
        Array.from({ length: d - 1 }, (_, i) => i + 1).filter((x) => gcd(x, d) === 1),
      ); // 1 3/4, never 1 2/4
      const A = mixed(w, n, d);
      const value = w * d + n;
      const top = Math.max(d + 1, value + pick(rng, [0, 0, -1, 1, -2, 2]));
      const B = frac(top, d);
      const firstA = rng() < 0.5;
      const [P, Q] = firstA ? [A, B] : [B, A];
      const c = compareFractions(P, Q);
      const answer = c > 0 ? "first" : c < 0 ? "second" : "same";
      // Thinking the fraction with the big top number must be more than the mixed number.
      const wrong: Record<string, Misconception> = {};
      if (compareFractions(B, A) < 0) wrong[firstA ? "second" : "first"] = "MIXED_CONVERSION";
      const sign = ["<", "=", ">"][compareFractions(frac(value, d), B) + 1];
      const verdict = m.dx.step.signIs(F(frac(value, d)), sign, F(B));
      return {
        type: "multiple_choice",
        prompt: m.dx.q.whichMore,
        choices: [
          { key: "first", label: F(P) },
          { key: "second", label: F(Q) },
          { key: "same", label: m.dx.q.sameSize },
        ],
        answer,
        wrong,
        hint: m.dx.step.countPartsHint,
        workedStep: m.dx.step.compareMixed(F(A), F(frac(value, d)), verdict),
      };
    },
  }),

  "of-missing-whole": define({
    type: "numeric",
    description: "A fraction of a number is given. What is the whole number?",
    params: z.object({
      denominators: ints,
      maxWhole: z.number().int().min(4).max(1000),
      unitOnly: z.boolean().optional(),
    }),
    reveals: ["OF_DIVIDES_ONLY"],
    generate: (p, rng, m) => {
      const { f, N, answer: x } = ofWhole(p, rng);
      const one = x / f.n;
      const list: [number, Misconception][] = [];
      if (x % f.d === 0) list.push([x / f.d, "OF_DIVIDES_ONLY"]);
      return {
        type: "numeric",
        prompt: m.dx.q.ofWhatNumber(F(f), formatNumber(x)),
        answer: String(N),
        wrong: cleanNumbers(N, list),
        hint: m.dx.step.ofWhatNumberHint,
        workedStep: m.dx.step.ofWhatNumber(
          F(f),
          formatNumber(x),
          String(f.d),
          formatNumber(one),
          formatNumber(N),
        ),
      };
    },
  }),

  "of-compare": define({
    type: "multiple_choice",
    description:
      "Which is more: a fraction of one number or a fraction of another? Dividing only (forgetting the top number) often gives the other choice.",
    params: z.object({
      denominators: ints,
      maxWhole: z.number().int().min(4).max(1000),
      unitOnly: z.boolean().optional(),
    }),
    reveals: ["OF_DIVIDES_ONLY"],
    generate: (p, rng, m) => {
      let a = ofWhole(p, rng);
      let b = ofWhole(p, rng);
      for (let tries = 0; tries < 30 && a.answer === b.answer && a.N === b.N; tries++) {
        a = ofWhole(p, rng);
        b = ofWhole(p, rng);
      }
      const c = Math.sign(a.answer - b.answer);
      const answer = c > 0 ? "first" : c < 0 ? "second" : "same";
      // Dividing only: compare N/d instead of the real amounts.
      const only = Math.sign(a.N / a.f.d - b.N / b.f.d);
      const onlyKey = only > 0 ? "first" : only < 0 ? "second" : "same";
      const wrong: Record<string, Misconception> =
        onlyKey !== answer ? { [onlyKey]: "OF_DIVIDES_ONLY" } : {};
      const la = m.dx.q.ofLabel(F(a.f), formatNumber(a.N));
      const lb = m.dx.q.ofLabel(F(b.f), formatNumber(b.N));
      return {
        type: "multiple_choice",
        prompt: m.dx.q.whichMore,
        choices: [
          { key: "first", label: la },
          { key: "second", label: lb },
          { key: "same", label: m.dx.q.sameSize },
        ],
        answer,
        wrong,
        hint: m.dx.step.ofWholeHint,
        workedStep: m.dx.step.ofCompare(
          la,
          formatNumber(a.answer),
          lb,
          formatNumber(b.answer),
          c === 0 ? m.dx.q.sameSize : c > 0 ? la : lb,
        ),
      };
    },
  }),

  "of-dots": define({
    type: "numeric",
    description:
      "A fraction of a whole number, with the dots drawn in equal rows (one row per part).",
    params: z.object({
      denominators: ints,
      maxWhole: z.number().int().min(4).max(60),
      unitOnly: z.boolean().optional(),
    }),
    reveals: ["OF_DIVIDES_ONLY", "OF_MULTIPLIES_BY_BOTTOM", "OF_SWAPS_NUMBERS"],
    generate: (p, rng, m) => {
      const { f, N, answer, wrong } = ofWhole(p, rng);
      return {
        type: "numeric",
        prompt: m.dx.q.ofDots(formatNumber(N), String(f.d), F(f)),
        answer: String(answer),
        wrong,
        visual: { kind: "dots", rows: f.d, cols: N / f.d },
        hint: m.dx.step.ofWholeHint,
        workedStep: ofStep(m, f, N),
      };
    },
  }),

  "percent-to-fraction": define({
    type: "multiple_choice",
    description: "Which fraction (in simplest form) is the same as a percentage?",
    params: z.object({ fractions: fractionList }),
    reveals: ["PERCENT_FROM_DIGITS"],
    generate: ({ fractions }, rng, m) => {
      const f = pick(
        rng,
        parseList(fractions).filter((x) => 100 % x.d === 0 && gcd(x.n, x.d) === 1),
      );
      const pct = (f.n * 100) / f.d;
      const options: { choice: DxChoice; code?: Misconception }[] = [];
      const add = (g: Fraction, code?: Misconception) => {
        if (g.n > 0 && g.d > 1 && g.n < g.d && !sameValue(g, f))
          options.push({ choice: fc(g), code });
      };
      const digits = String(pct);
      if (digits.length === 2)
        add(frac(Number(digits[0]), Number(digits[1])), "PERCENT_FROM_DIGITS");
      add(frac(1, pct), "PERCENT_FROM_DIGITS");
      add(frac(f.n, f.d * 2));
      add(frac(f.d - f.n, f.d));
      const r = mc(rng, fc(f), options);
      return {
        type: "multiple_choice",
        prompt: m.dx.q.fractionForPercent(String(pct)),
        ...r,
        hint: m.dx.step.percentHint,
        workedStep: m.dx.step.percentFraction(String(pct), F(frac(pct, 100)), F(f)),
      };
    },
  }),

  "percent-compare": define({
    type: "multiple_choice",
    description:
      "Which is more: a percentage of a number or a fraction of another number? Sometimes they are the same.",
    params: z.object({
      percents: z.array(z.number().int().min(1).max(99)).min(1),
      fractions: fractionList,
      maxWhole: z.number().int().min(10).max(10000),
    }),
    reveals: ["PERCENT_AS_PLAIN_NUMBER"],
    generate: (p, rng, m) => {
      const { pct, N, answer: x } = percentOf(p, rng);
      const f = pick(rng, parseList(p.fractions));
      // A fraction of a number near the same size, sometimes exactly the same amount.
      const each = Math.max(1, Math.round((x + pick(rng, [0, 0, -1, 1, -2, 2]) * f.n) / f.n));
      const M = each * f.d;
      const y = each * f.n;
      const c = Math.sign(x - y);
      const answer = c > 0 ? "first" : c < 0 ? "second" : "same";
      // Reading the percentage as an amount of its own (25% "is 25").
      const plain = Math.sign(pct - y);
      const plainKey = plain > 0 ? "first" : plain < 0 ? "second" : "same";
      const wrong: Record<string, Misconception> =
        plainKey !== answer ? { [plainKey]: "PERCENT_AS_PLAIN_NUMBER" } : {};
      const la = m.dx.q.percentLabel(String(pct), formatNumber(N));
      const lb = m.dx.q.ofLabel(F(f), formatNumber(M));
      return {
        type: "multiple_choice",
        prompt: m.dx.q.whichMore,
        choices: [
          { key: "first", label: la },
          { key: "second", label: lb },
          { key: "same", label: m.dx.q.sameSize },
        ],
        answer,
        wrong,
        hint: m.dx.step.percentOfHint,
        workedStep: m.dx.step.ofCompare(
          la,
          formatNumber(x),
          lb,
          formatNumber(y),
          c === 0 ? m.dx.q.sameSize : c > 0 ? la : lb,
        ),
      };
    },
  }),

  "percent-missing-whole": define({
    type: "numeric",
    description: "A percentage of a number is given. What is the whole number?",
    params: z.object({
      percents: z.array(z.number().int().min(1).max(99)).min(1),
      maxWhole: z.number().int().min(10).max(10000),
    }),
    reveals: ["PERCENT_AS_PLAIN_NUMBER"],
    generate: (p, rng, m) => {
      const { pct, N, answer: x } = percentOf(p, rng);
      return {
        type: "numeric",
        prompt: m.dx.q.percentWhatNumber(String(pct), formatNumber(x)),
        answer: String(N),
        // Adding the percentage on as if it were a number.
        wrong: cleanNumbers(N, [[x + pct, "PERCENT_AS_PLAIN_NUMBER"]]),
        hint: m.dx.step.percentOfHint,
        workedStep: m.dx.step.percentWhatNumber(String(pct), formatNumber(x), formatNumber(N)),
      };
    },
  }),
} as const;

export type GeneratorKey = keyof typeof GENERATORS;

export function isGeneratorKey(key: string): key is GeneratorKey {
  return Object.hasOwn(GENERATORS, key);
}

export function checkGeneratorParams(key: string, params: unknown) {
  if (!isGeneratorKey(key)) return { ok: false as const, error: `unknown generator ${key}` };
  const r = GENERATORS[key].params.safeParse(params);
  return r.success ? { ok: true as const } : { ok: false as const, error: r.error.message };
}

export function generateDx(key: string, params: unknown, rng: Rng, m: Messages): DxQuestion {
  if (!isGeneratorKey(key)) throw new Error(`Unknown check-up generator: ${key}`);
  const g = GENERATORS[key];
  // Each generator checks its own settings; the cast is safe after parsing.
  const p = g.params.parse(params) as never;
  return (g.generate as (p: never, rng: Rng, m: Messages) => DxQuestion)(p, rng, m);
}

export type Marked =
  | { ok: true; answerGiven: string; correct: boolean; misconception: Misconception | null }
  | { ok: false; reason: "not_a_number" | "not_a_fraction" | "bad_choice" };

/** Mark an answer. Fractions count as right when they are the same amount (2/4 = 1/2). */
export function markDx(q: DxQuestion, raw: string): Marked {
  const text = raw.trim();
  if (q.type === "multiple_choice") {
    if (!q.choices.some((c) => c.key === text)) return { ok: false, reason: "bad_choice" };
    const correct = text === q.answer;
    return {
      ok: true,
      answerGiven: text,
      correct,
      misconception: correct ? null : (q.wrong[text] ?? null),
    };
  }
  if (q.type === "numeric") {
    const cleaned = text.replace(/[\s ]/g, "");
    if (!/^\d{1,7}$/.test(cleaned)) return { ok: false, reason: "not_a_number" };
    const given = String(Number(cleaned));
    const correct = given === q.answer;
    return {
      ok: true,
      answerGiven: given,
      correct,
      misconception: correct ? null : (q.wrong[given] ?? null),
    };
  }
  const f = parseFraction(text);
  if (!f) return { ok: false, reason: "not_a_fraction" };
  const given = F(f);
  const correct =
    sameValue(f, parseFraction(q.answer)!) &&
    (q.form !== "exact" || given === q.answer) &&
    (q.form !== "noWhole" || f.w === 0);
  if (correct) return { ok: true, answerGiven: given, correct, misconception: null };
  // The exact predicted answer, or the same amount written another way (2/6 or 1/3).
  let misconception = q.wrong[given] ?? null;
  if (!misconception) {
    for (const [k, code] of Object.entries(q.wrong)) {
      if (code && sameValue(parseFraction(k)!, f)) {
        misconception = code;
        break;
      }
    }
  }
  return { ok: true, answerGiven: given, correct, misconception };
}

// ---- helpers shared by several generators ----

function sumStep(
  m: Messages,
  X: Fraction,
  Y: Fraction,
  op: "+" | "-",
  d1: number,
  d2: number,
  answer: Fraction,
) {
  if (d1 === d2) return m.dx.step.sameBottomAlready(F(X), sym(op), F(Y), F(answer));
  // Change the fraction with the smaller bottom number, and keep the question's order:
  // 5/6 − 1/3 becomes 5/6 − 2/6, never 2/6 − 5/6.
  const k = d2 / d1;
  const up = (f: Fraction) => (f.d === d1 ? frac(f.n * k, d2) : f);
  const changed = X.d === d1 ? X : Y;
  return m.dx.step.addSameBottom(
    F(changed),
    F(up(changed)),
    F(up(X)),
    sym(op),
    F(up(Y)),
    F(answer),
  );
}

function mixedQuestion(
  {
    denominators,
    maxWhole,
    ops: os,
  }: { denominators: number[]; maxWhole: number; ops: ("+" | "-")[] },
  rng: Rng,
  m: Messages,
  story: boolean,
): DxQuestion {
  const op = pick(rng, os);
  const d = pick(
    rng,
    denominators.filter((x) => x >= 3).length ? denominators.filter((x) => x >= 3) : [3],
  );
  let A: Fraction;
  let B: Fraction;
  if (op === "-") {
    // The first fraction part is smaller, so a whole must be broken into parts.
    const x = randomInt(rng, 1, d - 2);
    const y = randomInt(rng, x + 1, d - 1);
    const w1 = randomInt(rng, 2, maxWhole);
    const w2 = randomInt(rng, 1, w1 - 1);
    A = mixed(w1, x, d);
    B = mixed(w2, y, d);
  } else {
    A = mixed(randomInt(rng, 1, maxWhole - 1), randomInt(rng, 1, d - 1), d);
    B = mixed(randomInt(rng, 1, maxWhole - 1), randomInt(rng, 1, d - 1), d);
  }
  const s = op === "+" ? 1 : -1;
  const answer = addFractions(A, B, s, d);
  const list: [Fraction, Misconception][] = [];
  if (op === "+") {
    list.push([frac(A.n + B.n, d), "MIXED_DROPS_WHOLE"]);
    list.push([mixed(A.w + B.w, A.n + B.n, d + d), "ADDS_TOPS_AND_BOTTOMS"]);
    if (story && compareFractions(A, B) > 0)
      list.push([addFractions(A, B, -1, d), "WRONG_OPERATION"]);
  } else {
    list.push([mixed(A.w - B.w, B.n - A.n, d), "MIXED_SUBTRACTS_BACKWARDS"]);
    if (story) list.push([addFractions(A, B, 1, d), "WRONG_OPERATION"]);
  }
  const prompt = story
    ? op === "+"
      ? m.dx.q.planks(F(A), F(B))
      : m.dx.q.rope(F(A), F(B))
    : m.dx.q.sum(F(A), sym(op), F(B));
  return {
    type: "fraction",
    prompt,
    answer: F(answer),
    allowWhole: true,
    wrong: cleanWrong(answer, list),
    hint: op === "+" ? m.dx.step.mixedAddHint : m.dx.step.mixedTakeHint,
    workedStep:
      op === "+"
        ? m.dx.step.mixedAdd(F(answer))
        : m.dx.step.mixedTake(F(A), F(mixed(A.w - 1, A.n + d, d)), F(answer)),
  };
}

function ofWhole(
  {
    denominators,
    maxWhole,
    unitOnly,
  }: { denominators: number[]; maxWhole: number; unitOnly?: boolean },
  rng: Rng,
) {
  const d = pick(rng, denominators);
  // In simplest form (3/4 of 20, never 2/4 of 20).
  const tops = Array.from({ length: d - 1 }, (_, i) => i + 1).filter((x) => gcd(x, d) === 1);
  const a = unitOnly || d === 2 ? 1 : pick(rng, tops);
  const N = d * randomInt(rng, 2, Math.max(2, Math.floor(maxWhole / d)));
  const answer = (N / d) * a;
  const list: [number, Misconception][] = [
    [N / d, "OF_DIVIDES_ONLY"],
    [N * d, "OF_MULTIPLIES_BY_BOTTOM"],
  ];
  if (a > 1 && N % a === 0) list.push([(N / a) * d, "OF_SWAPS_NUMBERS"]);
  return { f: frac(a, d), N, answer, wrong: cleanNumbers(answer, list) };
}

function ofStep(m: Messages, f: Fraction, N: number) {
  const each = N / f.d;
  return m.dx.step.ofWhole(
    formatNumber(N),
    String(f.d),
    formatNumber(each),
    String(f.n),
    formatNumber(each * f.n),
  );
}

function percentOf({ percents, maxWhole }: { percents: number[]; maxWhole: number }, rng: Rng) {
  const pct = pick(rng, percents);
  // The smallest whole number of which pct% is a whole number.
  const unit = 100 / gcdInt(pct, 100);
  const N = unit * randomInt(rng, 1, Math.max(1, Math.floor(maxWhole / unit)));
  return { pct, N, answer: (N * pct) / 100 };
}

function gcdInt(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Only for tests: the helpers that decide which wrong answers point to a mix-up. */
export const forTests = { cleanWrong, cleanNumbers, mc };
