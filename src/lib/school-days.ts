/**
 * The official public-school dates as running screens read them (founder decision #82, 26 December
 * 2026): both calendars and the parent's "This term". The dates live in school-calendar-data.ts,
 * each year with its gazette, and only years checked against it are ever used; a new year or an
 * official change is made there, with its source, and every screen follows.
 *
 * Preview only: with the intelligent homepage switch off (as in production) nothing is shown.
 *
 * It only SHOWS dates. What the app asks of a child in a holiday (the home's invitation, the study
 * plan, missions, reminders) still goes by day-kind.ts, which is not switched on: every activity
 * stays open, and no plan changes because of this file.
 */
import { calendarPlanMessagesFor } from "@/i18n/calendar-plan";
import { formatDay } from "./calendar";
import { getConfig } from "./config";
import type { DayKind, SchoolPeriod } from "./day-kind";
import {
  type ReportTerm,
  verifiedDayKind,
  verifiedReportTerm,
  verifiedSchoolPeriod,
} from "./school-calendar";

/** What kind of day it is; "unknown" where no checked calendar says. */
export const shownDayKind = (day: string): DayKind =>
  getConfig().intelligentHome ? verifiedDayKind(day) : "unknown";

/** The term around a day, or the holiday and the term after it; null: nothing is shown. */
export const shownSchoolPeriod = (day: string): SchoolPeriod | null =>
  getConfig().intelligentHome ? verifiedSchoolPeriod(day) : null;

/** That term or holiday in the child's words, the same on the website and the phone. */
export function schoolPeriodLine(period: SchoolPeriod, language: string): string {
  const w = calendarPlanMessagesFor(language);
  if (period.kind === "term") return w.term(period.term);
  const { next } = period;
  const lang = language === "af" ? "af" : "en";
  return next
    ? `${w.schoolHoliday}. ${w.back(next.term, formatDay(next.start, lang))}`
    : w.schoolHoliday;
}

/** The term a parent can choose to look at: this one, or in a holiday the last one. */
export const shownReportTerm = (day: string): ReportTerm | null =>
  getConfig().intelligentHome ? verifiedReportTerm(day) : null;
