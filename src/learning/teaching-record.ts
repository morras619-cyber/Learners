/**
 * IS THE TEACHING WORKING? (Stage 49b-2, plan section 7, the founder's additional requirement.)
 *
 * Each time an idea is taught, Learners keeps a record with five moments, so "shown a lesson,
 * then got the next one right" is never mistaken for improvement:
 *
 *   1. BEFORE teaching      what the child could show ALONE on this idea (the baseline)
 *   2. DURING teaching      which explanation (A, B), the idea checks, whether they stopped
 *   3. STRAIGHT AFTER       the retry of the original question: SUPPORTED, never improvement
 *   4. ON ANOTHER DAY       the first new questions on the idea, alone, no teaching of it since
 *   5. LATER                6+ days on (the "remembers it" rule); transfer comes in a later part
 *
 * "Improved after teaching" needs moment 1 to show the gap AND moment 4 to show it closing.
 * Always "after teaching", never "because of" (we cannot know the cause). Nothing here is shown
 * to a parent before the teacher's review (plan 8.4).
 */
import { saDay } from "@/diagnosis/evidence";
import { daysBetween } from "@/diagnosis/progression";
import { BRAIN_RULES } from "./brain";
import type { Idea } from "./fractions-ideas";

export const TEACHING_RULES = {
  changes: ["2026-12-08: first version (Stage 49b-2, plan section 7)"],
  /** Moment 1 shows a gap: this many independent wrong answers on the idea before teaching. */
  gapBefore: 2,
  /** Moment 4: right on this many of the first `of` new questions alone, on another day. */
  anotherDay: { of: 3, right: 2 },
  /** Moment 5: the existing "remembers it" rule. */
  later: BRAIN_RULES.remembers,
} as const;

export type Explanation = "A" | "B";

/** One time an idea was taught (one full teaching sequence, plan 6.1). */
export type TeachingEpisode<What extends string = Idea> = {
  /** What was taught: an idea, or a whole skill where only the skill is recorded. */
  idea: What;
  taughtAt: Date;
  /** In the order shown: A, or A then B. */
  explanations: readonly Explanation[];
  /** Idea checks during teaching (supported). */
  checks: readonly { at: Date; correct: boolean; after: Explanation }[];
  /** The child stopped ("let's come back to it tomorrow"). */
  stopped: boolean;
  /** Moment 3: the retry of the original question. */
  retry: { at: Date; correct: boolean } | null;
};

/** An answer on a question that tests this idea, with the one rule already applied. */
export type IdeaAnswer = { at: Date; correct: boolean; independent: boolean };

type Count = { answers: number; right: number; days: number };
const count = (xs: readonly IdeaAnswer[]): Count => ({
  answers: xs.length,
  right: xs.filter((x) => x.correct).length,
  days: new Set(xs.map((x) => saDay(x.at))).size,
});

export type TeachingRecord<What extends string = Idea> = {
  idea: What;
  taughtAt: Date;
  before: Count & { gapShown: boolean };
  during: {
    explanations: readonly Explanation[];
    checks: { right: number; of: number };
    stopped: boolean;
  };
  /** Supported: shown to parents as "straight after", never as improvement. */
  straightAfter: { correct: boolean } | null;
  anotherDay: Count & { first: Date | null };
  later: (Count & { passed: boolean | null }) | null;
  verdict:
    | "improved_after_teaching"
    | "not_improved_yet"
    /** Waiting for moment 4 (none yet, or not enough to tell). */
    | "not_checked_another_day"
    /** Nothing alone showed a gap before teaching, so "improved" cannot be said. */
    | "no_gap_before";
  /** The explanation shown last before moment-4 success (for "which explanation helped"). */
  helped: Explanation | null;
};

/**
 * The record for one teaching episode. `ideaAnswers` are all of the child's answers on this
 * idea; `nextTaught` is when this idea was next taught (answers after that belong to the next
 * record).
 */
export function teachingRecord<What extends string = Idea>(
  ep: TeachingEpisode<What>,
  ideaAnswers: readonly IdeaAnswer[],
  nextTaught: Date | null = null,
): TeachingRecord<What> {
  const R = TEACHING_RULES;
  const alone = [...ideaAnswers]
    .filter((a) => a.independent)
    .sort((a, b) => a.at.getTime() - b.at.getTime());
  const before = alone.filter((a) => a.at < ep.taughtAt);
  const wrongBefore = before.filter((a) => !a.correct).length;
  const after = alone.filter((a) => a.at > ep.taughtAt && (!nextTaught || a.at < nextTaught));
  const taughtDay = saDay(ep.taughtAt);

  const day4 = after.filter((a) => saDay(a.at) !== taughtDay).slice(0, R.anotherDay.of);
  const right4 = day4.filter((a) => a.correct).length;
  const wrong4 = day4.length - right4;

  const late = after
    .filter((a) => daysBetween(ep.taughtAt, a.at) >= R.later.afterDays)
    .slice(0, R.later.questions);
  const lateRight = late.filter((a) => a.correct).length;
  const lateWrong = late.length - lateRight;
  const needWrong = R.later.questions - R.later.passRight + 1;

  const gapShown = wrongBefore >= R.gapBefore;
  let verdict: TeachingRecord<What>["verdict"] = "not_checked_another_day";
  if (right4 >= R.anotherDay.right) verdict = "improved_after_teaching";
  else if (wrong4 > R.anotherDay.of - R.anotherDay.right) verdict = "not_improved_yet";
  if (!gapShown && verdict === "improved_after_teaching") verdict = "no_gap_before";

  return {
    idea: ep.idea,
    taughtAt: ep.taughtAt,
    before: { ...count(before), gapShown },
    during: {
      explanations: ep.explanations,
      checks: { right: ep.checks.filter((c) => c.correct).length, of: ep.checks.length },
      stopped: ep.stopped,
    },
    straightAfter: ep.retry ? { correct: ep.retry.correct } : null,
    anotherDay: { ...count(day4), first: day4[0]?.at ?? null },
    later: late.length
      ? {
          ...count(late),
          passed: lateRight >= R.later.passRight ? true : lateWrong >= needWrong ? false : null,
        }
      : null,
    verdict,
    helped:
      verdict === "improved_after_teaching"
        ? (ep.explanations[ep.explanations.length - 1] ?? null)
        : null,
  };
}
