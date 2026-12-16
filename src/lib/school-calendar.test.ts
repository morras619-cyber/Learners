import { describe, expect, it } from "vitest";
import {
  allowsNewContent,
  assertCalendarDay,
  calendarForYear,
  dayInfo,
  dayKind,
  termForDay,
} from "./school-calendar";
import { SCHOOL_CALENDARS } from "./school-calendar-data";

/** Every "YYYY-MM-DD" day of a year, in order. */
function daysOf(year: number): string[] {
  const out: string[] = [];
  const d = new Date(`${year}-01-01T00:00:00Z`);
  while (d.getUTCFullYear() === year) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

describe("school calendar data (2027)", () => {
  const cal = calendarForYear(2027)!;

  it("has the four approved learner term dates from the gazetted calendar", () => {
    expect(cal.status).toBe("approved");
    expect(cal.terms.map((t) => [t.number, t.start, t.end])).toEqual([
      [1, "2027-01-13", "2027-03-19"],
      [2, "2027-04-06", "2027-06-25"],
      [3, "2027-07-20", "2027-09-22"],
      [4, "2027-10-05", "2027-12-08"],
    ]);
  });

  it("keeps terms in order, inside the year, and non-overlapping", () => {
    for (const t of cal.terms) {
      expect(t.start <= t.end).toBe(true);
      expect(t.start.startsWith("2027-") && t.end.startsWith("2027-")).toBe(true);
    }
    for (let i = 1; i < cal.terms.length; i++) {
      expect(cal.terms[i]!.start > cal.terms[i - 1]!.end).toBe(true);
    }
  });

  it("lists each public holiday once, inside the year, with a status and source", () => {
    const days = cal.publicHolidays.map((h) => h.day);
    expect(new Set(days).size).toBe(days.length);
    for (const h of cal.publicHolidays) {
      expect(h.day.startsWith("2027-")).toBe(true);
      expect(h.source.length).toBeGreaterThan(0);
      expect(["draft", "approved"]).toContain(h.status);
    }
  });

  it("does not invent administrative days", () => {
    expect(cal.administrativeDays).toEqual([]);
  });

  it("holds only reference data, one record per year", () => {
    const years = SCHOOL_CALENDARS.map((c) => c.year);
    expect(new Set(years).size).toBe(years.length);
  });
});

describe("day kinds and terms (2027)", () => {
  it("treats the term start and end days as instructional", () => {
    expect(dayKind("2027-01-13")).toBe("instructional");
    expect(termForDay("2027-01-13")).toBe(1);
    expect(dayKind("2027-03-19")).toBe("instructional");
    expect(termForDay("2027-03-19")).toBe(1);
  });

  it("marks the days just outside a term as school holidays", () => {
    expect(dayKind("2027-01-12")).toBe("school_holiday");
    expect(termForDay("2027-01-12")).toBeNull();
    expect(dayKind("2027-07-19")).toBe("school_holiday");
    expect(dayKind("2027-12-09")).toBe("school_holiday");
  });

  it("marks public holidays, including the observed Monday", () => {
    expect(dayKind("2027-03-26")).toBe("public_holiday"); // Good Friday
    expect(dayKind("2027-03-29")).toBe("public_holiday"); // Family Day
    expect(dayKind("2027-03-22")).toBe("public_holiday"); // Human Rights Day observed
    expect(dayKind("2027-12-27")).toBe("public_holiday"); // Goodwill observed
    expect(dayInfo("2027-04-27").term).toBe(2); // Freedom Day falls inside Term 2
  });

  it("marks weekends by day, and keeps the term of a weekend inside a term", () => {
    expect(dayKind("2027-04-10")).toBe("weekend");
    expect(termForDay("2027-04-10")).toBe(2);
    expect(dayKind("2027-03-20")).toBe("weekend");
    expect(termForDay("2027-03-20")).toBeNull();
  });

  it("gives the right weekday for the named days", () => {
    expect(dayKind("2027-04-06")).toBe("instructional"); // Tuesday, Term 2 starts
    expect(dayKind("2027-07-20")).toBe("instructional"); // Tuesday, Term 3 starts
    expect(dayKind("2027-10-05")).toBe("instructional"); // Tuesday, Term 4 starts
  });
});

describe("what the app may do on a day", () => {
  it("allows new content only on instructional and in-term weekend days", () => {
    expect(allowsNewContent("2027-01-13")).toBe(true);
    expect(allowsNewContent("2027-04-10")).toBe(true); // Saturday inside Term 2
    expect(allowsNewContent("2027-04-27")).toBe(false); // Freedom Day
    expect(allowsNewContent("2027-03-22")).toBe(false); // observed holiday inside a term gap
    expect(allowsNewContent("2027-07-19")).toBe(false); // holiday
    expect(allowsNewContent("2027-12-20")).toBe(false); // after Term 4
  });

  it("offers revision on every day without new content", () => {
    expect(dayInfo("2027-07-19").revisionOffered).toBe(true);
    expect(dayInfo("2027-04-27").revisionOffered).toBe(true);
    expect(dayInfo("2027-04-08").revisionOffered).toBe(false);
  });

  it("allows no new content on any day outside the terms of 2027", () => {
    const outside = daysOf(2027).filter((d) => termForDay(d) === null);
    expect(outside.length).toBeGreaterThan(0);
    for (const d of outside) expect(allowsNewContent(d)).toBe(false);
  });

  it("has at least 40 instructional days in every term", () => {
    const days = daysOf(2027);
    for (const t of calendarForYear(2027)!.terms) {
      const count = days.filter(
        (d) => dayKind(d) === "instructional" && termForDay(d) === t.number,
      ).length;
      expect(count).toBeGreaterThanOrEqual(40);
    }
  });

  it("treats a year that is not in the data as unknown, with no new content", () => {
    expect(dayKind("2030-02-01")).toBe("unknown");
    expect(termForDay("2030-02-01")).toBeNull();
    expect(allowsNewContent("2030-02-01")).toBe(false);
  });
});

describe("input checks", () => {
  it("rejects anything that is not a real YYYY-MM-DD day", () => {
    expect(() => assertCalendarDay("2027-02-30")).toThrow(RangeError);
    expect(() => assertCalendarDay("2027-1-1")).toThrow(RangeError);
    expect(() => assertCalendarDay("27-01-01")).toThrow(RangeError);
    expect(() => dayKind("not a day")).toThrow(RangeError);
    expect(() => termForDay("2027-13-01")).toThrow(RangeError);
  });

  it("accepts a real leap day", () => {
    expect(() => assertCalendarDay("2028-02-29")).not.toThrow();
  });
});
