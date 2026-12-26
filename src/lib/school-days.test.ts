/**
 * #82: the official school dates on the preview's screens. The dates are read again from the stored
 * gazettes' own words, and every edge of every term is checked, one day to each side.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
const config = vi.hoisted(() => ({ intelligentHome: true }));
vi.mock("./config", () => ({ getConfig: () => config }));

import { addDays } from "./calendar";
import { activeDayKind, activeSchoolPeriod } from "./day-kind";
import { SCHOOL_CALENDARS } from "./school-calendar-data";
import { shownDayKind, shownReportTerm, shownSchoolPeriod } from "./school-days";

/** The table "Term Duration" of Gazettes 52177 and 52178 (docs/sources/calendar), learners' dates. */
const GAZETTE = {
  2026: [
    ["2026-01-14", "2026-03-27"],
    ["2026-04-08", "2026-06-26"],
    ["2026-07-21", "2026-09-23"],
    ["2026-10-06", "2026-12-09"],
  ],
  2027: [
    ["2027-01-13", "2027-03-19"],
    ["2027-04-06", "2027-06-25"],
    ["2027-07-20", "2027-09-22"],
    ["2027-10-05", "2027-12-08"],
  ],
};
const switchTo = (on: boolean) => void (config.intelligentHome = on);
beforeEach(() => switchTo(true));

describe("the school dates a screen shows", () => {
  it("are the gazettes' dates, each with its source", () => {
    for (const c of SCHOOL_CALENDARS) {
      expect(c.terms.map((t) => [t.start, t.end])).toEqual(GAZETTE[c.year as 2026 | 2027]);
      expect(JSON.stringify(c)).toContain(c.year === 2026 ? "52177" : "52178");
    }
    expect(SCHOOL_CALENDARS.map((c) => c.year).sort()).toEqual([2026, 2027]);
  });

  it("start and end on the right day, for all eight terms", () => {
    for (const terms of Object.values(GAZETTE))
      terms.forEach(([start, end], i) => {
        for (const day of [start, end])
          expect(shownSchoolPeriod(day), day).toMatchObject({ kind: "term", term: i + 1 });
        for (const day of [addDays(start, -1), addDays(end, 1)])
          expect(shownSchoolPeriod(day), day).toMatchObject({ kind: "holiday" });
        expect(shownDayKind(start)).toBe("instructional");
        // The teachers may still be at school that day; the learners are not.
        expect(shownDayKind(addDays(end, 1))).not.toBe("instructional");
      });
  });

  it("the December holiday looks into the next year; after the last known year nothing is guessed", () => {
    const back = { kind: "holiday", next: { term: 1, start: "2027-01-13" } };
    for (const day of ["2026-12-26", "2026-12-31", "2027-01-01", "2027-01-12"])
      expect(shownSchoolPeriod(day), day).toEqual(back);
    expect(shownSchoolPeriod("2027-12-09")).toEqual({ kind: "holiday", next: null });
    for (const day of ["2025-12-31", "2028-01-01"])
      expect([shownDayKind(day), shownSchoolPeriod(day), shownReportTerm(day)]).toEqual([
        "unknown",
        null,
        null,
      ]);
  });

  it("a public holiday inside a term is named, and is still that term", () => {
    expect(shownDayKind("2026-06-16")).toBe("public_holiday");
    expect(shownDayKind("2026-06-15")).toBe("special_school_holiday");
    expect(shownSchoolPeriod("2026-06-16")).toMatchObject({ kind: "term", term: 2 });
  });

  it("a parent looks at this term, or in a holiday at the last one, also over New Year", () => {
    const term4 = { start: "2026-10-06", end: "2026-12-09" };
    expect(shownReportTerm("2026-12-09")).toEqual({ now: true, ...term4 });
    for (const day of ["2026-12-10", "2027-01-12"])
      expect(shownReportTerm(day)).toEqual({ now: false, ...term4 });
    expect(shownReportTerm("2027-01-13")).toMatchObject({ now: true, start: "2027-01-13" });
    // No checked term came before this one.
    expect(shownReportTerm("2026-01-13")).toBeNull();
  });

  it("control: with the preview switch off nothing is shown, on any day", () => {
    switchTo(false);
    for (const day of ["2026-08-10", "2026-12-26"])
      expect([shownDayKind(day), shownSchoolPeriod(day), shownReportTerm(day)]).toEqual([
        "unknown",
        null,
        null,
      ]);
  });

  it("control: what the app asks of a child is not changed by it", () => {
    for (const day of ["2026-08-10", "2026-12-26"])
      expect([activeDayKind(day), activeSchoolPeriod(day)]).toEqual(["unknown", null]);
  });
});
