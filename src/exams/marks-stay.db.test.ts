/**
 * A mark once given stays (docs/specs/marking-integrity.md, SM4; work package 09, W24). After a
 * child has answered, the stored questions are changed: another accepted answer, another memo,
 * another right option. Everything that reads the child's work must say exactly what it said
 * before. Each reader looks at the answer as it was stored, never at the question as it is now.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Prisma } from "@/generated/prisma/client";
import { parentProgress } from "@/dashboard/parent-progress";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { evidenceOf, progressFromOwnWork } from "@/evidence/child";
import { exportChildData } from "@/lib/child-data";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import {
  SESSION_LENGTH,
  scriptedAnswer,
  scriptedHelpAnswer,
  startPractice,
  submitAnswer,
  submitHelp,
} from "@/practice/session";
import { readWrittenFile, writtenFiles } from "@/questions/import-written";
import { markWritten, writtenKey, writtenMemo, type WrittenQuestion } from "@/questions/written";
import { checkedTestReport, checkedTestResult, checkedTestsForParent } from "./checked-answers";
import { checkTestAnswer } from "./practice-test";
import { upcomingReady } from "./ready";
import { submitTypedAnswer } from "./typed-answer";

vi.mock("server-only", () => ({}));

const db = testDb();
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
  const child = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, childId: child.id };
}

const bank = new Map(
  writtenFiles().flatMap((p) => {
    const { file } = readWrittenFile(p);
    return file.questions.map((q) => [q.id, { q, subject: file.subject }] as const);
  }),
);

/** A test with exactly these written questions, as startPracticeTest stores it. */
async function testOf(childId: string, keys: string[], language: "en" | "af" = "en") {
  const items = [];
  for (const key of keys) {
    const { q } = bank.get(key)!;
    const row = await db.question.findUniqueOrThrow({
      where: { authoredKey: key },
      select: { id: true, objective: { select: { id: true, topicId: true } } },
    });
    const wk = writtenKey(q, language);
    items.push({
      questionId: row.id,
      objectiveId: row.objective.id,
      topicId: row.objective.topicId,
      written: {
        key: wk,
        memo: writtenMemo(q, language),
        view: {
          format: q.format,
          prompt: q[language].prompt,
          marks: q.marks,
          maxLength: { type_word: 30, type_short: 120, written: 300, on_paper: 0 }[q.format],
          language,
        },
      },
    });
  }
  const subject = await db.subject.findUniqueOrThrow({
    where: { code: bank.get(keys[0])!.subject },
  });
  const plan = {
    items,
    showsDraft: true,
    language,
    blueprint: null,
    onPaper: [],
    missingTopicIds: [],
  };
  const t = await db.practiceTest.create({
    data: {
      learnerProfileId: childId,
      subjectId: subject.id,
      minutes: 10,
      plan: JSON.parse(JSON.stringify(plan)),
    },
  });
  return t.id;
}
const answer = async (childId: string, testId: string, answers: string[]) => {
  for (const [index, a] of answers.entries())
    expect(await submitTypedAnswer(db, childId, { testId, index, answer: a }), a).toMatchObject({
      ok: true,
    });
};

const NOW = new Date();
const word = "NST-G6-T1-01-01-W1";

/** Everything a parent, the child or the planner is told about this child's work. */
async function everyReader(f: { parentId: string; childId: string }, testId: string) {
  const drafts = { allowDraftContent: true, now: NOW };
  const topics = await db.topic.findMany({
    where: { subject: { code: "NST" }, grade: { number: 6 } },
    select: { id: true },
  });
  const [evidence, mine, report, list, result, progress, ready, download] = [
    await evidenceOf(db, f.childId),
    await progressFromOwnWork(
      db,
      f.childId,
      topics.map((t) => t.id),
    ),
    await checkedTestReport(db, f.parentId, f.childId, testId),
    await checkedTestsForParent(db, f.parentId, f.childId),
    await checkedTestResult(db, f.childId, testId),
    await parentProgress(db, f.parentId, f.childId, {
      ...drafts,
      language: "en",
      teachingEngine: false,
    }),
    await upcomingReady(db, f.parentId, drafts),
    await exportChildData(db, f.parentId, f.childId, NOW),
  ];
  // The download itself is written in the log of events: that line is not about the child's work.
  const events = download.events.filter((e) => e.action !== "learner.data_exported");
  return JSON.parse(
    JSON.stringify({
      evidence,
      mine,
      report,
      list,
      result,
      progress,
      ready,
      download: { ...download, events },
    }),
  ) as Record<string, unknown>;
}

describe("a mark once given", () => {
  it("stays when the question's answer, memo and options are changed afterwards", async () => {
    const f = await family("stays@example.com");
    const objective = bank.get(word)!.q.objective;
    const sentence = [...bank].find(
      ([, b]) => b.q.format === "written" && b.q.objective.slice(0, 12) === objective.slice(0, 12),
    )![0];

    // A practice test: one word the app marks right, one sentence the parent marks.
    const testId = await testOf(f.childId, [word, sentence]);
    const right = bank.get(word)!.q.en.accept![0];
    await answer(f.childId, testId, [right, "something about it"]);
    expect(
      await checkTestAnswer(db, f.parentId, { childId: f.childId, testId, index: 1, ticked: [0] }),
    ).toMatchObject({ ok: true });

    // A round of practice on the same topic, some right and some wrong.
    const { topicId } = await db.objective.findFirstOrThrow({ where: { code: objective } });
    const learner = await db.learnerProfile.findUniqueOrThrow({ where: { id: f.childId } });
    const session = (await startPractice(db, learner, topicId, { allowDraftContent: true }))!;
    for (let index = 0; index < SESSION_LENGTH; index++) {
      const given = await scriptedAnswer(db, session, index, index !== 1);
      const r = await submitAnswer(db, f.childId, { sessionId: session, index, answer: given });
      expect(r.ok).toBe(true);
      // The wrong one opens the help steps; the child does them before the next question.
      for (let step = 0; index === 1 && step < 4; step++) {
        const again = await scriptedHelpAnswer(db, session, true);
        if (!again) break;
        await submitHelp(db, f.childId, { sessionId: session, ...again });
      }
    }
    // The test on the calendar, so that "Ready for the test?" speaks about the topic too.
    const subject = await db.subject.findUniqueOrThrow({ where: { code: "NST" } });
    await db.calendarEvent.create({
      data: {
        learnerProfileId: f.childId,
        subjectId: subject.id,
        kind: "test",
        title: "NST test",
        date: new Date(NOW.getTime() + 5 * 86_400_000),
        topics: { create: [{ topicId }] },
      },
    });

    const before = await everyReader(f, testId);
    expect(before.report).toMatchObject({ test: { marksAwarded: 2 } });
    expect((before.evidence as unknown[]).length).toBeGreaterThan(5);

    // Now every question the child answered changes under its own id.
    const answered = await db.question.findMany({
      where: {
        OR: [
          { attempts: { some: { learnerProfileId: f.childId } } },
          { authoredKey: { in: [word, sentence] } },
        ],
      },
    });
    expect(answered.length).toBeGreaterThan(3);
    let turned = 0;
    for (const q of answered) {
      const c = structuredClone(q.content) as Record<string, unknown>;
      if (c.en && (c.en as { points?: unknown }).points) {
        const w = c as unknown as WrittenQuestion;
        for (const l of ["en", "af"] as const) {
          w[l].accept = w[l].accept && ["zebra"];
          w[l].points = w[l].points.map(() => "Something else");
          w[l].model = "zebra";
          w[l].prompt = "Another question";
        }
      } else if (typeof c.answer === "string") {
        c.answer = c.answer === "a" ? "b" : "a";
        turned++;
      }
      await db.question.update({
        where: { id: q.id },
        data: { content: c as Prisma.InputJsonValue },
      });
    }
    expect(turned).toBeGreaterThan(0);
    // Control: the changed question really would mark the same answer differently.
    const stored = await db.question.findUniqueOrThrow({ where: { authoredKey: word } });
    const now = { id: word, objective, ...(stored.content as object) } as WrittenQuestion;
    expect(markWritten(writtenKey(now, "en"), right)).toMatchObject({ status: "check" });

    const after = await everyReader(f, testId);
    for (const reader of Object.keys(before)) expect(after[reader], reader).toEqual(before[reader]);
  });
});
