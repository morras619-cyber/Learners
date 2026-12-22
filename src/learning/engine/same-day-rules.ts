/**
 * ENGINE v4.5, "teach on the same day" (founder, 22 December 2026: "A child should be able to
 * arrive at Wraggies struggling with a concept, receive appropriate teaching, practise and
 * potentially demonstrate initial improvement during their very first session").
 *
 * v4.5 is v4.4 (every v4.3 and v4.4 value unchanged, rules.ts is not edited) plus `sameDay`:
 *   - the check-up follows a wrong answer with another question on the SAME skill in a
 *     different form (the observed skill stays the thread), before the earlier skill;
 *   - a skill-gap journey may start the day a difficulty is observed (`start`): teaching the
 *     observed skill, never a label and never a mix-up (decision 268);
 *   - after a lesson: guided practice at once, then a short check "after teaching" whose length
 *     adapts (stop early on clear evidence, a little longer when unclear, capped by phase);
 *   - when that did not help and the child is still engaged, explanation B the same day, in a
 *     new sitting (a natural break); after two "I'm not sure" in a row, B waits for another day;
 *   - at most `sittingsPerDay` engine sittings a day in a journey; practice and checks alone stay
 *     once a day, and never on a day with a lesson (same-day success after teaching is "after
 *     teaching", never independent: the Brain's v2.2 rule). "Can do it alone" still needs check
 *     blocks on 2+ later days; the 7- and 21-day memory checks are unchanged.
 * Used for new journeys wherever TEACHING_V45 is on (on by default, founder directive of
 * 22 December 2026; TEACHING_V45=false is the kill switch).
 *
 * These values are DATA for journeys (data/journeys/**) to reference by name; first guesses for
 * teacher review, like every engine number.
 */
import { ENGINE_RULES_V44, type EngineRules } from "./rules";

/** CAPS phases: Foundation (Grades 1-3), Intermediate (4-6), Senior (7). */
export type Band = "foundation" | "intermediate" | "senior";
export const bandOf = (grade: number): Band =>
  grade <= 3 ? "foundation" : grade <= 6 ? "intermediate" : "senior";

export type SameDayRules = {
  /** Engine sittings a day in one journey (the first explanation, another way, one spare). */
  sittingsPerDay: number;
  /** Guided practice straight after a lesson (help after a wrong try; teaching, never evidence). */
  guidedAfterLesson: Record<Band, number>;
  /**
   * The check after teaching (purpose "after-explain"): at least `min` questions; helped when
   * `right` or more are right, at least `share` of them, and the mix-up never shown; stops as
   * soon as that is reached or can no longer be reached; never more than `max`.
   */
  afterTeaching: { min: number; max: Record<Band, number>; right: number; share: number };
  /** This many "I'm not sure" in a row ends the round: another way waits for another day. */
  notSureInARow: number;
  /**
   * Check-up: after a wrong or "not sure" answer on a skill, up to `followUps` more questions on
   * that skill in a form not yet asked this check-up. A skill-gap journey may start today when
   * the skill has `answers`+ answers in `kinds`+ kinds of question, under `below` of them right.
   */
  checkup: {
    followUps: Record<Band, number>;
    /** All follow-ups in one check-up; one is kept for each later weak skill. */
    maxFollowUps: Record<Band, number>;
    answers: number;
    kinds: number;
    below: number;
  };
  /**
   * Questions a child answers in a day (check-ups and journey sittings together). No new
   * sitting starts if it could go past this, and a check-up is shortened to fit; then the child
   * is told, kindly, to carry on tomorrow. FOR TEACHER REVIEW (first guesses).
   */
  dailyQuestions: Record<Band, number>;
  /** The most questions one journey sitting can ask (guided after a lesson, then after
   * teaching; or practice and checks): used with `dailyQuestions`. */
  sittingMax: number;
};

export const SAME_DAY_V45: SameDayRules = {
  sittingsPerDay: 3,
  guidedAfterLesson: { foundation: 2, intermediate: 3, senior: 3 },
  // 3 of 3 right: helped, stop. 2 of 3: one more (3 of 4 helped). 1 of 3: stop, not yet.
  afterTeaching: {
    min: 3,
    max: { foundation: 4, intermediate: 4, senior: 4 },
    right: 3,
    share: 0.75,
  },
  notSureInARow: 2,
  checkup: {
    followUps: { foundation: 2, intermediate: 3, senior: 3 },
    maxFollowUps: { foundation: 6, intermediate: 8, senior: 8 },
    answers: 3,
    kinds: 2,
    below: 0.5,
  },
  dailyQuestions: { foundation: 25, intermediate: 35, senior: 35 },
  sittingMax: 7,
};

export type EngineRulesV45 = EngineRules & { sameDay: SameDayRules };

export const ENGINE_RULES_V45: EngineRulesV45 = {
  ...ENGINE_RULES_V44,
  version: "v4.5",
  sameDay: SAME_DAY_V45,
};

/** The same-day rules of a rules version (v4.5 and later), or null. */
export const sameDayOf = (R: EngineRules): SameDayRules | null =>
  (R as Partial<EngineRulesV45>).sameDay ?? null;

/**
 * The check after teaching: done (and whether it helped) or ask another. Pure, for the engine
 * and its tests.
 */
export function afterTeachingVerdict(
  S: SameDayRules,
  band: Band,
  got: readonly { correct: boolean; notSure: boolean; mixUp: boolean }[],
): { done: false } | { done: true; helped: boolean; tired: boolean } {
  const A = S.afterTeaching;
  const max = A.max[band];
  const n = got.length;
  const right = got.filter((g) => g.correct).length;
  const mixUp = got.some((g) => g.mixUp);
  const helped = right >= A.right && right >= n * A.share && !mixUp;
  const tail = got.slice(-S.notSureInARow);
  const tired = tail.length === S.notSureInARow && tail.every((g) => g.notSure);
  if (tired) return { done: true, helped: false, tired: true };
  if (n < A.min) return { done: false };
  if (helped) return { done: true, helped: true, tired: false };
  // Could more questions still show it helped (right enough, and a big enough share)?
  let reachable = !mixUp;
  if (reachable) {
    reachable = false;
    for (let m = n + 1; m <= max; m++) {
      const r = right + (m - n);
      if (r >= A.right && r >= m * A.share) reachable = true;
    }
  }
  if (!reachable || n >= max) return { done: true, helped: false, tired: false };
  return { done: false };
}
