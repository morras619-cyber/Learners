/**
 * The worked solution of the child's OWN question, for when it is finished ("Show me the answer",
 * or the last try was not right). A kind has an entry here when it can solve the question again from
 * its own numbers and give the reason for every step: what is asked, why each step, how each result
 * is known, why to stop, and a check. A kind without one keeps the short "why" (../why).
 *
 * Pure: an entry reads nothing, stores nothing and decides nothing about marks or evidence.
 * ../show-me-how.ts asks for it only once the answer may be seen. Most kinds use the lesson of their
 * kind with the child's own numbers (from-lesson.ts): to add one, give its maker an `exact` branch
 * and put it in LESSON_KINDS; from-lesson.test.ts then sweeps it. A solver of its own goes in SOLVERS,
 * with a sweep of every question its templates can make (prime-factors.test.ts shows how).
 */
import type { DoStep } from "../how-to/act";
import type { Words } from "../how-to/kit";
import type { Visual } from "../visuals";
import { fromLesson } from "./from-lesson";
import { primeFactorsSolved } from "./prime-factors";

/** The finished question, as the child saw it, with its answer. */
export type Finished = {
  prompt: string;
  answer: string;
  choices?: string[];
  /** The picture on the question card. */
  visual?: Visual;
  /** The steps that were only words, as the question keeps them. */
  says?: string[];
  /** The settings of the question's template. */
  params?: unknown;
};
/**
 * `another`: a second way through the same question. Left out where there is no honest one.
 * `wayFrom`: from this step (0 is the first) the child may already ask for it: where the tests start.
 */
export type Solution = { steps: DoStep[]; another?: DoStep[]; wayFrom?: number };
/** Null: this question is not one the entry understands. Then nothing is made up. */
export type Solver = (q: Finished, words: Words) => Solution | null;

/** Kinds whose own lesson works the child's question through with the child's numbers. */
export const LESSON_KINDS = [
  "count-on",
  "add",
  "subtract",
  "add-subtract-within",
  "missing-addend",
  "multiply",
  "times-table",
  "divide",
  "divide-remainder",
  "word-problem",
  "money",
  "number-pattern",
  "puzzle.number-chain",
  "table-rule",
  "expand-number",
  "place-value",
  "round-off",
  "compare-numbers",
  "read-clock",
  "time-interval",
  "time-24h",
  "convert-units",
  "fraction-of",
  "add-fractions",
  "decimal-compare",
  "decimal-place-value",
  "lcm-hcf",
  "exponents",
  "substitute",
  "order-of-operations",
  "perimeter",
  "area-formula",
  "flow-diagram",
  "number-neighbours",
  "compare-fractions",
  "area-count",
  "missing-number",
  "fraction-decimal-percent",
  "number-names",
  "time-passed",
  "percent-of",
  "multiply-fractions",
  "measure-story",
  "convert-decimal-units",
  "squares-cubes",
  "volume",
  "equivalent-fraction",
  "ratio-rate",
  "decimal-calc",
  "simplify-fraction",
  "compare-measures",
  "compare-symbol",
  "surface-area",
  "time-units",
  "multiple-of",
  "factor-of",
  "add-subtract-fractions",
  "simple-interest",
  "data-summary",
  "integers",
];
const SOLVERS: Record<string, Solver> = {
  "prime-factors": primeFactorsSolved,
  ...Object.fromEntries(
    LESSON_KINDS.map((kind): [string, Solver] => [kind, (q, w) => fromLesson(kind, q, w)]),
  ),
};
export const SOLVED_KINDS = Object.keys(SOLVERS);

export const ownSolution = (key: string, q: Finished, words: Words): Solution | null =>
  Object.hasOwn(SOLVERS, key) ? SOLVERS[key](q, words) : null;
