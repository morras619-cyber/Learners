/**
 * The daily mission rules (Stage 32a): every rule in docs/specs/stage-32-daily-missions.md,
 * section 2, with made-up topics.
 */
import { describe, expect, it } from "vitest";
import {
  dueAfter,
  makeMission,
  swapChoice,
  RULES,
  topicState,
  type MissionInput,
  type PlanToday,
  type TopicFact,
  type TopicRef,
} from "./plan";

/** Wednesday 10 March 2027. */
const DAY = "2027-03-10";
const ago = (n: number) =>
  new Date(Date.parse(`${DAY}T00:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);
const after = (n: number) =>
  new Date(Date.parse(`${DAY}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

const ref = (id: string, subjectCode = "MATH"): TopicRef => ({ id, subjectCode, title: id });
const fact = (
  id: string,
  state: TopicFact["state"],
  daysAgo: number,
  subjectCode = "MATH",
  keptStrong = false,
): TopicFact => ({ ...ref(id, subjectCode), state, lastPractised: ago(daysAgo), keptStrong });
const test = (
  eventId: string,
  inDays: number,
  topics: string[],
  subjectCode = "MATH",
  kind: PlanToday["kind"] = "study",
  practise = true,
): PlanToday => ({
  eventId,
  title: `${subjectCode} test`,
  testDay: after(inDays),
  kind,
  topics: topics.map((id) => ({ ...ref(id, subjectCode), practise })),
});

function input(over: Partial<MissionInput> = {}): MissionInput {
  return {
    day: DAY,
    studyDay: "study",
    minutes: 20,
    planToday: [],
    fixTopics: [],
    topics: [],
    testSubjects: [],
    inClass: [],
    nextNew: [],
    secondsPerQuestion: 60,
    practisedToday: [],
    ...over,
  };
}
const kinds = (i: MissionInput) => makeMission(i).steps.map((s) => `${s.kind}:${s.topic.id}`);

describe("topic state", () => {
  it("is still learning unless every practised objective is strong", () => {
    expect(topicState([{ level: "not_started", needsPractice: false }])).toBeNull();
    expect(
      topicState([
        { level: "strong", needsPractice: false },
        { level: "not_started", needsPractice: false },
      ]),
    ).toBe("mastered");
    expect(
      topicState([
        { level: "strong", needsPractice: false },
        { level: "building_confidence", needsPractice: false },
      ]),
    ).toBe("learning");
    expect(
      topicState([
        { level: "strong", needsPractice: false },
        { level: "getting_started", needsPractice: true },
      ]),
    ).toBe("flagged");
  });

  it("decides when revision is due: 2, 4, 14 and 30 days", () => {
    expect(dueAfter({ state: "flagged", keptStrong: false })).toBe(2);
    expect(dueAfter({ state: "learning", keptStrong: false })).toBe(4);
    expect(dueAfter({ state: "mastered", keptStrong: false })).toBe(14);
    expect(dueAfter({ state: "mastered", keptStrong: true })).toBe(30);
    const topics = [
      fact("f1", "flagged", 1),
      fact("f2", "flagged", 2),
      fact("l3", "learning", 3),
      fact("l4", "learning", 4),
      fact("m13", "mastered", 13),
      fact("m14", "mastered", 14),
      fact("k29", "mastered", 29, "MATH", true),
      fact("k30", "mastered", 30, "MATH", true),
    ];
    const ids = makeMission(input({ topics, minutes: 60 })).steps.map((s) => s.topic.id);
    expect(ids.sort()).toEqual(["f2", "k30", "l4", "m14"]);
  });
});

describe("special days", () => {
  it("a skipped day has no mission", () => {
    const m = makeMission(input({ studyDay: "skipped", topics: [fact("a", "learning", 9)] }));
    expect(m.steps).toEqual([]);
  });

  it("a test day has only the study plan's warm-up, a short round", () => {
    const m = makeMission(
      input({
        planToday: [test("e1", 0, ["a", "b"], "MATH", "test_day")],
        topics: [fact("x", "learning", 9, "NST")],
        inClass: [ref("y")],
      }),
    );
    expect(m.steps).toHaveLength(1);
    expect(m.steps[0]).toMatchObject({
      kind: "get_ready",
      topic: { id: "a" },
      size: 5,
      reason: { code: "warm_up", eventId: "e1" },
    });
    const book = test("e1", 0, ["a"], "MATH", "test_day", false);
    expect(makeMission(input({ planToday: [book] })).steps).toEqual([]);
  });

  it("another day has one short revision step, Remember before Keep it strong, or nothing", () => {
    const off = input({
      studyDay: "off",
      topics: [fact("m", "mastered", 40), fact("l", "learning", 5)],
      inClass: [ref("c")],
    });
    const m = makeMission(off);
    expect(m.steps.map((s) => `${s.kind}:${s.topic.id}:${s.size}`)).toEqual(["remember:l:5"]);
    expect(m.budget).toBe(RULES.lightMinutes);
    expect(makeMission(input({ studyDay: "off", inClass: [ref("c")] })).steps).toEqual([]);
  });

  it("an extra day gets a full mission", () => {
    const m = makeMission(
      input({ studyDay: "extra", topics: [fact("l", "learning", 5)], inClass: [ref("c")] }),
    );
    expect(m.steps.map((s) => s.kind)).toEqual(["remember", "in_class"]);
  });
});

describe("a study day without a test", () => {
  it("fills the minutes in order of importance", () => {
    const i = input({
      fixTopics: [ref("fx")],
      topics: [fact("r", "learning", 5, "NST"), fact("k", "mastered", 20)],
      inClass: [ref("c", "SS")],
      nextNew: [ref("n")],
    });
    // 6 (fix) + 5 + 5 = 16; a 10-minute round would make 26, more than 20 + 3.
    expect(kinds(i)).toEqual(["fix:fx", "remember:r", "keep_strong:k"]);
    expect(kinds({ ...i, minutes: 25 })).toEqual([
      "fix:fx",
      "remember:r",
      "keep_strong:k",
      "in_class:c",
    ]);
  });

  it("a brand-new child gets In class now or Something new", () => {
    expect(kinds(input({ inClass: [ref("c")], nextNew: [ref("n1"), ref("n2")] }))).toEqual([
      "in_class:c",
      "new:n1",
    ]);
    expect(kinds(input({ nextNew: [ref("n1")] }))).toEqual(["new:n1"]);
  });

  it("a child with nothing to practise gets no mission", () => {
    expect(makeMission(input()).steps).toEqual([]);
  });

  it("never suggests a topic twice, or one finished already today", () => {
    const i = input({
      minutes: 60,
      fixTopics: [ref("a")],
      topics: [fact("a", "flagged", 5), fact("b", "learning", 5)],
      inClass: [ref("b"), ref("c")],
      nextNew: [ref("c"), ref("d")],
      practisedToday: ["d"],
    });
    expect(kinds(i)).toEqual(["fix:a", "remember:b", "in_class:c"]);
  });

  it("only one Fix a mix-up a day", () => {
    const i = input({ minutes: 60, fixTopics: [ref("a"), ref("b")] });
    expect(kinds(i)).toEqual(["fix:a"]);
  });
});

describe("Remember and Keep it strong", () => {
  it("still learning goes to Remember, mastered to Keep it strong, never both", () => {
    const i = input({
      minutes: 60,
      topics: [fact("l", "learning", 10), fact("f", "flagged", 10), fact("m", "mastered", 20)],
    });
    const steps = makeMission(i).steps;
    expect(steps.filter((s) => s.kind === "remember").map((s) => s.topic.id)).toEqual(["f", "l"]);
    expect(steps.filter((s) => s.kind === "keep_strong").map((s) => s.topic.id)).toEqual(["m"]);
    expect(new Set(steps.map((s) => s.topic.id)).size).toBe(steps.length);
  });

  it("the most overdue comes first", () => {
    const i = input({
      minutes: 5,
      topics: [fact("a", "learning", 5), fact("b", "flagged", 9)],
    });
    expect(kinds(i)).toEqual(["remember:b"]);
  });

  it("topics on Get ready or Fix a mix-up today are left out", () => {
    const i = input({
      minutes: 60,
      planToday: [test("e1", 5, ["g"])],
      testSubjects: ["MATH"],
      fixTopics: [ref("fx")],
      topics: [fact("g", "learning", 9), fact("fx", "flagged", 9), fact("r", "learning", 9)],
    });
    const ids = makeMission(i).steps.map((s) => `${s.kind}:${s.topic.id}`);
    expect(ids).toContain("get_ready:g");
    expect(ids).toContain("fix:fx");
    expect(ids).toContain("remember:r");
    expect(ids.filter((x) => x.endsWith(":g") || x.endsWith(":fx"))).toHaveLength(2);
  });
});

describe("tests and subject balance", () => {
  it("test work takes at most about two-thirds; another subject keeps a place", () => {
    const i = input({
      planToday: [test("e1", 5, ["t1", "t2", "t3"])],
      testSubjects: ["MATH"],
      topics: [fact("n", "learning", 6, "NST")],
      fixTopics: [ref("fx")],
    });
    const m = makeMission(i);
    expect(m.steps.map((s) => `${s.kind}:${s.topic.id}`)).toEqual([
      "get_ready:t1",
      "remember:n",
      "fix:fx",
    ]);
    expect(m.steps[1].balance).toBe(true);
    const testMinutes = m.steps
      .filter((s) => s.kind === "get_ready")
      .reduce((s, x) => s + x.minutes, 0);
    expect(testMinutes).toBeLessThanOrEqual((20 * 2) / 3 + 10); // the first round always fits
  });

  it("with more time, more test work, still within two-thirds", () => {
    const i = input({
      minutes: 30,
      planToday: [test("e1", 5, ["t1", "t2", "t3"])],
      testSubjects: ["MATH"],
      topics: [fact("n", "learning", 6, "NST")],
    });
    const m = makeMission(i);
    expect(m.steps.map((s) => s.kind)).toEqual(["get_ready", "get_ready", "remember"]);
    const testMinutes = m.steps
      .filter((s) => s.kind === "get_ready")
      .reduce((s, x) => s + x.minutes, 0);
    expect(testMinutes).toBeLessThanOrEqual(30 * RULES.testShare);
  });

  it("two tests share Get ready, nearest first, at most 2 per test", () => {
    const i = input({
      minutes: 60,
      planToday: [test("far", 6, ["n1", "n2"], "NST"), test("near", 3, ["m1", "m2", "m3"])],
      testSubjects: ["MATH", "NST"],
    });
    expect(kinds(i)).toEqual(["get_ready:m1", "get_ready:n1", "get_ready:m2", "get_ready:n2"]);
    const one = input({ minutes: 90, planToday: [test("e", 3, ["a", "b", "c", "d"])] });
    expect(makeMission(one).steps.filter((s) => s.kind === "get_ready")).toHaveLength(2);
  });

  it("three tests: the other subject is the one practised least recently", () => {
    const i = input({
      minutes: 30,
      planToday: [test("m", 2, ["m1"]), test("n", 4, ["n1"], "NST"), test("e", 6, ["e1"], "ENG")],
      testSubjects: ["MATH", "NST", "ENG"],
      topics: [fact("ss", "learning", 6, "SS"), fact("ls", "learning", 9, "LS")],
    });
    const m = makeMission(i);
    expect(m.steps.map((s) => `${s.kind}:${s.topic.id}`)).toEqual([
      "get_ready:m1",
      "get_ready:n1",
      "remember:ls",
      "remember:ss",
    ]);
    expect(m.steps.find((s) => s.balance)?.topic.id).toBe("ls");
  });

  it("the balance step takes turns: once one subject is practised, the other comes next", () => {
    const base = {
      planToday: [test("e1", 5, ["t1"])],
      testSubjects: ["MATH"],
      minutes: 15,
    };
    const day1 = input({
      ...base,
      topics: [fact("ss", "learning", 5, "SS"), fact("ls", "learning", 6, "LS")],
    });
    expect(makeMission(day1).steps.find((s) => s.balance)?.topic.id).toBe("ls");
    // The next study day: Life Skills was practised yesterday, Social Sciences was not.
    const day2 = input({
      ...base,
      topics: [fact("ss", "learning", 6, "SS"), fact("ls", "learning", 1, "LS")],
    });
    const balanced = makeMission(day2).steps.find((s) => s.balance);
    expect(balanced?.topic.id).toBe("ss");
  });

  it("school-book topics from the study plan become Book revision", () => {
    const i = input({ planToday: [test("e1", 5, ["b1"], "LS", "study", false)] });
    expect(makeMission(i).steps[0]).toMatchObject({ kind: "book", size: null, minutes: 10 });
  });

  it("not the same subject twice in a row, where there is a choice", () => {
    const i = input({
      minutes: 15,
      topics: [
        fact("m1", "learning", 9),
        fact("m2", "learning", 8),
        fact("n", "learning", 5, "NST"),
      ],
    });
    expect(kinds(i)).toEqual(["remember:m1", "remember:n", "remember:m2"]);
  });
});

describe("time and pace", () => {
  const busy = (minutes: number, secondsPerQuestion: number, withTest = false) =>
    input({
      minutes,
      secondsPerQuestion,
      planToday: withTest ? [test("e1", 4, ["t1", "t2"])] : [],
      testSubjects: withTest ? ["MATH"] : [],
      fixTopics: [ref("fx", "NST")],
      topics: [
        fact("r1", "learning", 5, "NST"),
        fact("r2", "flagged", 4, "SS"),
        fact("k1", "mastered", 20, "ENG"),
      ],
      inClass: [ref("c", "MATH")],
      nextNew: [ref("n", "MATH")],
    });

  for (const minutes of [5, 10, 15, 20, 25]) {
    for (const [pace, spq] of [
      ["fast", 30],
      ["average", 60],
      ["slow", 120],
    ] as const) {
      for (const withTest of [false, true]) {
        it(`${minutes} minutes, a ${pace} child${withTest ? ", a test coming up" : ""}`, () => {
          const m = makeMission(busy(minutes, spq, withTest));
          expect(m.steps.length).toBeGreaterThanOrEqual(1);
          expect(m.steps.length).toBeLessThanOrEqual(RULES.maxSteps);
          // Over by at most 3 minutes, unless the one step there is cannot be smaller.
          if (m.steps.length > 1) expect(m.minutes).toBeLessThanOrEqual(minutes + 3);
          expect(new Set(m.steps.map((s) => s.topic.id)).size).toBe(m.steps.length);
        });
      }
    }
  }

  it("a faster child gets more in the same time", () => {
    expect(makeMission(busy(20, 30)).steps.length).toBeGreaterThan(
      makeMission(busy(20, 120)).steps.length,
    );
  });

  it("sizes rounds from the child's pace", () => {
    const m = makeMission(input({ secondsPerQuestion: 90, inClass: [ref("c")] }));
    expect(m.steps[0]).toMatchObject({ size: 10, minutes: 15 });
  });

  it("keeps words as they are (an Afrikaans child sees Afrikaans topic names)", () => {
    const af = { id: "t", subjectCode: "MATH", title: "Heelgetalle: deling" };
    expect(makeMission(input({ inClass: [af] })).steps[0].topic.title).toBe("Heelgetalle: deling");
  });
});

describe("school holidays and 'in class now' in every subject (CRA5E.3 follow-up)", () => {
  // During holidays the school calendar offers nothing new (nextNew is empty). A parent may still
  // mark a topic in class for every subject; the adventure must still have steps and swaps.
  const subjects = ["AFRFAL", "ENGHL", "LS", "MATH", "NST", "SSG", "SSH"];
  const holiday = input({ inClass: subjects.map((s) => ref(`class-${s}`, s)), nextNew: [] });

  it("a new child with a class topic in all seven subjects gets a mission with steps", () => {
    const m = makeMission(holiday);
    expect(m.steps.length).toBeGreaterThan(0);
    expect(m.steps.length).toBeLessThanOrEqual(RULES.maxSteps);
    expect(m.steps.every((s) => s.kind === "in_class")).toBe(true);
    expect(new Set(m.steps.map((s) => s.topic.id)).size).toBe(m.steps.length);
  });

  it("the class topics left over are offered by 'Something else'", () => {
    const m = makeMission(holiday);
    const swap = swapChoice(holiday, m.steps[0], new Set(m.steps.map((s) => s.topic.id)));
    expect(swap?.kind).toBe("in_class");
    expect(m.steps.map((s) => s.topic.id)).not.toContain(swap?.topic.id);
  });

  it("revision that is due comes before class topics, and nothing new is invented", () => {
    const m = makeMission({ ...holiday, topics: [fact("old-fractions", "learning", 6)] });
    expect(m.steps[0]).toMatchObject({ kind: "remember", topic: { id: "old-fractions" } });
    expect(m.steps.some((s) => s.kind === "new")).toBe(false);
  });
});
