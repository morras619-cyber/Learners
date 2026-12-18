/**
 * EARLY HELP (founder, 19 December 2026: "Eighteen unsuccessful learning days is too long").
 * A PROPOSAL under evaluation, beside the approved engine. It never changes the engine's
 * decisions, its evidence or its formal referral (still after 12 practice days without enough
 * progress, src/learning/engine/rules.ts), and it never tells a parent anything by itself.
 *
 * Four different responses, from lightest to heaviest:
 *   1. Change the explanation: after 3 unsuccessful teaching sittings since the child was last
 *      taught (a lesson or a teaching scene), the next guided-practice sitting starts with a
 *      teaching scene the child has not had (src/teaching/scenes.ts, "another way").
 *   2. Look at earlier skills: unchanged, the tutor's look-back check-up (src/learning/tutor.ts)
 *      when a skill needs help and an earlier skill has too little evidence.
 *   3. Gently tell a parent: after 5 meaningful unsuccessful sittings on at least 2 different
 *      days (never from one session). Computed only; no message is sent or shown until the
 *      founder approves the wording and the channel.
 *   4. Formal referral: the engine's own, unchanged.
 *
 * A sitting is MEANINGFUL with at least 2 answers, and UNSUCCESSFUL when under half of them
 * were right at the first try. Extra-practice sittings are left out (they are not teaching).
 */
export const EARLY_HELP = {
  changes: ["2026-12-19: first proposal (founder request, under evaluation)"],
  meaningfulAnswers: 2,
  rightShareBelow: 0.5,
  changeExplanationAfter: 3,
  parentHeadsUpAfter: 5,
  parentHeadsUpMinDays: 2,
} as const;

export type SittingResult = {
  /** South African date of the sitting. */
  day: string;
  answered: number;
  right: number;
  /** The child was taught in this sitting (a lesson, or a teaching scene). */
  taught: boolean;
};

export type EarlyHelp = {
  /** Meaningful unsuccessful sittings in the journey. */
  unsuccessful: number;
  /** Unsuccessful sittings since the child was last taught. */
  sinceTaught: number;
  /** Start the next guided sitting with a different explanation. */
  changeExplanation: boolean;
  /** A parent would get a gentle note (computed only, never sent). */
  parentHeadsUp: boolean;
};

const unsuccessful = (s: SittingResult) =>
  s.answered >= EARLY_HELP.meaningfulAnswers && s.right / s.answered < EARLY_HELP.rightShareBelow;

/** The early-help reading of one journey's sittings, oldest first. */
export function earlyHelp(sittings: readonly SittingResult[]): EarlyHelp {
  const bad = sittings.filter(unsuccessful);
  const lastTaught = sittings.findLastIndex((s) => s.taught);
  const sinceTaught = sittings.slice(Math.max(lastTaught, 0)).filter(unsuccessful).length;
  return {
    unsuccessful: bad.length,
    sinceTaught,
    changeExplanation: sinceTaught >= EARLY_HELP.changeExplanationAfter,
    parentHeadsUp:
      bad.length >= EARLY_HELP.parentHeadsUpAfter &&
      new Set(bad.map((s) => s.day)).size >= EARLY_HELP.parentHeadsUpMinDays,
  };
}
