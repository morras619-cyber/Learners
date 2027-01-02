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
import { howToGrowing } from "./growing-patterns";
import { howToPieChart } from "./pie-charts";
import { howToScale } from "./scale-factor";
import { howToCalendar } from "./days-months";
import { howToShapeName } from "./shape-names";
import { withSums } from "./under";
import type { DoStep } from "./act";
import { showsAnswer } from "./own-answer";
import { howToAddSubtract } from "./add-subtract";
import { howToReadClock, howToTimePassed } from "./clock";
import { howToCompare, howToCompareNumbers } from "./compare";
import { howToDecimalCompare } from "./decimal-order";
import { howToDecimals } from "./decimals";
import { howToExpand } from "./expand";
import {
  howToCompareFractions,
  howToEquivalent,
  howToFractionOf,
  howToMultiplyFractions,
} from "./fraction-work";
import { howToFractions } from "./fractions";
import { howToBarGraph, howToDoubleBarGraph, howToPictograph } from "./graphs";
import { howToCount, howToPosition, howToShapePattern } from "./counting";
import { howToCirclePart, howToCountSides, howToSymmetry } from "./flat-shapes";
import { howToNameFraction, howToShareEqually } from "./parts-of-a-whole";
import { howToNameSolid, howToSolidParts } from "./solids";
import { numbersIn, type HowTo, type Setting } from "./kit";
import { howToHundredths } from "./hundredths";
import { howToMoves } from "./moves";
import { howToPowers } from "./powers";
import { howToPrimeFactors } from "./prime-tree";
import { howToIntegers } from "./integers";
import { howToAreaCount, howToAreaFormula, howToPerimeter } from "./measure-shapes";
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
import { howToCommon } from "./common";
import { howToAddZero, howToLaws } from "./laws";
import { howToUnitComma } from "./unit-comma";
import { howToMoreMeasure } from "./measures";
import { howToFlow } from "./flow";
import { howToInterest, howToRates } from "./rates";
import { howToExponents, howToMixedPowers, howToSubstitute } from "./algebra";
import { howToFactorOf, howToMultipleOf } from "./factors";
import { howToAfterComma } from "./after-comma";
import { howToPrimeComposite } from "./primes";
import { howToSimplest } from "./simplest";
import { howToTimeUnits } from "./time-units";
import { howToTriangleType } from "./triangles";
import { asHard, LESSONS } from "../why/like";
import { deciding } from "./exchange";
import { howToMultiply } from "./multiply";
import { howToDivide } from "./divide";
import { howToCollections } from "./collections";
import { howToCountOn } from "./count-on";
import { howToPlaceValue } from "./place-value";
import { howToOddEven, howToRound } from "./rounding";
import { howToTally } from "./tally";
import { howToTime24 } from "./time-24";
import { howToUnits } from "./units";
import { howToOperations } from "./operations";
import { howToAngle } from "./angles";
import { howToLines } from "./lines";
import { howToSummary } from "./summary";
import { howToSurface, howToVolume } from "./boxes";

const DRAFTS: Record<string, (s: Setting) => HowTo | null> = {
  "order-numbers": howToOrder,
  "number-neighbours": howToNeighbours,
  "add-subtract-within": howToAddSubtract,
  "add-subtract-fractions": howToFractions,
  "add-fractions": howToFractions,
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
  // The third set: counting, shapes and parts of a whole.
  "count-objects": howToCount,
  position: howToPosition,
  "shape-pattern": howToShapePattern,
  "count-sides": howToCountSides,
  symmetry: howToSymmetry,
  "name-solid": howToNameSolid,
  "solid-properties": howToSolidParts,
  "name-fraction": howToNameFraction,
  "share-equally": howToShareEqually,
  "circle-part": howToCirclePart,
  "decimal-calc": howToDecimals,
  "fraction-of": howToFractionOf,
  "equivalent-fraction": howToEquivalent,
  "compare-fractions": howToCompareFractions,
  "multiply-fractions": howToMultiplyFractions,
  perimeter: howToPerimeter,
  "area-count": howToAreaCount,
  "area-formula": howToAreaFormula,
  integers: howToIntegers,
  "decimal-compare": howToDecimalCompare,
  "fraction-decimal-percent": howToHundredths,
  "squares-cubes": howToPowers,
  "prime-factors": howToPrimeFactors,
  transformation: howToMoves,
  "times-table": howToTimes,
  // The sixth set: whole numbers in Grades 4 to 7, and the everyday number kinds.
  add: deciding(howToAddSubtract),
  subtract: deciding(howToAddSubtract),
  multiply: howToMultiply,
  divide: howToDivide,
  "divide-remainder": howToDivide,
  // The seventh set: counting on, place value and other kinds a child meets all the time.
  "count-on": howToCountOn,
  "compare-collections": howToCollections,
  "compare-numbers": howToCompareNumbers,
  "place-value": howToPlaceValue,
  "round-off": howToRound,
  "odd-even": howToOddEven,
  tally: howToTally,
  "convert-units": howToUnits,
  "order-of-operations": howToOperations,
  "time-24h": howToTime24,
  "angle-type": howToAngle,
  // The eighth set: what a Grade 4 to 7 child could only watch (third walk, 26 December 2026).
  "lcm-hcf": howToCommon,
  "number-properties": howToLaws,
  "add-zero": howToAddZero,
  "convert-decimal-units": howToUnitComma,
  // The ninth set: two measures in different units, and flow diagrams.
  "compare-measures": howToMoreMeasure,
  "flow-diagram": howToFlow,
  // The tenth set: what Grade 7 had no lesson for yet, the biggest kinds first.
  "name-lines": howToLines,
  "data-summary": howToSummary,
  volume: howToVolume,
  "surface-area": howToSurface,
  "ratio-rate": howToRates,
  "simple-interest": howToInterest,
  exponents: howToExponents,
  "powers-mixed": howToMixedPowers,
  substitute: howToSubstitute,
  "multiple-of": howToMultipleOf,
  "factor-of": howToFactorOf,
  // The thirteenth set: what Grades 3 to 7 still had only a worked example for.
  "time-units": howToTimeUnits,
  "missing-addend": howToMissing,
  "prime-composite": howToPrimeComposite,
  "triangle-type": howToTriangleType,
  "simplify-fraction": howToSimplest,
  "decimal-place-value": howToAfterComma,
  // The fourteenth set: shapes, patterns that grow, pie charts, scale factors, days and months.
  "name-shape": howToShapeName,
  "geometric-pattern": howToGrowing,
  "pie-chart": howToPieChart,
  enlargement: howToScale,
  calendar: howToCalendar,
};
export const HOW_TO_KINDS = Object.keys(DRAFTS);

/**
 * The answer is one of three signs or words that every child sees. These lessons always say it both
 * ways ("7 is more than 4. 4 is less than 7."), so the example does not point at the child's answer.
 */
export const SAYS_BOTH_WAYS = [
  "compare-symbol",
  "odd-even",
  "angle-type",
  "name-lines",
  "prime-composite",
  "triangle-type",
  "name-shape",
];

const calm = (steps: DoStep[]): DoStep[] =>
  steps.map((s, i) => ({ ...s, mood: i === steps.length - 1 ? "happy" : "thinking" }));

/** A wrong choice in the example is never the child's own answer; two choices always stay. */
const withoutOwn = (x: HowTo | null, own: string): HowTo | null => {
  const clean = (steps: DoStep[]) =>
    steps.map((step) => {
      const c = step.choose;
      const same = c?.options.findIndex((o) => o.tip && o.text === own) ?? -1;
      if (!c || same < 0 || c.spots || c.options.length < 3) return step;
      const options = c.options.filter((_, i) => i !== same);
      return { ...step, choose: { ...c, options, right: c.right - (same < c.right ? 1 : 0) } };
    });
  return x && { ...x, steps: clean(x.steps), another: clean(x.another) };
};

/** Counting in tens passes 10, 20, 30; 1 kg = 1 000 g is the fact itself: that cannot be left out. */
const COUNTS_PAST = ["count-on", "place-value", "tally", "convert-units", "round-off"];
/**
 * "4 shared between 2", "3 bags with 2" and ∛1: there are so few numbers that every example counts
 * past the child's own small answer, or has it as "2 children". After every other try such an
 * example is better than none; its own answer is always another one (showsAnswer, `passing`).
 */
export const mayPass = (templateKey: string, own: Pick<Setting["own"], "prompt" | "answer">) =>
  COUNTS_PAST.includes(templateKey) ||
  // "How many days are in 1 week?" asks for the fact itself.
  (templateKey === "time-units" && numbersIn(own.prompt)[0] === 1) ||
  (Number(own.answer) <= 10 &&
    (own.prompt.includes("∛") ||
      (templateKey === "word-problem" &&
        /bags|sakkies|shared|gedeel|verdeel|each|elk/.test(own.prompt))));

/** "vieruur", "agtuur": the hyphen of the stored questions stays only after an e ("twee-uur"). */
const spelled = (x: HowTo): HowTo =>
  JSON.parse(
    JSON.stringify(x).replace(/(een|vier|vyf|ses|agt|tien|elf|twaalf)-uur/gi, "$1uur"),
  ) as HowTo;

/**
 * The same lesson with the child's own numbers, for when the question is finished. Each way without
 * its last step ("Now you"), which only makes sense for another example. Null where the maker cannot
 * take these numbers. Whether it is right and can be read is checked by own-solution/from-lesson.ts.
 */
export function howToOwn(templateKey: string, s: Omit<Setting, "exact">): HowTo | null {
  const x = Object.hasOwn(DRAFTS, templateKey) ? DRAFTS[templateKey]({ ...s, exact: true }) : null;
  const way = (steps: DoStep[]) => calm(withSums(steps).slice(0, -1));
  return x && spelled({ ...x, steps: way(x.steps), another: way(x.another) });
}

/** The draft lesson for this kind of question, or null: then the template's own lesson is used. */
export function howToLesson(templateKey: string, s: Setting): HowTo | null {
  const make = Object.hasOwn(DRAFTS, templateKey) ? DRAFTS[templateKey] : null;
  if (!make) return null;
  const open = SAYS_BOTH_WAYS.includes(templateKey);
  // Never the child's own question, or their answer anywhere in the example: try other numbers.
  // A carry, an exchange or a remainder stays in (why/like.ts), wherever such numbers can be found.
  // Tiny numbers often give nothing: only the kinds with that rule look for long.
  const hard = LESSONS.has(templateKey) ? 160 : 0;
  const extra = mayPass(templateKey, s.own) ? 120 : 0;
  for (let i = 0; i < hard + 40 + extra; i++) {
    const x = withoutOwn(make(s), s.own.answer);
    if (x && i < hard && !asHard(templateKey, s.own, x)) continue;
    const passing = i >= hard + 40;
    if (x && x.prompt !== s.own.prompt && (open || !showsAnswer(x, s.own, passing)))
      return spelled({
        ...x,
        steps: calm(withSums(x.steps)),
        another: calm(withSums(x.another)),
      });
  }
  return null;
}
