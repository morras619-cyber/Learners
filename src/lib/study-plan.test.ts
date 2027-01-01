import { describe, expect, it } from "vitest";
import {
  DEFAULT_AVAILABILITY,
  makePlan,
  roundsFor,
  shareTopics,
  type Evidence,
  type PlanInput,
  type PlanTest,
  type PlanTopic,
} from "./study-plan";

const topic = (id: string, evidence: Evidence = "new", practise = true): PlanTopic => ({
  id,
  title: id,
  practise,
  evidence,
  lastPractised: null,
});
const test = (eventId: string, day: string, topics: PlanTopic[]): PlanTest => ({
  eventId,
  title: eventId,
  kind: "test",
  day,
  subject: { code: "MATH", name: "Mathematics" },
  topics,
});
/** Monday 1 March 2027. */
const base = (over: Partial<PlanInput> = {}): PlanInput => ({
  today: "2027-03-01",
  tests: [],
  availability: DEFAULT_AVAILABILITY,
  busyDays: new Set(),
  skipped: new Set(),
  extra: new Set(),
  ...over,
});
const days = (plan: ReturnType<typeof makePlan>, kind?: string) =>
  plan.filter((d) => !kind || d.kind === kind).map((d) => d.day);

describe("study days", () => {
  it("uses Monday to Thursday up to the day before the test, the review two days before", () => {
    const plan = makePlan(base({ tests: [test("t", "2027-03-12", [topic("a"), topic("b")])] }));
    expect(days(plan, "study")).toEqual([
      "2027-03-01",
      "2027-03-02",
      "2027-03-03",
      "2027-03-04",
      "2027-03-08",
      "2027-03-09",
      "2027-03-11",
    ]);
    // Stage 47: the dress rehearsal leaves a day to work on what it shows.
    expect(days(plan, "review")).toEqual(["2027-03-10"]);
    expect(days(plan, "test_day")).toEqual(["2027-03-12"]);
    expect(plan.find((d) => d.kind === "review")!.topics.map((t) => t.id)).toEqual(["a", "b"]);
  });

  it("starts at most 3 weeks before the test", () => {
    const plan = makePlan(base({ tests: [test("t", "2027-05-07", [topic("a")])] }));
    expect(days(plan)[0]).toBe("2027-04-19"); // a Monday, 18 days before
  });

  it("leaves out busy, skipped days and adds extra days", () => {
    const plan = makePlan(
      base({
        tests: [test("t", "2027-03-05", [topic("a")])],
        busyDays: new Set(["2027-03-02"]),
        skipped: new Set(["2027-03-03"]),
        extra: new Set(["2027-03-02"]), // an extra day wins over sport on that day
      }),
    );
    expect(days(plan, "study")).toEqual(["2027-03-01", "2027-03-04"]);
    expect(days(plan, "review")).toEqual(["2027-03-02"]);
  });

  it("uses busy days when the parent says they are fine", () => {
    const plan = makePlan(
      base({
        tests: [test("t", "2027-03-03", [topic("a")])],
        availability: { ...DEFAULT_AVAILABILITY, busyDaysOff: false },
        busyDays: new Set(["2027-03-01"]),
      }),
    );
    expect(days(plan, "study")).toEqual(["2027-03-01"]);
  });

  it("makes no plan for a test without topics or one in the past", () => {
    expect(makePlan(base({ tests: [test("t", "2027-03-10", [])] }))).toEqual([]);
    expect(makePlan(base({ tests: [test("t", "2027-02-26", [topic("a")])] }))).toEqual([]);
  });

  it("on the test day offers only a warm-up on the best-known topic with questions", () => {
    const plan = makePlan(
      base({
        today: "2027-03-05",
        tests: [test("t", "2027-03-05", [topic("a", "difficult"), topic("b", "strong")])],
      }),
    );
    expect(plan).toHaveLength(1);
    expect(plan[0]).toMatchObject({ kind: "test_day", topics: [{ id: "b" }] });
  });
});

describe("topics", () => {
  it("gives a topic with a real difficulty most time and a strong topic a refresher", () => {
    const sessions = shareTopics(
      [topic("hard", "difficult"), topic("new", "new"), topic("ok", "strong")],
      12,
    );
    const count = (id: string) => sessions.filter((s) => s[0].id === id).length;
    expect(count("hard")).toBe(6);
    expect(count("new")).toBe(4);
    expect(count("ok")).toBe(2);
    // never the same topic two days running when another is left
    for (let i = 1; i < sessions.length; i++) {
      const sameAgain = sessions[i][0].id === sessions[i - 1][0].id;
      if (sameAgain)
        expect(sessions.slice(i).every((s) => s[0].id === sessions[i][0].id)).toBe(true);
    }
  });

  it("puts two topics in a session when there are more topics than days", () => {
    const sessions = shareTopics([topic("a"), topic("b"), topic("c"), topic("d"), topic("e")], 2);
    expect(sessions.map((s) => s.map((t) => t.id))).toEqual([
      ["a", "b"],
      ["c", "d"],
    ]);
  });

  it("gives every day a session when there are a few more topics than days", () => {
    const sessions = shareTopics([topic("a"), topic("b"), topic("c"), topic("d"), topic("e")], 4);
    expect(sessions.map((s) => s.map((t) => t.id))).toEqual([["a", "b"], ["c"], ["d"], ["e"]]);
    for (let n = 2; n <= 12; n++)
      for (let days = 1; days < n; days++) {
        const topics = Array.from({ length: n }, (_, i) => topic(`t${i}`));
        const out = shareTopics(topics, days);
        expect(out).toHaveLength(days);
        expect(out.every((s) => s.length >= 1 && s.length <= 2)).toBe(true);
      }
  });

  it("puts the most needed and least recently practised first", () => {
    const old = { ...topic("old", "in_progress"), lastPractised: "2027-01-01" };
    const recent = { ...topic("recent", "in_progress"), lastPractised: "2027-02-28" };
    const plan = makePlan(base({ tests: [test("t", "2027-03-05", [recent, old])] }));
    expect(plan[0].topics[0].id).toBe("old");
  });

  it("keeps topics with no practice questions, for revising from the book", () => {
    const plan = makePlan(
      base({ tests: [test("t", "2027-03-03", [topic("book", "new", false)])] }),
    );
    expect(plan[0]).toMatchObject({ kind: "study", topics: [{ id: "book", practise: false }] });
    expect(plan.find((d) => d.kind === "test_day")!.topics).toEqual([]);
  });
});

describe("two tests close together", () => {
  it("share the days: each gets study days and its own review, one session a day", () => {
    const plan = makePlan(
      base({
        tests: [
          test("maths", "2027-03-12", [topic("m1"), topic("m2")]),
          test("science", "2027-03-15", [topic("s1"), topic("s2")]),
        ],
      }),
    );
    const sessionDays = plan.filter((d) => d.kind !== "test_day").map((d) => d.day);
    expect(new Set(sessionDays).size).toBe(sessionDays.length); // never two in a day
    for (const id of ["maths", "science"]) {
      expect(
        plan.filter((d) => d.test.eventId === id && d.kind === "study").length,
      ).toBeGreaterThan(1);
      expect(plan.filter((d) => d.test.eventId === id && d.kind === "review")).toHaveLength(1);
    }
    // Maths days are all before the maths test.
    expect(
      plan
        .filter((d) => d.test.eventId === "maths" && d.kind !== "test_day")
        .every((d) => d.day < "2027-03-12"),
    ).toBe(true);
  });

  it("a missed day does not pile up: tomorrow's plan simply has fewer days", () => {
    const tests = [test("t", "2027-03-12", [topic("a"), topic("b"), topic("c")])];
    const monday = makePlan(base({ tests }));
    const tuesday = makePlan(base({ tests, today: "2027-03-02" }));
    expect(days(tuesday, "study").length).toBe(days(monday, "study").length - 1);
    expect(tuesday.every((d) => d.kind === "test_day" || d.topics.length <= 3)).toBe(true);
    expect(tuesday.filter((d) => d.kind === "study").every((d) => d.topics.length === 1)).toBe(
      true,
    );
  });
});

describe("missed sessions (LE5.13): replanned, never piled up", () => {
  const TOPICS = ["a", "b", "c", "d", "e"].map((id) => topic(id));
  const at = (today: string, tests: PlanTest[]) => makePlan(base({ today, tests }));
  const plus = (day: string, n: number) =>
    new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

  it("a child who misses every single day never gets more in a day, a later test or two together", () => {
    // 1 to 5 topics, one test or two close together, from the first day to the last.
    for (let n = 1; n <= 5; n++)
      for (const two of [false, true]) {
        const tests = [
          test("t", "2027-03-19", TOPICS.slice(0, n)),
          ...(two ? [test("u", "2027-03-22", [topic("x"), topic("y")])] : []),
        ];
        let before: ReturnType<typeof makePlan> | null = null;
        for (let today = "2027-03-01"; today <= "2027-03-22"; today = plus(today, 1)) {
          const plan = at(today, tests);
          const sessions = plan.filter((d) => d.kind !== "test_day");
          const where = `${n} topics, two=${two}, ${today}`;
          // Nothing left over from an earlier day.
          expect(
            plan.every((d) => d.day >= today),
            where,
          ).toBe(true);
          // One session a day, at most two topics in it (the session's length never changes).
          expect(new Set(sessions.map((d) => d.day)).size, where).toBe(sessions.length);
          expect(
            sessions.every((d) => d.kind === "review" || d.topics.length <= 2),
            where,
          ).toBe(true);
          if (before) {
            // Missing yesterday never adds a session: the days that were free stay the most.
            const left = before.filter((d) => d.kind !== "test_day" && d.day >= today).length;
            expect(sessions.length, where).toBeLessThanOrEqual(left);
          }
          before = plan;
        }
      }
  });

  it("the go-over day still comes when the usual one was missed", () => {
    const tests = [test("t", "2027-03-05", [topic("a"), topic("b")])];
    expect(days(at("2027-03-01", tests), "review")).toEqual(["2027-03-03"]);
    const late = at("2027-03-04", tests);
    expect(days(late, "review")).toEqual(["2027-03-04"]);
    expect(late.find((d) => d.kind === "review")!.topics.map((t) => t.id)).toEqual(["a", "b"]);
  });

  it("too few days left: the topics that need it most first, never everything squeezed in", () => {
    const tests = [
      test("t", "2027-03-05", [
        topic("s", "strong"),
        topic("h", "difficult"),
        topic("n"),
        topic("p", "in_progress"),
        topic("q", "strong"),
      ]),
    ];
    const plan = at("2027-03-03", tests);
    const study = plan.filter((d) => d.kind === "study");
    expect(study).toHaveLength(1);
    expect(study[0].topics.map((t) => t.id)).toEqual(["h", "n"]);
  });
});

describe("a topic the Educational Brain holds (planner decision 1, #38)", () => {
  const held = { ...topic("h", "difficult"), held: true };
  it("is in no session, review or warm-up; the others keep the days", () => {
    const plan = makePlan(base({ tests: [test("t", "2027-03-12", [held, topic("a")])] }));
    expect(plan.flatMap((d) => d.topics.map((t) => t.id))).not.toContain("h");
    expect(days(plan, "study").length).toBeGreaterThan(0);
  });
  it("on its own leaves no plan at all, so nothing is asked of the child", () => {
    expect(makePlan(base({ tests: [test("t", "2027-03-12", [held])] }))).toEqual([]);
  });
});

describe("session length", () => {
  it("is counted in practice rounds of about 10 minutes", () => {
    expect([10, 15, 20, 25].map(roundsFor)).toEqual([1, 1, 2, 2]);
  });
});

describe("Stage 47: the dress rehearsal and the Where are we? check", () => {
  it("puts the dress rehearsal two days before the test, or the last day when it is close", () => {
    const far = makePlan(base({ tests: [test("t", "2027-03-05", [topic("a")])] }));
    expect(days(far, "review")).toEqual(["2027-03-03"]);
    // Only Monday is free before a Wednesday test: the rehearsal goes there.
    const near = makePlan(base({ tests: [test("t", "2027-03-03", [topic("a")])] }));
    expect(days(near, "review")).toEqual(["2027-03-02"]);
  });

  it("gives a topic that went poorly in the check more days and puts it first", () => {
    const plan = makePlan(
      base({
        tests: [
          test("t", "2027-03-19", [topic("a"), { ...topic("b"), checkLow: true }, topic("c")]),
        ],
      }),
    );
    const study = plan.filter((d) => d.kind === "study").flatMap((d) => d.topics.map((t) => t.id));
    const count = (id: string) => study.filter((x) => x === id).length;
    expect(study[0]).toBe("b");
    expect(count("b")).toBeGreaterThan(count("a"));
    expect(count("b")).toBeGreaterThan(count("c"));
  });

  it("practice that is still hard plans exactly as a hard topic, whatever it is called (#167)", () => {
    const planned = (b: object) =>
      makePlan(
        base({
          tests: [test("t", "2027-03-19", [topic("a"), { ...topic("b"), ...b }, topic("c")])],
        }),
      )
        .filter((d) => d.kind === "study")
        .map((d) => [d.day, d.topics.map((t) => t.id)]);
    expect(planned({ evidence: "in_progress", practiceHard: true })).toEqual(
      planned({ evidence: "difficult" }),
    );
    expect(planned({ evidence: "in_progress" })).not.toEqual(planned({ evidence: "difficult" }));
  });
});
