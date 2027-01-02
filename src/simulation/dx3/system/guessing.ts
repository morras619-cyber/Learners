/**
 * PHASE 3 (Grade 6 fractions milestone), system side: how likely is it that GUESSING explains a
 * PATTERN of answers? Simulation only.
 *
 * The frozen system (DX v2) judged each confirmation question on its own. If the predicted
 * answer coincided with any simple guess (copy a number, add two, take one from another, put two
 * over each other), the question could never count as strong evidence. For a mix-up such as
 * "a percentage is a plain number", every predicted answer coincides with SOME simple guess, so it
 * could never be confirmed (hidden set 1: never once).
 *
 * But each question coincides with a DIFFERENT guess habit: "25% of 80" -> 25 is a copy;
 * "20% of a number is 16" -> 36 is a sum. A child who always copies cannot also produce the sum.
 * Here the system estimates the chance that guessing explains the WHOLE pattern, under two
 * models, and takes the larger (the more cautious):
 *
 *   1. a consistent habit: the child guesses the same way every time: copy a number (or keep the
 *      order shown), take the biggest number (or sort by the biggest number shown), add two,
 *      subtract one from another, put one over another, reverse the order shown;
 *   2. mixed habits: on each question the child picks one of the habits that fit the question
 *      at random.
 *
 * Each question's chance never goes below a floor (FLOOR, and 1/n! for an ordering of n items):
 * a guess can always land somewhere unexpected. These are DESIGN ASSUMPTIONS about how children
 * guess, not measurements: they need checking with real children.
 *
 * Boundary: the system side never sees the learner's reasons, only the question and the answer.
 */
import type { Probe } from "../../dx/system/probes";

export const HABITS = ["copy", "biggest", "add", "subtract", "over", "reverse"] as const;
export type Habit = (typeof HABITS)[number];
const HABIT_NAMES: Record<Habit, string> = {
  copy: "copying (or keeping the order shown)",
  biggest: "taking the biggest number (or sorting by it)",
  add: "adding two numbers",
  subtract: "subtracting",
  over: "putting one number over another",
  reverse: "reversing the order shown",
};

/** The lowest chance credited to any single question for a numeric or fraction answer (the
 * frozen system's estimate for a prediction no simple guess gives). */
export const FLOOR = 0.05;

const ORDER = /^Write these (?:fractions|amounts) in order from smallest to biggest: (.+)\.$/;

export type GuessProfile = {
  /** Chance each consistent habit gives the predicted answer on this question. */
  byHabit: Record<Habit, number>;
  /** Chance under mixed habits (one habit picked at random per question). */
  mixed: number;
  /** The question's floor. */
  floor: number;
  /** Habits whose answer coincides with the prediction (for the evidence record). */
  collides: Habit[];
};

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));

function share(outcomes: string[], hit: (raw: string) => boolean): number {
  if (!outcomes.length) return 0;
  return outcomes.filter(hit).length / outcomes.length;
}

/** What each guess habit could type for this question (an empty list: the habit does not fit
 * this kind of question, and a guess lands at random). */
export function habitOutcomes(p: Probe): Record<Habit, string[]> {
  const m = ORDER.exec(p.view.prompt);
  if (m) {
    const items = m[1].split(", ");
    const biggest = (s: string) => Math.max(...(s.match(/\d+/g) ?? ["0"]).map(Number));
    return {
      copy: [items.join(", ")],
      biggest: [[...items].sort((a, b) => biggest(a) - biggest(b)).join(", ")],
      reverse: [[...items].reverse().join(", ")],
      add: [],
      subtract: [],
      over: [],
    };
  }
  const nums = (p.view.prompt.match(/\d+/g) ?? []).map(Number);
  const written = p.view.prompt.match(/\d+ \d+\/\d+|\d+\/\d+|\d+/g) ?? [];
  const add: string[] = [];
  const subtract: string[] = [];
  const over: string[] = [];
  for (let i = 0; i < nums.length; i++)
    for (let j = 0; j < nums.length; j++) {
      if (i < j) add.push(String(nums[i] + nums[j]));
      if (i !== j && nums[i] > nums[j]) subtract.push(String(nums[i] - nums[j]));
      if (i !== j && nums[j] > 0) over.push(`${nums[i]}/${nums[j]}`);
    }
  const big = nums.length ? [String(Math.max(...nums))] : [];
  return { copy: written, biggest: big, add, subtract, over, reverse: [] };
}

export function guessProfile(p: Probe): GuessProfile {
  const outcomes = habitOutcomes(p);
  const order = ORDER.exec(p.view.prompt);
  const floor = order ? 1 / factorial(order[1].split(", ").length) : FLOOR;
  const byHabit = Object.fromEntries(
    HABITS.map((h) => [h, Math.max(floor, share(outcomes[h], p.isPredicted))]),
  ) as Record<Habit, number>;
  const fits = HABITS.filter((h) => outcomes[h].length);
  const mixed = fits.length ? fits.reduce((s, h) => s + byHabit[h], 0) / fits.length : floor;
  return {
    byHabit,
    mixed: Math.max(floor, mixed),
    floor,
    collides: HABITS.filter((h) => share(outcomes[h], p.isPredicted) > 0),
  };
}

/** The chance guessing explains every one of these predicted answers (the larger of the
 * consistent-habit and mixed-habit estimates). */
export function patternGuessChance(profiles: GuessProfile[]): {
  chance: number;
  worst: string;
} {
  if (!profiles.length) return { chance: 1, worst: "no answers" };
  const mixed = profiles.reduce((p, g) => p * g.mixed, 1);
  let chance = mixed;
  let worst = "mixed habits";
  for (const h of HABITS) {
    const c = profiles.reduce((p, g) => p * g.byHabit[h], 1);
    if (c > chance) {
      chance = c;
      worst = `always ${HABIT_NAMES[h]}`;
    }
  }
  return { chance, worst };
}
