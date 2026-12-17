/**
 * Written answers in practice tests (Stage 46) with the database:
 *  - Grades 4-7 get written questions in a practice test; Grade 3 never does, and everyday
 *    practice never does;
 *  - typed answers that cannot be stored are refused (nothing typed, too long, "@", a phone
 *    number), and nothing is stored for them;
 *  - the code marks only what it is sure of; the rest waits for the parent;
 *  - the parent marks with the memo's points, and the test's totals always add up;
 *  - another family's parent can neither see nor mark the answers;
 *  - the import never changes a reviewed question, or a draft's format or marks.
 */
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { createEvent } from "@/lib/calendar";
import { deleteChild, exportChildData } from "@/lib/child-data";
import { giveAccountConsent } from "@/lib/consent";
import { ChildNotFoundError, createChild, getChild } from "@/lib/learners";
import { questionsForTopics } from "@/practice/session";
import { importWrittenFile, parseWrittenFile, readWrittenFile } from "@/questions/import-written";
import { QuestionImportError, readQuestionFile } from "@/questions/import";
import { WRITTEN_DB_TYPES, type WrittenKey } from "@/questions/written";
import {
  answersToCheck,
  checkTestAnswer,
  practiceTestReport,
  scriptedTestAnswer,
  startPracticeTest,
  submitTestAnswer,
  testResult,
  testView,
  type WrittenItem,
} from "./practice-test";

const db = testDb();
// Curriculum is read-only to the website role: fixtures and imports go through the privileged test connection.
const fixtures = adminDb();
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

async function family(email: string, gradeNumber = 6) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, child: await getChild(db, parent.id, c.id) };
}

const topicsOf = (subject: string, grade: number, term = 1) =>
  db.topic.findMany({
    where: {
      subject: { code: subject },
      grade: { number: grade },
      kind: "topic",
      term: { number: term },
    },
    orderBy: { sortOrder: "asc" },
  });

async function addTest(
  parentId: string,
  childId: string,
  topicIds: string[],
  subjectCode: string,
  kind: "test" | "exam" = "test",
) {
  await createEvent(
    db,
    parentId,
    childId,
    { kind, title: "Test", date: "2027-03-12", subjectCode, topicIds },
    opts,
  );
  return db.calendarEvent.findFirstOrThrow({
    where: { learnerProfileId: childId },
    orderBy: { createdAt: "desc" },
  });
}

type PlanItem = { written?: WrittenItem; variant?: unknown };
async function planItems(testId: string) {
  const t = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
  return (t.plan as unknown as { items: PlanItem[] }).items;
}

/** A Grade 6 Natural Sciences test on Term 1, started. */
async function nstTest(parentId: string, child: Awaited<ReturnType<typeof getChild>>) {
  const topics = await topicsOf("NST", 6);
  const event = await addTest(
    parentId,
    child.id,
    topics.map((t) => t.id),
    "NST",
  );
  const id = (await startPracticeTest(db, child, event.id, opts))!;
  expect(id).toBeTruthy();
  return id;
}

/** Answer questions in order up to (not including) `upTo`, right where possible. */
async function answerUpTo(childId: string, testId: string, upTo: number, from = 0) {
  for (let i = from; i < upTo; i++) {
    const answer = await scriptedTestAnswer(db, testId, i, true);
    const r = await submitTestAnswer(db, childId, { testId, index: i, answer });
    expect(r.ok).toBe(true);
  }
}

describe("building a test with written answers", () => {
  it("mixes written questions into a Grade 6 test, within the limits", async () => {
    const { parentId, child } = await family("a@example.com");
    const id = await nstTest(parentId, child);
    const items = await planItems(id);
    const written = items.filter((i) => i.written);
    expect(written.length).toBeGreaterThan(0);
    expect(items.some((i) => i.variant)).toBe(true);
    const formats = written.map((i) => i.written!.key.format);
    // At most 8 answers for the parent to check, and at most 1 on paper.
    const parentChecks = formats.filter((f) => f === "written" || f === "on_paper").length;
    expect(parentChecks).toBeLessThanOrEqual(8);
    expect(formats.filter((f) => f === "on_paper").length).toBeLessThanOrEqual(1);
    // An on-paper answer comes last.
    const paperAt = formats.indexOf("on_paper");
    if (paperAt >= 0) expect(items.at(-1)!.written?.key.format).toBe("on_paper");

    // The child's screen gets the question but never the model answer or the accepted answers.
    const first = items.findIndex((i) => i.written);
    await answerUpTo(child.id, id, first);
    const view = (await testView(db, child.id, id))!;
    expect(view.current).toMatchObject({ type: "written" });
    const w = items[first].written!;
    expect(JSON.stringify(view)).not.toContain(w.memo.model);
    expect(JSON.stringify(view)).not.toContain(`"accept"`);
    expect(JSON.stringify(view)).not.toContain(`"points"`);
  });

  it("never gives a Grade 3 child a written question", async () => {
    const { parentId, child } = await family("a@example.com", 3);
    const topics = await topicsOf("ENGHL", 3);
    // A written question placed on a Grade 3 objective (no real file has one) is still never used.
    const objective = await db.objective.findFirstOrThrow({
      where: { topicId: topics[0].id },
      orderBy: { sortOrder: "asc" },
    });
    const sample = await db.question.findFirstOrThrow({ where: { type: "type_word" } });
    await fixtures.question.create({
      data: {
        objectiveId: objective.id,
        type: "type_word",
        source: "authored",
        authoredKey: "TEST-G3-W1",
        prompt: sample.prompt,
        answer: sample.answer,
        content: sample.content!,
      },
    });
    try {
      const event = await addTest(
        parentId,
        child.id,
        topics.map((t) => t.id),
        "ENGHL",
      );
      const id = await startPracticeTest(db, child, event.id, opts);
      if (id) expect((await planItems(id)).some((i) => i.written)).toBe(false);
    } finally {
      await fixtures.question.delete({ where: { authoredKey: "TEST-G3-W1" } });
    }
  });

  it("keeps written questions out of everyday practice", async () => {
    const { child } = await family("a@example.com");
    const topics = await topicsOf("NST", 6);
    const qs = await questionsForTopics(
      db,
      child,
      topics.map((t) => t.id),
      true,
    );
    expect(qs.length).toBeGreaterThan(0);
    expect(qs.some((q) => WRITTEN_DB_TYPES.includes(q.type as never))).toBe(false);
  });
});

describe("typing an answer", () => {
  it("refuses what cannot be stored, marks what it is sure of, and sends the rest to the parent", async () => {
    const { parentId, child } = await family("a@example.com");
    const id = await nstTest(parentId, child);
    const items = await planItems(id);
    const typedAt = items.findIndex(
      (i) => i.written && ["type_word", "type_short", "written"].includes(i.written.key.format),
    );
    expect(typedAt).toBeGreaterThanOrEqual(0);
    await answerUpTo(child.id, id, typedAt);

    const send = (answer: string) =>
      submitTestAnswer(db, child.id, { testId: id, index: typedAt, answer });
    expect(await send("   ")).toEqual({ ok: false, reason: "empty" });
    expect(await send("me@example.com")).toEqual({ ok: false, reason: "not_allowed" });
    expect(await send("call 0821234567")).toEqual({ ok: false, reason: "long_number" });
    expect(await send("x".repeat(301))).toEqual({ ok: false, reason: "too_long" });
    expect(await send("I like it 😀")).toEqual({ ok: false, reason: "not_allowed" });
    // Nothing was stored for the refused answers.
    expect(await db.practiceTestAnswer.count({ where: { practiceTestId: id } })).toBe(typedAt);

    const key = items[typedAt].written!.key as WrittenKey;
    const answer = await scriptedTestAnswer(db, id, typedAt, true);
    expect((await send(answer)).ok).toBe(true);
    const row = await db.practiceTestAnswer.findUniqueOrThrow({
      where: { practiceTestId_questionIndex: { practiceTestId: id, questionIndex: typedAt } },
    });
    expect(row.answerGiven).toBe(answer);
    expect(row.marks).toBe(items[typedAt].written!.memo.marks);
    if (key.format === "written") {
      // Kind C always goes to the grown-up.
      expect(row).toMatchObject({ markedBy: "waiting", marksAwarded: null, isCorrect: false });
    } else {
      // An accepted answer is marked right by the app.
      expect(row).toMatchObject({ markedBy: "app", marksAwarded: 1, isCorrect: true });
    }
  });

  it("finishes with totals that add up, and the parent's marks change them", async () => {
    const { parentId, child } = await family("a@example.com");
    const id = await nstTest(parentId, child);
    const items = await planItems(id);
    await answerUpTo(child.id, id, items.length);

    const result = (await testResult(db, child.id, id))!;
    const answers = await db.practiceTestAnswer.findMany({
      where: { practiceTestId: id },
      orderBy: { questionIndex: "asc" },
    });
    const sum = (f: (a: (typeof answers)[number]) => number) =>
      answers.reduce((s, a) => s + f(a), 0);
    expect(result.marksTotal).toBe(sum((a) => a.marks));
    expect(result.marksAwarded).toBe(sum((a) => a.marksAwarded ?? 0));
    expect(result.waitingCount).toBe(answers.filter((a) => a.markedBy === "waiting").length);
    expect(result.waitingCount).toBeGreaterThan(0);
    // An on-paper answer stores nothing typed.
    const paper = items.findIndex((i) => i.written?.key.format === "on_paper");
    if (paper >= 0) expect(answers[paper].answerGiven).toBe("");
    // The child's results show the waiting answers with the model answer.
    const waitingView = result.answers.find((a) => a.markedBy === "waiting")!;
    expect(waitingView.written?.model).toBeTruthy();

    expect(await answersToCheck(db, parentId, child.id)).toBe(result.waitingCount);

    // The parent ticks every point of the first waiting answer: full marks.
    const w = answers.find((a) => a.markedBy === "waiting")!;
    const all = [...Array(w.marks).keys()];
    expect(
      await checkTestAnswer(db, parentId, {
        childId: child.id,
        testId: id,
        index: w.questionIndex,
        ticked: all,
      }),
    ).toEqual({ ok: true, marksAwarded: w.marks });
    let after = (await testResult(db, child.id, id))!;
    expect(after.waitingCount).toBe(result.waitingCount - 1);
    expect(after.marksAwarded).toBe(result.marksAwarded + w.marks);
    expect(await answersToCheck(db, parentId, child.id)).toBe(result.waitingCount - 1);
    const checked = await db.practiceTestAnswer.findUniqueOrThrow({
      where: {
        practiceTestId_questionIndex: { practiceTestId: id, questionIndex: w.questionIndex },
      },
    });
    expect(checked).toMatchObject({ markedBy: "parent", isCorrect: true });
    expect(checked.pointsTicked).toEqual(all);
    expect(checked.checkedAt).toBeTruthy();

    // Changing the mark to nothing: the totals follow.
    await checkTestAnswer(db, parentId, {
      childId: child.id,
      testId: id,
      index: w.questionIndex,
      ticked: [],
    });
    after = (await testResult(db, child.id, id))!;
    expect(after.marksAwarded).toBe(result.marksAwarded);
    expect(after.waitingCount).toBe(result.waitingCount - 1);

    // Points that do not exist, repeated points, or a tap answer are refused.
    const check = (index: number, ticked: unknown) =>
      checkTestAnswer(db, parentId, { childId: child.id, testId: id, index, ticked });
    expect(await check(w.questionIndex, [w.marks])).toEqual({ ok: false, reason: "bad_points" });
    expect(await check(w.questionIndex, [0, 0])).toEqual({ ok: false, reason: "bad_points" });
    expect(await check(w.questionIndex, "all")).toEqual({ ok: false, reason: "bad_points" });
    const tap = items.findIndex((i) => !i.written);
    expect(await check(tap, [])).toEqual({ ok: false, reason: "not_written" });
    expect(await check(99, [])).toEqual({ ok: false, reason: "not_found" });

    // The parent's report counts marks.
    const report = (await practiceTestReport(db, parentId, child.id, id))!;
    expect(report).toBeTruthy();
  });

  it("cannot be checked before the test is finished", async () => {
    const { parentId, child } = await family("a@example.com");
    const id = await nstTest(parentId, child);
    const items = await planItems(id);
    const first = items.findIndex((i) => i.written);
    await answerUpTo(child.id, id, first + 1);
    expect(
      await checkTestAnswer(db, parentId, {
        childId: child.id,
        testId: id,
        index: first,
        ticked: [0],
      }),
    ).toEqual({ ok: false, reason: "not_finished" });
  });

  it("is in the data download and deleted with the child", async () => {
    const { parentId, child } = await family("a@example.com");
    const id = await nstTest(parentId, child);
    const items = await planItems(id);
    await answerUpTo(child.id, id, items.length);
    const typed = await db.practiceTestAnswer.findFirstOrThrow({
      where: { practiceTestId: id, answerGiven: { not: "" } },
    });
    const data = await exportChildData(db, parentId, child.id);
    expect(JSON.stringify(data)).toContain(JSON.stringify(typed.answerGiven).slice(1, -1));
    expect(JSON.stringify(data)).toContain(`"markedBy"`);
    await deleteChild(db, parentId, child.id, child.nickname);
    expect(await db.practiceTestAnswer.count({ where: { practiceTestId: id } })).toBe(0);
  });
});

describe("Grade 7 written answers (Stage 48a)", () => {
  const SUBJECTS = ["NS", "TECH", "SSH", "SSG", "EMS", "LO", "ENGHL"];
  const G7_FILES = SUBJECTS.concat(["ENGFAL", "AFRHL", "AFRFAL"]).map(
    (s) => `data/questions/${s.toLowerCase()}/grade7-written.json`,
  );

  it("every Grade 7 written question is in the database, as a draft", async () => {
    const inFiles = G7_FILES.flatMap((p) => readWrittenFile(p).file.questions.map((q) => q.id));
    expect(inFiles.length).toBeGreaterThan(400);
    const rows = await db.question.findMany({
      where: { authoredKey: { in: inFiles } },
      select: { status: true },
    });
    expect(rows.length).toBe(inFiles.length);
    expect(rows.every((r) => r.status === "draft")).toBe(true);
  });

  it("a June exam in each Grade 7 subject mixes in written questions, within the limits", async () => {
    const { parentId, child } = await family("g7@example.com", 7);
    for (const subject of SUBJECTS) {
      const topics = await topicsOf(subject, 7, 2);
      expect(topics.length, subject).toBeGreaterThan(0);
      const event = await addTest(
        parentId,
        child.id,
        topics.map((t) => t.id),
        subject,
        "exam",
      );
      const id = (await startPracticeTest(db, child, event.id, opts))!;
      expect(id, subject).toBeTruthy();
      const formats = (await planItems(id))
        .filter((i) => i.written)
        .map((i) => i.written!.key.format);
      expect(formats.length, subject).toBeGreaterThan(0);
      const parentChecks = formats.filter((f) => f === "written" || f === "on_paper").length;
      expect(parentChecks, subject).toBeLessThanOrEqual(8);
      expect(formats.filter((f) => f === "on_paper").length, subject).toBeLessThanOrEqual(1);
    }
  });
});

describe("another family", () => {
  it("can neither see nor mark a child's written answers", async () => {
    const mine = await family("a@example.com");
    const other = await family("b@example.com");
    const id = await nstTest(mine.parentId, mine.child);
    const items = await planItems(id);
    await answerUpTo(mine.child.id, id, items.length);
    const w = await db.practiceTestAnswer.findFirstOrThrow({
      where: { practiceTestId: id, markedBy: "waiting" },
    });

    // Using my child's id: refused (the child is not theirs).
    await expect(
      checkTestAnswer(db, other.parentId, {
        childId: mine.child.id,
        testId: id,
        index: w.questionIndex,
        ticked: [0],
      }),
    ).rejects.toThrow(ChildNotFoundError);
    await expect(answersToCheck(db, other.parentId, mine.child.id)).rejects.toThrow(
      ChildNotFoundError,
    );
    // Using their own child's id with my test: not found.
    expect(
      await checkTestAnswer(db, other.parentId, {
        childId: other.child.id,
        testId: id,
        index: w.questionIndex,
        ticked: [0],
      }),
    ).toEqual({ ok: false, reason: "not_found" });
    // Another child cannot read the test's results either.
    expect(await testResult(db, other.child.id, id)).toBeNull();
    // Nothing changed.
    expect(
      await db.practiceTestAnswer.findUniqueOrThrow({
        where: {
          practiceTestId_questionIndex: { practiceTestId: id, questionIndex: w.questionIndex },
        },
      }),
    ).toMatchObject({
      markedBy: "waiting",
      marksAwarded: null,
    });
  });
});

describe("importing written questions", () => {
  const path = "data/questions/nst/grade6-written.json";
  const tapPassages = () => readQuestionFile("data/questions/nst/grade6.json").passages;
  const fileWith = (change: (q: Record<string, unknown>) => void) => {
    const json = JSON.parse(readFileSync(path, "utf8"));
    change(json.questions[0]);
    return parseWrittenFile(json, tapPassages());
  };

  it("loads the file again without changes, and corrects a draft's wording", async () => {
    expect(await importWrittenFile(fixtures, readWrittenFile(path))).toEqual({
      created: 0,
      updated: 0,
    });
    const reworded = fileWith((q) => {
      (q.en as { prompt: string }).prompt += " (reworded)";
    });
    expect(await importWrittenFile(fixtures, reworded)).toEqual({ created: 0, updated: 1 });
    await importWrittenFile(fixtures, readWrittenFile(path)); // back as it was
  });

  it("never changes a draft's marks, or a reviewed question", async () => {
    const first = readWrittenFile(path).file.questions[0];
    const typed = first.format === "type_word" || first.format === "type_short";
    if (!typed) {
      const remarked = fileWith((q) => {
        q.marks = (q.marks as number) + 1;
        (q.en as { points: string[] }).points.push("Another point");
        (q.af as { points: string[] }).points.push("Nog 'n punt");
      });
      await expect(importWrittenFile(fixtures, remarked)).rejects.toThrow(QuestionImportError);
    }
    await fixtures.question.update({
      where: { authoredKey: first.id },
      data: { status: "in_review" },
    });
    try {
      const reworded = fileWith((q) => {
        (q.en as { prompt: string }).prompt += " (reworded)";
      });
      await expect(importWrittenFile(fixtures, reworded)).rejects.toThrow(QuestionImportError);
    } finally {
      await fixtures.question.update({
        where: { authoredKey: first.id },
        data: { status: "draft" },
      });
    }
  });
});
