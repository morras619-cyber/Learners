/**
 * DRAFT "Show me how" lessons that teach how, not only what to find. The first five kinds were made
 * for the founder's feedback (25 December 2026); his directive of 26 December 2026
 * (docs/founder/directives/2026-12-26-educational-quality.md) asks for this to be done
 * systematically, so more kinds follow in the audit's order (docs/review/practice-help-audit.md).
 * All of them are still drafts, checked only by AI: no teacher or child has judged them, and they
 * show only where draft content is allowed. A kind without a lesson here keeps its template's steps.
 *
 * A lesson is a fresh, smaller example. It never uses the child's own answer; the last step goes
 * back to the child's question and says how to start, not what the answer is.
 *
 * CAPS pages in the lesson files are pages of the PDF file (the printed number is 4 or 5 lower).
 */
import type { DoStep } from "./act";
import { showsAnswer } from "./own-answer";
import { howToAddSubtract } from "./add-subtract";
import { howToReadClock, howToTimePassed } from "./clock";
import { howToCompare } from "./compare";
import { howToExpand } from "./expand";
import { howToFractions } from "./fractions";
import { howToBarGraph, howToDoubleBarGraph, howToPictograph } from "./graphs";
import type { HowTo, Setting } from "./kit";
import { howToMeasure } from "./measure";
import { howToTimeInterval } from "./minutes";
import { howToPercent } from "./percent";
import { howToMissing } from "./missing";
import { howToMoney } from "./money";
import { howToNames } from "./names";
import { howToNeighbours } from "./neighbours";
import { howToOrder } from "./order";
import { howToChain, howToPattern, howToTable } from "./patterns";
import { howToStory } from "./story";
import { howToTimes } from "./times";
import { asHard, LESSONS } from "../why/like";

const DRAFTS: Record<string, (s: Setting) => HowTo | null> = {
  "order-numbers": howToOrder,
  "number-neighbours": howToNeighbours,
  "add-subtract-within": howToAddSubtract,
  "add-subtract-fractions": howToFractions,
  "word-problem": howToStory,
  "compare-symbol": howToCompare,
  "missing-number": howToMissing,
  "expand-number": howToExpand,
  "number-names": howToNames,
  "read-clock": howToReadClock,
  "time-passed": howToTimePassed,
  "measure-story": howToMeasure,
  money: howToMoney,
  "number-pattern": howToPattern,
  "puzzle.number-chain": howToChain,
  "table-rule": howToTable,
  "read-bar-graph": howToBarGraph,
  "read-double-bar-graph": howToDoubleBarGraph,
  "read-pictograph": howToPictograph,
  "percent-of": howToPercent,
  "time-interval": howToTimeInterval,
  "times-table": howToTimes,
};
export const HOW_TO_KINDS = Object.keys(DRAFTS);

/**
 * The answer is one of three signs or words that every child sees. These lessons always say it both
 * ways ("7 is more than 4. 4 is less than 7."), so the example does not point at the child's answer.
 */
export const SAYS_BOTH_WAYS = ["compare-symbol"];

const calm = (steps: DoStep[]): DoStep[] =>
  steps.map((s, i) => ({ ...s, mood: i === steps.length - 1 ? "happy" : "thinking" }));

/** The draft lesson for this kind of question, or null: then the template's own lesson is used. */
export function howToLesson(templateKey: string, s: Setting): HowTo | null {
  const make = Object.hasOwn(DRAFTS, templateKey) ? DRAFTS[templateKey] : null;
  if (!make) return null;
  const open = SAYS_BOTH_WAYS.includes(templateKey);
  // Never the child's own question, or their answer anywhere in the example: try other numbers.
  // A carry, an exchange or a remainder stays in (why/like.ts), wherever such numbers can be found.
  // Tiny numbers often give nothing: only the kinds with that rule look for long.
  const hard = LESSONS.has(templateKey) ? 350 : 0;
  for (let i = 0; i < hard + 40; i++) {
    const x = make(s);
    if (x && i < hard && !asHard(templateKey, s.own, x)) continue;
    if (x && x.prompt !== s.own.prompt && (open || !showsAnswer(x, s.own)))
      return { ...x, steps: calm(x.steps), another: calm(x.another) };
  }
  return null;
}
