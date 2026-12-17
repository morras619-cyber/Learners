/**
 * PHASE 3 (Grade 6 fractions milestone), system side: the diagnostic QUESTION BANK, with a
 * documented PURPOSE for every question. Simulation only. These are draft questions: not in the
 * app, not reviewed by a teacher or the language reviewer.
 *
 * Founder, 10 December 2026: separate QUESTION QUALITY (does the question reveal the learner's
 * actual understanding?) from DIAGNOSTIC REASONING (does the system read the answer correctly?).
 * So every question records:
 *   - which competing explanations it separates,
 *   - the answer expected under each explanation,
 *   - what it cannot justify on its own.
 *
 * Priority 1: percentages, kept WITHIN GRADE 6. Curriculum check (curriculum-researcher, 10 December
 * 2026; AI-checked, not teacher-reviewed): Grade 6 requires "Find percentages of whole numbers" and
 * "Recognise equivalence between common fraction and percentage forms of the same number" (2023-24
 * ATP Grade 6, Term 2, p.2; CAPS IP Mathematics 2011, printed p.267), with fractions whose
 * denominators are factors of 10 or 100 (CAPS printed p.267). Finding the whole from a part is not
 * found in any Grade 6 document, and discounts appear only in Grade 7 (2023-24 ATP Grade 7, Term 1,
 * p.1). Two of the frozen bank's three percentage questions (missing whole, discount) are therefore
 * beyond Grade 6; they are not used here. This bank asks:
 *   - a percentage of a whole number (kept from the frozen bank);
 *   - a fraction as a percentage, typed (3/4 -> ?%), denominators 2, 4, 5, 10, 20, 25, 50;
 *   - an ORDERING of four amounts ("25% of 80, ..."), built from the Grade 6 skill: the mix-up
 *     orders them by the percentage number, which a guess reaches about 1 time in 24. Ordering
 *     amounts is not itself named in the curriculum: a teacher question;
 *   - a CONTROL ("p% of 100"): the mix-up gives the right answer, so a wrong answer points to
 *     something else (not taught, misreading).
 * The other mix-ups keep the frozen questions unchanged (their purposes are recorded below).
 *
 * Boundary: the system side never imports the learner side.
 */
import {
  GUESS_CHANCE,
  PROBES,
  simpleGuesses,
  type Probe,
  type ProbeView,
} from "../../dx/system/probes";
import { parseFraction, improper } from "@/diagnosis/fractions";
import { pick, seededRng, shuffle, type Rng } from "@/practice/numbers";

/** The explanations a wrong (or right) answer can have. */
export const EXPLANATIONS = [
  "the mix-up",
  "understands",
  "guessing",
  "a slip",
  "whole-number thinking",
  "a different wrong method",
  "reading the question",
  "not taught",
] as const;
export type Explanation = (typeof EXPLANATIONS)[number];

export type Purpose = {
  /** What the question is for, in one sentence. */
  aim: string;
  /** The explanations this question can tell apart. */
  separates: Explanation[];
  /** The answer expected under each explanation it addresses. */
  expected: Partial<Record<Explanation, string>>;
  /** What one answer to this question cannot justify. */
  cannotJustify: string[];
  /** Curriculum scope (founder, 10 December 2026: a question whose Grade 6 suitability is not
   * clearly supported stays OUT of the core diagnostic assessment until a teacher confirms it):
   *   - "grade6": clearly within the Grade 6 curriculum (checked, with a source);
   *   - "teacher-check": built from Grade 6 skills but not itself named in the curriculum;
   *   - "frozen-not-rechecked": a frozen DX question; its scope was not re-checked in phase 3. */
  scope: "grade6" | "teacher-check" | "frozen-not-rechecked";
};

export type Question = Probe & { purpose: Purpose };

type R = { n: number; d: number };
const r = (n: number, d: number): R => ({ n, d });
const eq = (a: R, b: R) => a.n * b.d === b.n * a.d;
function valueOf(raw: string): R | null {
  const f = parseFraction(raw);
  if (!f) return null;
  const x = improper(f);
  return r(x.n, x.d);
}
const sameAs = (t: R) => (raw: string) => {
  const v = valueOf(raw);
  return v !== null && eq(v, t);
};
const whole = (n: number) => r(n, 1);

function frozenGuess(role: Probe["role"], prompt: string, predicted: number) {
  if (role !== "sensitive") return { guessChance: 1, collidesWith: null };
  for (const [name, v] of simpleGuesses(prompt))
    if (eq(v, whole(predicted))) return { guessChance: GUESS_CHANCE.collides, collidesWith: name };
  return { guessChance: GUESS_CHANCE.distinct, collidesWith: null };
}

function numberQuestion(
  base: { code: string; skill: string; structure: string; role: Probe["role"] },
  category: Probe["category"],
  view: ProbeView,
  right: number,
  predicted: number,
  purpose: Purpose,
): Question {
  if (base.role === "sensitive" && right === predicted)
    throw new Error(`${base.structure}: prediction is the right answer`);
  if (base.role === "control" && right !== predicted)
    throw new Error(`${base.structure}: control must be right under the mix-up`);
  return {
    ...base,
    category,
    view,
    format: "typed",
    isRight: sameAs(whole(right)),
    isPredicted: sameAs(whole(predicted)),
    right: String(right),
    predicted: String(predicted),
    // The frozen per-question estimate (used by the "frozen" judge); the pattern judge uses
    // guessing.ts instead.
    ...frozenGuess(base.role, view.prompt, predicted),
    purpose,
  };
}

// ------------------------------------------------------------------ percentages

const PCT = { code: "PERCENT_AS_PLAIN_NUMBER", skill: "FR6-PERCENT" };

const PERCENT_OF: Purpose = {
  aim: "A percentage of an amount, with almost no words.",
  separates: ["the mix-up", "understands", "reading the question"],
  expected: {
    "the mix-up": "the percentage number itself (25% of 80 -> 25)",
    understands: "the amount (25% of 80 -> 20)",
    guessing: "often a number from the question: the same as the mix-up's answer",
    "reading the question": "unlikely: very few words",
  },
  cannotJustify: [
    "the mix-up on its own: a child who copies a number gives the same answer",
    "anything about word problems",
  ],
  scope: "grade6",
};
const FRACTION_TO_PERCENT: Purpose = {
  aim: "A common fraction as a percentage, typed (Grade 6 equivalence).",
  separates: ["the mix-up", "understands", "not taught"],
  expected: {
    "the mix-up": "a digit of the fraction read as the percentage (3/4 -> 4)",
    understands: "the equivalent percentage (3/4 -> 75)",
    guessing: "often the biggest number shown: the same as the mix-up's answer",
    "not taught": "not sure, or another wrong answer",
  },
  cannotJustify: [
    "the mix-up on its own: taking the biggest number gives the same answer",
    "together with 'percentage of an amount' it separates the mix-up from a CONSISTENT guess habit (one answer is a copy, the other the biggest number)",
  ],
  scope: "grade6",
};
const PERCENT_ORDER: Purpose = {
  aim: "Order four percentage amounts: compares what the child thinks the amounts are.",
  separates: ["the mix-up", "understands", "guessing"],
  expected: {
    "the mix-up": "ordered by the percentage numbers (10% of 300 before 50% of 20)",
    understands: "ordered by the amounts (50% of 20 = 10 before 10% of 300 = 30)",
    guessing:
      "a random order (1 in 24), the order shown, its reverse or sorted by the biggest number: all built to differ from the mix-up's order",
    "a slip": "one amount worked out wrongly: usually a different order",
  },
  cannotJustify: [
    "whole-number thinking about fraction symbols (no fractions are shown)",
    "reading difficulty: if the child cannot read the list it gives no order",
  ],
  // Ordering amounts is not itself named in the Grade 6 curriculum (open teacher question).
  scope: "teacher-check",
};
const PERCENT_CONTROL: Purpose = {
  aim: "Control: a percentage of 100, which the mix-up gets right.",
  separates: ["the mix-up", "not taught", "reading the question"],
  expected: {
    "the mix-up": "right (25% of 100 -> 25)",
    understands: "right",
    "not taught": "not sure, or another wrong answer",
    guessing: "often right too (copying the percentage number)",
  },
  cannotJustify: [
    "understanding: the mix-up and copying both give the right answer",
    "a wrong answer here means the mix-up is NOT the whole explanation",
  ],
  scope: "grade6",
};

/** Amounts p% of W with whole-number values. */
const PERCENTS = [10, 20, 25, 50, 75];
const WHOLES = [20, 40, 60, 80, 120, 160, 200, 240, 300, 400];

function percentOrder(rng: Rng, structure: string): Question {
  type Item = { p: number; w: number; v: number; label: string };
  const label = (xs: Item[]) => xs.map((x) => x.label).join(", ");
  for (let k = 0; k < 500; k++) {
    const ps = shuffle(rng, PERCENTS).slice(0, 4);
    const items: Item[] = ps.map((p) => {
      const w = pick(
        rng,
        WHOLES.filter((x) => (x * p) % 100 === 0),
      );
      return { p, w, v: (p * w) / 100, label: `${p}% of ${w}` };
    });
    if (new Set(items.map((i) => i.v)).size < 4 || new Set(items.map((i) => i.w)).size < 4)
      continue;
    const right = label([...items].sort((a, b) => a.v - b.v));
    const predicted = label([...items].sort((a, b) => a.p - b.p));
    const byBiggest = label([...items].sort((a, b) => Math.max(a.p, a.w) - Math.max(b.p, b.w)));
    if (right === predicted || byBiggest === predicted || byBiggest === right) continue;
    const shown = shuffle(rng, items);
    const s = label(shown);
    const rev = label([...shown].reverse());
    if ([right, predicted].includes(s) || [right, predicted].includes(rev)) continue;
    const norm = (raw: string) => raw.replace(/\s+/g, " ").replace(/ ?, ?/g, ", ").trim();
    return {
      ...PCT,
      structure,
      role: "sensitive",
      category: "misconception_check",
      view: {
        prompt: `Write these amounts in order from smallest to biggest: ${s}.`,
        kind: "fraction",
      },
      format: "typed",
      isRight: (raw) => norm(raw) === right,
      isPredicted: (raw) => norm(raw) === predicted,
      right,
      predicted,
      guessChance: 1 / 24,
      collidesWith: null,
      purpose: PERCENT_ORDER,
    };
  }
  throw new Error("Could not build a percentage ordering");
}

function percentQuestions(rng: Rng): Question[] {
  const p = pick(rng, [10, 20, 25, 50]);
  const W = pick(rng, [40, 60, 80, 120, 200]);
  const of = numberQuestion(
    { ...PCT, structure: "percent-of", role: "sensitive" },
    "procedural",
    { prompt: `What is ${p}% of ${W}?`, kind: "number" },
    (p * W) / 100,
    p,
    PERCENT_OF,
  );
  const [fn, fd] = pick(rng, [
    [1, 2],
    [1, 4],
    [3, 4],
    [2, 5],
    [3, 5],
    [4, 5],
    [3, 10],
    [7, 10],
    [9, 20],
    [11, 25],
    [3, 20],
    [17, 50],
  ] as [number, number][]);
  const toPercent = numberQuestion(
    { ...PCT, structure: "fraction-to-percent", role: "sensitive" },
    "conceptual",
    { prompt: `${fn}/${fd} is the same as what percentage?`, kind: "number" },
    (fn * 100) / fd,
    fd,
    FRACTION_TO_PERCENT,
  );
  const pc = pick(
    rng,
    [10, 20, 25, 50, 75].filter((x) => x !== p),
  );
  const control = numberQuestion(
    { ...PCT, structure: "percent-of-100", role: "control" },
    "procedural",
    { prompt: `What is ${pc}% of 100?`, kind: "number" },
    pc,
    pc,
    PERCENT_CONTROL,
  );
  return [of, toPercent, percentOrder(rng, "percent-order"), control];
}

// ------------------------------------------------------------------ the other mix-ups

/** Purposes of the frozen questions kept unchanged (recorded so the bank is documented). */
const FROZEN_PURPOSE: Purpose = {
  aim: "Frozen DX v2 confirmation question (kept unchanged in phase 3 priority 1).",
  separates: ["the mix-up", "understands", "guessing", "reading the question"],
  expected: {
    "the mix-up": "the answer the mix-up predicts (recorded on the question)",
    understands: "the right answer (recorded on the question)",
  },
  cannotJustify: ["a conclusion on its own: one question is never enough"],
  scope: "frozen-not-rechecked",
};

export type Bank = Record<string, (rng: Rng) => Question[]>;

/** Phase 3 bank: new percentage questions; every other mix-up as frozen. The percentage
 * questions also serve PERCENT_FROM_DIGITS (whether the two app codes are one idea or two is an
 * open teacher question; in the simulation they come from the same mistaken belief). */
export const BANK_P1: Bank = {
  ...Object.fromEntries(
    Object.entries(PROBES).map(([code, make]) => [
      code,
      (rng: Rng) => make(rng).map((p) => ({ ...p, purpose: FROZEN_PURPOSE })),
    ]),
  ),
  PERCENT_AS_PLAIN_NUMBER: percentQuestions,
  PERCENT_FROM_DIGITS: (rng) =>
    percentQuestions(rng).map((q) => ({ ...q, code: "PERCENT_FROM_DIGITS" })),
};

/** The frozen bank, as Questions (for side-by-side runs). */
export const BANK_FROZEN: Bank = Object.fromEntries(
  Object.entries(PROBES).map(([code, make]) => [
    code,
    (rng: Rng) => make(rng).map((p) => ({ ...p, purpose: FROZEN_PURPOSE })),
  ]),
);

/** Codes that share one set of questions, and therefore one pool of evidence, in the adaptive
 * follow-up: the same answer is not counted twice, and the child is not asked twice. */
export const SHARED_EVIDENCE: Record<string, string> = {
  PERCENT_FROM_DIGITS: "PERCENT_AS_PLAIN_NUMBER",
};

/** Only questions in the core assessment (drops "teacher-check" questions). */
export const coreOnly = (bank: Bank): Bank =>
  Object.fromEntries(
    Object.entries(bank).map(([code, make]) => [
      code,
      (rng: Rng) => make(rng).filter((q) => q.purpose.scope !== "teacher-check"),
    ]),
  );

export function questionsFor(bank: Bank, code: string, seed: number): Question[] {
  const make = bank[code];
  return make ? make(seededRng(seed)) : [];
}
