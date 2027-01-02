/**
 * Papers close together (founder, 31 December 2026, #176 E1/E2): every paper gets a fair part of the
 * time there is, no day ever holds more than the family's own minutes, a paper's own day has at most
 * one optional round for the next one, and what does not fit is left out, never piled up.
 */
import { describe, expect, it } from "vitest";
import { addDays, weekdayOf } from "./calendar";
import {
  DEFAULT_AVAILABILITY,
  isOptional,
  makePlan,
  roundsFor,
  type Evidence,
  type PlanDay,
  type PlanInput,
  type PlanTest,
} from "./study-plan";

/** Monday 7 June 2027: the exam week. */
const MONDAY = "2027-06-07";
const topics = (code: string, n: number, evidence: Evidence = "in_progress") =>
  Array.from({ length: n }, (_, i) => ({
    id: `${code}${i + 1}`,
    title: `${code} ${i + 1}`,
    practise: true,
    evidence,
    lastPractised: null,
  }));
const paper = (code: string, day: string, n = 3, evidence?: Evidence): PlanTest => ({
  eventId: code,
  title: code,
  kind: "exam",
  day,
  subject: { code, name: code },
  topics: topics(code, n, evidence),
});
const five = [
  paper("ENG", MONDAY),
  paper("AFR", addDays(MONDAY, 1)),
  paper("NST", addDays(MONDAY, 2)),
  paper("SS", addDays(MONDAY, 3)),
  paper("MATH", addDays(MONDAY, 4)),
];
const planned = (over: Partial<PlanInput>) =>
  makePlan({
    today: addDays(MONDAY, -14),
    tests: five,
    examWeeks: true,
    availability: DEFAULT_AVAILABILITY,
    busyDays: new Set(),
    skipped: new Set(),
    extra: new Set(),
    ...over,
  });
const of = (plan: PlanDay[], code: string) =>
  plan.filter((d) => d.test.eventId === code && !isOptional(d));

/** True of every plan, whatever the week looks like. */
function sane(plan: PlanDay[], over: Partial<PlanInput> = {}) {
  const minutes = over.availability?.minutes ?? DEFAULT_AVAILABILITY.minutes;
  for (const [day, all] of Map.groupBy(plan, (d) => d.day)) {
    const asked = all.filter((d) => !isOptional(d));
    // One session a day; two papers may share it, with one round each.
    expect(asked.length, day).toBeLessThanOrEqual(2);
    if (asked.length === 2) {
      expect(asked.reduce((s, d) => s + (d.rounds ?? 99), 0)).toBeLessThanOrEqual(
        roundsFor(minutes),
      );
      expect(asked.every((d) => d.kind === "study" && d.topics.length <= 1)).toBe(true);
    }
    // Nothing is asked on the day of a paper; one look at most, and one round.
    if (all.some((d) => d.kind === "test_day")) expect(asked).toEqual([]);
    const look = all.filter((d) => d.kind === "next_paper");
    expect(look.length).toBeLessThanOrEqual(1);
    for (const l of look) {
      expect(l).toMatchObject({ rounds: 1 });
      expect(l.topics).toHaveLength(1);
      expect(l.test.day > day).toBe(true);
    }
  }
}

describe("a full exam week with five subjects", () => {
  it.each([7, 14, 21, 28])(
    "%i days ahead: every paper gets a day of its own or a shared one",
    (n) => {
      const plan = planned({ today: addDays(MONDAY, -n) });
      sane(plan);
      for (const t of five) expect(of(plan, t.eventId).length, t.eventId).toBeGreaterThan(0);
    },
  );

  it("no paper gets many days while another gets one", () => {
    const plan = planned({ today: addDays(MONDAY, -21) });
    const counts = five.map((t) => of(plan, t.eventId).length);
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
  });

  it("each paper's day may lead to the next paper, once and only if wanted", () => {
    const looks = planned({}).filter((d) => d.kind === "next_paper");
    expect(looks.map((d) => [d.day, d.test.eventId])).toEqual([
      [MONDAY, "AFR"],
      [addDays(MONDAY, 1), "NST"],
      [addDays(MONDAY, 2), "SS"],
      [addDays(MONDAY, 3), "MATH"],
    ]);
  });

  it("no look on a day the family keeps free: skipped, sport, a holiday or not a study day", () => {
    const [mon, tue, wed] = [0, 1, 2].map((n) => addDays(MONDAY, n));
    const over = {
      skipped: new Set([mon]),
      busyDays: new Set([tue]),
      holidays: new Set([wed]),
    };
    const looks = planned(over).filter((d) => d.kind === "next_paper");
    expect(looks.map((d) => d.day)).toEqual([addDays(MONDAY, 3)]);
    // An unwanted Thursday as well: none at all.
    expect(
      planned({ ...over, availability: { ...DEFAULT_AVAILABILITY, weekdays: [1, 2, 3] } }).filter(
        (d) => d.kind === "next_paper",
      ),
    ).toEqual([]);
  });

  it("families with 10 minutes: one round is never cut in two, and what does not fit is left out", () => {
    const availability = { ...DEFAULT_AVAILABILITY, minutes: 10 };
    const plan = planned({ today: addDays(MONDAY, -4), availability });
    sane(plan, { availability });
    expect(plan.some((d) => d.kind === "study" && d.rounds !== undefined)).toBe(false);
    // Only the Thursday is a study day before the first paper, and it holds one round.
    expect(five.some((t) => of(plan, t.eventId).length === 0)).toBe(true);
  });

  it("missed days are not carried over: later plans hold no more than the days that are left", () => {
    for (let n = 14; n >= 0; n--) {
      const today = addDays(MONDAY, -n);
      const plan = planned({ today });
      sane(plan);
      expect(plan.every((d) => d.day >= today)).toBe(true);
    }
  });

  it.each([21, 14, 10])(
    "lived day by day from %i days ahead: what is done counts, so every paper gets its days",
    (ahead) => {
      const had = new Map<string, { days: number; last: string }>();
      for (let n = ahead; n > 0; n--) {
        const today = addDays(MONDAY, -n);
        const plan = planned({
          today,
          tests: five.map((t) => ({ ...t, had: had.get(t.eventId) })),
        });
        sane(plan);
        for (const d of plan.filter((x) => x.day === today))
          had.set(d.test.eventId, { days: (had.get(d.test.eventId)?.days ?? 0) + 1, last: today });
      }
      const days = five.map((t) => had.get(t.eventId)?.days ?? 0);
      expect(Math.min(...days)).toBeGreaterThan(0);
      expect(Math.max(...days) - Math.min(...days)).toBeLessThanOrEqual(2);
      // The first paper has no afternoon before it, so its last study day is close to it.
      expect(had.get("ENG")!.last >= addDays(MONDAY, -7)).toBe(true);
    },
  );

  it("a missed week is not counted as work: the papers still share what is left", () => {
    const today = addDays(MONDAY, -7);
    const tests = five.map((t) => ({ ...t, had: { days: 0, last: "" } }));
    expect(planned({ today, tests })).toEqual(planned({ today }));
  });

  it("switched off, the plan is as it was: no shared day and no look at the next paper", () => {
    const plan = planned({ examWeeks: false });
    expect(plan.some((d) => d.rounds !== undefined || d.kind === "next_paper")).toBe(false);
  });
});

describe("an Afrikaans test and a mathematics test two days apart", () => {
  const afr = paper("AFR", "2027-03-10"); // a Wednesday
  const maths = paper("MATH", "2027-03-12"); // the Friday
  const two = (over: Partial<PlanInput> = {}) =>
    planned({ today: "2027-03-01", tests: [afr, maths], ...over });

  it("shares the days fairly and keeps the day between them for mathematics", () => {
    const plan = two();
    sane(plan);
    const [a, m] = [of(plan, "AFR"), of(plan, "MATH")];
    expect(Math.abs(a.length - m.length)).toBeLessThanOrEqual(1);
    expect(a.some((d) => d.kind === "review") && m.some((d) => d.kind === "review")).toBe(true);
    expect(m.some((d) => d.day === "2027-03-11")).toBe(true);
    // A study day lies between them, so the afternoon of the Afrikaans test stays free.
    expect(plan.some((d) => d.kind === "next_paper")).toBe(false);
  });

  it("the day between is kept free: the look comes on the Afrikaans day instead", () => {
    const looks = two({ skipped: new Set(["2027-03-11"]) }).filter((d) => d.kind === "next_paper");
    expect(looks.map((d) => [d.day, d.test.eventId])).toEqual([["2027-03-10", "MATH"]]);
  });

  it("only two days' notice: both still get something", () => {
    const plan = two({ today: "2027-03-08" });
    sane(plan);
    for (const code of ["AFR", "MATH"]) expect(of(plan, code).length, code).toBeGreaterThan(0);
  });

  it("the more needed subject gets more of the time, never all of it", () => {
    const plan = two({
      tests: [paper("AFR", afr.day, 3, "strong"), paper("MATH", maths.day, 3, "difficult")],
    });
    expect(of(plan, "MATH").length).toBeGreaterThan(of(plan, "AFR").length);
    expect(of(plan, "AFR").length).toBeGreaterThan(0);
  });

  it("the date moves: the plan moves with it", () => {
    const plan = two({ tests: [paper("AFR", "2027-03-17"), maths] });
    sane(plan);
    expect(of(plan, "AFR").some((d) => d.day > maths.day)).toBe(true);
  });
});

describe("other weeks", () => {
  it("two papers on one day: both get days, and only one of them the look", () => {
    const tests = [
      paper("ENG", MONDAY),
      paper("AFR", addDays(MONDAY, 1)),
      paper("MATH", addDays(MONDAY, 1)),
    ];
    const plan = planned({ tests });
    sane(plan);
    for (const t of tests) expect(of(plan, t.eventId).length, t.eventId).toBeGreaterThan(0);
    expect(plan.filter((d) => d.kind === "next_paper")).toHaveLength(1);
  });

  it("a small test before a large exam: the small one is still prepared for", () => {
    const tests = [paper("AFR", addDays(MONDAY, -7), 1), paper("MATH", MONDAY, 8, "new")];
    const plan = planned({ tests, today: addDays(MONDAY, -14) });
    sane(plan);
    expect(of(plan, "AFR").length).toBeGreaterThan(0);
    expect(of(plan, "MATH").length).toBeGreaterThan(of(plan, "AFR").length);
  });

  it("a held topic is in no session, review or look", () => {
    const tests = five.map((t) => ({
      ...t,
      topics: t.topics.map((x, i) => (i === 0 ? { ...x, held: true } : x)),
    }));
    const shown = planned({ tests }).flatMap((d) => d.topics.map((x) => x.id));
    expect(shown.some((id) => id.endsWith("1"))).toBe(false);
  });

  it("a topic with only a school book is never the look at the next paper", () => {
    const tests = five.map((t) => ({
      ...t,
      topics: t.topics.map((x) => ({ ...x, practise: false })),
    }));
    expect(planned({ tests }).some((d) => d.kind === "next_paper")).toBe(false);
  });

  it("many made-up weeks: the rules hold in all of them", () => {
    let seed = 7;
    const next = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let i = 0; i < 400; i++) {
      const today = addDays(MONDAY, -next(25));
      const tests = Array.from({ length: 1 + next(7) }, (_, k) =>
        paper(`P${k}`, addDays(MONDAY, next(12)), 1 + next(5), next(2) ? "new" : "difficult"),
      );
      const pick = (n: number) =>
        new Set(Array.from({ length: n }, () => addDays(MONDAY, next(20) - 10)));
      const over = {
        today,
        tests,
        availability: {
          weekdays: [1, 2, 3, 4, 5, 6, 7].filter(() => next(3) > 0).concat(1),
          minutes: [10, 15, 20, 25][next(4)],
          busyDaysOff: next(2) === 0,
        },
        busyDays: pick(4),
        holidays: pick(2),
        skipped: pick(3),
        extra: pick(1),
      };
      const plan = planned(over);
      sane(plan, over);
      for (const d of plan.filter((x) => x.kind !== "test_day")) {
        expect(over.skipped.has(d.day)).toBe(false);
        if (over.extra.has(d.day)) continue;
        expect(over.holidays.has(d.day)).toBe(false);
        expect(over.availability.weekdays).toContain(weekdayOf(d.day));
        expect(over.availability.busyDaysOff && over.busyDays.has(d.day)).toBe(false);
      }
    }
  });
});

describe("books, stories, plays and poems (#176, step 6)", () => {
  const book = (id: string, evidence: Evidence = "new") => ({
    id,
    title: id,
    practise: false,
    evidence,
    lastPractised: null,
    work: { kind: "novel", title: id, range: "all", from: null, to: null } as const,
  });
  const reading = (plan: PlanDay[], code: string) =>
    of(plan, code)
      .filter((d) => d.kind === "study")
      .flatMap((d) => d.topics.filter((t) => t.work).map((t) => t.id));

  it("every work gets a turn, in the family's own minutes, and none pushes the topics out", () => {
    const eng = { ...paper("ENG", addDays(MONDAY, 1)), works: [book("w1"), book("w2")] };
    const tests = [eng, paper("MATH", addDays(MONDAY, 3))];
    const plan = planned({ tests });
    sane(plan);
    expect(new Set(reading(plan, "ENG"))).toEqual(new Set(["w1", "w2"]));
    const studied = of(plan, "ENG").flatMap((d) => d.topics.filter((t) => !t.work));
    expect(new Set(studied.map((t) => t.id)).size).toBe(3);
    expect(of(plan, "MATH").length).toBeGreaterThan(0);
  });

  it("only a book: days to read, and no practice in its place", () => {
    const eng = { ...paper("ENG", addDays(MONDAY, 1), 0), works: [book("w1")] };
    const plan = planned({ tests: [eng] });
    sane(plan);
    expect(reading(plan, "ENG").length).toBeGreaterThan(0);
    expect(plan.flatMap((d) => d.topics).every((t) => t.work && !t.practise)).toBe(true);
  });
});
