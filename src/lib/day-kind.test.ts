import { describe, expect, it } from "vitest";
import { activeDayKind, isHoliday } from "./day-kind";
import {
  calendarForYear,
  daysBetweenInclusive,
  verifiedDayKind,
  verifiedSchoolPeriod,
} from "./school-calendar";
import { SCHOOL_CALENDARS, type SchoolCalendarYear } from "./school-calendar-data";
import { activeSchoolPeriod } from "./school-period";

describe("verified day kinds (LE5.18, #67 Q7-c)", () => {
  it("knows the gazetted 2026 and 2027 holidays, weekends in a holiday included", () => {
    expect(verifiedDayKind("2027-06-28")).toBe("school_holiday"); // Monday, winter holiday
    expect(verifiedDayKind("2027-07-03")).toBe("school_holiday"); // Saturday in it
    expect(verifiedDayKind("2027-07-31")).toBe("weekend"); // Saturday inside term 3
    expect(verifiedDayKind("2027-06-16")).toBe("public_holiday");
    expect(verifiedDayKind("2027-07-26")).toBe("instructional");
    expect(verifiedDayKind("2026-12-25")).toBe("public_holiday");
    expect(verifiedDayKind("2026-12-28")).toBe("school_holiday");
  });

  it("an administration day is not a holiday", () => {
    const admin = calendarForYear(2027)!.administrativeDays;
    expect(admin.length).toBeGreaterThan(0);
    for (const d of admin) expect(isHoliday(verifiedDayKind(d.day))).toBe(false);
  });

  it("a year that is not in the app, or not yet checked, is unknown and never a holiday", () => {
    expect(verifiedDayKind("2028-07-03")).toBe("unknown");
    const real = calendarForYear(2027)!;
    const draftYear: SchoolCalendarYear[] = [{ ...real, status: "draft" }];
    for (const day of daysBetweenInclusive("2027-01-01", "2027-12-31"))
      expect(verifiedDayKind(day, draftYear)).toBe("unknown");
    expect(isHoliday("unknown")).toBe(false);
  });

  it("one unchecked date in a checked year is unknown on its own", () => {
    const real = calendarForYear(2027)!;
    const cal: SchoolCalendarYear[] = [
      {
        ...real,
        publicHolidays: real.publicHolidays.map((d) =>
          d.day === "2027-06-16" ? { ...d, status: "draft" as const } : d,
        ),
      },
    ];
    expect(verifiedDayKind("2027-06-16", cal)).toBe("unknown");
    expect(verifiedDayKind("2027-08-09", cal)).toBe("public_holiday");
  });

  it("is not switched on: the app says unknown for every day of every year it has", () => {
    for (const c of SCHOOL_CALENDARS)
      for (const day of daysBetweenInclusive(`${c.year}-01-01`, `${c.year}-12-31`))
        expect([activeDayKind(day), activeSchoolPeriod(day)]).toEqual(["unknown", null]);
  });

  it("knows the term around a day, and the term after a holiday (LE5.04)", () => {
    const term3 = { kind: "term", term: 3, start: "2026-07-21", end: "2026-09-23" };
    for (const day of ["2026-07-21", "2026-08-10", "2026-08-15", "2026-09-23"])
      expect(verifiedSchoolPeriod(day), day).toEqual(term3);
    expect(verifiedSchoolPeriod("2026-09-24")).toEqual({
      kind: "holiday",
      next: { term: 4, start: "2026-10-06" },
    });
    // Over the new year, and never a guess once the checked years end.
    expect(verifiedSchoolPeriod("2026-12-25")).toEqual({
      kind: "holiday",
      next: { term: 1, start: calendarForYear(2027)!.terms[0].start },
    });
    expect(verifiedSchoolPeriod("2027-12-25")).toEqual({ kind: "holiday", next: null });
    expect(verifiedSchoolPeriod("2028-02-01")).toBeNull();
    const draft: SchoolCalendarYear[] = [{ ...calendarForYear(2027)!, status: "draft" }];
    expect(verifiedSchoolPeriod("2027-02-01", draft)).toBeNull();
  });
});
