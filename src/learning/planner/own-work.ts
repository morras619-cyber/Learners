/**
 * How a round helped, read from its stored plan. What is the child's OWN work is not decided here:
 * that is the one evidence reader (src/evidence/child.ts), for the planner as for every page.
 */
import { wayKey, type Way } from "@/practice/way-that-failed";
import { EARLY_HELP } from "../early-help";
import type { HelpWay } from "./plan";

type Plan = {
  helpWay?: HelpWay;
  lessonFirst?: boolean;
  secondWay?: boolean;
  ways?: Record<string, Way>;
};

/** The way a round set out to help; null: an ordinary round, without a lesson first. */
export function helpWayOf(plan: unknown): HelpWay | null {
  const p = plan as Plan | null;
  if (p?.helpWay) return p.helpWay;
  if (!p?.lessonFirst) return null;
  return p.secondWay ? "second_way" : "lesson";
}

/**
 * The way that was really on the lesson's screen before the first answer (#67, WP02): the child may
 * have turned to the other one, or the first may already have failed that day. Null: not known.
 */
export function wayShownIn(plan: unknown): HelpWay | null {
  const planned = helpWayOf(plan);
  const shown = (plan as Plan | null)?.ways?.[wayKey(0, "first")];
  if (!planned || !shown) return null;
  // Small steps are the same lesson on easier work: the ways on its screen do not rename it.
  return planned === "smaller" ? planned : shown;
}

/** Did the child's own answers in this round go well? The two existing lines of a sitting. */
export const wentWellAlone = (r: { unaided: number; unaidedRight: number }): boolean =>
  r.unaided >= EARLY_HELP.meaningfulAnswers &&
  r.unaidedRight / r.unaided >= EARLY_HELP.rightShareBelow;
