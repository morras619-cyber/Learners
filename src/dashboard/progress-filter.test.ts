/** LE8.37: one subject and one period of what the parent page already has. Nothing is worked out anew. */
import { describe, expect, it } from "vitest";
import type { ParentProgress } from "./parent-progress";
import { countedIn, filterProgress, readFilter } from "./progress-filter";

const at = (day: string) => new Date(`${day}T10:00:00Z`);
const answer = (day: string) => ({ at: at(day), correct: true, own: true });
const item = (id: string, ...days: string[]) => ({
  id,
  title: id,
  group: "alone" as const,
  answers: days.map(answer),
});
const lesson = (subject: string, day: string) => ({
  subject,
  title: day,
  record: { taughtAt: at(day) } as never,
});
const p = {
  subjects: [
    {
      code: "MATH",
      name: "Mathematics",
      items: [item("old", "2027-02-10"), item("new", "2027-02-10", "2027-03-02")],
      answers: [answer("2027-02-10"), answer("2027-02-10"), answer("2027-03-02")],
    },
    {
      code: "NST",
      name: "Science",
      items: [item("s", "2027-02-26")],
      answers: [answer("2027-02-26")],
    },
  ],
  improved: [
    { subject: "MATH", title: "a", day: "2027-03-01", level: "can_do_alone" },
    { subject: "MATH", title: "b", day: "2027-02-28", level: "can_do_alone" },
  ],
  lessons: [lesson("MATH", "2027-03-02"), lesson("MATH", "2027-02-10")],
  journeys: [
    { subject: "MATH", title: "open", open: true },
    { subject: "MATH", title: "ended", open: false },
  ],
  tests: [
    { id: "old", subject: "MATH", at: at("2027-02-10") },
    { id: "new", subject: "MATH", at: at("2027-03-02") },
    { id: "s", subject: "NST", at: at("2027-03-02") },
  ],
  work: [
    {
      day: "2027-02-10",
      subject: "MATH",
      alone: 2,
      right: 2,
      unmarked: 0,
      helped: 0,
      helpedRight: 0,
      helpedUnmarked: 0,
      after: 0,
      taught: 0,
      taughtRight: 0,
      later: 0,
      laterRight: 0,
      unsure: 0,
    },
    {
      day: "2027-02-26",
      subject: "NST",
      alone: 1,
      right: 1,
      unmarked: 0,
      helped: 0,
      helpedRight: 0,
      helpedUnmarked: 0,
      after: 0,
      taught: 0,
      taughtRight: 0,
      later: 0,
      laterRight: 0,
      unsure: 0,
    },
  ],
  next: { kind: "off" },
  youCan: { kind: "asked", title: "x" },
} as unknown as ParentProgress;
/** Wednesday 3 March 2027. */
const today = "2027-03-03";

describe("the filter", () => {
  it("reads only a subject that is shown and a known period; anything else is everything", () => {
    expect(readFilter({ subject: "MATH", period: "week" }, p)).toEqual({
      subject: "MATH",
      period: "week",
    });
    for (const bad of [{}, { subject: "ZZZ", period: "year" }, { subject: ["MATH"], period: "" }])
      expect(readFilter(bad, p)).toEqual({ subject: null, period: "all" });
  });

  it("nothing chosen: exactly the same page", () => {
    expect(filterProgress(p, { subject: null, period: "all" }, today)).toEqual(p);
  });

  it("the bars keep every day (they show one week themselves) but only the chosen subject", () => {
    const days = (subject: string | null) =>
      filterProgress(p, { subject, period: "week" }, today).work.map((w) => w.day);
    expect(days(null)).toEqual(["2027-02-10", "2027-02-26"]);
    expect(days("NST")).toEqual(["2027-02-26"]);
  });

  it("this week starts on Monday: the day before is out, the day itself is in", () => {
    const f = filterProgress(p, { subject: null, period: "week" }, today);
    expect(f.subjects.map((s) => s.code)).toEqual(["MATH"]);
    expect(f.subjects[0].items.map((x) => [x.id, x.answers.length])).toEqual([["new", 1]]);
    expect(f.improved.map((x) => x.title)).toEqual(["a"]);
    expect(f.lessons.map((x) => x.title)).toEqual(["2027-03-02"]);
    expect(f.journeys.map((x) => x.title)).toEqual(["open"]);
    expect(f.tests.map((x) => x.id)).toEqual(["new", "s"]);
    const maths = filterProgress(p, { subject: "MATH", period: "all" }, today);
    expect(maths.tests.map((x) => x.id)).toEqual(["old", "new"]);
  });

  it("this month starts on the first: the last day of the month before is out", () => {
    const f = filterProgress(p, { subject: null, period: "month" }, today);
    expect(f.improved.map((x) => x.title)).toEqual(["a"]);
    expect(f.subjects.map((s) => s.code)).toEqual(["MATH"]);
    const before = filterProgress(p, { subject: "NST", period: "month" }, "2027-02-26");
    expect(before.subjects[0].answers).toHaveLength(1);
  });

  it("this term: its first and last day are in, the days around it are not (#82)", () => {
    const term = { now: false, start: "2027-02-26", end: "2027-03-01" };
    const f = filterProgress(p, { subject: null, period: "term" }, today, term);
    expect(f.subjects.map((s) => s.code)).toEqual(["NST"]);
    expect(f.improved.map((x) => x.title)).toEqual(["a", "b"]);
    expect([f.lessons, f.tests]).toEqual([[], []]);
    expect(f.youCan).toEqual(p.youCan);
  });

  it("the bars of all answers count this term only, not the holiday after it", () => {
    const work = ["2027-02-10", "2027-02-26", "2027-03-01", "2027-03-02"].map((day) => ({
      ...{ day, subject: "MATH", alone: 1, right: 1, unmarked: 0 },
      ...{
        helped: 0,
        helpedRight: 0,
        helpedUnmarked: 0,
        after: 0,
        taught: 0,
        taughtRight: 0,
        later: 0,
        laterRight: 0,
        unsure: 0,
      },
    }));
    const term = { now: false, start: "2027-02-26", end: "2027-03-01" };
    expect(countedIn({ ...p, work }, "term", today, term).own).toEqual({ right: 2, of: 2 });
    expect(countedIn({ ...p, work }, "all", today, term).own).toEqual({ right: 4, of: 4 });
  });

  it("a term can be asked for only where its dates are known", () => {
    const q = { period: "term" };
    expect(readFilter(q, p).period).toBe("all");
    const term = { now: true, start: "2027-01-13", end: "2027-03-19" };
    expect(readFilter(q, p, term).period).toBe("term");
  });

  it("one subject: only its work; what comes next and a request to the parent always stay", () => {
    const f = filterProgress(p, { subject: "NST", period: "all" }, today);
    expect(f.subjects.map((s) => s.code)).toEqual(["NST"]);
    expect([f.improved, f.lessons, f.journeys]).toEqual([[], [], []]);
    expect(f.youCan).toEqual(p.youCan);
    expect(f.next).toEqual(p.next);
  });

  it("a label is never worked out again from a period: the group is the one given", () => {
    const f = filterProgress(p, { subject: "MATH", period: "week" }, today);
    expect(f.subjects[0].items[0].group).toBe("alone");
  });
});
