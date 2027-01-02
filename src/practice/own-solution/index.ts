/**
 * The worked solution of the child's OWN question, for when it is finished ("Show me the answer",
 * or the last try was not right). A kind has an entry here when it can solve the question again from
 * its own numbers and give the reason for every step: what is asked, why each step, how each result
 * is known, why to stop, and a check. A kind without one keeps the short "why" (../why).
 *
 * Pure: an entry reads nothing, stores nothing and decides nothing about marks or evidence.
 * ../show-me-how.ts asks for it only once the answer may be seen. To add a kind: write the solver,
 * put it in SOLVERS, and sweep every question its templates can make in a test
 * (prime-factors.test.ts shows how).
 */
import type { DoStep } from "../how-to/act";
import type { Words } from "../how-to/kit";
import { primeFactorsSolved } from "./prime-factors";
import { primeParts, type LessonPart, type PartKey, type Parts } from "./prime-parts";

/** The finished question, as the child saw it, with its answer. */
export type Finished = { prompt: string; answer: string };
/**
 * `another`: a second way through the same question. Left out where there is no honest one.
 * `wayFrom`: from this step (0 is the first) the child may already ask for it: where the tests start.
 */
export type Solution = { steps: DoStep[]; another?: DoStep[]; wayFrom?: number };
/** Null: this question is not one the entry understands. Then nothing is made up. */
export type Solver = (q: Finished, words: Words) => Solution | null;

const SOLVERS: Record<string, Solver> = {
  "prime-factors": primeFactorsSolved,
};
export const SOLVED_KINDS = Object.keys(SOLVERS);

export const ownSolution = (key: string, q: Finished, words: Words): Solution | null =>
  Object.hasOwn(SOLVERS, key) ? SOLVERS[key](q, words) : null;

export type { PartKey, Parts };

/** "Which part is confusing?": a short lesson for each part, where a kind has them. */
const PARTS: Record<string, typeof primeParts> = { "prime-factors": primeParts };

/**
 * `solved`: what ownSolution gave for the same question. `waiting`: the numbers of the fresh question
 * and of every question still to come in the round, which no lesson may use.
 */
export const solutionParts = (
  key: string,
  q: Finished,
  words: Words,
  solved: Solution,
  waiting: number[],
): Parts | null => (Object.hasOwn(PARTS, key) ? PARTS[key](q, words, solved, waiting) : null);

/** What the child can choose from, without the lessons: this may go along with the solution. */
export type PartChoices = Pick<Parts, "title" | "backTo"> & {
  items: { key: PartKey | "unsure"; label: string }[];
};
export const partChoices = ({ title, backTo, items }: Parts): PartChoices => ({
  title,
  backTo,
  items: items.map(({ key, label }) => ({ key, label })),
});
/** One lesson, for when the child taps it. Null: not one of the choices, or "I'm not sure". */
export const onePart = ({ items }: Parts, key: string): LessonPart | null =>
  items.find((x): x is LessonPart => x.key === key && "steps" in x) ?? null;
