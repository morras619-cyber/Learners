/**
 * The January grade question (A-CAL-2, CAL-10), against the test database: a grade never changes
 * without the parent's answer, answers apply once, Grade 7 is handled, past work stays under its
 * own grade, and one family can never see or answer for another family's child.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { seededRng } from "@/practice/numbers";
import { startPractice, submitAnswer } from "@/practice/session";
import { giveAccountConsent } from "./consent";
import {
  answerGradeYear,
  gradeYearLater,
  GradeYearClosedError,
  gradeYearQuestions,
  LATER_DAYS,
} from "./grade-year";
import { ChildNotFoundError, createChild, getChild } from "./learners";

const db = testDb();
let multiplicationId = "";

/** 15 January 2027, 10:00 in South Africa. */
const JAN = new Date("2027-01-15T08:00:00Z");
const day = (n: number) => new Date(JAN.getTime() + n * 86_400_000);

async function family(email: string, gradeNumber: number, nickname = "Lindi") {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  // Added last school year.
  await db.learnerProfile.update({
    where: { id: child.id },
    data: { createdAt: new Date("2026-03-01T08:00:00Z") },
  });
  return { parentId: parent.id, childId: child.id };
}

const gradeOf = async (id: string) =>
  (await db.learnerProfile.findUniqueOrThrow({ where: { id } })).gradeNumber;
const answeredRows = (id: string) =>
  db.auditLog.findMany({ where: { targetId: id, action: "learner.grade_year_answered" } });

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  multiplicationId = (await db.topic.findFirstOrThrow({ where: { code: "G4-T1-05" } })).id;
});
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
});
afterAll(() => db.$disconnect());

describe("asking the grade question", () => {
  it("asks in January about each child added before the school year, with the usual next grade", async () => {
    const f = await family("a@example.com", 4);
    const qs = await gradeYearQuestions(db, f.parentId, JAN);
    expect(qs).toEqual([
      { childId: f.childId, nickname: "Lindi", year: 2027, gradeNumber: 4, nextGrade: 5 },
    ]);
  });

  it("never changes a grade by itself: asking, waiting, and a new year change nothing", async () => {
    const f = await family("a@example.com", 4);
    await gradeYearQuestions(db, f.parentId, JAN);
    await gradeYearQuestions(db, f.parentId, new Date("2027-04-15T08:00:00Z"));
    await gradeYearQuestions(db, f.parentId, new Date("2028-01-15T08:00:00Z"));
    expect(await gradeOf(f.childId)).toBe(4);
  });

  it("does not ask outside January to March, South African time", async () => {
    const f = await family("a@example.com", 4);
    expect(await gradeYearQuestions(db, f.parentId, new Date("2026-12-31T21:00:00Z"))).toEqual([]);
    // 31 December 22:30 UTC is already 1 January in South Africa.
    expect(await gradeYearQuestions(db, f.parentId, new Date("2026-12-31T22:30:00Z"))).toHaveLength(
      1,
    );
    expect(await gradeYearQuestions(db, f.parentId, new Date("2027-04-01T08:00:00Z"))).toEqual([]);
  });

  it("does not ask about a child added this school year (the parent just chose the grade)", async () => {
    const f = await family("a@example.com", 4);
    await db.learnerProfile.update({
      where: { id: f.childId },
      data: { createdAt: new Date("2027-01-05T08:00:00Z") },
    });
    expect(await gradeYearQuestions(db, f.parentId, JAN)).toEqual([]);
  });
});

describe("the parent's answer", () => {
  it("moves the child up only when the parent says so, and writes one audit row", async () => {
    const f = await family("a@example.com", 4);
    const r = await answerGradeYear(
      db,
      f.parentId,
      f.childId,
      { choice: "next", year: 2027, from: 4 },
      JAN,
    );
    expect(r).toEqual({ status: "saved", from: 4, to: 5 });
    expect(await gradeOf(f.childId)).toBe(5);
    const rows = await answeredRows(f.childId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      actorType: "parent",
      actorUserId: f.parentId,
      targetType: "learner",
      metadata: { year: 2027 }, // the year only: no grades, no choice
    });
    expect(await gradeYearQuestions(db, f.parentId, JAN)).toEqual([]);
  });

  it("keeps the grade when the parent says the child stays (and records that answer)", async () => {
    const f = await family("a@example.com", 4);
    await answerGradeYear(db, f.parentId, f.childId, { choice: "same", year: 2027, from: 4 }, JAN);
    expect(await gradeOf(f.childId)).toBe(4);
    expect(await answeredRows(f.childId)).toHaveLength(1);
    expect(await gradeYearQuestions(db, f.parentId, JAN)).toEqual([]);
  });

  it("sets another grade the parent chooses", async () => {
    const f = await family("a@example.com", 4);
    await answerGradeYear(
      db,
      f.parentId,
      f.childId,
      { choice: "other", year: 2027, from: 4, grade: 6 },
      JAN,
    );
    expect(await gradeOf(f.childId)).toBe(6);
  });

  it("is safe to retry: the same answer twice, or two at once, moves the child up once", async () => {
    const f = await family("a@example.com", 4);
    const answer = { choice: "next", year: 2027, from: 4 } as const;
    const [one, two] = await Promise.all([
      answerGradeYear(db, f.parentId, f.childId, answer, JAN),
      answerGradeYear(db, f.parentId, f.childId, answer, JAN),
    ]);
    expect([one.status, two.status].sort()).toEqual(["saved", "unchanged"]);
    expect(await answerGradeYear(db, f.parentId, f.childId, answer, day(1))).toEqual({
      status: "unchanged",
      gradeNumber: 5,
    });
    expect(await gradeOf(f.childId)).toBe(5);
    expect(await answeredRows(f.childId)).toHaveLength(1);
  });

  it("changes nothing when the grade changed since the question was shown", async () => {
    const f = await family("a@example.com", 4);
    await db.learnerProfile.update({ where: { id: f.childId }, data: { gradeNumber: 5 } });
    const r = await answerGradeYear(
      db,
      f.parentId,
      f.childId,
      { choice: "next", year: 2027, from: 4 },
      JAN,
    );
    expect(r).toEqual({ status: "unchanged", gradeNumber: 5 });
    expect(await gradeOf(f.childId)).toBe(5);
  });

  it("asks once per school year: answered in 2027, asked again in 2028", async () => {
    const f = await family("a@example.com", 4);
    await answerGradeYear(db, f.parentId, f.childId, { choice: "next", year: 2027, from: 4 }, JAN);
    expect(await gradeYearQuestions(db, f.parentId, day(30))).toEqual([]);
    const next = await gradeYearQuestions(db, f.parentId, new Date("2028-01-15T08:00:00Z"));
    expect(next).toMatchObject([{ year: 2028, gradeNumber: 5, nextGrade: 6 }]);
  });

  it("refuses an answer for another year or outside January to March", async () => {
    const f = await family("a@example.com", 4);
    await expect(
      answerGradeYear(db, f.parentId, f.childId, { choice: "next", year: 2026, from: 4 }, JAN),
    ).rejects.toBeInstanceOf(GradeYearClosedError);
    await expect(
      answerGradeYear(
        db,
        f.parentId,
        f.childId,
        { choice: "next", year: 2027, from: 4 },
        new Date("2027-05-01T08:00:00Z"),
      ),
    ).rejects.toBeInstanceOf(GradeYearClosedError);
    expect(await gradeOf(f.childId)).toBe(4);
  });
});

describe("ask me later", () => {
  it(`hides the question for ${LATER_DAYS} days and changes nothing`, async () => {
    const f = await family("a@example.com", 4);
    await gradeYearLater(db, f.parentId, f.childId, JAN);
    expect(await gradeYearQuestions(db, f.parentId, day(LATER_DAYS - 1))).toEqual([]);
    expect(await gradeYearQuestions(db, f.parentId, day(LATER_DAYS))).toHaveLength(1);
    expect(await gradeOf(f.childId)).toBe(4);
    expect(await answeredRows(f.childId)).toHaveLength(0);
  });

  it("then lets the parent choose another grade", async () => {
    const f = await family("a@example.com", 4);
    await gradeYearLater(db, f.parentId, f.childId, JAN);
    await answerGradeYear(
      db,
      f.parentId,
      f.childId,
      { choice: "other", year: 2027, from: 4, grade: 4 },
      day(8),
    );
    expect(await gradeOf(f.childId)).toBe(4);
    expect(await gradeYearQuestions(db, f.parentId, day(20))).toEqual([]);
  });
});

describe("Grade 7, the last grade Wraggies covers", () => {
  it("offers no next grade and never moves a Grade 7 child on", async () => {
    const f = await family("a@example.com", 7);
    expect(await gradeYearQuestions(db, f.parentId, JAN)).toMatchObject([
      { gradeNumber: 7, nextGrade: null },
    ]);
    await expect(
      answerGradeYear(db, f.parentId, f.childId, { choice: "next", year: 2027, from: 7 }, JAN),
    ).rejects.toThrow();
    await expect(
      answerGradeYear(
        db,
        f.parentId,
        f.childId,
        { choice: "other", year: 2027, from: 7, grade: 8 },
        JAN,
      ),
    ).rejects.toThrow();
    expect(await gradeOf(f.childId)).toBe(7);
  });

  it("'finished primary school' records the answer and keeps the child and their data", async () => {
    const f = await family("a@example.com", 7);
    const r = await answerGradeYear(
      db,
      f.parentId,
      f.childId,
      { choice: "finished", year: 2027, from: 7 },
      JAN,
    );
    expect(r).toEqual({ status: "saved", from: 7, to: 7 });
    expect(await gradeOf(f.childId)).toBe(7);
    expect((await answeredRows(f.childId))[0].metadata).toEqual({ year: 2027 });
    await expect(
      answerGradeYear(db, f.parentId, f.childId, { choice: "finished", year: 2027, from: 6 }, JAN),
    ).rejects.toThrow();
  });

  it("clears the Grade 7 art forms when a child leaves Grade 7", async () => {
    const f = await family("a@example.com", 7);
    await db.learnerProfile.update({
      where: { id: f.childId },
      data: { artForms: ["CADRAMA", "CAMUSIC"] },
    });
    await answerGradeYear(
      db,
      f.parentId,
      f.childId,
      { choice: "other", year: 2027, from: 7, grade: 6 },
      JAN,
    );
    expect((await getChild(db, f.parentId, f.childId)).artForms).toEqual([]);
  });
});

describe("past work and families", () => {
  it("keeps the child's past answers, under the grade they were practised in", async () => {
    const f = await family("a@example.com", 4);
    const id = (await startPractice(db, { id: f.childId, gradeNumber: 4 }, multiplicationId, {
      allowDraftContent: true,
      rng: seededRng(7),
    }))!;
    await submitAnswer(db, f.childId, { sessionId: id, index: 0, answer: "0", timeTakenMs: 9000 });
    await answerGradeYear(db, f.parentId, f.childId, { choice: "next", year: 2027, from: 4 }, JAN);
    const sessions = await db.practiceSession.findMany({
      where: { learnerProfileId: f.childId },
      include: { topic: { include: { grade: true } }, attempts: true },
    });
    expect(sessions).toHaveLength(1);
    expect(sessions[0].attempts.length).toBeGreaterThan(0);
    expect(sessions[0].topic.grade.number).toBe(4);
  });

  it("never shows or answers another family's child", async () => {
    const a = await family("a@example.com", 4);
    const b = await family("b@example.com", 5, "Sipho");
    expect((await gradeYearQuestions(db, a.parentId, JAN)).map((q) => q.childId)).toEqual([
      a.childId,
    ]);
    await expect(
      answerGradeYear(db, a.parentId, b.childId, { choice: "next", year: 2027, from: 5 }, JAN),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    await expect(gradeYearLater(db, a.parentId, b.childId, JAN)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    expect(await gradeOf(b.childId)).toBe(5);
    expect(
      await db.auditLog.count({
        where: { targetId: b.childId, action: { startsWith: "learner.grade_year" } },
      }),
    ).toBe(0);
  });
});

describe("review follow-ups", () => {
  it("refuses an answer for a child added this school year", async () => {
    const f = await family("a@example.com", 4);
    await db.learnerProfile.update({
      where: { id: f.childId },
      data: { createdAt: new Date("2027-01-05T08:00:00Z") },
    });
    await expect(
      answerGradeYear(db, f.parentId, f.childId, { choice: "next", year: 2027, from: 4 }, JAN),
    ).rejects.toBeInstanceOf(GradeYearClosedError);
    expect(await gradeOf(f.childId)).toBe(4);
  });

  it("'ask me later' twice writes one row, and nothing once answered", async () => {
    const f = await family("a@example.com", 4);
    const later = () =>
      db.auditLog.count({ where: { targetId: f.childId, action: "learner.grade_year_later" } });
    await gradeYearLater(db, f.parentId, f.childId, JAN);
    await gradeYearLater(db, f.parentId, f.childId, day(1));
    expect(await later()).toBe(1);
    await answerGradeYear(
      db,
      f.parentId,
      f.childId,
      { choice: "same", year: 2027, from: 4 },
      day(8),
    );
    await gradeYearLater(db, f.parentId, f.childId, day(9));
    expect(await later()).toBe(1);
  });
});

describe("consent withdrawn (open question 322, founder approval 24 December 2026)", () => {
  const withdraw = (childId: string) =>
    db.consentRecord.updateMany({
      where: { learnerProfileId: childId, type: "child_data_processing", withdrawnAt: null },
      data: { withdrawnAt: new Date("2026-12-01T08:00:00Z") },
    });

  it("is not asked, while the family's other child still is", async () => {
    const { parentId, childId } = await family("cw1@example.com", 4, "Lindi");
    const other = await createChild(db, parentId, {
      nickname: "Sipho",
      gradeNumber: 5,
      avatarKey: "lion",
      pin: "1234",
      consent: true,
    });
    await db.learnerProfile.update({
      where: { id: other.id },
      data: { createdAt: new Date("2026-03-01T08:00:00Z") },
    });
    // Positive control: both asked before the withdrawal.
    expect((await gradeYearQuestions(db, parentId, JAN)).map((q) => q.childId).sort()).toEqual(
      [childId, other.id].sort(),
    );
    await withdraw(childId);
    expect((await gradeYearQuestions(db, parentId, JAN)).map((q) => q.childId)).toEqual([other.id]);
  });

  it("refuses an answer on the server and never changes the grade", async () => {
    const { parentId, childId } = await family("cw2@example.com", 4);
    await withdraw(childId);
    await expect(
      answerGradeYear(db, parentId, childId, { choice: "next", year: 2027, from: 4 }, JAN),
    ).rejects.toBeInstanceOf(GradeYearClosedError);
    expect(await gradeOf(childId)).toBe(4);
    expect(await answeredRows(childId)).toHaveLength(0);
  });

  it("'ask me later' writes nothing for that child", async () => {
    const { parentId, childId } = await family("cw3@example.com", 4);
    await withdraw(childId);
    await gradeYearLater(db, parentId, childId, JAN);
    expect(
      await db.auditLog.count({ where: { targetId: childId, action: "learner.grade_year_later" } }),
    ).toBe(0);
  });
});
