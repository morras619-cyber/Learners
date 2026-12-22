/**
 * The Grade 7 calculations pack (demonstration D3, DRAFT, for teacher review): skill-gap
 * journeys only (skill-gap-pack.ts), from data/diagnostics/grade7_operations.json.
 *
 * Skill OPS7-ORDER (ATP Grade 7 Term 1 p.1: calculations using all operations with whole
 * numbers): × and ÷ first, then + and − from left to right. Lesson A (a money story, the packets
 * drawn as rows of dots) and lesson B (terms: split at + and −, work each term) from the MIF3 D3
 * draft (build-d-lessons.cjs). The D3 content has no earlier skill with two lessons, so there is
 * NO step back: the journey goes A, B, then tells the parent.
 */
import diagnostics from "../../../data/diagnostics/grade7_operations.json";
import { skillGapPack } from "./skill-gap-pack";

/**
 * Transfer tags (decisions 270 and 273). NONE: the money stories repeat the taught shape (an
 * amount and a number of equal amounts, the lesson's packets), so they are story questions, not
 * transfer (teacher-review line 2 in the data file). The engine records "transfer not available".
 */
export const OPERATIONS_TRANSFER_TAGS: Readonly<
  Record<string, readonly { form: string; note: string }[]>
> = {};

export const grade7Operations = skillGapPack({
  key: "grade7-operations",
  label: "Grade 7 calculations in the right order, skill gaps only (DRAFT, for teacher review)",
  grades: [7],
  poolVersion: "d3-pool-1",
  file: diagnostics,
  transferTags: OPERATIONS_TRANSFER_TAGS,
});
