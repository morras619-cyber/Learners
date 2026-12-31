/** Parent Dashboard V1.0 (#83): the arranging rules, on made-up accounts and without a database. */
import { describe, expect, it } from "vitest";
import type { Answer, Group, ParentProgress } from "@/dashboard/parent-progress";
import type { ParentWeek } from "@/dashboard/parent-week";
import { dashboardWords, dayText } from "@/i18n/parent/dashboard-v1";
import { dashboardView, EVENTS, type CalendarTest } from "./view";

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
    next: { kind: "nothing" },
    youCan: { kind: "nothing" },
    alsoAsked: [],
    checkups: [],
    activity: null,
    helpLessons: 7,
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

it("the week and 'so far' keep their own counts of opened help, and a day ahead is not a zero", () => {
  const v = view(week());
  expect([v.week.helpOpened, v.helpOpened]).toEqual([2, 7]);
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
      { id: "s1", title: "Topic s1", group: "alone" },
      { id: "s2", title: "Topic s2", group: "needs" },
      { id: "t2", title: "Fractions", group: "unknown" },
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
  expect(v.events.map((e) => e.title)).toEqual([
    ...[3, 4, 5, 6].map((n) => `Lesson ${n}`),
    "Topic x",
    "Open one",
  ]);
  expect(v.events.filter((e) => e.day !== null)).toHaveLength(EVENTS);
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
