/**
 * The school calendars, one record per year. This is reference data, not family data: it holds
 * no personal information and is the only place school dates are written down.
 *
 * Rules for editing this file:
 * - Add a new year as a new record. Never change a past year's dates to fit a new plan.
 * - Every date needs a source: the gazette number and page. Learner term dates come from the
 *   summary table; public, special school and administrative days come from the calendar grid.
 * - Dates are "YYYY-MM-DD" South African calendar days (Africa/Johannesburg). No clock times.
 * - `status`: "approved" = checked against the official gazette PDF; "draft" = not yet checked.
 *   Nothing is shown to families as the official calendar unless its status is "approved".
 * - A year that is not in this file has no school terms at all. Never guess one.
 *
 * Kinds of non-learning day (keep them apart):
 * - publicHolidays: national public holidays under the Public Holidays Act (observed dates too).
 * - specialSchoolHolidays: school closures the Department lists separately from public holidays.
 * - administrativeDays: days for school administration, when learners are not at school.
 * - Everything else on a weekday outside the term dates is an ordinary school holiday, derived
 *   from the gap between terms; it is not listed here.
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

export type CalendarDay = {
  day: string;
  name: string;
  status: CalendarStatus;
  source: string;
};

export type SchoolCalendarYear = {
  year: number;
  status: CalendarStatus;
  /** The gazette the year was taken from. */
  gazette: string;
  source: string;
  terms: readonly TermDates[];
  publicHolidays: readonly CalendarDay[];
  specialSchoolHolidays: readonly CalendarDay[];
  administrativeDays: readonly CalendarDay[];
};

const GAZETTE_2027 = "Government Gazette No. 52178, 2027 Calendar for Public Schools (p. 4)";
const GAZETTE_2026 = "Government Gazette No. 52177, 2026 Calendar for Public Schools (p. 4)";
const OFFICIAL_2027 =
  "https://www.education.gov.za/Portals/0/Documents/Publications/2025/Published%202027%20School%20Calendar.pdf";
const OFFICIAL_2026 =
  "https://www.education.gov.za/portals/0/documents/publications/2025/Published%202026%20School%20Calendar.pdf";

export const SCHOOL_CALENDARS: readonly SchoolCalendarYear[] = [
  {
    year: 2026,
    status: "approved",
    gazette: GAZETTE_2026,
    source: OFFICIAL_2026,
    terms: [
      { number: 1, start: "2026-01-14", end: "2026-03-27" },
      { number: 2, start: "2026-04-08", end: "2026-06-26" },
      { number: 3, start: "2026-07-21", end: "2026-09-23" },
      { number: 4, start: "2026-10-06", end: "2026-12-09" },
    ],
    publicHolidays: [
      { day: "2026-01-01", name: "New Year's Day", status: "approved", source: GAZETTE_2026 },
      { day: "2026-03-21", name: "Human Rights Day", status: "approved", source: GAZETTE_2026 },
      { day: "2026-04-03", name: "Good Friday", status: "approved", source: GAZETTE_2026 },
      { day: "2026-04-06", name: "Family Day", status: "approved", source: GAZETTE_2026 },
      { day: "2026-04-27", name: "Freedom Day", status: "approved", source: GAZETTE_2026 },
      { day: "2026-05-01", name: "Workers' Day", status: "approved", source: GAZETTE_2026 },
      { day: "2026-06-16", name: "Youth Day", status: "approved", source: GAZETTE_2026 },
      { day: "2026-08-09", name: "National Women's Day", status: "approved", source: GAZETTE_2026 },
      {
        day: "2026-08-10",
        name: "Public holiday (observed; 9 August is a Sunday)",
        status: "approved",
        source: GAZETTE_2026,
      },
      { day: "2026-09-24", name: "Heritage Day", status: "approved", source: GAZETTE_2026 },
      {
        day: "2026-12-16",
        name: "Day of Reconciliation",
        status: "approved",
        source: GAZETTE_2026,
      },
      { day: "2026-12-25", name: "Christmas Day", status: "approved", source: GAZETTE_2026 },
      { day: "2026-12-26", name: "Day of Goodwill", status: "approved", source: GAZETTE_2026 },
    ],
    specialSchoolHolidays: [
      {
        day: "2026-06-15",
        name: "Special school holiday",
        status: "approved",
        source: GAZETTE_2026,
      },
    ],
    administrativeDays: [
      {
        day: "2026-01-12",
        name: "Day for administration",
        status: "approved",
        source: GAZETTE_2026,
      },
      {
        day: "2026-01-13",
        name: "Day for administration",
        status: "approved",
        source: GAZETTE_2026,
      },
      {
        day: "2026-12-10",
        name: "Day for administration",
        status: "approved",
        source: GAZETTE_2026,
      },
      {
        day: "2026-12-11",
        name: "Day for administration",
        status: "approved",
        source: GAZETTE_2026,
      },
    ],
  },
  {
    year: 2027,
    status: "approved",
    gazette: GAZETTE_2027,
    source: OFFICIAL_2027,
    terms: [
      { number: 1, start: "2027-01-13", end: "2027-03-19" },
      { number: 2, start: "2027-04-06", end: "2027-06-25" },
      { number: 3, start: "2027-07-20", end: "2027-09-22" },
      { number: 4, start: "2027-10-05", end: "2027-12-08" },
    ],
    publicHolidays: [
      { day: "2027-01-01", name: "New Year's Day", status: "approved", source: GAZETTE_2027 },
      { day: "2027-03-21", name: "Human Rights Day", status: "approved", source: GAZETTE_2027 },
      {
        day: "2027-03-22",
        name: "Public holiday (observed; 21 March is a Sunday)",
        status: "approved",
        source: GAZETTE_2027,
      },
      { day: "2027-03-26", name: "Good Friday", status: "approved", source: GAZETTE_2027 },
      { day: "2027-03-29", name: "Family Day", status: "approved", source: GAZETTE_2027 },
      { day: "2027-04-27", name: "Freedom Day", status: "approved", source: GAZETTE_2027 },
      { day: "2027-05-01", name: "Workers' Day", status: "approved", source: GAZETTE_2027 },
      { day: "2027-06-16", name: "Youth Day", status: "approved", source: GAZETTE_2027 },
      { day: "2027-08-09", name: "National Women's Day", status: "approved", source: GAZETTE_2027 },
      { day: "2027-09-24", name: "Heritage Day", status: "approved", source: GAZETTE_2027 },
      {
        day: "2027-12-16",
        name: "Day of Reconciliation",
        status: "approved",
        source: GAZETTE_2027,
      },
      { day: "2027-12-25", name: "Christmas Day", status: "approved", source: GAZETTE_2027 },
      { day: "2027-12-26", name: "Day of Goodwill", status: "approved", source: GAZETTE_2027 },
      {
        day: "2027-12-27",
        name: "Public holiday (observed; 26 December is a Sunday)",
        status: "approved",
        source: GAZETTE_2027,
      },
    ],
    specialSchoolHolidays: [
      {
        day: "2027-04-26",
        name: "Special school holiday",
        status: "approved",
        source: GAZETTE_2027,
      },
    ],
    administrativeDays: [
      {
        day: "2027-01-11",
        name: "Day for administration",
        status: "approved",
        source: GAZETTE_2027,
      },
      {
        day: "2027-01-12",
        name: "Day for administration",
        status: "approved",
        source: GAZETTE_2027,
      },
      {
        day: "2027-12-09",
        name: "Day for administration",
        status: "approved",
        source: GAZETTE_2027,
      },
      {
        day: "2027-12-10",
        name: "Day for administration",
        status: "approved",
        source: GAZETTE_2027,
      },
    ],
  },
];
