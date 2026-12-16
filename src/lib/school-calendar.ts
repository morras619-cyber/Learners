/**
 * The school calendar rules (CRA5A). Pure functions over the reference data in
 * `school-calendar-data.ts`: no database, no clock, no environment variables.
 *
 * Every function takes a South African calendar day ("YYYY-MM-DD") and says what kind of day
 * it is for learners, which school term it belongs to, and what the app may do that day.
 *
 * What the rest of the app may rely on:
 * - New curriculum content is introduced only on a day where `newContentAllowed` is true.
 *   That is never a school holiday, a public holiday or an administrative day.
 * - Holidays never remove access: games and the Practice Centre stay open, and optional
 *   revision is offered. Nothing here penalises a learner for days without activity.
 * - Memory checks (7 and 21 days) are counted in elapsed calendar days by the learning engine,
 *   which does not read this module. Holidays do not move them. See docs/specs/academic-calendar.md.
 */
import { SCHOOL_CALENDARS, type SchoolCalendarYear, type TermNumber } from "./school-calendar-data";

export type DayKind =
  /** A weekday inside a school term, not a public holiday or administrative day. */
  | "instructional"
  /** A Saturday or Sunday. Its term is still given, so new content can be planned for it. */
  | "weekend"
  /** A gazetted public holiday (observed dates included). */
  | "public_holiday"
  /** A non-holiday day when learners are not at school, from the administrative list. */
  | "administrative"
  /** A weekday between two terms (or before the first or after the last term). */
  | "school_holiday"
  /** The year is not in the calendar data. Nothing is assumed about such a day. */
  | "unknown";

export type DayInfo = {
  day: string;
  kind: DayKind;
  /** The school term the day falls in, or null in a holiday or outside the year's terms. */
  term: TermNumber | null;
  /** True only on a term day that is not a holiday or administrative day. */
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
 * holiday, administrative day, weekend, then term or school holiday. */
export function dayKind(day: string): DayKind {
  assertCalendarDay(day);
  const cal = calendarForYear(Number(day.slice(0, 4)));
  if (!cal) return "unknown";
  if (cal.publicHolidays.some((h) => h.day === day)) return "public_holiday";
  if (cal.administrativeDays.some((a) => a.day === day)) return "administrative";
  if (isoWeekday(day) >= 6) return "weekend";
  return termForDay(day) === null ? "school_holiday" : "instructional";
}

/** Everything the app needs to know about one day. */
export function dayInfo(day: string): DayInfo {
  const kind = dayKind(day);
  const term = termForDay(day);
  const newContentAllowed = term !== null && (kind === "instructional" || kind === "weekend");
  return { day, kind, term, newContentAllowed, revisionOffered: !newContentAllowed };
}

/** Whether new curriculum content may be introduced on this day. */
export function allowsNewContent(day: string): boolean {
  return dayInfo(day).newContentAllowed;
}
