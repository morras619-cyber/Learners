/** Parent Dashboard V1.0 (#67): the arranging rules, on made-up accounts and without a database. */
import { describe, expect, it } from "vitest";
import type { Answer, FinishedTest, Group, ParentProgress } from "@/dashboard/parent-progress";
import type { ParentWeek } from "@/dashboard/parent-week";
import { progressWords } from "@/app/account/children/[childId]/progress/progress-words";
import { dashboardWords, dayText } from "@/i18n/parent/dashboard-v1";
import { latestEvents } from "./latest-events";
import { dashboardView, finishedView, type CalendarTest } from "./view";

const NOW = new Date("2027-03-03T10:00:00Z");
const answer = (x: Partial<Answer> = {}) =>
  ({ own: true, correct: true, again: false, withdrawn: false, ...x }) as Answer;
const item = (id: string, group: Group, x: object = {}) => ({
  id,
  title: `Topic ${id}`,
  group,
  answers: [answer()],
  ...x,
});

function week(o: { language?: "en" | "af"; p?: object; w?: object } = {}): ParentWeek {
  const p = {
    language: o.language ?? "en",
    child: { id: "c1", nickname: "Neo", grade: 4, avatarKey: "lion" },
    showsDraft: true,
    subjects: [],
    improved: [],
    lessons: [],
    journeys: [],
    tests: [],
    finished: [],
    next: { kind: "nothing" },
    youCan: { kind: "nothing" },
    alsoAsked: [],
    checkups: [],
    activity: null,
    helpLessons: 7,
    recounted: false,
    facts: null,
    ...o.p,
  } as unknown as ParentProgress;
  return {
    p,
    kind: "week",
    from: "2027-03-01",
    to: "2027-03-07",
    helpLessons: 2,
    opened: 1,
    work: {
      bars: [
        { from: "2027-03-01", alone: 5, helped: 3, ahead: false },
        { from: "2027-03-04", alone: 0, helped: 0, ahead: true },
      ],
    },
    ...o.w,
  } as unknown as ParentWeek;
}
const view = (w: ParentWeek, tests: CalendarTest[] | null = []) =>
  dashboardView(w, {
    now: NOW,
    family: [w.p.child],
    tests,
    months: { from: "2027-03", to: "2027-08" },
  });
const subject = (code: string, items: object[]) => ({ code, name: code, items });

describe("what is known of a topic", () => {
  it("keeps the app's own group, and never makes one from the counts", () => {
    const v = view(
      week({
        p: {
          subjects: [
            subject("MATH", [
              item("a", "unknown", { answers: Array.from({ length: 20 }, () => answer()) }),
              item("b", "alone", { answers: [answer({ correct: false })] }),
            ]),
          ],
        },
      }),
    );
    expect(v.subjects[0].topics.map((t) => [t.group, t.own])).toEqual([
      ["unknown", { right: 20, of: 20 }],
      ["alone", { right: 0, of: 1 }],
    ]);
  });

  it("counts help apart, and neither a repeat nor a withdrawn answer", () => {
    const answers = [
      answer(),
      answer({ correct: false }),
      answer({ own: false }),
      answer({ again: true }),
      answer({ own: false, again: true }),
      answer({ withdrawn: true, correct: false }),
    ];
    const [t] = view(
      week({ p: { subjects: [subject("MATH", [item("a", "learning", { answers })])] } }),
    ).subjects[0].topics;
    expect(t.own).toEqual({ right: 1, of: 2 });
    expect(t.helped).toBe(1);
  });

  it("says how many answers are counted nowhere, for the topic and for the week", () => {
    const answers = [
      answer(),
      answer({ withdrawn: true }),
      answer({ withdrawn: true, again: true }),
    ];
    const v = view(
      week({
        p: { recounted: true, subjects: [subject("MATH", [item("a", "learning", { answers })])] },
        w: {
          work: { bars: [{ from: "2027-03-01", alone: 1, helped: 0, ahead: false, leftOut: 2 }] },
        },
      }),
    );
    expect(v.subjects[0].topics[0].leftOut).toContain("1 answer is not counted here");
    expect(v.week.leftOut).toContain("2 answers are not counted here");
    expect(v.recounted?.title).toBe("Why some numbers are lower now");
    expect([view(week()).week.leftOut, view(week()).recounted]).toEqual([null, null]);
  });

  it("'remembered' is claimed for neither of two skills with one name", () => {
    const improved = [{ level: "remembers_it", subject: "MATH", title: "Same", day: "2027-02-20" }];
    const items = ["a", "b"].map((id) => item(id, "alone", { title: "Same" }));
    const v = view(week({ p: { improved, subjects: [subject("MATH", items)] } }));
    expect(v.subjects[0].topics.map((t) => t.rememberedOn)).toEqual([null, null]);
  });

  it("nothing practised is not said to a child who did a practice test only", () => {
    const at = new Date("2027-03-01T09:00:00Z");
    const only = { subject: "MATH", at, marks: 9, of: 20, waiting: 0, metBefore: 0, byParent: 0 };
    const said = view(week({ p: { tests: [only] } })).answer.text;
    expect(said).toBe(progressWords("en").noItems);
    expect(view(week()).answer.text).toBe(progressWords("en").nothingYet("Neo"));
  });

  it("'remembered' stands only while no later check went poorly, in its own subject", () => {
    const improved = [
      { level: "remembers_it", subject: "MATH", title: "Topic a", day: "2027-02-20" },
    ];
    const of = (x: object) =>
      view(
        week({
          p: {
            improved,
            subjects: [
              subject("MATH", [item("a", "alone", x)]),
              subject("NST", [item("n", "alone", { title: "Topic a" })]),
            ],
          },
        }),
      ).subjects.map((s) => s.topics[0].rememberedOn);
    expect(of({})).toEqual(["2027-02-20", null]);
    expect(of({ notYetLater: "2027-03-01" })).toEqual([null, null]);
  });

  it("leaves out a subject with nothing answered, instead of showing zeros", () => {
    expect(view(week({ p: { subjects: [subject("NST", [])] } })).subjects).toEqual([]);
  });
});

it("a line of understanding is withheld and never drawn from practice", () => {
  const v = view(week({ p: { subjects: [subject("MATH", [item("a", "alone")])] } }));
  expect(v.understanding).toEqual({ state: "withheld", reason: "no_comparable_checks" });
});

it("opened help is counted so far, and a day ahead is not a zero", () => {
  const v = view(week());
  expect(v.helpOpened).toBe(7);
  expect(v.week.days.map((d) => d.ahead)).toEqual([false, true]);
});

describe("tests", () => {
  const test1: CalendarTest = {
    id: "e1",
    kind: "test",
    day: "2027-03-10",
    title: "Maths test",
    subject: { code: "MATH", name: "Mathematics" },
    topics: [
      { id: "t1", title: "Fractions" },
      { id: "t2", title: "Fractions" },
    ],
  };

  it("a chosen topic stands as it is: skill by skill, or 'we don't know yet'", () => {
    const p = {
      subjects: [
        subject("MATH", [
          item("s1", "alone", { topicId: "t1" }),
          item("s2", "needs", { topicId: "t1" }),
        ]),
      ],
    };
    // Two topics with the same name are two topics: they are matched by id, not by name.
    expect(view(week({ p }), [test1]).tests![0].scope).toEqual([
      {
        id: "s1",
        title: "Topic s1",
        named: "Topic s1",
        group: "alone",
        label: "Can do alone",
        part: true,
      },
      {
        id: "s2",
        title: "Topic s2",
        named: "Topic s2",
        group: "needs",
        label: "Needs more teaching",
        part: true,
      },
      { id: "t2", title: "Fractions", group: "unknown" },
    ]);
  });

  it("one skill shown alone is part of a topic; the topic itself is the whole of it", () => {
    const scope = (items: object[]) =>
      view(week({ p: { subjects: [subject("MATH", items)] } }), [
        { ...test1, topics: [{ id: "t1", title: "Fractions" }] },
      ]).tests![0].scope.map((x) => !!x.part);
    expect(scope([item("s1", "alone", { topicId: "t1" })])).toEqual([true]);
    expect(scope([item("t1", "alone")])).toEqual([false]);
    expect(scope([item("t1", "alone"), item("s1", "alone", { topicId: "t1" })])).toEqual([
      false,
      false,
    ]);
  });

  it("the latest practice test of the same subject keeps its own marks", () => {
    const at = (d: string) => new Date(`${d}T09:00:00Z`);
    const done = (subject: string, day: string, marks: number) => ({
      subject,
      at: at(day),
      marks,
      of: 20,
      waiting: 3,
      metBefore: 1,
      byParent: 2,
    });
    const p = {
      tests: [
        done("MATH", "2027-02-01", 5),
        done("MATH", "2027-02-20", 9),
        done("NST", "2027-03-01", 20),
      ],
    };
    expect(view(week({ p }), [test1]).tests![0].practice).toEqual({
      day: "2027-02-20",
      marks: 9,
      of: 20,
      waiting: 3,
      metBefore: 1,
      byParent: 2,
    });
    expect(view(week({ p }), [{ ...test1, subject: null }]).tests![0].practice).toBeNull();
  });

  it("'could not be read' stays apart from 'no tests'", () => {
    expect(view(week(), null).tests).toBeNull();
    expect(view(week(), []).tests).toEqual([]);
  });
});

it("the line of help shows the latest things that happened, in order, then what is under way", () => {
  const lesson = (n: number) => ({
    subject: "MATH",
    title: `Lesson ${n}`,
    record: { taughtAt: new Date(`2027-02-${10 + n}T09:00:00Z`), verdict: "too_early" },
  });
  const v = view(
    week({
      p: {
        lessons: [6, 2, 4, 1, 5, 3].map(lesson),
        improved: [{ level: "can_do_alone", subject: "MATH", title: "Topic x", day: "2027-02-28" }],
        journeys: [
          { subject: "MATH", title: "Open one", status: "Under way", open: true },
          { subject: "MATH", title: "Closed one", status: "Done", open: false },
        ],
      },
    }),
  );
  // Every event is kept, so that a week or a subject misses none of its own.
  expect(v.events).toHaveLength(9);
  expect(latestEvents(v.events).map((e) => e.title)).toEqual([
    ...[3, 4, 5, 6].map((n) => `Lesson ${n}`),
    "Topic x",
    "Open one",
  ]);
  expect(v.events.find((e) => e.title === "Closed one")).toMatchObject({
    kind: "finished",
    day: null,
  });
  expect(latestEvents(v.events, "NST")).toEqual([]);
});

it("a subject keeps its own older events beside newer ones of another, finished teaching too", () => {
  const lesson = (subject: string, n: number) => ({
    subject,
    title: `Topic ${subject.toLowerCase()} ${n}`,
    record: { taughtAt: new Date(`2027-02-${10 + n}T09:00:00Z`), verdict: "too_early" },
  });
  const v = view(
    week({
      p: {
        lessons: [lesson("NST", 1), ...[2, 3, 4, 5, 6, 7].map((n) => lesson("MATH", n))],
        journeys: [{ subject: "NST", title: "Closed one", status: "Done", open: false }],
      },
    }),
  );
  expect(latestEvents(v.events, "NST").map((e) => e.title)).toEqual(["Closed one", "Topic nst 1"]);
});

it("both languages have every word, and none of the words a parent must not be told", () => {
  const flat = (x: unknown): string[] =>
    typeof x === "string"
      ? [x]
      : typeof x === "function"
        ? [String(x(...([2, 3, 4] as unknown[])))]
        : x && typeof x === "object"
          ? Object.values(x).flatMap(flat)
          : [];
  const [en, af] = (["en", "af"] as const).map((l) => flat(dashboardWords(l)));
  expect(af).toHaveLength(en.length);
  for (const text of [...en, ...af])
    expect(text).not.toMatch(/%|master|proven|diagnos|struggl|because of|bemeester|bewys|sukkel/i);
  expect(dayText("2027-03-03", "en", "long")).not.toBe(dayText("2027-03-03", "af", "long"));
});

describe("the finished tests, as the parent reads them (#176)", () => {
  const test: FinishedTest = {
    id: "t",
    kind: "test",
    subject: "AFRFAL",
    subjectName: "Afrikaans",
    paper: null,
    calendarTitle: null,
    at: new Date("2027-03-02T13:00:00Z"),
    marks: 17,
    of: 20,
    waiting: 0,
    tally: { right: 17, wrong: 3, partly: 0, waiting: 0, none: 0 },
    metBefore: 0,
    byParent: 0,
    topics: ["Reading"],
    terms: [],
  };
  const says = (x: Partial<FinishedTest>, language: "en" | "af" = "en") => {
    const v = finishedView({ ...test, ...x }, language, "2027-03-04");
    return [v.title, v.result, v.notes];
  };

  it("a final mark, in both languages, with what it was about", () => {
    expect(says({})).toEqual(["Practice test", "Afrikaans · 17 of 20 marks", "About: Reading."]);
    expect(says({}, "af")).toEqual(["Oefentoets", "Afrikaans · 17 uit 20 punte", "Oor: Reading."]);
  });
  it("the row's parts, and the calendar's own title in the parent's language", () => {
    const x = { ...test, calendarTitle: "Maths test" };
    const [en, af] = (["en", "af"] as const).map((l) => finishedView(x, l, "2027-03-04"));
    expect([en.title, en.about, en.mark]).toEqual([
      "Practice test for: Maths test",
      "Afrikaans · 2 Mar",
      "17 of 20 marks",
    ]);
    expect([af.title, af.about, af.mark]).toEqual([
      "Oefentoets vir: Wiskundetoets",
      "Afrikaans · 2 Mrt",
      "17 uit 20 punte",
    ]);
    expect(af.tally).toEqual(test.tally);
    // What a parent typed stays as it was typed.
    expect(finishedView({ ...test, calendarTitle: "Ouma's test" }, "af", "2027-03-04").title).toBe(
      "Oefentoets vir: Ouma's test",
    );
    // The short check gives no mark here, so no ticks and crosses either.
    const check = finishedView({ ...test, kind: "check" }, "af", "2027-03-04");
    expect([check.mark, check.tally]).toEqual([null, null]);
  });
  it("a mark is never final while an answer waits", () => {
    expect(says({ marks: 3, of: 5, waiting: 2 })).toEqual([
      "Practice test",
      "Afrikaans · 3 of 5 marks so far",
      "About: Reading. 2 answers still wait for you.",
    ]);
    expect(says({ marks: 0, of: 0, waiting: 1 })[1]).toBe("Afrikaans · No marks yet");
  });
  it("met before and marked by a parent are said beside the mark", () => {
    expect(says({ metBefore: 2, byParent: 4, topics: [] })[2]).toBe(
      "2 questions were not new. A parent marked answers worth 4 of these 20 marks.",
    );
  });
  it("a short check gives no mark, and says what it is", () => {
    const check = says({ kind: "check", metBefore: 1, byParent: 1 });
    expect(check).toEqual([
      "Where are we? check, to see where to start",
      "Afrikaans",
      "About: Reading.",
    ]);
  });
  it("an exam tells its terms, many topics are counted, and another year is named", () => {
    const paper = { term: 2, controlled: false };
    expect(says({ kind: "exam", paper, terms: [1, 2] })[2]).toBe(
      "Questions from the work of Terms 1 and 2.",
    );
    expect(says({ topics: ["A", "B", "C", "D"] })[2]).toBe("About: A; B and 2 more.");
    expect(says({ at: new Date("2026-03-02T13:00:00Z") })[1]).toMatch(/ · 2026$/);
  });
  it("Grades 1 to 3 are not told that a practice test is still to come", () => {
    const none = (grade: number) =>
      view(week({ p: { child: { id: "c1", nickname: "Neo", grade, avatarKey: "lion" } } }))
        .finishedNone;
    expect(none(5)).toBe("No practice test finished yet.");
    expect(none(2)).toMatch(/gets no practice tests/);
  });
});
