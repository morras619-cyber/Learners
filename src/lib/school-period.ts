/** The school term or holiday around a day, as both calendars show it (LE5.04). */
export type SchoolPeriod =
  | { kind: "term"; term: number; start: string; end: string }
  | { kind: "holiday"; next: { term: number; start: string } | null };

/**
 * The term shown on both calendars. Off in the same way as the day kinds (day-kind.ts), for the
 * same approval: null shows nothing at all. The rule that will answer is `verifiedSchoolPeriod`,
 * in the calendar rules. Apart from day-kind.ts, because the curriculum import loads that file.
 */
export const activeSchoolPeriod = (day: string): SchoolPeriod | null => (void day, null);
