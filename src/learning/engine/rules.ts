/**
 * The shared engine's rules: teaching engine version 4 (founder, 10 December 2026: "Use Version 4
 * as the selected teaching-engine development baseline"), with the two founder decisions of that
 * day that apply in the real app:
 *
 *   - Question 107: when a child forgets a concept twice, revise and re-teach first, check alone
 *     again, and suggest a parent only if the child still cannot do it after that revision and
 *     support (`forgottenTwice: "revise"`). Frozen version 4 referred straight away ("refer").
 *   - Timing: progress through teaching counts the days the child actually practised; later
 *     checks count elapsed calendar days; a teaching window never runs past six calendar weeks;
 *     if the child does not come back within it, "recent evidence is insufficient" (never a
 *     referral, never a made-up outcome).
 *
 * Founder decision D (10 December 2026) adds extra practice: a child may practise again the
 * same day, or before a later check is due, and is never turned away (see policy.ts).
 *
 * VERSIONS. "v4": frozen version 4 (FROZEN_V4). "v4.1": the first integration (question 107 and
 * timing). "v4.2" (this): v4.1 plus extra practice (decision D), memory checks scheduled from the
 * "can do it alone" milestone with windows and catch-up checks, and episode starts. With
 * "v4.2" the memory-check dates differ from version 4 for some children (a second check is due
 * 21 days after the milestone, where version 4 counted 14 days from the end of the first
 * check), so no version 4 equivalence is claimed for them; policy.retention.test.ts states it.
 *
 * "v4.3" (this; founder approval of I3-0a and I3-0b, 10 December 2026; NOT INDEPENDENTLY
 * VALIDATED: no hidden set has judged it):
 *   - A memory check failed by a child who practised in the 7 days before is never called
 *     "forgotten" ("not-shown-while-practising"). If the mix-up showed in the check, the child is
 *     taught again (version 4's route). If it did not, there is no new lesson: practice starts
 *     at the lightest help and "can do it alone" must be shown again under version 4's full
 *     standard (a block of 5+ fresh questions alone, 2+ days, 2+ kinds, a story question right,
 *     the mix-up never shown). No shorter confirmation check exists: the pass standard is
 *     version 4's, unchanged.
 *   - Practice on the same skill in another open journey ("practised elsewhere") counts in the
 *     practice history and stops "B helped" being credited. It is never evidence.
 * For a child who did not practise and has one journey per skill, v4.3 decides exactly as v4.2.
 *
 * Every value except those listed is exactly version 4's (ENGINE_V4_RULES in
 * the frozen simulation engine engine-v4.ts). policy.equivalence.test.ts checks they match.
 */
import { RULES } from "@/diagnosis/evidence";

export const ENGINE_RULES = {
  version: "v4.3",
  /** Questions answered alone at the very start. The app's own check-up replaces these (0);
   * the simulation keeps version 4's 3. */
  entryQuestions: 3,
  afterExplain: { perDay: 2, days: 2, right: 3 },
  bCredit: { aMaxRight: 1, repeatA: true },
  practice: { perSession: 3, perSessionLightest: 2, pass: 2, lowestRung: 2 },
  checks: { perDay: 2 },
  verify: { firstBlock: 5, growBy: 1, extendBy: 4, minDays: 2, minForms: 2 },
  /** Teaching window, in days the child practised (version 4: 21). */
  window: 21,
  /** Never longer than this many calendar days (the founder's six-week maximum). */
  calendarCapDays: 42,
  progress: {
    recent: 6,
    gain: 0.15,
    goodShare: 0.6,
    lowShare: 0.5,
    earliestDay: 12,
    flatShare: 0.25,
  },
  laterCheck: {
    afterDays: 7,
    secondAfterDays: 14,
    questions: 4,
    passRight: 3,
    failAtMost: 1,
    clearMixUp: 2,
    moreQuestions: 4,
    morePassRight: 3,
  },
  /** Founder decision D: a sitting the engine cannot use for its next step (the same day
   * again, or before a later check is due) gets this many practice questions, with help after
   * a wrong try. Never evidence. Version 4 had no such sittings (one visit a day). */
  extraPractice: { questions: 3 },
  /**
   * Memory checks (founder approval, 10 December 2026). "milestone": the day the engine confirms
   * "can do it alone" fixes the schedule: the first check is due 7 days later (window: 7 days),
   * the second 21 days later and at least 7 days after the first (window: 14 days from day 21).
   * Ordinary practice never moves these dates. A missed window is "insufficient recent
   * evidence", followed by a catch-up check that is never shown as memory at one or three weeks.
   * "v4": frozen version 4's own timing (the second check 14 days after the first, no windows),
   * kept only to reproduce version 4 exactly.
   */
  retention: {
    schedule: "milestone" as "milestone" | "v4",
    firstWindowDays: 7,
    secondAfterDays: 21,
    secondWindowDays: 14,
    minGapDays: 7,
    /** After a catch-up first check, the second waits at least this long. */
    afterCatchUpDays: 14,
    /** The follow-up questions of a check must come within this many days. */
    followUpWithinDays: 3,
    /** "Remembered" (the strict claim) needs no practice in this many days before the check. */
    withoutPracticeDays: 7,
    /** A failed check after practice in those days: "v4.3" never calls it forgetting and routes
     * by whether the mix-up showed; "v4" (frozen) calls every failed check "forgotten". */
    failedWhilePractising: "v4.3" as "v4.3" | "v4",
  },
  /** Question 107. */
  forgottenTwice: "revise" as "revise" | "refer",
};

/**
 * VERSION "v4.4" (founder decisions 268-270, 22 December 2026; docs/specs/reteach-policy.md, the
 * one reteaching policy). NOT APPROVED FOR REAL LEARNERS: new journeys use it only where draft
 * content is allowed (local and preview); journeys keep the rules they started with. Every v4.3
 * value is kept; `reteach` adds:
 *   - one round of A, then B; B at once when the child is clearly confused during A (under half
 *     of 3+ answers after the lesson right first time). B is never A again.
 *   - a step back to the earlier skill after B did not work, only when a short check alone on the
 *     earlier skill shows it is the gap (the Stage 24 thresholds, RULES.earlier), at most twice.
 *     Or first of all, when the check-up already showed the gap starts earlier.
 *   - a transfer check after "can do it alone": unfamiliar but curriculum-appropriate questions,
 *     recorded on its own, never as "can do it alone" or memory.
 *   - pause and tell the parent when A, B and the step back have not worked.
 *   - no explanation is given a third time.
 * The window, the six-week cap and the memory checks are v4.3's, unchanged.
 */
export type ReteachRules = {
  /** "Clearly confused" during the first explanation: at least `minAnswers` answers after the
   * lesson, and under `belowShare` of them right first time. */
  confused: { minAnswers: number; belowShare: number };
  /** The step back to the earlier skill. A gap: under `gapBelow` of `questions` right alone. */
  stepBack: { max: number; questions: number; gapBelow: number };
  /** The transfer check: `questions` alone, shown with `passRight` right and the mix-up never. */
  transfer: { questions: number; passRight: number };
  /** No explanation is given more often than this in one journey. */
  maxLessonsPerMethod: number;
};

export type EngineRules = typeof ENGINE_RULES & { reteach?: ReteachRules };

/** The Stage 24 skill loop's "the gap may start earlier" numbers, reused as they are. */
const EARLIER = RULES.earlier;

export const ENGINE_RULES_V44: EngineRules = {
  ...ENGINE_RULES,
  version: "v4.4",
  reteach: {
    confused: { minAnswers: 3, belowShare: 0.5 },
    stepBack: { max: 2, questions: EARLIER.answers, gapBelow: EARLIER.below },
    transfer: { questions: 3, passRight: 2 },
    maxLessonsPerMethod: 2,
  },
};

/** Frozen version 4 exactly (for the equivalence test and the simulation). */
export const FROZEN_V4: EngineRules = {
  ...ENGINE_RULES,
  version: "v4",
  forgottenTwice: "refer",
  retention: {
    ...ENGINE_RULES.retention,
    schedule: "v4",
    failedWhilePractising: "v4",
    firstWindowDays: Infinity,
    secondWindowDays: Infinity,
    followUpWithinDays: Infinity,
  },
};
