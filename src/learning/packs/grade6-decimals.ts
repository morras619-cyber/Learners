/**
 * The Grade 6 decimal fractions pack (demonstration D2, DRAFT, for teacher review): skill-gap
 * journeys only (skill-gap-pack.ts), from data/diagnostics/grade6_decimals.json.
 *
 * Skill DEC6-COMPARE (ATP Grade 6 Term 2: compare and order decimal fractions, place value of
 * digits, to two decimal places). Lesson A (hundredths grid) from the MIF3 D2 draft; lesson B
 * (write both as hundredths, compare like whole numbers) written for the app (build-d-lessons). The earlier skill DEC6-TENTHS has one lesson (C) only, so there is NO step back yet:
 * a second step back would need a second, different lesson (skill-gap-pack.ts).
 */
import diagnostics from "../../../data/diagnostics/grade6_decimals.json";
import { skillGapPack } from "./skill-gap-pack";

/**
 * Transfer tags (decisions 270 and 273: "genuinely unfamiliar in its mathematical application,
 * not simply a different question ID"). NONE yet: "which number is between" (dec-between) was
 * a candidate, but the MIF3 number-line lesson (the draft B, a later graphics item) teaches
 * finding numbers between tenths, so it is not unfamiliar; it is an ordinary check kind. The transfer check is "not
 * available yet" for DEC6-COMPARE until a reviewed, genuinely new application exists.
 */
export const DECIMALS_TRANSFER_TAGS: Readonly<
  Record<string, readonly { form: string; note: string }[]>
> = {};

export const grade6Decimals = skillGapPack({
  key: "grade6-decimals",
  label: "Grade 6 decimal fractions, skill gaps only (DRAFT skills, for teacher review)",
  grades: [6],
  poolVersion: "d2-pool-1",
  file: diagnostics,
  transferTags: DECIMALS_TRANSFER_TAGS,
});
