/**
 * The Grade 2 tens and ones pack (demonstration D1, DRAFT, for teacher review): skill-gap
 * journeys only (skill-gap-pack.ts), from data/diagnostics/grade2_place_value.json.
 *
 * Skill PV2-TENS (ATP Grade 2 Term 2 p.4: place value of numbers between 11 and 50). Lesson A
 * (making bundles of ten sticks) and lesson B (big jumps of ten and small jumps on a number line)
 * from the MIF3 D1 draft (build-d-lessons.cjs). The earlier skill CNT2-COUNT has one lesson (C)
 * only, so there is NO step back yet: a second step back would need a second, different lesson.
 */
import diagnostics from "../../../data/diagnostics/grade2_place_value.json";
import { skillGapPack } from "./skill-gap-pack";

/**
 * Transfer tags (decisions 270 and 273). NONE: the library's "how many sticks / beads" tasks are
 * the same idea in a new setting, and the app's lessons already draw sticks, so nothing here is
 * a genuinely new application. The engine records "transfer not available".
 */
export const PLACE_VALUE_TRANSFER_TAGS: Readonly<
  Record<string, readonly { form: string; note: string }[]>
> = {};

export const grade2PlaceValue = skillGapPack({
  key: "grade2-place-value",
  label: "Grade 2 tens and ones, skill gaps only (DRAFT, for teacher review)",
  grades: [2],
  poolVersion: "d1-pool-1",
  file: diagnostics,
  transferTags: PLACE_VALUE_TRANSFER_TAGS,
});
