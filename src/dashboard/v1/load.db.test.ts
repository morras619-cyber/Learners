/**
 * Parent Dashboard V1.0 (#67), with a real database and made-up children: it says the same as the
 * parent's other pages, reads fully in both languages, and never shows another family's child.
 */
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ calendarDown: false }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/calendar", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/calendar")>();
  const childCalendar: typeof real.childCalendar = (...a) =>
    state.calendarDown ? Promise.reject(new Error("no calendar")) : real.childCalendar(...a);
  return { ...real, childCalendar };
});

import { parentProgress } from "@/dashboard/parent-progress";
import { parentWeek } from "@/dashboard/parent-week";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { loopKit } from "@/diagnosis/loop-test-kit";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { createEvent } from "@/lib/calendar";
import { ChildNotFoundError, createChild } from "@/lib/learners";
import { loadDashboard } from "./load";

const db = testDb();
/** Wednesday 3 March 2027, 12:00 in South Africa. */
const NOW = new Date("2027-03-03T10:00:00Z");
const opts = (language: "en" | "af" = "en") => ({
  language,
  allowDraftContent: true,
  teachingEngine: true,
  now: NOW,
});
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  vi.restoreAllMocks();
  state.calendarDown = false;
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

let made = 0;
const family = (nickname: string) => makeFamily(db, `pd-${++made}@example.test`, nickname);
const fractions = () =>
  db.topic.findFirstOrThrow({
    where: { code: "G6-T2-05" },
    include: { subject: { select: { code: true } } },
  });

/** Three check-ups on the three days before: wrong on equivalent fractions, right elsewhere. */
async function checkups(f: Awaited<ReturnType<typeof family>>) {
  const kit = loopKit(db, { allowDraftContent: true });
  const child = await db.learnerProfile.findUniqueOrThrow({ where: { id: f.childId } });
  const topic = await fractions();
  for (const day of ["2027-02-28", "2027-03-01", "2027-03-02"])
    await kit.checkup(child, topic.id, new Date(`${day}T13:00:00Z`), (it) =>
      it.skillCode === "FR6-EQUIV" ? "wrong" : "right",
    );
}
const addTest = async (
  f: Awaited<ReturnType<typeof family>>,
  title: string,
  topicIds: string[],
  date = "2027-03-10",
  subjectCode = "MATH",
) =>
  createEvent(
    db,
    f.parentId,
    f.childId,
    { kind: "test", date, subjectCode, title, topicIds },
    { allowDraftContent: true, now: NOW },
  );

it("says the same as the parent's other pages, in both languages", async () => {
  const f = await family("Neo");
  await checkups(f);
  const topic = await fractions();
  await addTest(f, "Maths test", [topic.id]);
  const [v, af, p, w] = await Promise.all([
    loadDashboard(db, f.parentId, f.childId, opts()),
    loadDashboard(db, f.parentId, f.childId, opts("af")),
    parentProgress(db, f.parentId, f.childId, opts()),
    parentWeek(db, f.parentId, f.childId, opts()),
  ]);
  const known = v.subjects.flatMap((s) => s.topics);
  expect(known.length).toBeGreaterThan(3);
  expect(known.map((t) => [t.id, t.group])).toEqual(
    p.subjects.flatMap((s) => s.items.map((x) => [x.id, x.group])),
  );
  // The skills of the topic stand in the test, each as it stands on the progress page.
  expect(v.tests!).toHaveLength(1);
  expect(v.tests![0].scope.map((x) => [x.id, x.group])).toEqual(known.map((t) => [t.id, t.group]));
  expect(v.week.days.reduce((n, d) => n + d.alone + d.helped, 0)).toBe(
    w.work.bars.reduce((n, b) => n + b.alone + b.helped, 0),
  );
  // Another language changes words only.
  expect(af.subjects.map((s) => s.topics.map((t) => [t.id, t.group, t.own]))).toEqual(
    v.subjects.map((s) => s.topics.map((t) => [t.id, t.group, t.own])),
  );
  expect(af.subjects[0].name).toBe("Wiskunde");
  expect(af.answer.text).not.toBe(v.answer.text);
  expect(v.draft).toBe(true);
});

it("a test far ahead is on the list, and two topics with one name say which is which", async () => {
  const f = await family("Neo");
  // "Listening and speaking" stands in every term of the plan.
  const pair = await db.topic.findMany({
    where: {
      kind: "topic",
      title: "LISTENING AND SPEAKING",
      subject: { code: "ENGHL" },
      grade: { number: 6 },
      curriculumVersion: { isActive: true },
    },
    select: { id: true },
    take: 2,
  });
  expect(pair).toHaveLength(2);
  await addTest(
    f,
    "Next year",
    pair.map((t) => t.id),
    "2029-03-02",
    "ENGHL",
  );
  const v = await loadDashboard(db, f.parentId, f.childId, opts());
  expect(v.tests!.map((t) => t.title)).toEqual(["Next year"]);
  expect(v.months).toEqual({ from: "2027-03", to: "2029-03" });
  const titles = v.tests![0].scope.map((x) => x.title);
  expect(new Set(titles).size).toBe(2);
});

it("another family's child is not found, and nothing of another family is carried along", async () => {
  const mine = await family("Neo");
  const other = await family("Zanele");
  await checkups(other);
  await addTest(other, "Their test", []);
  for (const id of [other.childId, "00000000-0000-4000-8000-000000000000"])
    await expect(loadDashboard(db, mine.parentId, id, opts())).rejects.toThrow(ChildNotFoundError);
  const v = await loadDashboard(db, mine.parentId, mine.childId, opts());
  expect(v.family.map((c) => c.nickname)).toEqual(["Neo"]);
  expect(v.subjects).toEqual([]);
  expect(v.tests).toEqual([]);
  expect(JSON.stringify(v)).not.toMatch(/Zanele|Their test/);
});

it("a first day says that nothing can be said yet, and the learning shows when the tests cannot", async () => {
  const f = await family("Neo");
  const v = await loadDashboard(db, f.parentId, f.childId, opts());
  expect(v.answer.early).toBe(true);
  expect(v.week.days).toHaveLength(7);
  await checkups(f);
  vi.spyOn(console, "error").mockImplementation(() => {});
  state.calendarDown = true;
  const partly = await loadDashboard(db, f.parentId, f.childId, opts());
  expect(partly.tests).toBeNull();
  expect(partly.subjects.length).toBeGreaterThan(0);
});

/** A finished test as the test pages store it, with no answers of its own: only its marks matter here. */
async function finishedTest(
  childId: string,
  code: string,
  o: {
    kind?: "full" | "check";
    marks: number;
    of: number;
    day: string;
    paper?: number;
    topics?: string[];
  },
) {
  const subject = await db.subject.findUniqueOrThrow({ where: { code } });
  const at = new Date(`${o.day}T13:00:00Z`);
  const plan = {
    items: (o.topics ?? []).map((topicId) => ({ topicId })),
    showsDraft: true,
    language: "en",
    blueprint: null,
    onPaper: [],
    missingTopicIds: [],
    ...(o.paper && {
      paper: {
        kind: "exam",
        term: o.paper,
        covers: [1, 2],
        sections: [],
        schoolMarks: 50,
        missingSections: [],
        otherTermSections: [],
        notAskedTopicIds: [],
        leftOut: false,
      },
    }),
  };
  const t = await db.practiceTest.create({
    data: {
      learnerProfileId: childId,
      subjectId: subject.id,
      minutes: 20,
      kind: o.kind ?? "full",
      plan,
      questionCount: o.of,
      correctCount: o.marks,
      marksTotal: o.of,
      marksAwarded: o.marks,
      startedAt: at,
      completedAt: at,
    },
  });
  return t.id;
}

it("a test that is on no calendar is shown with its marks, and told as what it is (#176)", async () => {
  const f = await family("Neo");
  const other = await family("Zanele");
  const [topic] = await db.topic.findMany({
    where: { subject: { code: "AFRFAL" }, grade: { number: 5 }, term: { number: 1 } },
    select: { id: true, title: true },
    take: 1,
  });
  const test = await finishedTest(f.childId, "AFRFAL", {
    marks: 17,
    of: 20,
    day: "2027-03-02",
    topics: [topic.id, topic.id],
  });
  const exam = await finishedTest(f.childId, "MATH", {
    marks: 9,
    of: 15,
    day: "2027-03-01",
    paper: 2,
  });
  const check = await finishedTest(f.childId, "MATH", {
    kind: "check",
    marks: 3,
    of: 6,
    day: "2027-02-28",
  });
  await finishedTest(other.childId, "MATH", { marks: 1, of: 20, day: "2027-03-02" });
  // Nor is a brother's or sister's test, in the same family.
  const sibling = await createChild(db, f.parentId, {
    nickname: "Sipho",
    gradeNumber: 5,
    avatarKey: "lion",
    pin: "2580",
    consent: true,
  });
  await finishedTest(sibling.id, "MATH", { marks: 2, of: 20, day: "2027-03-02" });

  const en = await loadDashboard(db, f.parentId, f.childId, opts());
  expect(en.tests).toEqual([]);
  expect(en.finished.map((x) => [x.id, x.kind, x.marks, x.of, x.day])).toEqual([
    [test, "test", 17, 20, "2027-03-02"],
    [exam, "exam", 9, 15, "2027-03-01"],
    [check, "check", 3, 6, "2027-02-28"],
  ]);
  expect(en.finished.map((x) => x.title)).toEqual([
    "Practice test",
    expect.stringMatching(/^(June practice exam|Practice for the June controlled test)$/),
    "Where are we? check, to see where to start",
  ]);
  expect(en.finished[0].result).toMatch(/ · 17 of 20 marks$/);
  expect(en.finished[0].notes).toMatch(/^About: [^;]+\.$/);
  expect(en.finished[1].notes).toBe("Questions from the work of Terms 1 and 2.");
  const af = await loadDashboard(db, f.parentId, f.childId, opts("af"));
  expect(af.finished[0]).toMatchObject({ title: "Oefentoets", marks: 17, of: 20 });
  expect(af.finished[0].notes).toMatch(/^Oor: [^;]+\.$/);
  // A mark alone says nothing about a topic: no topic and no level comes from it.
  expect(en.subjects).toEqual([]);
  // It stays when the calendar cannot be read.
  vi.spyOn(console, "error").mockImplementation(() => {});
  state.calendarDown = true;
  const partly = await loadDashboard(db, f.parentId, f.childId, opts());
  expect(partly.tests).toBeNull();
  expect(partly.finished).toHaveLength(3);
});

it("an unfinished test is not among the finished ones, and a made-for test names its calendar test", async () => {
  const f = await family("Neo");
  const id = await finishedTest(f.childId, "MATH", { marks: 17, of: 20, day: "2027-03-02" });
  await addTest(f, "Fractions test", []);
  const event = await db.calendarEvent.findFirstOrThrow({ where: { title: "Fractions test" } });
  await db.practiceTest.update({ where: { id }, data: { calendarEventId: event.id } });
  const open = await finishedTest(f.childId, "MATH", { marks: 2, of: 4, day: "2027-03-02" });
  await db.practiceTest.update({ where: { id: open }, data: { completedAt: null } });
  const v = await loadDashboard(db, f.parentId, f.childId, opts());
  expect(v.finished.map((x) => [x.id, x.title])).toEqual([
    [id, "Practice test for: Fractions test"],
  ]);
});
