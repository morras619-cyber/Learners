/**
 * The school calendar, one record per year (CRA5A). This is reference data, not family data:
 * it holds no personal information and is the only place school dates are written down.
 *
 * Rules for editing this file:
 * - Add a new year as a new record. Never change a past year's dates to fit a new plan.
 * - Every term date needs a source (document name and page). Holidays are derived from the
 *   gaps between terms, so only term dates and public holidays are listed here.
 * - `status` says how far the record has been checked: "approved" (founder approved the
 *   learner term dates), "draft" (not yet checked against the gazette or a holiday list).
 *   A draft record is never shown to parents as the official calendar.
 * - Dates are "YYYY-MM-DD" South African calendar days (Africa/Johannesburg). No time zones
 *   or clock times are stored.
 */

export type CalendarStatus = "draft" | "approved";

export type TermNumber = 1 | 2 | 3 | 4;

export type TermDates = {
  number: TermNumber;
  /** First learner day of the term (inclusive). */
  start: string;
  /** Last learner day of the term (inclusive). */
  end: string;
};

export type PublicHoliday = {
  day: string;
  name: string;
  status: CalendarStatus;
  source: string;
};

export type AdministrativeDay = {
  day: string;
  name: string;
  status: CalendarStatus;
  source: string;
};

export type SchoolCalendarYear = {
  year: number;
  status: CalendarStatus;
  source: string;
  terms: readonly TermDates[];
  publicHolidays: readonly PublicHoliday[];
  /** Days when learners are not at school for a non-holiday reason (e.g. staff days). */
  administrativeDays: readonly AdministrativeDay[];
};

const GAZETTE_2027 = "2027 School Calendar, Government Gazette 52178 (term dates as approved)";
const HOLIDAYS_2027 =
  "Public Holidays Act 36 of 1994 (weekday observed rules applied); verify against the gazette before release";

export const SCHOOL_CALENDARS: readonly SchoolCalendarYear[] = [
  {
    year: 2027,
    status: "approved",
    source: GAZETTE_2027,
    terms: [
      { number: 1, start: "2027-01-13", end: "2027-03-19" },
      { number: 2, start: "2027-04-06", end: "2027-06-25" },
      { number: 3, start: "2027-07-20", end: "2027-09-22" },
      { number: 4, start: "2027-10-05", end: "2027-12-08" },
    ],
    publicHolidays: [
      { day: "2027-01-01", name: "New Year's Day", status: "draft", source: HOLIDAYS_2027 },
      {
        day: "2027-03-22",
        name: "Human Rights Day (observed Monday)",
        status: "draft",
        source: HOLIDAYS_2027,
      },
      { day: "2027-03-26", name: "Good Friday", status: "draft", source: HOLIDAYS_2027 },
      { day: "2027-03-29", name: "Family Day", status: "draft", source: HOLIDAYS_2027 },
      { day: "2027-04-27", name: "Freedom Day", status: "draft", source: HOLIDAYS_2027 },
      { day: "2027-05-01", name: "Workers' Day", status: "draft", source: HOLIDAYS_2027 },
      { day: "2027-06-16", name: "Youth Day", status: "draft", source: HOLIDAYS_2027 },
      { day: "2027-08-09", name: "National Women's Day", status: "draft", source: HOLIDAYS_2027 },
      { day: "2027-09-24", name: "Heritage Day", status: "draft", source: HOLIDAYS_2027 },
      {
        day: "2027-12-16",
        name: "Day of Reconciliation",
        status: "draft",
        source: HOLIDAYS_2027,
      },
      { day: "2027-12-25", name: "Christmas Day", status: "draft", source: HOLIDAYS_2027 },
      {
        day: "2027-12-27",
        name: "Day of Goodwill (observed Monday; 26 December is a Sunday)",
        status: "draft",
        source: HOLIDAYS_2027,
      },
    ],
    // No administrative days are recorded for 2027 yet. Schools add them when the official
    // calendar lists them; none are invented here.
    administrativeDays: [],
  },
];
