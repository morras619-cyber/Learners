/**
 * The school calendar rules (CRA5A, finalised in CRA5A.1). Pure functions over the reference
 * data in `school-calendar-data.ts`: no database, no clock, no environment variables.
 *
 * Every function takes a South African calendar day ("YYYY-MM-DD") and says what kind of day
 * it is for learners, which school term it belongs to, and what the app may do that day.
 *
 * What the rest of the app may rely on:
 * - New curriculum content is introduced only on an instructional day (`newContentAllowed`):
 *   a weekday inside a term that is not a public holiday, special school holiday or
 *   administrative day. Weekends and holidays offer optional revision instead.
 * - Holidays never remove access: games and the Practice Centre stay open, and optional
 *   revision is offered. Nothing here penalises a learner for days without activity.
 * - Memory checks (7 and 21 days) are counted in elapsed calendar days by the learning engine,
 *   which does not read this module. See docs/specs/academic-calendar.md.
 */
import { SCHOOL_CALENDARS, type SchoolCalendarYear, type TermNumber } from "./school-calendar-data";

export type DayKind =
  /** A weekday inside a school term, not a holiday, special or administrative day. */
  | "instructional"
  /** A Saturday or Sunday. Its term is still given, but it never introduces new content. */
  | "weekend"
  /** A national public holiday (observed dates included). */
  | "public_holiday"
  /** A special school holiday: a school closure listed separately from public holidays. */
  | "special_school_holiday"
  /** A day for school administration, when learners are not at school. */
  | "administrative"
  /** A weekday between terms. */
  | "school_holiday"
  /** The year is not in the calendar data. Nothing is assumed about such a day. */
  | "unknown";

export type DayInfo = {
  day: string;
  kind: DayKind;
  /** The school term the day falls in, or null in a holiday or outside the year's terms. */
  term: TermNumber | null;
  /** True only on an instructional day (a term weekday that is not a holiday, special or
   * administrative day). Weekends and holidays never introduce new content. */
  newContentAllowed: boolean;
  /** Optional revision is offered on every day that is not a new-content day. */
  revisionOffered: boolean;
};

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Throws on anything that is not a real "YYYY-MM-DD" calendar day. */
export function assertCalendarDay(day: string): void {
  if (!DAY_PATTERN.test(day)) throw new RangeError(`Not a YYYY-MM-DD day: ${day}`);
  const d = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== day) {
    throw new RangeError(`Not a real calendar day: ${day}`);
  }
}

const SOUTH_AFRICA_DAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Johannesburg",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * The South African calendar day ("YYYY-MM-DD") of a moment. South Africa has no daylight
 * saving and is UTC+2 all year, so a moment just after SAST midnight is the next day here
 * even when it is still the previous day in UTC.
 */
export function dayInSouthAfrica(instant: Date): string {
  return SOUTH_AFRICA_DAY.format(instant);
}

/** The calendar record for a year, or undefined if the year is not in the data. */
export function calendarForYear(year: number): SchoolCalendarYear | undefined {
  return SCHOOL_CALENDARS.find((c) => c.year === year);
}

/** 1 = Monday ... 7 = Sunday (same convention as calendar.ts). */
function isoWeekday(day: string): number {
  return ((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
}

/** The school term a day falls in (weekends and holidays inside a term included), or null. */
export function termForDay(day: string): TermNumber | null {
  assertCalendarDay(day);
  const cal = calendarForYear(Number(day.slice(0, 4)));
  if (!cal) return null;
  const term = cal.terms.find((t) => day >= t.start && day <= t.end);
  return term ? term.number : null;
}

/** What kind of day it is for learners. Checks run in this order: unknown year, public
 * holiday, special school holiday, administrative day, weekend, then term or school holiday. */
export function dayKind(day: string): DayKind {
  assertCalendarDay(day);
  const cal = calendarForYear(Number(day.slice(0, 4)));
  if (!cal) return "unknown";
  if (cal.publicHolidays.some((h) => h.day === day)) return "public_holiday";
  if (cal.specialSchoolHolidays.some((h) => h.day === day)) return "special_school_holiday";
  if (cal.administrativeDays.some((a) => a.day === day)) return "administrative";
  if (isoWeekday(day) >= 6) return "weekend";
  return termForDay(day) === null ? "school_holiday" : "instructional";
}

/**
 * The kind of day from verified dates only (#67 Q7-c): "unknown" unless the year, and the record
 * the answer rests on, are checked against the gazette ("approved"). A date still to be checked
 * is never presented as official and never changes what the app asks of a child. A Saturday or
 * Sunday between terms is part of the school holiday.
 */
export function verifiedDayKind(
  day: string,
  calendars: readonly SchoolCalendarYear[] = SCHOOL_CALENDARS,
): DayKind {
  assertCalendarDay(day);
  const cal = calendars.find((c) => c.year === Number(day.slice(0, 4)));
  if (cal?.status !== "approved") return "unknown";
  const listed = [
    ...cal.publicHolidays.map((d) => ({ ...d, kind: "public_holiday" as const })),
    ...cal.specialSchoolHolidays.map((d) => ({ ...d, kind: "special_school_holiday" as const })),
    ...cal.administrativeDays.map((d) => ({ ...d, kind: "administrative" as const })),
  ].filter((d) => d.day === day);
  if (listed.length > 0)
    return listed.every((d) => d.status === "approved") ? listed[0].kind : "unknown";
  if (!cal.terms.some((t) => day >= t.start && day <= t.end)) return "school_holiday";
  return isoWeekday(day) >= 6 ? "weekend" : "instructional";
}

/** The school term or holiday around a day, or null when no checked calendar says (LE5.04). */
export type SchoolPeriod =
  | { kind: "term"; term: TermNumber; start: string; end: string }
  | { kind: "holiday"; next: { term: TermNumber; start: string } | null };

/**
 * The term a day is in, or the holiday and the term after it, from checked calendars only. A
 * public holiday or weekend inside a term is still that term. The next term is null, never a
 * guess, when its year is not in the app or not checked.
 */
export function verifiedSchoolPeriod(
  day: string,
  calendars: readonly SchoolCalendarYear[] = SCHOOL_CALENDARS,
): SchoolPeriod | null {
  assertCalendarDay(day);
  const checked = calendars.filter((c) => c.status === "approved");
  const year = Number(day.slice(0, 4));
  if (!checked.some((c) => c.year === year)) return null;
  const terms = checked
    .filter((c) => c.year === year || c.year === year + 1)
    .flatMap((c) => c.terms)
    .sort((a, b) => a.start.localeCompare(b.start));
  const now = terms.find((t) => day >= t.start && day <= t.end);
  if (now) return { kind: "term", term: now.number, start: now.start, end: now.end };
  const next = terms.find((t) => t.start > day);
  return { kind: "holiday", next: next ? { term: next.number, start: next.start } : null };
}

/** The term a parent's report can be about: the one a day is in, or in a holiday the one before. */
export type ReportTerm = { now: boolean; start: string; end: string };

/** From checked calendars only; null where none says, or where no checked term came before. */
export function verifiedReportTerm(
  day: string,
  calendars: readonly SchoolCalendarYear[] = SCHOOL_CALENDARS,
): ReportTerm | null {
  const period = verifiedSchoolPeriod(day, calendars);
  if (!period) return null;
  if (period.kind === "term") return { now: true, start: period.start, end: period.end };
  const before = calendars
    .filter((c) => c.status === "approved" && Number(day.slice(0, 4)) - c.year <= 1)
    .flatMap((c) => c.terms)
    .filter((t) => t.end < day)
    .sort((a, b) => b.end.localeCompare(a.end))[0];
  return before ? { now: false, start: before.start, end: before.end } : null;
}

/** Everything the app needs to know about one day. */
export function dayInfo(day: string): DayInfo {
  const kind = dayKind(day);
  const term = termForDay(day);
  // CRA5B.1: new content only on instructional days. Weekends (even inside a term) and holidays
  // offer revision instead.
  const newContentAllowed = kind === "instructional";
  return { day, kind, term, newContentAllowed, revisionOffered: !newContentAllowed };
}

/** Whether new curriculum content may be introduced on this day (instructional days only). */
export function allowsNewContent(day: string): boolean {
  return dayInfo(day).newContentAllowed;
}

/** Every "YYYY-MM-DD" day from `from` to `to` inclusive (both must be valid days). */
export function daysBetweenInclusive(from: string, to: string): string[] {
  assertCalendarDay(from);
  assertCalendarDay(to);
  const out: string[] = [];
  const d = new Date(`${from}T00:00:00Z`);
  const end = new Date(`${to}T00:00:00Z`);
  while (d <= end) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

/**
 * The number of instructional days in a term: weekdays inside the term dates that are not a
 * public holiday, special school holiday or administrative day. This is the figure the
 * gazette gives as "actual no. of school days".
 */
export function instructionalDaysInTerm(year: number, term: TermNumber): number {
  const cal = calendarForYear(year);
  if (!cal) return 0;
  const t = cal.terms.find((x) => x.number === term);
  if (!t) return 0;
  return daysBetweenInclusive(t.start, t.end).filter((d) => dayKind(d) === "instructional").length;
}

/** The instructional days of a whole year (all four terms). */
export function instructionalDaysInYear(year: number): number {
  const cal = calendarForYear(year);
  if (!cal) return 0;
  return cal.terms.reduce((sum, t) => sum + instructionalDaysInTerm(year, t.number), 0);
}
