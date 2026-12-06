/**
 * The child's own pace (Stage 32): seconds per answer, from the time they took on their most
 * recent answers (`timeTakenMs`, already recorded). Used only to size the day's mission; it is
 * worked out when needed and never stored.
 */

/** How many recent answers to look at. */
export const PACE_ANSWERS = 50;
/** Fewer answers than this: use the default. */
export const PACE_MIN_ANSWERS = 5;
/** A new child: about a minute per question. */
export const DEFAULT_SECONDS = 60;
/** Answers that took longer than this were breaks, not thinking time. */
const BREAK_MS = 3 * 60_000;
/** Kept between 30 seconds and 2 minutes per question. */
const MIN_SECONDS = 30;
const MAX_SECONDS = 120;

/** Median seconds per answer; `times` are the newest answers' times in milliseconds. */
export function secondsPerQuestion(times: (number | null | undefined)[]): number {
  const usable = times
    .slice(0, PACE_ANSWERS)
    .filter((t): t is number => typeof t === "number" && t > 0 && t <= BREAK_MS)
    .sort((a, b) => a - b);
  if (usable.length < PACE_MIN_ANSWERS) return DEFAULT_SECONDS;
  const mid = Math.floor(usable.length / 2);
  const median = usable.length % 2 ? usable[mid] : (usable[mid - 1] + usable[mid]) / 2;
  return Math.max(MIN_SECONDS, Math.min(MAX_SECONDS, Math.round(median / 1000)));
}
