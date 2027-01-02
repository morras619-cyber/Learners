/**
 * DIAGNOSTIC ACCURACY INVESTIGATION (DX), system side: CONFIRMATION QUESTIONS (simulation only).
 *
 * After an answer suggests a named mix-up, these ask again with NEW NUMBERS and DIFFERENT
 * STRUCTURES, mostly TYPED, so that a guess is unlikely to land on the answer the mix-up predicts.
 * Each question is designed in code with:
 *   - the right answer and the answer the mix-up predicts (checked to differ),
 *   - the system's own estimate of how likely a GUESS would land on the predicted answer: the
 *     prediction is compared with simple guesses a child could make from the question's numbers
 *     (copy a number, add two, take one from another, put two over each other). If it matches one,
 *     the question can only SUPPORT a conclusion, never establish one.
 *   - "sensitive" questions (the mix-up gives a wrong answer) and "control" questions (the mix-up
 *     gives the right answer, so a learner with the mix-up should get them right).
 *
 * These questions are NOT in the app. They are drafts for the founder's review. Wording is a
 * simulation choice, not reviewed by a teacher or the language reviewer.
 *
 * Boundary (checked by a test): the system side never imports the learner side. It knows only
 * what a screen would: the question it shows and the answer typed or tapped.
 */
import type { Category } from "@/diagnosis/evidence";
import { parseFraction, improper } from "@/diagnosis/fractions";
import { pick, randomInt, seededRng, shuffle, type Rng } from "@/practice/numbers";

export type ProbeView = {
  prompt: string;
  kind: "choice" | "number" | "fraction";
  choices?: { key: string; label: string }[];
  picture?: boolean;
};

export type Probe = {
  code: string;
  skill: string;
  /** Question structure: two probes with the same structure are not independent confirmations. */
  structure: string;
  role: "sensitive" | "control";
  category: Category;
  view: ProbeView;
  format: "typed" | "tap";
  /** True if the answer is right. */
  isRight: (raw: string) => boolean;
  /** True if the answer is the one the mix-up predicts. */
  isPredicted: (raw: string) => boolean;
  /** The predicted answer, as text (for the evidence record). */
  predicted: string;
  right: string;
  /** The system's estimate of the chance a guess lands on the prediction. */
  guessChance: number;
  /** Which simple guess the prediction coincides with, if any. */
  collidesWith: string | null;
};

/** The system's assumed chance that a guess matches a prediction that coincides with a simple
 * guess, and one that does not. DESIGN ASSUMPTIONS, not measurements. */
export const GUESS_CHANCE = { collides: 0.5, distinct: 0.05 } as const;

type R = { n: number; d: number };
const g = (a: number, b: number): number => (b === 0 ? Math.abs(a) : g(b, a % b));
const r = (n: number, d: number): R => ({ n, d });
const eq = (a: R, b: R) => a.n * b.d === b.n * a.d;
const plus = (a: R, b: R): R => r(a.n * b.d + b.n * a.d, a.d * b.d);
const minus = (a: R, b: R): R => r(a.n * b.d - b.n * a.d, a.d * b.d);
const low = (a: R): R => {
  const k = g(a.n, a.d) || 1;
  return r(a.n / k, a.d / k);
};
const show = (a: R): string => {
  const s = low(a);
  if (s.d === 1) return String(s.n);
  const w = Math.floor(s.n / s.d);
  const n = s.n - w * s.d;
  return w ? `${w} ${n}/${s.d}` : `${n}/${s.d}`;
};
const F = (n: number, d: number) => `${n}/${d}`;
const M = (w: number, n: number, d: number) => `${w} ${n}/${d}`;

function valueOf(raw: string): R | null {
  const f = parseFraction(raw);
  if (!f) return null;
  const x = improper(f);
  return r(x.n, x.d);
}
const sameAs = (target: R) => (raw: string) => {
  const v = valueOf(raw);
  return v !== null && eq(v, target);
};

/** Simple guesses a child could make from the numbers in a question (the system's list). */
export function simpleGuesses(prompt: string): Map<string, R> {
  const out = new Map<string, R>();
  const nums = (prompt.match(/\d+/g) ?? []).map(Number);
  const written = prompt.match(/\d+ \d+\/\d+|\d+\/\d+|\d+/g) ?? [];
  for (const w of written) {
    const v = valueOf(w);
    if (v) out.set(`copy ${w}`, v);
  }
  for (let i = 0; i < nums.length; i++)
    for (let j = 0; j < nums.length; j++) {
      const a = nums[i];
      const b = nums[j];
      if (i < j) out.set(`${a}+${b}`, r(a + b, 1));
      if (i !== j && a > b) out.set(`${a}-${b}`, r(a - b, 1));
      if (i !== j && b > 0) out.set(`${a} over ${b}`, r(a, b));
    }
  return out;
}

function guessCheck(
  prompt: string,
  predicted: R,
): { guessChance: number; collidesWith: string | null } {
  for (const [name, v] of simpleGuesses(prompt))
    if (eq(v, predicted)) return { guessChance: GUESS_CHANCE.collides, collidesWith: name };
  return { guessChance: GUESS_CHANCE.distinct, collidesWith: null };
}

function valueProbe(
  base: Omit<
    Probe,
    "isRight" | "isPredicted" | "predicted" | "right" | "guessChance" | "collidesWith" | "format"
  >,
  right: R,
  predicted: R,
): Probe {
  if (eq(right, predicted)) {
    if (base.role === "sensitive")
      throw new Error(`Probe ${base.structure}: prediction is the right answer`);
  } else if (base.role === "control")
    throw new Error(`Control ${base.structure}: mix-up gives a wrong answer`);
  return {
    ...base,
    format: "typed",
    isRight: sameAs(right),
    isPredicted: sameAs(predicted),
    right: show(right),
    predicted: show(predicted),
    ...(base.role === "sensitive"
      ? guessCheck(base.view.prompt, predicted)
      : { guessChance: 1, collidesWith: null }),
  };
}

/** Typed ordering: the answer is a list. A random order lands on the prediction 1 time in n!. */
function orderProbe(
  code: string,
  skill: string,
  structure: string,
  role: Probe["role"],
  items: R[],
  mixUpOrder: (a: R, b: R) => number,
  rng: Rng,
): Probe {
  const label = (xs: R[]) => xs.map((x) => F(x.n, x.d)).join(", ");
  const right = label([...items].sort((a, b) => Math.sign(a.n * b.d - b.n * a.d)));
  const predicted = label([...items].sort(mixUpOrder));
  const rev = (s: string) => s.split(", ").reverse().join(", ");
  let shown = items;
  for (let k = 0; k < 50; k++) {
    shown = shuffle(rng, items);
    const s = label(shown);
    if (![right, predicted, rev(right), rev(predicted)].includes(s)) break;
  }
  if (role === "sensitive" && right === predicted)
    throw new Error(`Order ${structure}: no difference`);
  if (role === "control" && right !== predicted)
    throw new Error(`Order control ${structure}: differs`);
  const norm = (raw: string) => raw.replace(/\s+/g, " ").replace(/ ?, ?/g, ", ").trim();
  let fact = 1;
  for (let i = 2; i <= items.length; i++) fact *= i;
  return {
    code,
    skill,
    structure,
    role,
    category: "misconception_check",
    view: {
      prompt: `Write these fractions in order from smallest to biggest: ${label(shown)}.`,
      kind: "fraction",
    },
    format: "typed",
    isRight: (raw) => norm(raw) === right,
    isPredicted: (raw) => norm(raw) === predicted,
    right,
    predicted,
    guessChance: role === "sensitive" ? 1 / fact : 1,
    collidesWith: null,
  };
}

const wholeNumberOrder = (a: R, b: R) => Math.sign(a.d - b.d) || Math.sign(a.n - b.n);
const NAMES = ["Thandi", "Sipho", "Lerato", "Pieter", "Naledi", "Ayanda"];

type Maker = (rng: Rng) => Probe[];

/** The confirmation questions for each mix-up the simulation models. Codes with no entry here
 * (EQUIV_CHANGES_ONE_PART, PERCENT_FROM_DIGITS and the codes no simulated belief produces) have no
 * confirmation question yet: they can never pass "worth investigating". */
export const PROBES: Record<string, Maker> = {
  ADDS_TOPS_AND_BOTTOMS: (rng) => {
    const code = "ADDS_TOPS_AND_BOTTOMS";
    const skill = "FR6-ADDSUB";
    const pairs: [number, number][] = [
      [3, 4],
      [2, 5],
      [3, 5],
      [4, 5],
      [2, 7],
      [3, 7],
      [5, 6],
    ];
    const [b, d] = pick(rng, pairs);
    const a = randomInt(rng, 1, b - 1);
    const c = randomInt(rng, 1, d - 1);
    const add = valueProbe(
      {
        code,
        skill,
        structure: "add-bare",
        role: "sensitive",
        category: "procedural",
        view: { prompt: `${F(a, b)} + ${F(c, d)} = ?`, kind: "fraction" },
      },
      plus(r(a, b), r(c, d)),
      low(r(a + c, b + d)),
    );
    // Missing part: x/b2 + ? = y/d2 with y/d2 bigger and the bottoms different.
    const [b2, d2] = pick(
      rng,
      pairs.filter(([p, q]) => p !== b || q !== d),
    );
    let x = 1;
    let y = d2 - 1;
    for (let k = 0; k < 20 && !(y * b2 > x * d2 && y > x); k++) {
      x = randomInt(rng, 1, b2 - 1);
      y = randomInt(rng, 1, d2 - 1);
    }
    const missing = valueProbe(
      {
        code,
        skill,
        structure: "missing-part",
        role: "sensitive",
        category: "procedural",
        view: { prompt: `What is missing? ${F(x, b2)} + ? = ${F(y, d2)}`, kind: "fraction" },
      },
      minus(r(y, d2), r(x, b2)),
      low(r(Math.abs(y - x), Math.max(1, Math.abs(d2 - b2)))),
    );
    // Take away: a bigger fraction minus a smaller one, different bottoms.
    const [b3, d3] = pick(rng, pairs);
    const big = r(b3 - 1, b3);
    const small = r(1, d3);
    const sub = valueProbe(
      {
        code,
        skill,
        structure: "subtract-bare",
        role: "sensitive",
        category: "procedural",
        view: { prompt: `${F(big.n, big.d)} - ${F(small.n, small.d)} = ?`, kind: "fraction" },
      },
      minus(big, small),
      low(r(Math.abs(big.n - small.n), Math.max(1, Math.abs(big.d - small.d)))),
    );
    return [add, missing, sub];
  },

  WHOLE_NUMBER_THINKING: (rng) => {
    const code = "WHOLE_NUMBER_THINKING";
    const skill = "FR6-COMPARE";
    const units = shuffle(rng, [3, 4, 5, 6, 8, 9, 10, 12])
      .slice(0, 4)
      .map((d) => r(1, d));
    const top = randomInt(rng, 2, 3);
    const sameTop = shuffle(rng, [4, 5, 7, 8, 9, 11])
      .slice(0, 4)
      .map((d) => r(top, d));
    const bottom = pick(rng, [7, 9, 11]);
    const sameBottom = shuffle(rng, [1, 2, 3, 4, 5, 6])
      .slice(0, 4)
      .map((n) => r(n, bottom));
    const n = randomInt(rng, 2, 4);
    const [d1, d2] = shuffle(rng, [5, 6, 7, 9]).slice(0, 2);
    const small = d1 > d2 ? d1 : d2;
    const large = d1 > d2 ? d2 : d1;
    const [first, second] = rng() < 0.5 ? [r(n, small), r(n, large)] : [r(n, large), r(n, small)];
    const biggerPrompt = `Write the bigger fraction: ${F(first.n, first.d)} or ${F(second.n, second.d)}.`;
    const bigger: Probe = {
      code,
      skill,
      structure: "bigger-typed",
      role: "sensitive",
      category: "misconception_check",
      view: { prompt: biggerPrompt, kind: "fraction" },
      format: "typed",
      isRight: sameAs(r(n, large)),
      isPredicted: sameAs(r(n, small)),
      right: F(n, large),
      predicted: F(n, small),
      // The prediction is one of the two fractions shown: copying one gives it half the time.
      guessChance: GUESS_CHANCE.collides,
      collidesWith: "copy one of the two fractions",
    };
    return [
      orderProbe(code, skill, "order-unit", "sensitive", units, wholeNumberOrder, rng),
      orderProbe(code, skill, "order-same-top", "sensitive", sameTop, wholeNumberOrder, rng),
      bigger,
      orderProbe(code, skill, "order-same-bottom", "control", sameBottom, wholeNumberOrder, rng),
    ];
  },

  OF_MULTIPLIES_BY_BOTTOM: (rng) => {
    const code = "OF_MULTIPLIES_BY_BOTTOM";
    const skill = "FR6-OF";
    const d = pick(rng, [3, 4, 5, 6, 8]);
    const n = randomInt(rng, 2, d - 1);
    const W = d * randomInt(rng, 3, 9);
    const bare = valueProbe(
      {
        code,
        skill,
        structure: "of-bare",
        role: "sensitive",
        category: "procedural",
        view: { prompt: `What is ${F(n, d)} of ${W}?`, kind: "number" },
      },
      r((W * n) / d, 1),
      r(W * d, 1),
    );
    const d2 = pick(
      rng,
      [2, 3, 4, 5, 6].filter((x) => x !== d),
    );
    const W2 = d2 * randomInt(rng, 4, 12);
    const unit = valueProbe(
      {
        code,
        skill,
        structure: "of-unit",
        role: "sensitive",
        category: "procedural",
        view: { prompt: `What is ${F(1, d2)} of ${W2}?`, kind: "number" },
      },
      r(W2 / d2, 1),
      r(W2 * d2, 1),
    );
    const d3 = pick(rng, [3, 4, 5]);
    const n3 = randomInt(rng, 1, d3 - 1);
    const W3 = d3 * randomInt(rng, 5, 15);
    const who = pick(rng, NAMES);
    const story = valueProbe(
      {
        code,
        skill,
        structure: "of-story",
        role: "sensitive",
        category: "application",
        view: {
          prompt: `${who} has R${W3} and spends ${F(n3, d3)} of it. How many rand does ${who} spend?`,
          kind: "number",
        },
      },
      r((W3 * n3) / d3, 1),
      r(W3 * d3, 1),
    );
    return [bare, unit, story];
  },

  EQUIV_ADDS_SAME_NUMBER: (rng) => {
    const code = "EQUIV_ADDS_SAME_NUMBER";
    const skill = "FR6-EQUIV";
    const [a, b] = pick(rng, [
      [1, 3],
      [2, 3],
      [1, 4],
      [3, 4],
      [2, 5],
      [1, 6],
    ] as [number, number][]);
    const k = randomInt(rng, 2, 5);
    const bottom = valueProbe(
      {
        code,
        skill,
        structure: "missing-bottom",
        role: "sensitive",
        category: "procedural",
        view: {
          prompt: `Fill in the missing bottom number: ${F(a, b)} = ${a * k}/?`,
          kind: "number",
        },
      },
      r(b * k, 1),
      r(b + (a * k - a), 1),
    );
    const [a2, b2] = pick(rng, [
      [1, 2],
      [2, 3],
      [3, 5],
      [1, 5],
      [3, 8],
    ] as [number, number][]);
    const k2 = randomInt(rng, 2, 4);
    const topQ = valueProbe(
      {
        code,
        skill,
        structure: "missing-top",
        role: "sensitive",
        category: "procedural",
        view: {
          prompt: `Fill in the missing top number: ${F(a2, b2)} = ?/${b2 * k2}`,
          kind: "number",
        },
      },
      r(a2 * k2, 1),
      r(a2 + (b2 * k2 - b2), 1),
    );
    const [a3, b3] = pick(rng, [
      [2, 3],
      [3, 4],
      [2, 5],
      [3, 5],
    ] as [number, number][]);
    const k3 = randomInt(rng, 2, 3);
    const simp = valueProbe(
      {
        code,
        skill,
        structure: "simplify",
        role: "sensitive",
        category: "procedural",
        view: { prompt: `Write ${F(a3 * k3, b3 * k3)} in its simplest form.`, kind: "fraction" },
      },
      r(a3, b3),
      r(1, b3 * k3 - (a3 * k3 - 1)),
    );
    return [bottom, topQ, simp];
  },

  PERCENT_AS_PLAIN_NUMBER: (rng) => {
    const code = "PERCENT_AS_PLAIN_NUMBER";
    const skill = "FR6-PERCENT";
    const p = pick(rng, [10, 20, 25, 50]);
    const W = pick(rng, [40, 60, 80, 120, 200]);
    const of = valueProbe(
      {
        code,
        skill,
        structure: "percent-of",
        role: "sensitive",
        category: "procedural",
        view: { prompt: `What is ${p}% of ${W}?`, kind: "number" },
      },
      r((p * W) / 100, 1),
      r(p, 1),
    );
    const p2 = pick(
      rng,
      [10, 20, 25, 50].filter((x) => x !== p),
    );
    const part = (p2 * pick(rng, [40, 80, 120])) / 100;
    const whole = valueProbe(
      {
        code,
        skill,
        structure: "percent-missing-whole",
        role: "sensitive",
        category: "procedural",
        view: { prompt: `${p2}% of a number is ${part}. What is the number?`, kind: "number" },
      },
      r((part * 100) / p2, 1),
      r(part + p2, 1),
    );
    const p3 = pick(rng, [10, 20, 25]);
    const W3 = pick(rng, [80, 120, 160, 240]);
    const shop = valueProbe(
      {
        code,
        skill,
        structure: "percent-story",
        role: "sensitive",
        category: "application",
        view: {
          prompt: `A shirt costs R${W3}. The shop takes ${p3}% off the price. How many rand do you pay now?`,
          kind: "number",
        },
      },
      r(W3 - (W3 * p3) / 100, 1),
      r(W3 - p3, 1),
    );
    return [of, whole, shop];
  },

  MIXED_SUBTRACTS_BACKWARDS: (rng) => {
    const code = "MIXED_SUBTRACTS_BACKWARDS";
    const skill = "FR6-MIXED";
    const make = () => {
      const d = pick(rng, [3, 4, 5, 6, 8]);
      const r1 = randomInt(rng, 1, d - 2);
      const r2 = randomInt(rng, r1 + 1, d - 1);
      const w1 = randomInt(rng, 4, 8);
      const w2 = randomInt(rng, 1, w1 - 2);
      return { d, r1, r2, w1, w2 };
    };
    const A = make();
    const bare = valueProbe(
      {
        code,
        skill,
        structure: "mixed-subtract-bare",
        role: "sensitive",
        category: "procedural",
        view: { prompt: `${M(A.w1, A.r1, A.d)} - ${M(A.w2, A.r2, A.d)} = ?`, kind: "fraction" },
      },
      minus(r(A.w1 * A.d + A.r1, A.d), r(A.w2 * A.d + A.r2, A.d)),
      r((A.w1 - A.w2) * A.d + (A.r2 - A.r1), A.d),
    );
    const B = make();
    const [p, q] = shuffle(rng, NAMES).slice(0, 2);
    const story = valueProbe(
      {
        code,
        skill,
        structure: "mixed-subtract-story",
        role: "sensitive",
        category: "application",
        view: {
          prompt: `${p} walked ${M(B.w1, B.r1, B.d)} km and ${q} walked ${M(B.w2, B.r2, B.d)} km. How much further did ${p} walk?`,
          kind: "fraction",
        },
      },
      minus(r(B.w1 * B.d + B.r1, B.d), r(B.w2 * B.d + B.r2, B.d)),
      r((B.w1 - B.w2) * B.d + (B.r2 - B.r1), B.d),
    );
    const C = make();
    const control = valueProbe(
      {
        code,
        skill,
        structure: "mixed-no-borrow",
        role: "control",
        category: "procedural",
        view: { prompt: `${M(C.w1, C.r2, C.d)} - ${M(C.w2, C.r1, C.d)} = ?`, kind: "fraction" },
      },
      minus(r(C.w1 * C.d + C.r2, C.d), r(C.w2 * C.d + C.r1, C.d)),
      minus(r(C.w1 * C.d + C.r2, C.d), r(C.w2 * C.d + C.r1, C.d)),
    );
    return [bare, story, control];
  },
};

/** A fresh set of confirmation questions for a mix-up: new numbers on every call (seeded). */
export function probesFor(code: string, seed: number): Probe[] {
  const maker = PROBES[code];
  return maker ? maker(seededRng(seed)) : [];
}

export const PROBED_CODES = Object.keys(PROBES);
export { show as showValue };
