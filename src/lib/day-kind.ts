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
/** The kind of a South African day ("YYYY-MM-DD"). */
export type DayKindOf = (day: string) => DayKind;

export const activeDayKind: DayKindOf = () => "unknown";
