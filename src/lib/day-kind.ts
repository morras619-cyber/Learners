/**
 * What kind of day it is, for everything that must not ask for work in a school holiday (LE5.18,
 * CAL-09, #67 Q7-c): the board's invitation, the study plan, daily missions, the children's
 * reminder and the week in My Calendar. One place, so they can never disagree.
 *
 * NOT SWITCHED ON. The gazetted dates are in the app but no running screen may read them until
 * the founder approves that step (guarded by src/curriculum/cra-inactive.test.ts), so
 * `activeDayKind` says "unknown" for every day and nothing changes. To switch it on, make it the
 * verified day kind that the calendar rules export, and update that guard, in one approved commit.
 * "unknown" never means holiday and is never shown to a family.
 */
import { isHoliday, type DayKind } from "@/learning/planner/types";

export { isHoliday, type DayKind };
/** The school term around a day, or the holiday and the term after it (LE5.04). */
export type SchoolPeriod =
  | { kind: "term"; term: number; start: string; end: string }
  | { kind: "holiday"; next: { term: number; start: string } | null };
/** The kind of a South African day ("YYYY-MM-DD"). */
export type DayKindOf = (day: string) => DayKind;

export const activeDayKind: DayKindOf = () => "unknown";

/**
 * The term shown on both calendars. Off in the same way, for the same approval: null shows
 * nothing at all. The rule that will answer is the verified school period of the calendar rules.
 */
export const activeSchoolPeriod = (day: string): SchoolPeriod | null => (void day, null);
