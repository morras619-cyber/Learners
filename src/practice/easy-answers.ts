/**
 * Answers that need no work (issue #6, open question 621), for the shared skill step only. A check
 * says that a child can do something alone, so nobody may pass it with one little rule.
 *
 * `noWork`: this very sum needs none (70 ÷ 70, 8 × 1, 16 □ 16). It starts no check and is never asked
 * in one, whatever its lesson. `easyWays`: the little rules that are right for this question; a check
 * never holds so many of one rule that it reaches the pass mark (unseen.ts).
 */

/** The numbers of a question: 1 000 is one number, and so is 2,5. */
const numbersOf = (text: string) =>
  [...text.matchAll(/\d+(?:[ \u00a0]\d{3}(?!\d))*(?:,\d+)?/g)].map((x) =>
    Number(x[0].replace(/[ \u00a0]/g, "").replace(",", ".")),
  );

type Own = { prompt: string; answer: string };
type Rule = (numbers: number[], answer: number, prompt: string) => boolean;

/** Nothing added or taken away, or everything. */
const nothing: Rule = ([a, b], _, prompt) =>
  a === 0 || b === 0 || (prompt.includes("−") && a === b);
const noneLeft: Rule = (numbers, answer) => answer === 0 || numbers.includes(0);
const timesOne: Rule = ([a, b]) => a <= 1 || b <= 1;

const RULES: Record<string, Rule> = {
  add: nothing,
  subtract: nothing,
  "add-subtract-within": nothing,
  "number-neighbours": noneLeft,
  "missing-addend": noneLeft,
  "missing-number": noneLeft,
  "expand-number": noneLeft,
  multiply: timesOne,
  "times-table": timesOne,
  // ÷ 1, and a number ÷ itself.
  divide: ([a, b]) => b === 1 || a === b,
  // Is 1, or the number itself, a factor?
  "factor-of": ([n], answer) => answer === 1 || answer === n,
  "compare-symbol": ([a, b]) => a === b,
  // The units digit is worth itself.
  "place-value": ([digit], answer) => digit === answer,
  // Of 100, a percentage is the same number.
  "percent-of": (numbers) => numbers.includes(100),
  "simple-interest": ([amount, , years]) => amount === 100 && years === 1,
  "time-units": ([n]) => n === 1,
  // Two sides of 1: the third side is the answer.
  volume: (sides) => sides.filter((x) => x === 1).length >= 2,
};
/** The kinds that have such sums: they are looked at sum by sum (skill-kinds.ts). */
export const EASY_KINDS = Object.keys(RULES);

/** Is there nothing to work out in this sum? */
export function noWork(kind: string, { prompt, answer }: Own) {
  const numbers = numbersOf(prompt);
  if (!Object.hasOwn(RULES, kind) || numbers.length === 0) return false;
  return RULES[kind](numbers, numbersOf(answer)[0], prompt);
}

/**
 * Every little rule that gives the right answer here: always say the same, or say the first (second,
 * third …), the smallest or the biggest number of the question again.
 */
export function easyWays({ prompt, answer }: Own): string[] {
  const always = `say ${answer}`;
  const [value, ...more] = numbersOf(answer);
  if (!/^[\d \u00a0,]+$/.test(answer) || more.length > 0) return [always];
  const all = numbersOf(prompt);
  return [
    always,
    ...all.flatMap((x, i) => (x === value ? [`repeat number ${i + 1}`] : [])),
    ...(value === Math.min(...all) ? ["repeat the smallest"] : []),
    ...(value === Math.max(...all) ? ["repeat the biggest"] : []),
  ];
}
