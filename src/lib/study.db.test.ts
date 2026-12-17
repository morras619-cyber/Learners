/**
 * Study plans (Stage 31c) with the database: the plan comes from the calendar, the study times,
 * the child's progress and the parent's changes; today's session counts practice done today;
 * another family can neither see nor change any of it.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { createEvent, familyCalendar } from "./calendar";
import { deleteChild, exportChildData } from "./child-data";
import { giveAccountConsent } from "./consent";
import { ChildNotFoundError, createChild, getChild } from "./learners";
import {
  markBookDayDone,
  saveAvailability,
  setStudyDay,
  studyPlanForParent,
  todaysSession,
} from "./study";

const db = testDb();
/** Monday 1 March 2027, 12:00 in South Africa. */
const NOW = new Date("2027-03-01T10:00:00Z");
const opts = { allowDraftContent: true, now: NOW };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
});
afterAll(() => db.$disconnect());

async function family(email: string) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 5,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, child: await getChild(db, parent.id, c.id) };
}

const mathsTopics = (take = 2) =>
  db.topic.findMany({
    where: { subject: { code: "MATH" }, grade: { number: 5 }, kind: "topic" },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    take,
  });
/** A Grade 5 Life Skills topic with no practice questions in the app yet. */
const bookTopic = () =>
  db.topic.findFirstOrThrow({
    where: {
      subject: { code: "LS" },
      grade: { number: 5 },
      kind: "topic",
      objectives: { none: { questions: { some: {} } } },
    },
  });

async function mathsTest(parentId: string, childId: string, date = "2027-03-12", n = 2) {
  const topics = await mathsTopics(n);
  await createEvent(
    db,
    parentId,
    childId,
    {
      kind: "test",
      title: "Maths test",
      date,
      subjectCode: "MATH",
      topicIds: topics.map((t) => t.id),
    },
    opts,
  );
  return topics;
}

describe("the plan", () => {
  it("is made from a test with topics, on Monday to Thursday by default", async () => {
    const { parentId, child } = await family("a@example.com");
    const topics = await mathsTest(parentId, child.id);
    const p = await studyPlanForParent(db, parentId, child.id, opts);
    expect(p.availability).toMatchObject({ weekdays: [1, 2, 3, 4], minutes: 20, set: false });
    expect(p.plan.map((d) => `${d.day} ${d.kind}`)).toEqual([
      "2027-03-01 study",
      "2027-03-02 study",
      "2027-03-03 study",
      "2027-03-04 study",
      "2027-03-08 study",
      "2027-03-09 study",
      // Stage 47: the dress rehearsal two days before, then one more study day.
      "2027-03-10 review",
      "2027-03-11 study",
      "2027-03-12 test_day",
    ]);
    expect(p.plan[0].topics[0]).toMatchObject({ practise: true, evidence: "new" });
    const ids = topics.map((t) => t.id);
    expect(
      p.plan.filter((d) => d.kind === "study").every((d) => ids.includes(d.topics[0].id)),
    ).toBe(true);
    expect(new Set(p.plan.filter((d) => d.kind === "study").map((d) => d.topics[0].id)).size).toBe(
      2,
    );
    expect(
      p.plan
        .find((d) => d.kind === "review")!
        .topics.map((t) => t.id)
        .sort(),
    ).toEqual([...ids].sort());
    expect(p.rounds).toBe(2);
  });

  it("follows the study times, sport, skipped and extra days", async () => {
    const { parentId, child } = await family("b@example.com");
    await mathsTest(parentId, child.id, "2027-03-05");
    await createEvent(
      db,
      parentId,
      child.id,
      { kind: "sport", title: "Rugby", date: "2027-03-02" },
      opts,
    );
    await saveAvailability(db, parentId, child.id, {
      weekdays: [1, 2, 3],
      minutes: 15,
      busyDaysOff: true,
    });
    expect(await setStudyDay(db, parentId, child.id, "2027-03-01", "skip", true, NOW)).toBe(true);
    expect(await setStudyDay(db, parentId, child.id, "2027-03-04", "extra", true, NOW)).toBe(true);
    let p = await studyPlanForParent(db, parentId, child.id, opts);
    expect(p.plan.map((d) => `${d.day} ${d.kind}`)).toEqual([
      "2027-03-03 study",
      "2027-03-04 review",
      "2027-03-05 test_day",
    ]);
    expect(p.rounds).toBe(1);
    // Undo the skip; sport days count when the parent says so.
    await setStudyDay(db, parentId, child.id, "2027-03-01", "skip", false, NOW);
    await saveAvailability(db, parentId, child.id, {
      weekdays: [1, 2, 3],
      minutes: 15,
      busyDaysOff: false,
    });
    p = await studyPlanForParent(db, parentId, child.id, opts);
    expect(p.plan.filter((d) => d.kind !== "test_day").map((d) => d.day)).toEqual([
      "2027-03-01",
      "2027-03-02",
      "2027-03-03",
      "2027-03-04",
    ]);
    // Past days and bad dates are refused.
    expect(await setStudyDay(db, parentId, child.id, "2027-02-27", "skip", true, NOW)).toBe(false);
    expect(await setStudyDay(db, parentId, child.id, "2027-02-30", "skip", true, NOW)).toBe(false);
  });

  it("gives a topic with a real difficulty more days", async () => {
    const { parentId, child } = await family("c@example.com");
    const [hard, other] = await mathsTest(parentId, child.id, "2027-03-19");
    const objective = await db.objective.findFirstOrThrow({ where: { topicId: hard.id } });
    await db.mastery.create({
      data: {
        learnerProfileId: child.id,
        objectiveId: objective.id,
        attemptsCount: 12,
        correctCount: 3,
        sessionsCount: 2,
        level: "getting_started",
        needsPractice: true,
        lastPractisedAt: new Date("2027-02-25T12:00:00Z"),
      },
    });
    const p = await studyPlanForParent(db, parentId, child.id, opts);
    const count = (id: string) =>
      p.plan.filter((d) => d.kind === "study" && d.topics[0].id === id).length;
    expect(p.plan[0].topics[0]).toMatchObject({ id: hard.id, evidence: "difficult" });
    expect(count(hard.id)).toBeGreaterThan(count(other.id));
  });
});

describe("today's session for the child", () => {
  it("counts practice rounds done today on the test's topics", async () => {
    const { parentId, child } = await family("d@example.com");
    const topics = await mathsTest(parentId, child.id);
    let s = (await todaysSession(db, child, opts)).session!;
    expect(s).toMatchObject({ kind: "study", roundsDone: 0, done: false, bookOnly: false });
    for (const at of ["2027-03-01T08:00:00Z", "2027-03-01T09:00:00Z"]) {
      await db.practiceSession.create({
        data: { learnerProfileId: child.id, topicId: topics[1].id, completedAt: new Date(at) },
      });
    }
    // Yesterday's practice does not count for today.
    await db.practiceSession.create({
      data: {
        learnerProfileId: child.id,
        topicId: topics[0].id,
        completedAt: new Date("2027-02-28T20:00:00Z"),
      },
    });
    s = (await todaysSession(db, child, opts)).session!;
    expect(s).toMatchObject({ roundsDone: 2, done: true });
  });

  it("on a school-book day the child taps 'I did it'; not on other days", async () => {
    const { parentId, child } = await family("e@example.com");
    const book = await bookTopic();
    await createEvent(
      db,
      parentId,
      child.id,
      {
        kind: "test",
        title: "LS test",
        date: "2027-03-03",
        subjectCode: "LS",
        topicIds: [book.id],
      },
      opts,
    );
    let s = (await todaysSession(db, child, opts)).session!;
    expect(s).toMatchObject({ bookOnly: true, done: false });
    expect(await markBookDayDone(db, child, opts)).toBe(true);
    s = (await todaysSession(db, child, opts)).session!;
    expect(s.done).toBe(true);

    const other = await family("f@example.com");
    await mathsTest(other.parentId, other.child.id);
    expect(await markBookDayDone(db, other.child, opts)).toBe(false);
  });

  it("has nothing on a day without a session", async () => {
    const { parentId, child } = await family("g@example.com");
    await mathsTest(parentId, child.id);
    const friday = new Date("2027-03-05T10:00:00Z");
    expect((await todaysSession(db, child, { ...opts, now: friday })).session).toBeNull();
  });
});

describe("another family", () => {
  it("cannot see the plan or change study times or days", async () => {
    const a = await family("one@example.com");
    const b = await family("two@example.com");
    await mathsTest(a.parentId, a.child.id);
    await expect(studyPlanForParent(db, b.parentId, a.child.id, opts)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    await expect(
      saveAvailability(db, b.parentId, a.child.id, {
        weekdays: [6],
        minutes: 10,
        busyDaysOff: false,
      }),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    await expect(
      setStudyDay(db, b.parentId, a.child.id, "2027-03-02", "skip", true, NOW),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    expect(await db.studyAvailability.count()).toBe(0);
    expect(await db.studyDay.count()).toBe(0);
    // B's child sees no session from A's calendar.
    expect((await todaysSession(db, b.child, opts)).session).toBeNull();
  });
});

describe("data", () => {
  it("is in the download, deleted with the child and cleaned up after 3 months", async () => {
    const { parentId, child } = await family("h@example.com");
    await saveAvailability(db, parentId, child.id, {
      weekdays: [2, 4],
      minutes: 25,
      busyDaysOff: true,
    });
    await setStudyDay(db, parentId, child.id, "2027-03-02", "skip", true, NOW);
    const data = await exportChildData(db, parentId, child.id);
    expect(data.studyTimes).toMatchObject({ weekdays: [2, 4], minutes: 25 });
    expect(data.studyPlanChanges).toEqual([
      expect.objectContaining({ day: "2027-03-02", change: "skip" }),
    ]);
    await familyCalendar(db, parentId, { now: new Date("2027-06-10T10:00:00Z") });
    expect(await db.studyDay.count()).toBe(0);
    await deleteChild(db, parentId, child.id, "Lindi");
    expect(await db.studyAvailability.count()).toBe(0);
  });

  it("the database refuses study times the app does not offer", async () => {
    const { child } = await family("i@example.com");
    for (const data of [
      { weekdays: [1], minutes: 30 },
      { weekdays: [8], minutes: 20 },
      { weekdays: [], minutes: 20 },
    ]) {
      await expect(
        db.studyAvailability.create({ data: { learnerProfileId: child.id, ...data } }),
      ).rejects.toThrow();
    }
  });
});
