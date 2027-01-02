/**
 * Practice tests (Stage 31d) with the database: a test is built from the ticked topics and the
 * blueprint, answers are marked without feedback, the result and the parent's report come out
 * right, practice and mastery are left alone, and another family can neither take, see nor
 * delete a child's tests.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { createEvent } from "@/lib/calendar";
import { deleteChild, exportChildData } from "@/lib/child-data";
import { giveAccountConsent } from "@/lib/consent";
import { ChildNotFoundError, createChild, getChild } from "@/lib/learners";
import type { Variant } from "@/practice/session";
import { blueprintsFor } from "./blueprints";
import {
  canPracticeTest,
  chooseBlueprint,
  deletePracticeTest,
  practiceTestReport,
  practiceTestsForParent,
  questionsPerTopic,
  shareByWeight,
  startPracticeTest,
  submitTestAnswer,
  suggestedMinutes,
  testResult,
  testView,
  TEST_LENGTH,
} from "./practice-test";

const db = testDb();
const NOW = new Date("2027-03-01T10:00:00Z");
const opts = { allowDraftContent: true, now: NOW };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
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

async function addTest(
  parentId: string,
  childId: string,
  topicIds: string[],
  subjectCode = "MATH",
  kind: "test" | "exam" = "test",
) {
  await createEvent(
    db,
    parentId,
    childId,
    { kind, title: "Maths test", date: "2027-03-12", subjectCode, topicIds },
    opts,
  );
  return db.calendarEvent.findFirstOrThrow({
    where: { learnerProfileId: childId },
    orderBy: { createdAt: "desc" },
  });
}

const mathsTopics = (take = 2) =>
  db.topic.findMany({
    where: { subject: { code: "MATH" }, grade: { number: 5 }, kind: "topic" },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    take,
  });

/** The planned question, read straight from the database (the screen never gets this). */
async function planned(testId: string, index: number) {
  const t = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
  return (t.plan as unknown as { items: { variant: Variant }[] }).items[index].variant;
}
function rightAnswer(v: Variant) {
  if (v.type === "multiple_choice") return String(v.choices!.indexOf(v.answer));
  return v.answer;
}
function wrongAnswer(v: Variant) {
  if (v.type === "multiple_choice") {
    return String(v.choices!.findIndex((c) => c !== v.answer));
  }
  return String(Number(v.answer) + 1);
}

/** Answer the whole test: right for the first `right` questions, wrong after. */
async function takeTest(learnerId: string, testId: string, right: number, start = NOW) {
  const view = (await testView(db, learnerId, testId))!;
  for (let i = 0; i < view.total; i++) {
    const v = await planned(testId, i);
    const r = await submitTestAnswer(
      db,
      learnerId,
      { testId, index: i, answer: i < right ? rightAnswer(v) : wrongAnswer(v), timeTakenMs: 9000 },
      new Date(start.getTime() + (i + 1) * 60_000),
    );
    expect(r).toEqual({ ok: true, finished: i === view.total - 1 });
  }
  return view.total;
}

describe("sharing the questions", () => {
  it("shares by weight, at least one each when there is room", () => {
    expect(shareByWeight(20, [30, 6, 9, 9, 6])).toEqual([10, 2, 3, 3, 2]);
    expect(shareByWeight(3, [1, 1, 1, 1])).toEqual([1, 1, 1, 0]);
    expect(shareByWeight(5, [1])).toEqual([5]);
    expect(shareByWeight(7, [1, 1, 1]).reduce((a, b) => a + b)).toBe(7);
  });

  it("follows the maths blueprint's content areas", () => {
    const bp = blueprintsFor("MATH", 5).find((b) => b.kind === "exam")!;
    const topics = [
      { id: "a", title: "Whole numbers: counting, ordering, comparing" },
      { id: "b", title: "Number sentences" },
      { id: "c", title: "Length" },
    ];
    const counts = questionsPerTopic(topics, 20, bp, true);
    const total = [...counts.values()].reduce((s, c) => s + c, 0);
    expect(total).toBe(20);
    // Numbers weighs most in the blueprint.
    expect(counts.get("a")! + counts.get("b")!).toBeGreaterThan(counts.get("c")!);
  });

  it("shares equally for other subjects", () => {
    const counts = questionsPerTopic(
      [
        { id: "a", title: "A" },
        { id: "b", title: "B" },
      ],
      10,
      null,
      false,
    );
    expect([...counts.values()]).toEqual([5, 5]);
  });

  it("suggests the school test's time for this share of its marks", () => {
    const bp = blueprintsFor("MATH", 5).find((b) => b.kind === "exam")!;
    expect(suggestedMinutes(20, bp)).toBe(Math.round((bp.minutes!.value * 20) / bp.totalMarks));
    expect(suggestedMinutes(10, null)).toBe(15);
    expect(suggestedMinutes(1, null)).toBe(5);
  });

  it("chooses an exam blueprint for an exam and a test blueprint for a test", () => {
    expect(chooseBlueprint("MATH", 5, "exam", 4)?.kind).toBe("exam");
    expect(["test", "controlled_test"]).toContain(chooseBlueprint("MATH", 5, "test", 1)?.kind);
  });
});

describe("taking a practice test", () => {
  it("builds a test from the ticked topics, without answers on the screen", async () => {
    const { parentId, child } = await family("a@example.com");
    const topics = await mathsTopics(2);
    const event = await addTest(
      parentId,
      child.id,
      topics.map((t) => t.id),
    );
    expect(await canPracticeTest(db, child, event.id, true)).toBe(true);

    const id = (await startPracticeTest(db, child, event.id, opts))!;
    const t = await db.practiceTest.findUniqueOrThrow({ where: { id } });
    const plan = t.plan as unknown as { items: { topicId: string }[]; showsDraft: boolean };
    expect(plan.items.length).toBeGreaterThan(0);
    expect(plan.items.length).toBeLessThanOrEqual(TEST_LENGTH);
    expect(new Set(plan.items.map((i) => i.topicId))).toEqual(new Set(topics.map((x) => x.id)));
    expect(plan.showsDraft).toBe(true);
    expect(t.minutes).toBeGreaterThanOrEqual(5);
    expect(t.blueprintId).toMatch(/^MATH-G5/);

    const view = (await testView(db, child.id, id))!;
    expect(view).toMatchObject({ index: 0, completed: false, total: plan.items.length });
    const v = await planned(id, 0);
    // The screen gets the question but never the answer or the worked step.
    expect(JSON.stringify(view.current)).not.toContain(`"answer"`);
    expect(JSON.stringify(view)).not.toContain(v.workedStep);
  });

  it("marks quietly, gives the same XP as a round, and leaves practice and mastery alone", async () => {
    const { parentId, child } = await family("a@example.com");
    const event = await addTest(
      parentId,
      child.id,
      (await mathsTopics(2)).map((t) => t.id),
    );
    const id = (await startPracticeTest(db, child, event.id, opts))!;

    // An answer that cannot be read is refused, and nothing is stored.
    const v0 = await planned(id, 0);
    if (v0.type === "numeric") {
      expect(await submitTestAnswer(db, child.id, { testId: id, index: 0, answer: "abc" })).toEqual(
        {
          ok: false,
          reason: "not_a_number",
        },
      );
    }
    // Answering out of turn is refused.
    expect(
      await submitTestAnswer(db, child.id, { testId: id, index: 1, answer: "1" }),
    ).toMatchObject({ ok: false, reason: "already_answered" });

    const total = await takeTest(child.id, id, 3);
    const result = (await testResult(db, child.id, id))!;
    expect(result).toMatchObject({
      correct: Math.min(3, total),
      total,
      previous: null,
      xpEarned: 10,
    });
    expect(result.answers).toHaveLength(total);
    expect(result.answers[0]).toMatchObject({ correct: true });
    expect(result.answers[0].workedStep).toBeTruthy();

    // Finished: no more answers.
    expect(
      await submitTestAnswer(db, child.id, { testId: id, index: total, answer: "1" }),
    ).toMatchObject({ ok: false, reason: "not_found" });
    // Kept apart from everyday practice.
    expect(await db.attempt.count({ where: { learnerProfileId: child.id } })).toBe(0);
    expect(await db.mastery.count({ where: { learnerProfileId: child.id } })).toBe(0);
    expect(await db.practiceSession.count({ where: { learnerProfileId: child.id } })).toBe(0);
    expect(await db.xpLedger.count({ where: { learnerProfileId: child.id } })).toBe(1);
  });

  it("a retake shows last time's mark", async () => {
    const { parentId, child } = await family("a@example.com");
    const event = await addTest(
      parentId,
      child.id,
      (await mathsTopics(2)).map((t) => t.id),
    );
    const first = (await startPracticeTest(db, child, event.id, opts))!;
    await takeTest(child.id, first, 2);
    const later = new Date(NOW.getTime() + 3_600_000);
    const second = (await startPracticeTest(db, child, event.id, { ...opts, now: later }))!;
    expect(second).not.toBe(first);
    const total = await takeTest(child.id, second, 4, later);
    const r = (await testResult(db, child.id, second))!;
    expect(r.correct).toBe(Math.min(4, total));
    expect(r.previous).toMatchObject({ correctCount: 2 });
  });

  it("has no test when no ticked topic has questions", async () => {
    const { parentId, child } = await family("a@example.com");
    const book = await db.topic.findFirstOrThrow({
      where: {
        subject: { code: "LS" },
        grade: { number: 5 },
        kind: "topic",
        objectives: { none: { questions: { some: {} } } },
      },
    });
    const event = await addTest(parentId, child.id, [book.id], "LS");
    expect(await canPracticeTest(db, child, event.id, true)).toBe(false);
    expect(await startPracticeTest(db, child, event.id, opts)).toBeNull();
  });

  it("only works for tests and exams", async () => {
    const { parentId, child } = await family("a@example.com");
    await createEvent(
      db,
      parentId,
      child.id,
      {
        kind: "homework",
        title: "Homework",
        date: "2027-03-12",
        subjectCode: "MATH",
        topicIds: [],
      },
      opts,
    );
    const hw = await db.calendarEvent.findFirstOrThrow({ where: { learnerProfileId: child.id } });
    expect(await startPracticeTest(db, child, hw.id, opts)).toBeNull();
    expect(await startPracticeTest(db, child, "not-an-id", opts)).toBeNull();
  });
});

describe("for the parent", () => {
  it("lists the tests and reports marks per topic, time and what to work on", async () => {
    const { parentId, child } = await family("a@example.com");
    const topics = await mathsTopics(2);
    const event = await addTest(
      parentId,
      child.id,
      topics.map((t) => t.id),
    );
    const id = (await startPracticeTest(db, child, event.id, opts))!;
    const total = await takeTest(child.id, id, 0); // all wrong

    const list = await practiceTestsForParent(db, parentId, child.id);
    expect(list.tests).toHaveLength(1);
    expect(list.tests[0]).toMatchObject({ id, correctCount: 0, total });

    const r = (await practiceTestReport(db, parentId, child.id, id))!;
    expect(r.test).toMatchObject({ correct: 0, total, completed: true, minutesTaken: total });
    expect(r.perTopic.map((p) => p.title).sort()).toEqual(topics.map((t) => t.title).sort());
    expect(r.perTopic.reduce((s, p) => s + p.answered, 0)).toBe(total);
    // Topics with at least 2 answers, all wrong, are suggested to work on next.
    expect(r.workOnNext.length).toBe(r.perTopic.filter((p) => p.answered >= 2).length);
    expect(r.answers.every((a) => !a.correct)).toBe(true);
  });

  it("can delete a test, and the export includes the tests", async () => {
    const { parentId, child } = await family("a@example.com");
    const event = await addTest(
      parentId,
      child.id,
      (await mathsTopics(1)).map((t) => t.id),
    );
    const id = (await startPracticeTest(db, child, event.id, opts))!;
    await takeTest(child.id, id, 1);

    const exported = await exportChildData(db, parentId, child.id);
    expect(exported.practiceTests).toHaveLength(1);
    expect(exported.practiceTests[0].answers.length).toBeGreaterThan(0);
    expect(exported.practiceTests[0].subject).toBe("MATH");
    // #117: each answer says which part of the topic it was on, like ordinary practice.
    const kept = await db.practiceTestAnswer.findMany({
      where: { practiceTestId: id },
      orderBy: { questionIndex: "asc" },
    });
    for (const [i, a] of kept.entries()) {
      const q = await db.question.findUniqueOrThrow({
        where: { id: a.questionId },
        select: { objective: { select: { code: true } } },
      });
      expect(exported.practiceTests[0].answers[i].objective).toBe(q.objective.code);
    }

    expect(await deletePracticeTest(db, parentId, child.id, id)).toBe(true);
    expect(await db.practiceTest.count()).toBe(0);
    expect(await db.practiceTestAnswer.count()).toBe(0);
    expect(await db.xpLedger.count({ where: { learnerProfileId: child.id } })).toBe(0);
  });

  it("deleting the child removes the tests", async () => {
    const { parentId, child } = await family("a@example.com");
    const event = await addTest(
      parentId,
      child.id,
      (await mathsTopics(1)).map((t) => t.id),
    );
    await startPracticeTest(db, child, event.id, opts);
    await deleteChild(db, parentId, child.id, child.nickname);
    expect(await db.practiceTest.count()).toBe(0);
  });
});

describe("another family", () => {
  it("can neither take, see nor delete a child's tests", async () => {
    const a = await family("a@example.com");
    const b = await family("b@example.com");
    const event = await addTest(
      a.parentId,
      a.child.id,
      (await mathsTopics(2)).map((t) => t.id),
    );

    // Another child cannot start a test from this child's calendar.
    expect(await startPracticeTest(db, b.child, event.id, opts)).toBeNull();
    expect(await canPracticeTest(db, b.child, event.id, true)).toBe(false);

    const id = (await startPracticeTest(db, a.child, event.id, opts))!;
    expect(await testView(db, b.child.id, id)).toBeNull();
    expect(
      await submitTestAnswer(db, b.child.id, { testId: id, index: 0, answer: "1" }),
    ).toMatchObject({ ok: false, reason: "not_found" });
    await takeTest(a.child.id, id, 1);
    expect(await testResult(db, b.child.id, id)).toBeNull();

    // Another parent: not found for the child, and their own child does not open it either.
    await expect(practiceTestsForParent(db, b.parentId, a.child.id)).rejects.toThrow(
      ChildNotFoundError,
    );
    await expect(practiceTestReport(db, b.parentId, a.child.id, id)).rejects.toThrow(
      ChildNotFoundError,
    );
    expect(await practiceTestReport(db, b.parentId, b.child.id, id)).toBeNull();
    await expect(deletePracticeTest(db, b.parentId, a.child.id, id)).rejects.toThrow(
      ChildNotFoundError,
    );
    expect(await deletePracticeTest(db, b.parentId, b.child.id, id)).toBe(false);
    expect(await db.practiceTest.count({ where: { id } })).toBe(1);
  });
});
