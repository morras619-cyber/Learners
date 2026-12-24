/**
 * EARLY HELP (founder, 19 December 2026: "Eighteen unsuccessful learning days is too long").
 * Live: on by default everywhere (FD-0040, 22 December 2026; `EARLY_HELP=false` switches it off),
 * beside the approved engine. It never changes the engine's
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
 *      days (never from one session), a note on the parent's learning page (founder decision 1,
 *      20 December 2026). Assisted and independent improvement are kept apart (founder, 20
 *      December 2026, second message):
 *      - the latest 2 meaningful sittings went well but not on enough of the child's own
 *        answers: the heads-up becomes a supportive progress note ("doing better with help;
 *        we still need to see it done alone"). The count of hard sittings is kept;
 *      - the latest 2 meaningful sittings went well on enough INDEPENDENT answers
 *        (src/learning/independence.ts, the one rule), or the engine finds the child can do it
 *        alone (src/learning/engine/sitting.ts, parentHeadsUps): the note is withdrawn and the
 *        count starts again from zero, so one later unsuccessful sitting never brings it back.
 *      Assisted answers never reset the count and never count as being able to do it alone.
 *      No message is sent anywhere.
 *   4. Formal referral: the engine's own, unchanged.
 *
 * A sitting is MEANINGFUL with at least 2 answers, and UNSUCCESSFUL when under half of them
 * were right at the first try. It went well INDEPENDENTLY when it was not unsuccessful and at
 * least 2 of its answers were the child's own (no hint, example or teaching before them), with
 * at least half of those right. Extra-practice sittings are left out (they are not teaching).
 */
export const EARLY_HELP = {
  changes: [
    "2026-12-19: first proposal (founder request, under evaluation)",
    "2026-12-20: parent heads-up shown (founder decision 1); withdrawn after improvement",
    "2026-12-20: assisted improvement gives a progress note; only independent improvement withdraws it",
  ],
  meaningfulAnswers: 2,
  rightShareBelow: 0.5,
  changeExplanationAfter: 3,
  parentHeadsUpAfter: 5,
  parentHeadsUpMinDays: 2,
  /** The heads-up is withdrawn once the latest this-many meaningful sittings all went well. */
  improvedAfter: 2,
} as const;

export type SittingResult = {
  /** South African date of the sitting. */
  day: string;
  answered: number;
  right: number;
  /** The child was taught in this sitting (a lesson, or a teaching scene). */
  taught: boolean;
  /** First tries that were the child's own work (the one rule, src/learning/independence.ts). */
  independentAnswered: number;
  independentRight: number;
};

export type EarlyHelp = {
  /** Meaningful unsuccessful sittings in the journey. */
  unsuccessful: number;
  /** Unsuccessful sittings since the child last improved (all of them if never). */
  sinceImproved: number;
  /** Unsuccessful sittings since the child was last taught. */
  sinceTaught: number;
  /** Start the next guided sitting with a different explanation. */
  changeExplanation: boolean;
  /** Later sittings show improvement on the child's own answers: the latest meaningful ones
   * all went well independently. Only this withdraws the note and resets the count. */
  improved: boolean;
  /** The latest meaningful sittings went well, but with help: not yet shown alone. */
  improvedWithHelp: boolean;
  /** The parent's learning page shows a gentle note (never sent as a message). */
  parentHeadsUp: boolean;
  /** Which note: the heads-up, or the progress note after improvement with help. */
  parentNote: "heads-up" | "progress-with-help" | null;
};

const meaningful = (s: SittingResult) => s.answered >= EARLY_HELP.meaningfulAnswers;
const unsuccessful = (s: SittingResult) =>
  meaningful(s) && s.right / s.answered < EARLY_HELP.rightShareBelow;
/** Went well on enough of the child's own answers. */
const wellAlone = (s: SittingResult) =>
  meaningful(s) &&
  !unsuccessful(s) &&
  s.independentAnswered >= EARLY_HELP.meaningfulAnswers &&
  s.independentRight / s.independentAnswered >= EARLY_HELP.rightShareBelow;

/** The early-help reading of one journey's sittings, oldest first. */
export function earlyHelp(sittings: readonly SittingResult[]): EarlyHelp {
  // The heads-up counts afresh from the last time the child improved (the latest meaningful
  // sittings all went well): an old run of tries never brings the note back by itself.
  const counted = meaningfulRun(sittings);
  const bad = counted.filter(unsuccessful);
  const lastTaught = sittings.findLastIndex((s) => s.taught);
  const sinceTaught = sittings.slice(Math.max(lastTaught, 0)).filter(unsuccessful).length;
  const latest = sittings.filter(meaningful).slice(-EARLY_HELP.improvedAfter);
  const enough = latest.length === EARLY_HELP.improvedAfter;
  const improved = enough && latest.every(wellAlone);
  const improvedWithHelp = enough && !improved && latest.every((s) => !unsuccessful(s));
  const due =
    !improved &&
    bad.length >= EARLY_HELP.parentHeadsUpAfter &&
    new Set(bad.map((s) => s.day)).size >= EARLY_HELP.parentHeadsUpMinDays;
  const parentNote = !due ? null : improvedWithHelp ? "progress-with-help" : "heads-up";
  return {
    unsuccessful: sittings.filter(unsuccessful).length,
    sinceImproved: bad.length,
    sinceTaught,
    changeExplanation: sinceTaught >= EARLY_HELP.changeExplanationAfter,
    improved,
    improvedWithHelp,
    parentHeadsUp: parentNote !== null,
    parentNote,
  };
}

/**
 * The sittings after the last point where the latest meaningful sittings all went well on the
 * child's own answers. A sitting that went well only with help neither counts nor resets.
 */
function meaningfulRun(sittings: readonly SittingResult[]): readonly SittingResult[] {
  let from = 0;
  let good = 0;
  sittings.forEach((s, i) => {
    if (!meaningful(s)) return;
    good = wellAlone(s) ? good + 1 : 0;
    if (good >= EARLY_HELP.improvedAfter) from = i + 1;
  });
  return sittings.slice(from);
}
