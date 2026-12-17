import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ENGINE_RULES } from "@/learning/engine/rules";
import {
  allowsNewContent,
  assertCalendarDay,
  calendarForYear,
  daysBetweenInclusive,
  dayInfo,
  dayInSouthAfrica,
  dayKind,
  instructionalDaysInTerm,
  instructionalDaysInYear,
  termForDay,
  type DayKind,
} from "./school-calendar";
import { SCHOOL_CALENDARS } from "./school-calendar-data";

const ALL_KINDS: DayKind[] = [
  "instructional",
  "weekend",
  "public_holiday",
  "special_school_holiday",
  "administrative",
  "school_holiday",
  "unknown",
];

const yearDays = (year: number) => daysBetweenInclusive(`${year}-01-01`, `${year}-12-31`);

describe("school calendar data", () => {
  it("has the official learner term dates for 2027 (Gazette 52178)", () => {
    expect(calendarForYear(2027)!.terms.map((t) => [t.start, t.end])).toEqual([
      ["2027-01-13", "2027-03-19"],
      ["2027-04-06", "2027-06-25"],
      ["2027-07-20", "2027-09-22"],
      ["2027-10-05", "2027-12-08"],
    ]);
  });

  it("has the official learner term dates for 2026 (Gazette 52177)", () => {
    expect(calendarForYear(2026)!.terms.map((t) => [t.start, t.end])).toEqual([
      ["2026-01-14", "2026-03-27"],
      ["2026-04-08", "2026-06-26"],
      ["2026-07-21", "2026-09-23"],
      ["2026-10-06", "2026-12-09"],
    ]);
  });

  it("keeps each year's terms in order, inside the year, and non-overlapping", () => {
    for (const cal of SCHOOL_CALENDARS) {
      for (const t of cal.terms) {
        expect(t.start <= t.end).toBe(true);
        expect(t.start.startsWith(`${cal.year}-`) && t.end.startsWith(`${cal.year}-`)).toBe(true);
      }
      for (let i = 1; i < cal.terms.length; i++) {
        expect(cal.terms[i]!.start > cal.terms[i - 1]!.end).toBe(true);
      }
    }
  });

  it("lists each holiday and administrative day once, inside its year, with a source", () => {
    for (const cal of SCHOOL_CALENDARS) {
      const all = [...cal.publicHolidays, ...cal.specialSchoolHolidays, ...cal.administrativeDays];
      expect(new Set(all.map((d) => d.day)).size).toBe(all.length);
      for (const d of all) {
        expect(d.day.startsWith(`${cal.year}-`)).toBe(true);
        expect(d.source.length).toBeGreaterThan(0);
        expect(d.status).toBe("approved");
      }
    }
  });

  it("holds only years with a gazette source", () => {
    for (const cal of SCHOOL_CALENDARS) {
      expect(cal.gazette).toMatch(/Gazette No\. 5217[78]/);
      expect(cal.source).toMatch(/^https:\/\/www\.education\.gov\.za\//);
    }
    const years = SCHOOL_CALENDARS.map((c) => c.year);
    expect(new Set(years).size).toBe(years.length);
  });
});

describe("2027: every date", () => {
  const days = yearDays(2027);

  it("gives every day of 2027 exactly one known kind", () => {
    expect(days).toHaveLength(365);
    for (const d of days) expect(ALL_KINDS).toContain(dayKind(d));
  });

  it("has the gazetted 14 public holidays, 1 special school holiday and 4 administrative days", () => {
    const count = (k: DayKind) => days.filter((d) => dayKind(d) === k).length;
    expect(count("public_holiday")).toBe(14);
    expect(count("special_school_holiday")).toBe(1);
    expect(count("administrative")).toBe(4);
  });

  it("names the public and special holidays correctly", () => {
    const publics = days.filter((d) => dayKind(d) === "public_holiday");
    expect(publics).toEqual([
      "2027-01-01",
      "2027-03-21",
      "2027-03-22",
      "2027-03-26",
      "2027-03-29",
      "2027-04-27",
      "2027-05-01",
      "2027-06-16",
      "2027-08-09",
      "2027-09-24",
      "2027-12-16",
      "2027-12-25",
      "2027-12-26",
      "2027-12-27",
    ]);
    expect(days.filter((d) => dayKind(d) === "special_school_holiday")).toEqual(["2027-04-26"]);
  });

  it("keeps special school holidays apart from public holidays", () => {
    expect(dayKind("2027-04-26")).toBe("special_school_holiday");
    expect(dayKind("2027-04-27")).toBe("public_holiday"); // Freedom Day, the day after
    expect(dayInfo("2027-04-26").term).toBe(2); // inside Term 2, still no new content
    expect(allowsNewContent("2027-04-26")).toBe(false);
  });

  it("has administrative days 11 and 12 January and 9 and 10 December only", () => {
    expect(days.filter((d) => dayKind(d) === "administrative")).toEqual([
      "2027-01-11",
      "2027-01-12",
      "2027-12-09",
      "2027-12-10",
    ]);
  });

  it("makes 8 December the final learner day, and 13 January the first", () => {
    expect(dayKind("2027-12-08")).toBe("instructional");
    expect(termForDay("2027-12-08")).toBe(4);
    expect(dayKind("2027-12-09")).toBe("administrative");
    expect(dayKind("2027-12-10")).toBe("administrative");
    expect(dayKind("2027-01-13")).toBe("instructional");
    expect(dayKind("2027-01-12")).toBe("administrative");
  });

  it("classes every weekday between terms as a school holiday", () => {
    expect(dayKind("2027-01-04")).toBe("school_holiday");
    expect(dayKind("2027-07-19")).toBe("school_holiday");
    expect(dayKind("2027-12-14")).toBe("school_holiday");
    expect(dayKind("2027-12-21")).toBe("school_holiday");
  });
});

describe("2027: instructional-day totals match the gazette", () => {
  it("gives 48, 56, 46 and 47 instructional days by term", () => {
    expect([1, 2, 3, 4].map((t) => instructionalDaysInTerm(2027, t as 1 | 2 | 3 | 4))).toEqual([
      48, 56, 46, 47,
    ]);
  });

  it("gives 197 instructional days in the year", () => {
    expect(instructionalDaysInYear(2027)).toBe(197);
  });
});

describe("2026: the backward-compatible calendar", () => {
  it("gives 53, 54, 46 and 47 instructional days by term, 200 in all (Gazette 52177)", () => {
    expect([1, 2, 3, 4].map((t) => instructionalDaysInTerm(2026, t as 1 | 2 | 3 | 4))).toEqual([
      53, 54, 46, 47,
    ]);
    expect(instructionalDaysInYear(2026)).toBe(200);
  });

  it("has its special school holiday on 15 June and administrative days on 12–13 Jan, 10–11 Dec", () => {
    expect(dayKind("2026-06-15")).toBe("special_school_holiday");
    expect(dayKind("2026-06-16")).toBe("public_holiday");
    expect(yearDays(2026).filter((d) => dayKind(d) === "administrative")).toEqual([
      "2026-01-12",
      "2026-01-13",
      "2026-12-10",
      "2026-12-11",
    ]);
  });

  it("has its public holidays, including the 10 August observed Monday", () => {
    expect(dayKind("2026-08-09")).toBe("public_holiday");
    expect(dayKind("2026-08-10")).toBe("public_holiday");
    expect(yearDays(2026).filter((d) => dayKind(d) === "public_holiday")).toHaveLength(13);
  });
});

describe("weekend behaviour", () => {
  it("never gives an instructional day on a weekend", () => {
    for (const d of [...yearDays(2026), ...yearDays(2027)]) {
      const dow = new Date(`${d}T00:00:00Z`).getUTCDay();
      if (dow === 0 || dow === 6) expect(dayKind(d)).not.toBe("instructional");
    }
  });

  it("allows no new content on a weekend, even inside a term (CRA5B.1)", () => {
    expect(dayKind("2027-04-10")).toBe("weekend");
    expect(termForDay("2027-04-10")).toBe(2);
    expect(allowsNewContent("2027-04-10")).toBe(false);
    expect(dayInfo("2027-04-10").revisionOffered).toBe(true);
    expect(dayKind("2027-03-20")).toBe("weekend");
    expect(termForDay("2027-03-20")).toBeNull();
    expect(allowsNewContent("2027-03-20")).toBe(false);
    expect(dayInfo("2027-03-20").revisionOffered).toBe(true);
  });
});

describe("new content and revision", () => {
  it("allows new content only on instructional days", () => {
    expect(allowsNewContent("2027-01-13")).toBe(true);
    expect(allowsNewContent("2027-04-08")).toBe(true);
    expect(allowsNewContent("2027-04-27")).toBe(false); // Freedom Day
    expect(allowsNewContent("2027-04-26")).toBe(false); // special school holiday
    expect(allowsNewContent("2027-01-11")).toBe(false); // administrative day
    expect(allowsNewContent("2027-12-09")).toBe(false); // administrative day
    expect(allowsNewContent("2027-07-19")).toBe(false); // holiday
  });

  it("offers revision on every day without new content", () => {
    expect(dayInfo("2027-07-19").revisionOffered).toBe(true);
    expect(dayInfo("2027-04-26").revisionOffered).toBe(true);
    expect(dayInfo("2027-12-09").revisionOffered).toBe(true);
    expect(dayInfo("2027-04-08").revisionOffered).toBe(false);
  });

  it("allows new content on exactly the instructional days, for 2026 and 2027", () => {
    for (const year of [2026, 2027]) {
      for (const d of yearDays(year)) {
        expect(allowsNewContent(d)).toBe(dayKind(d) === "instructional");
      }
    }
  });

  it("allows no new content on any day outside the terms of 2026 or 2027", () => {
    for (const year of [2026, 2027]) {
      for (const d of yearDays(year)) {
        if (termForDay(d) === null) expect(allowsNewContent(d)).toBe(false);
      }
    }
  });
});

describe("term boundaries", () => {
  it("counts the first and last learner day of every term as in that term", () => {
    for (const cal of SCHOOL_CALENDARS) {
      for (const t of cal.terms) {
        expect(termForDay(t.start)).toBe(t.number);
        expect(termForDay(t.end)).toBe(t.number);
      }
    }
  });

  it("puts the days either side of a term outside every term", () => {
    expect(termForDay("2027-01-12")).toBeNull();
    expect(termForDay("2027-03-20")).toBeNull();
    expect(termForDay("2027-06-26")).toBeNull();
    expect(termForDay("2027-09-23")).toBeNull();
    expect(termForDay("2027-12-09")).toBeNull();
  });
});

describe("the 2026–2027 year transition", () => {
  it("ends 2026 with holidays and starts 2027 with a public holiday", () => {
    expect(dayKind("2026-12-09")).toBe("instructional");
    expect(dayKind("2026-12-10")).toBe("administrative");
    expect(dayKind("2026-12-11")).toBe("administrative");
    expect(dayKind("2026-12-14")).toBe("school_holiday");
    expect(dayKind("2026-12-31")).toBe("school_holiday");
    expect(termForDay("2026-12-31")).toBeNull();
    expect(dayKind("2027-01-01")).toBe("public_holiday");
    expect(dayKind("2027-01-04")).toBe("school_holiday");
    expect(termForDay("2027-01-04")).toBeNull();
    expect(dayKind("2027-01-11")).toBe("administrative");
    expect(dayKind("2027-01-13")).toBe("instructional");
  });
});

describe("unknown years", () => {
  it("assigns no school terms, no instructional days and no new content", () => {
    for (const d of ["2025-03-03", "2028-02-01", "2030-07-15"]) {
      expect(dayKind(d)).toBe("unknown");
      expect(termForDay(d)).toBeNull();
      expect(allowsNewContent(d)).toBe(false);
      expect(dayInfo(d).revisionOffered).toBe(true);
    }
    expect(instructionalDaysInTerm(2028, 1)).toBe(0);
    expect(instructionalDaysInYear(2028)).toBe(0);
  });
});

describe("South African time-zone boundaries", () => {
  it("turns over at SAST midnight (22:00 UTC), not at UTC midnight", () => {
    expect(dayInSouthAfrica(new Date("2027-01-12T21:59:59Z"))).toBe("2027-01-12");
    expect(dayInSouthAfrica(new Date("2027-01-12T22:00:00Z"))).toBe("2027-01-13");
    expect(dayKind(dayInSouthAfrica(new Date("2027-01-12T21:59:59Z")))).toBe("administrative");
    expect(dayKind(dayInSouthAfrica(new Date("2027-01-12T22:00:00Z")))).toBe("instructional");
  });

  it("keeps the same offset all year (no daylight saving in South Africa)", () => {
    expect(dayInSouthAfrica(new Date("2027-07-01T21:59:59Z"))).toBe("2027-07-01");
    expect(dayInSouthAfrica(new Date("2027-07-01T22:00:00Z"))).toBe("2027-07-02");
    expect(dayInSouthAfrica(new Date("2027-12-08T22:00:00Z"))).toBe("2027-12-09");
  });
});

describe("memory checks keep elapsed calendar days", () => {
  it("keeps the engine's memory-check intervals unchanged", () => {
    expect(ENGINE_RULES.laterCheck.afterDays).toBe(7);
    expect(ENGINE_RULES.retention.schedule).toBe("milestone");
    expect(ENGINE_RULES.retention.firstWindowDays).toBe(7);
    expect(ENGINE_RULES.retention.secondAfterDays).toBe(21);
    expect(ENGINE_RULES.retention.minGapDays).toBe(7);
  });

  it("counts a 7-day or 21-day check in calendar days across holidays, not school days", () => {
    const elapsed = (from: string, to: string) => daysBetweenInclusive(from, to).length - 1;
    // 7 days after the last day of Term 1 (Good Friday falls inside that week).
    expect(elapsed("2027-03-19", "2027-03-26")).toBe(7);
    // 21 days after a Term 3 day that starts a holiday week.
    expect(elapsed("2027-07-19", "2027-08-09")).toBe(21);
    // A Friday before the December break: the check still falls 21 days later, in January.
    expect(elapsed("2027-12-03", "2027-12-24")).toBe(21);
  });

  it("does not let the learning engine read the school calendar", () => {
    const source = readFileSync("src/learning/engine/policy.ts", "utf8");
    const rules = readFileSync("src/learning/engine/rules.ts", "utf8");
    expect(source).not.toMatch(/school-calendar/);
    expect(rules).not.toMatch(/school-calendar/);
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
