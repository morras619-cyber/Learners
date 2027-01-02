/**
 * After a practice test (#176, E3), with a real database and made-up children: a part that was not
 * right asks for a few NEW questions on exactly that part, and nothing else. Those answers, never
 * the test mark, then bring the lesson the app has always brought. Nothing is asked from an answer
 * that waits for a grown-up, was corrected or was met before, twice, or of another child.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { parentProgress } from "@/dashboard/parent-progress";
import { examTopics } from "@/exams/centre";
import { scriptedTestAnswer, startChosenTest, submitTestAnswer } from "@/exams/practice-test";
import { notCountedInTests } from "@/exams/ready-evidence";
import { homeMessagesFor } from "@/i18n/home";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { launchOf } from "@/lib/mobile-tutor";
import { seededRng } from "@/practice/numbers";
import { plannerFacts } from "./facts";
import { freshCheckHere, studySteps, topicHelp } from "./home";
import { plan } from "./plan";
import { startTestCheck, testChecks } from "./test-check";

const db = testDb();
const opts = { allowDraftContent: true };
const DAY = 86_400_000;
const switchTo = (on: boolean) => {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
};
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  switchTo(true);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function family(gradeNumber = 5, language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `fresh-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    language,
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  const device = await db.familyDevice.create({
    data: { userId: parent.id, tokenHash: `hash-fresh-${made}` },
  });
  return { parentId: parent.id, deviceId: device.id, child: await getChild(db, parent.id, c.id) };
}
type Family = Awaited<ReturnType<typeof family>>;
type Items = { items: { objectiveId: string; topicId: string; questionId: string }[] };

/** A finished test on two topics of a subject: everything right but the topic `a`. */
async function testOn(
  f: Family,
  code = "MATH",
  right = (topicId: string, a: string) => topicId !== a,
) {
  const list = (await examTopics(db, f.child, code, opts))!.terms.flatMap((t) => t.topics);
  const [a, b] = list;
  const testId = (await startChosenTest(
    db,
    f.child,
    { subjectCode: code, topicIds: [a.id, b.id] },
    { ...opts, rng: seededRng(7) },
  ))!;
  const { items } = (await db.practiceTest.findUniqueOrThrow({ where: { id: testId } }))
    .plan as unknown as Items;
  for (const [index, item] of items.entries()) {
    const answer = await scriptedTestAnswer(db, testId, index, right(item.topicId, a.id));
    expect((await submitTestAnswer(db, f.child.id, { testId, index, answer })).ok).toBe(true);
  }
  for (const w of await db.practiceTestAnswer.findMany({
    where: { practiceTestId: testId, markedBy: "waiting" },
  }))
    await db.practiceTestAnswer.updateMany({
      where: { practiceTestId: testId, questionIndex: w.questionIndex },
      data: { markedBy: "parent", marksAwarded: right(w.topicId, a.id) ? w.marks : 0 },
    });
  return { a: a.id, b: b.id, testId, items };
}
/** The class topic is the one that went well, so nothing else brings the other one up. */
async function missedOne(f: Family) {
  const t = await testOn(f);
  await setClassTopic(db, f.child.id, t.b, learnerOptions(f.child, true));
  return t;
}
const steps = (f: Family, id: string, now?: Date) =>
  studySteps(db, f.deviceId, f.child, [{ id, subjectCode: "MATH" }], homeMessagesFor("en"), {
    ...opts,
    now,
  }).then((m) => m.get(id));
/** Every question of the round answered alone, all right or none. */
async function finish(f: Family, id: string, correct: boolean) {
  const { items } = (await db.practiceSession.findUniqueOrThrow({ where: { id } }))
    .plan as unknown as Items;
  for (const [i, x] of items.entries())
    await db.attempt.create({
      data: {
        practiceSessionId: id,
        learnerProfileId: f.child.id,
        objectiveId: x.objectiveId,
        questionId: x.questionId,
        questionIndex: i,
        shown: { prompt: `${id}-${i}` },
        answerGiven: "1",
        isCorrect: correct,
      },
    });
  await db.practiceSession.update({
    where: { id },
    data: {
      completedAt: new Date(),
      questionCount: items.length,
      correctCount: correct ? items.length : 0,
    },
  });
}

describe("a part that was not right in a practice test", () => {
  it("asks the kind of question that was missed first, where the part has more than one", async () => {
    const f = await family(4);
    const part = await db.objective.findFirstOrThrow({
      where: { code: "G4-T2-02-04" },
      select: { id: true, topicId: true, questions: { select: { id: true, templateKey: true } } },
    });
    for (const kind of ["word-problem", "ratio-rate"]) {
      await db.practiceTest.deleteMany({ where: { learnerProfileId: f.child.id } });
      await db.practiceSession.deleteMany({ where: { learnerProfileId: f.child.id } });
      const testId = (await startChosenTest(
        db,
        f.child,
        { subjectCode: "MATH", topicIds: [part.topicId] },
        { ...opts, rng: seededRng(7) },
      ))!;
      const missed = part.questions.find((q) => q.templateKey === kind)!.id;
      const { items } = (await db.practiceTest.findUniqueOrThrow({ where: { id: testId } }))
        .plan as unknown as Items;
      expect(items.some((x) => x.questionId === missed)).toBe(true);
      for (const [index, item] of items.entries()) {
        const answer = await scriptedTestAnswer(db, testId, index, item.questionId !== missed);
        await submitTestAnswer(db, f.child.id, { testId, index, answer });
      }
      const id = (await startTestCheck(db, f.child, part.topicId, opts))!;
      const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
      const asks = (plan as unknown as Items).items;
      expect(new Set(asks.map((x) => x.objectiveId))).toEqual(new Set([part.id]));
      // Five questions over the two kinds: three of the missed one, two of the other.
      expect(asks.filter((x) => x.questionId === missed)).toHaveLength(3);
    }
  });

  it("asks for a short check on exactly that part, on every door, with new questions", async () => {
    const f = await family();
    const t = await missedOne(f);
    expect((await testChecks(db, f.child, opts)).map((x) => x.topicId)).toEqual([t.a]);
    const step = (await steps(f, t.a))!;
    expect(step.activity).toMatchObject({ source: "test_check", purpose: "independent_check" });
    expect(
      await freshCheckHere(db, f.deviceId, f.child, { id: t.a, subject: { code: "MATH" } }, opts),
    ).toMatchObject({ title: step.title });
    expect(await steps(f, t.b)).toBeUndefined();
    expect(launchOf(step.activity)).toMatchObject({ topicId: t.a, begin: "fresh" });
    // The words are the board's own calm ones: nothing about the test or a mistake.
    expect(`${step.title} ${step.action}`).not.toMatch(/test|wrong|again|hard|mistake|%/i);

    const id = (await startTestCheck(db, f.child, t.a, opts))!;
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    const { items } = s.plan as unknown as Items;
    const missed = t.items.filter((x) => x.topicId === t.a).map((x) => x.objectiveId);
    expect(s).toMatchObject({ kind: "practice", activity: "round", topicId: t.a });
    expect(items).toHaveLength(5);
    expect(items.every((x) => missed.includes(x.objectiveId))).toBe(true);
    const authored = await db.question.findMany({
      where: { id: { in: items.map((x) => x.questionId) }, source: "authored" },
      select: { id: true },
    });
    const inTest = new Set(t.items.map((x) => x.questionId));
    expect(authored.some((q) => inTest.has(q.id))).toBe(false);
  });

  it("the check's own answers bring the lesson, the test never does", async () => {
    const f = await family();
    const t = await missedOne(f);
    expect(await topicHelp(db, f.deviceId, f.child, t.a, opts)).toBeNull();
    const facts = await plannerFacts(db, f.parentId, f.child.id, opts);
    expect(facts.difficulties ?? []).toEqual([]);
    expect(plan(facts, "home").forAdults).toEqual([]);
    await finish(f, (await startTestCheck(db, f.child, t.a, opts))!, false);
    // The next day: the existing help, on that topic, with a lesson.
    const now = new Date(Date.now() + DAY);
    expect(await topicHelp(db, f.deviceId, f.child, t.a, { ...opts, now })).toMatchObject({
      way: "lesson",
    });
    expect((await steps(f, t.a, now))?.activity.source).toBe("difficulty");
  });

  it("asked once: a round that goes well ends it, and so does any other answer on that part", async () => {
    const f = await family();
    const t = await missedOne(f);
    const parts = new Set(t.items.filter((x) => x.topicId === t.a).map((x) => x.objectiveId));
    for (let i = 0; i < parts.size; i++) {
      const id = await startTestCheck(db, f.child, t.a, opts);
      if (!id) break;
      await finish(f, id, true);
    }
    expect(await testChecks(db, f.child, opts)).toEqual([]);
    expect(await startTestCheck(db, f.child, t.a, opts)).toBeNull();
    expect(await steps(f, t.a)).toBeUndefined();
  });

  it("a later test where the part went right ends it, and an old test asks nothing", async () => {
    const f = await family();
    const t = await missedOne(f);
    const later = { ...opts, now: new Date(Date.now() + 9 * DAY) };
    expect(await testChecks(db, f.child, later)).toEqual([]);
    // Another test right after it, all right: only a part asked there with a NEW question is settled.
    const again = await testOn(f, "MATH", () => true);
    const old = (await notCountedInTests(db, f.child.id, [again.testId])).get(again.testId)!;
    const settled = new Set(again.items.flatMap((x, i) => (old.has(i) ? [] : [x.objectiveId])));
    const left = t.items.filter((x) => x.topicId === t.a && !settled.has(x.objectiveId));
    expect(await testChecks(db, f.child, opts)).toHaveLength(left.length > 0 ? 1 : 0);
  });

  it("answers that wait for a grown-up ask nothing", async () => {
    const f = await family();
    const t = await missedOne(f);
    await db.practiceTestAnswer.updateMany({
      where: { practiceTestId: t.testId, topicId: t.a },
      data: { markedBy: "waiting", marksAwarded: null },
    });
    expect(await testChecks(db, f.child, opts)).toEqual([]);
  });

  it("questions the child had met before the test ask nothing", async () => {
    const f = await family();
    const t = await missedOne(f);
    const early = new Date(Date.now() - 20 * DAY);
    const {
      id: _id,
      plan: stored,
      ...first
    } = await db.practiceTest.findUniqueOrThrow({
      where: { id: t.testId },
    });
    const copy = await db.practiceTest.create({
      data: { ...first, plan: stored as never, startedAt: early, completedAt: early },
    });
    const answers = await db.practiceTestAnswer.findMany({ where: { practiceTestId: t.testId } });
    await db.practiceTestAnswer.createMany({
      data: answers.map((a) => ({ ...a, practiceTestId: copy.id, answeredAt: early }) as never),
    });
    expect(await testChecks(db, f.child, opts)).toEqual([]);
  });

  it("only this child's own tests are read", async () => {
    const f = await family();
    const t = await missedOne(f);
    const other = await family();
    expect(await testChecks(db, other.child, opts)).toEqual([]);
    expect(await startTestCheck(db, other.child, t.a, opts)).toBeNull();
  });

  it("one test never tells the parent that a topic needs more teaching", async () => {
    const f = await family();
    await missedOne(f);
    for (const language of ["en", "af"] as const) {
      const p = await parentProgress(db, f.parentId, f.child.id, {
        language,
        ...opts,
        teachingEngine: true,
      });
      expect(p.subjects.flatMap((x) => x.items).some((x) => x.group === "needs")).toBe(false);
      expect(p.youCan.kind).not.toBe("try_together");
    }
  });

  it("switched off, the study cards and the planner are as before", async () => {
    const f = await family();
    const t = await missedOne(f);
    switchTo(false);
    expect(await steps(f, t.a)).toBeUndefined();
  });
});
