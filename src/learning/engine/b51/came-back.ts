/**
 * Question 341 (issue #91, approved for the new Brain only): the mix-up a journey was about shows
 * again after "can do it alone". The older versions compare a claim with OTHER mix-ups only, so
 * its own coming back was never told. Used by the test-only joined line; nothing stored changes,
 * and it decides nothing: no number, no new teaching, no request. One answer never says why.
 *
 * What counts: the child's own answers, without help, in this journey or in any other work on the
 * skill, after the latest time the child showed it alone (a claim, or a later check passed). So a
 * newer good check settles an older sign, and a sign newer than the check is told. Pure.
 */
import { wholeDayOf } from "./rules";
import type { EngineRules } from "../rules";
import type { Trace } from "../policy";
import type { DecisionKind } from "../types";

/** The conclusions that say the child did it alone at that moment. */
const SHOWN_ALONE: readonly DecisionKind[] = [
  "independent-confirmed",
  "remembered",
  "alone-while-practising",
  "late-check-passed",
];

/** An answer without help in other work on the skill (practice alone, a test), by journey day. */
export type OwnAnswerElsewhere = { day: number; misconception: string | null };

/** How often the mix-up showed again since then; 0: never, or never shown alone. */
export function cameBack(
  R: EngineRules,
  code: string | null,
  t: Pick<Trace, "answers" | "decisions">,
  elsewhere: readonly OwnAnswerElsewhere[] = [],
): number {
  if (!wholeDayOf(R) || code === null) return 0;
  const shown = t.decisions.filter((d) => SHOWN_ALONE.includes(d.kind)).at(-1);
  if (!shown) return 0;
  const last = Math.max(...shown.evidence);
  return (
    t.answers.filter((a, i) => i > last && !a.helped && a.misconception === code).length +
    // Only a later day: on the same day we cannot tell here which came first.
    elsewhere.filter((a) => a.day > shown.day && a.misconception === code).length
  );
}
