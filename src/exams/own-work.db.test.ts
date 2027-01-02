/**
 * #67 Q6-c, with a real database: "Ready for the test?" and the study plan count only the child's
 * own work on questions new to them (src/learning/independence.ts). A repeated question keeps its
 * mark but never makes a topic "Ready", supported practice never did, and a topic the Brain rests
 * is never "Ready". Made-up children only.
 */
import { plainAnswer } from "@/app/account/children/[childId]/progress/plain-answer";
import { randomUUID } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Prisma } from "@/generated/prisma/client";
import { ReadyCard } from "@/app/account/calendar/ReadyCard";
import { TestResults } from "@/app/account/children/[childId]/progress/ProgressOverview";
import { parentChildProgress } from "@/lib/mobile-parent";
import { countedOf } from "@/dashboard/day-work";
import { parentProgress } from "@/dashboard/parent-progress";
import { evidenceOf } from "@/evidence/child";
import { evidenceLines, markedByParent } from "@/i18n/parent/evidence";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { testAnswersBesideBrain } from "@/learning/planner/test-answers-shadow";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { planFor } from "@/lib/study";
import { learningProgress } from "@/practice/child-progress";
import { checkedTestReport, checkedTestsForParent } from "./checked-answers";
import { helpTonight } from "./help-tonight";
import { ownProgress, sameQuestionKey } from "./own-work";
import {
  scriptedTestAnswer,
  startPracticeTest,
  submitTestAnswer,
  testResult,
} from "./practice-test";
import { readyForTest } from "./ready";

vi.mock("server-only", () => ({}));

const db = testDb();
const opts = { allowDraftContent: true };
const today = todayInSA();
const ago = (days: number, minute = 0) =>
  new Date(Date.now() - days * 86_400_000 + minute * 60_000);

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  // Question 361: only with this switch (ready-evidence.ts). The last test covers "off".
  vi.stubEnv("INTELLIGENT_HOME", "true");
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function family(gradeNumber = 5) {
  const parent = await db.user.create({
    data: { email: `own-work-${++made}@example.test`, emailVerified: true },
  });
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
type Family = Awaited<ReturnType<typeof family>>;

async function mathsTest(f: Family, topicId?: string) {
  const id =
    topicId ??
    (
      await db.topic.findFirstOrThrow({
        where: { subject: { code: "MATH" }, grade: { number: 5 }, kind: "topic" },
        orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
      })
    ).id;
  const date = addDays(today, 10);
  const [eventId] = await createEvent(
    db,
    f.parentId,
    f.child.id,
    { kind: "test", title: "Maths test", date, subjectCode: "MATH", topicIds: [id] },
    opts,
  );
  return { eventId, topicId: id };
}

/** Answer a whole test; `right` says which positions are answered correctly. */
async function take(f: Family, testId: string, right: (i: number) => boolean) {
  for (let index = 0, finished = false; !finished; index++) {
    const answer = await scriptedTestAnswer(db, testId, index, right(index));
    const r = await submitTestAnswer(db, f.child.id, { testId, index, answer });
    if (!r.ok) throw new Error(r.reason);
    finished = r.finished;
  }
}

/** The questions of a finished test, answered before in everyday practice by `learnerId`. */
async function metBefore(learnerId: string, topicId: string, testId: string) {
  const answers = await db.practiceTestAnswer.findMany({ where: { practiceTestId: testId } });
  const objectiveOf = new Map(
    (
      await db.question.findMany({
        where: { id: { in: answers.map((a) => a.questionId) } },
        select: { id: true, objectiveId: true },
      })
    ).map((q) => [q.id, q.objectiveId]),
  );
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId,
      startedAt: ago(3),
      completedAt: ago(3),
      plan: { allowDraft: true },
    },
  });
  await db.attempt.createMany({
    data: answers.map((a, i) => ({
      practiceSessionId: session.id,
      learnerProfileId: learnerId,
      objectiveId: objectiveOf.get(a.questionId)!,
      questionId: a.questionId,
      questionIndex: i,
      shown: a.shown as Prisma.InputJsonValue,
      answerGiven: "x",
      isCorrect: false,
      answeredAt: ago(3, i),
    })),
  });
}

const card = async (f: Family, eventId: string) =>
  (await readyForTest(db, f.parentId, eventId, opts)).card!;

it("knows the same question again: not other numbers under the same words, not a new order", () => {
  const q = { prompt: "Which list is right?", choices: ["1, 2", "2, 1"], correctAnswer: "0" };
  const same = { ...q, choices: ["2, 1", "1, 2"], correctAnswer: "1" };
  const other = { ...q, choices: ["3, 4", "4, 3"] };
  expect(sameQuestionKey("q", same)).toBe(sameQuestionKey("q", q));
  expect(sameQuestionKey("q", other)).not.toBe(sameQuestionKey("q", q));
  expect(sameQuestionKey("p", q)).not.toBe(sameQuestionKey("q", q));
});

describe("a dress rehearsal", () => {
  it("answers a parent marked count as before, and the card says so (FD-0124)", async () => {
    const f = await family();
    const { eventId, topicId } = await mathsTest(f);
    const testId = (await startPracticeTest(db, f.child, eventId, opts))!;
    await take(f, testId, () => true);
    const mine = { practiceTestId: testId };
    const own = await card(f, eventId);
    expect(own.dressRehearsal!.byParent).toBe(0);
    expect(own.topics[0].markedByParent).toBeUndefined();

    const first = await db.practiceTestAnswer.findFirstOrThrow({ where: mine });
    await db.practiceTestAnswer.updateMany({
      where: { ...mine, questionIndex: first.questionIndex },
      data: { markedBy: "parent" },
    });
    const some = await card(f, eventId);
    expect(some.topics[0]).toEqual({ ...own.topics[0], markedByParent: true });
    expect(some.dressRehearsal).toEqual({ ...own.dressRehearsal, byParent: first.marks });
    // Everywhere else these answers are counted, too: the test's own line and the work of the day.
    const p = await parentProgress(db, f.parentId, f.child.id, {
      ...opts,
      language: "en",
      teachingEngine: false,
    });
    expect(p.tests[0].byParent).toBe(first.marks);
    const counted = countedOf(p.work);
    expect(counted.byParent).toBe(1);
    expect(evidenceLines(counted, "en").shown).toContain("A parent marked 1 of these answers.");
    const phone = (await parentChildProgress(db, f.parentId, f.child.id, {
      ...opts,
      language: "en",
      teachingEngine: false,
    }))!;
    expect(phone.answers.kinds.shown).toContain("A parent marked 1 of these answers.");
    const said = "A parent marked some of these answers.";
    // "Right at first" on the home page, the progress page and the phone.
    for (const short of [true, false]) {
      const line = (x: typeof p) => plainAnswer(x, short).facts.find((y) => y.id === "right")?.text;
      expect(line(p)).toContain(said);
      const appOnly = {
        ...p.facts!,
        right: p.facts!.right.map((r) => ({ ...r, byParent: undefined })),
      };
      expect(line({ ...p, facts: appOnly })).not.toContain(said);
    }
    expect(renderToStaticMarkup(createElement(TestResults, { p }))).toContain(said);
    expect(
      renderToStaticMarkup(
        createElement(TestResults, { p: { ...p, tests: [{ ...p.tests[0], byParent: 0 }] } }),
      ),
    ).not.toContain(said);
    const { tests } = await checkedTestsForParent(db, f.parentId, f.child.id);
    expect(tests[0].byParent).toBe(first.marks);
    // The list of finished tests (#176) says it too, and leaves out the marks of an answer that waits.
    expect(p.finished).toMatchObject([{ id: testId, waiting: 0, byParent: first.marks }]);
    // All of it marked by a parent reads as a sentence, not "10 of these 10 marks".
    expect(markedByParent(10, 10, "en")).toBe("A parent marked everything counted here.");
    for (const [language, words] of [
      ["en", "a parent marked answers worth"],
      ["af", "punte kom van antwoorde wat &#x27;n ouer self nagesien het"],
    ] as const) {
      const page = (full: boolean) =>
        renderToStaticMarkup(
          createElement(ReadyCard, { card: some, today: some.day, full, language }),
        );
      expect(page(true)).toContain(words);
      expect(page(false)).toContain(words);
    }

    // It proves nothing by itself: no mastery from it, and a question met before still does not count.
    expect(await db.mastery.count({ where: { learnerProfileId: f.child.id } })).toBe(0);
    await db.practiceTestAnswer.updateMany({ where: mine, data: { markedBy: "parent" } });
    await metBefore(f.child.id, topicId, testId);
    const repeated = (await card(f, eventId)).topics[0];
    expect(repeated.readiness).toBe("too_early");
    expect(repeated.markedByParent).toBeUndefined();
    // While an answer waits, its marks are not in the finished test's total (#176).
    const next = await db.practiceTestAnswer.findFirstOrThrow({
      where: { ...mine, questionIndex: { not: first.questionIndex } },
    });
    await db.practiceTestAnswer.updateMany({
      where: { ...mine, questionIndex: next.questionIndex },
      data: { markedBy: "waiting", marksAwarded: null, isCorrect: false },
    });
    const test = await db.practiceTest.update({ where: { id: testId }, data: { waitingCount: 1 } });
    const waits = await parentProgress(db, f.parentId, f.child.id, {
      ...opts,
      language: "en",
      teachingEngine: false,
    });
    expect(waits.finished).toMatchObject([{ waiting: 1, of: test.marksTotal - next.marks }]);
  });

  it("on new questions can show a topic is ready; the same questions met before cannot", async () => {
    const f = await family();
    const { eventId, topicId } = await mathsTest(f);
    const testId = (await startPracticeTest(db, f.child, eventId, opts))!;
    await take(f, testId, () => true);
    const fresh = await card(f, eventId);
    expect(fresh.topics[0].readiness).toBe("ready");
    expect(fresh.dressRehearsal!.metBefore).toBe(0);

    // Another child meeting them changes nothing for this one.
    const other = await family();
    await metBefore(other.child.id, topicId, testId);
    expect((await card(f, eventId)).topics[0].readiness).toBe("ready");

    await metBefore(f.child.id, topicId, testId);
    const repeated = await card(f, eventId);
    // Tried, so never "not started".
    expect(repeated.topics[0].readiness).toBe("too_early");
    // The mark itself is untouched, for the parent and for the child.
    const { got, of, metBefore: met } = repeated.dressRehearsal!;
    expect([got, of]).toEqual([fresh.dressRehearsal!.got, fresh.dressRehearsal!.of]);
    expect(met).toBe(of);
    expect((await testResult(db, f.child.id, testId))!.marksAwarded).toBe(got);
  });
});

describe("the Where are we? check", () => {
  it("steers the plan by answers to new questions only", async () => {
    const f = await family();
    const { eventId, topicId } = await mathsTest(f);
    const testId = (await startPracticeTest(db, f.child, eventId, { ...opts, kind: "check" }))!;
    await take(f, testId, () => false);
    const low = async () =>
      (await planFor(db, f.child, { ...opts, forParent: true })).tests[0].topics[0].checkLow;
    expect(await low()).toBe(true);
    await metBefore(f.child.id, topicId, testId);
    expect(await low()).toBeUndefined();
  });
});

describe("a question of the test had a mistake, found later (#117, WP01, E05)", () => {
  const [MARKING, LABEL] = ["NST-G5-T4-03-04-Q1", "NST-G6-T2-03-02-Q2"];
  const questionAs = async (authoredKey: string, objectiveId: string) => {
    const like = await db.question.findFirstOrThrow({
      where: { source: "authored" },
      omit: { id: true, createdAt: true, updatedAt: true },
    });
    const data = { ...like, authoredKey, objectiveId, status: "retired" as const };
    const q = await db.question.upsert({
      where: { authoredKey },
      create: data as Prisma.QuestionUncheckedCreateInput,
      update: { objectiveId },
    });
    return q.id;
  };
  const objectiveOf = async (topicId: string) =>
    (await db.objective.findFirstOrThrow({ where: { topicId, questions: { some: {} } } })).id;

  it("the mark and the total stay; what the child needs now is not decided by it", async () => {
    const f = await family();
    const { eventId, topicId } = await mathsTest(f);
    const testId = (await startPracticeTest(db, f.child, eventId, { ...opts, kind: "check" }))!;
    await take(f, testId, () => false);
    const mine = { where: { practiceTestId: testId } };
    await db.practiceTestAnswer.updateMany({ ...mine, data: { misconceptionCode: "MIX_UP" } });
    const now = async () => {
      const r = (await checkedTestReport(db, f.parentId, f.child.id, testId, opts))!;
      const plan = await planFor(db, f.child, { ...opts, forParent: true });
      return {
        marks: [r.test.marksAwarded, r.test.marksChecked, r.perTopic[0].marksChecked],
        next: r.workOnNext.length,
        mixUps: r.mixUps.length,
        corrected: r.corrected.length,
        low: plan.tests[0].topics[0].checkLow,
        child: (await testResult(db, f.child.id, testId))!.marksAwarded,
      };
    };
    const before = await now();
    expect(before).toMatchObject({ next: 1, mixUps: 1, corrected: 0, low: true });
    const objective = await objectiveOf(topicId);
    const becomes = async (key: string) =>
      db.practiceTestAnswer.updateMany({
        ...mine,
        data: { questionId: await questionAs(key, objective) },
      });
    // Only the name of the mistake was wrong: the marks still count.
    await becomes(LABEL);
    expect(await now()).toEqual({ ...before, mixUps: 0 });
    await becomes(MARKING);
    const n = await db.practiceTestAnswer.count(mine);
    expect(await now()).toEqual({ ...before, next: 0, mixUps: 0, corrected: n, low: undefined });
  });

  it("we can no longer tell which question it was: every reader leaves the mark out", async () => {
    const f = await family();
    const { eventId } = await mathsTest(f);
    const testId = (await startPracticeTest(db, f.child, eventId, { ...opts, kind: "check" }))!;
    await take(f, testId, () => false);
    const mine = { practiceTestId: testId };
    const rows = await db.practiceTestAnswer.findMany({ where: mine });
    const read = async () => {
      const r = (await checkedTestReport(db, f.parentId, f.child.id, testId, opts))!;
      const plan = await planFor(db, f.child, { ...opts, forParent: true });
      const beside = await testAnswersBesideBrain(db, f.parentId, f.child.id, opts);
      const evidence = await evidenceOf(db, f.child.id);
      const page = await parentProgress(db, f.parentId, f.child.id, {
        ...{ language: "en", teachingEngine: true, ...opts },
      });
      const { own, leftOut = 0 } = countedOf(page.work);
      return {
        report: [r.workOnNext.length, r.corrected.length],
        marks: [r.test.marksAwarded, r.test.marksTotal],
        low: plan.tests[0].topics[0].checkLow,
        shadow: beside.reduce((n, t) => n + t.right + t.wrong, 0),
        evidence: evidence.filter((a) => !a.withdrawn).length,
        parent: [own.of, leftOut],
      };
    };
    const n = rows.length;
    // The control: sums made by a template have no name of their own, and all of them count.
    const all = await read();
    expect(all).toMatchObject({ report: [1, 0], low: true, shadow: n, evidence: n });
    expect(all.parent).toEqual([n, 0]);
    const out = { ...all, report: [0, n], low: undefined, shadow: 0, evidence: 0, parent: [0, n] };

    // The name kept with the answer is another question's.
    for (const r of rows)
      await db.practiceTestAnswer.update({
        where: { practiceTestId_questionIndex: { ...mine, questionIndex: r.questionIndex } },
        data: { shown: { ...(r.shown as object), authoredKey: "NST-G6-T1-01-01-Q1" } },
      });
    expect(await read()).toEqual(out);
    // No name was kept, and the question it points to is not there.
    for (const r of rows)
      await db.practiceTestAnswer.update({
        where: { practiceTestId_questionIndex: { ...mine, questionIndex: r.questionIndex } },
        data: { shown: r.shown as object, questionId: randomUUID() },
      });
    expect(await read()).toEqual(out);
  });

  it("right by a wrong key: a topic is not Ready from it", async () => {
    const f = await family();
    const { eventId, topicId } = await mathsTest(f);
    const testId = (await startPracticeTest(db, f.child, eventId, opts))!;
    await take(f, testId, () => true);
    const fresh = await card(f, eventId);
    expect(fresh.topics[0].readiness).toBe("ready");
    const questionId = await questionAs(MARKING, await objectiveOf(topicId));
    await db.practiceTestAnswer.updateMany({
      where: { practiceTestId: testId },
      data: { questionId },
    });
    const later = await card(f, eventId);
    expect(later.topics[0].readiness).toBe("too_early");
    expect(later.dressRehearsal!.got).toBe(fresh.dressRehearsal!.got);
  });

  it("“Help tonight” does not tell a parent of a mix-up the question named wrongly", async () => {
    const f = await family();
    // A real mix-up with words of its own, in the topic's questions.
    const q = (
      await db.question.findMany({
        // Of a subject this child takes, and not one the tests above put there.
        where: {
          source: "authored",
          status: { not: "retired" },
          objective: { topic: { subject: { code: "NST" }, grade: { number: 5 } } },
        },
        include: { objective: { include: { topic: true } } },
        orderBy: { authoredKey: "asc" },
      })
    ).find((x) => Object.keys((x.content as { mixUpText?: object }).mixUpText ?? {}).length > 0)!;
    const code = Object.keys((q.content as { mixUpText: object }).mixUpText)[0];
    // Once in each of two rounds, with the help on record: only then did it really come back.
    for (const day of [3, 1]) {
      const session = await db.practiceSession.create({
        data: {
          ...{ learnerProfileId: f.child.id, topicId: q.objective.topicId },
          ...{ startedAt: ago(day), completedAt: ago(day), plan: { allowDraft: true } },
        },
      });
      await db.attempt.create({
        data: {
          practiceSessionId: session.id,
          learnerProfileId: f.child.id,
          objectiveId: q.objectiveId,
          questionId: q.id,
          questionIndex: 0,
          shown: { prompt: `P${day}` },
          answerGiven: "b",
          isCorrect: false,
          misconceptionCode: code,
          answeredAt: ago(day),
        },
      });
    }
    const { id, title } = q.objective.topic;
    const warns = async () =>
      (await helpTonight(db, f.child, { id, title }, "NST", opts)).watchOut?.kind === "own";
    expect(await warns()).toBe(true);
    for (const key of [LABEL, MARKING]) {
      const questionId = await questionAs(key, q.objectiveId);
      await db.attempt.updateMany({
        where: { learnerProfileId: f.child.id },
        data: { questionId },
      });
      expect(await warns()).toBe(false);
    }
  });
});

/** Two sessions of five right answers; the second on the same or on other questions. */
async function practise(
  f: Family,
  topicId: string,
  repeat: boolean,
  hintShown = false,
  isCorrect = true,
) {
  const objective = await db.objective.findFirstOrThrow({
    where: { topicId, questions: { some: {} } },
    include: { questions: { take: 1 } },
  });
  for (const day of [5, 2]) {
    const session = await db.practiceSession.create({
      data: {
        learnerProfileId: f.child.id,
        topicId,
        startedAt: ago(day),
        completedAt: ago(day),
        plan: { allowDraft: true },
      },
    });
    await db.attempt.createMany({
      data: [0, 1, 2, 3, 4].map((i) => ({
        practiceSessionId: session.id,
        learnerProfileId: f.child.id,
        objectiveId: objective.id,
        questionId: objective.questions[0].id,
        questionIndex: i,
        shown: { prompt: `Question ${repeat ? 0 : day * 10 + i}` },
        answerGiven: "1",
        isCorrect,
        hintShown,
        answeredAt: ago(day, i),
      })),
    });
  }
  await db.mastery.create({
    data: {
      learnerProfileId: f.child.id,
      objectiveId: objective.id,
      level: "building_confidence",
      attemptsCount: 10,
      correctCount: 10,
      sessionsCount: 2,
    },
  });
}

describe("everyday practice", () => {
  it("ten different questions can show it; the same question ten times cannot", async () => {
    for (const [repeat, expected] of [
      [false, "ready"],
      [true, "too_early"],
    ] as const) {
      const f = await family();
      const { eventId, topicId } = await mathsTest(f);
      await practise(f, topicId, repeat);
      expect((await card(f, eventId)).topics[0].readiness).toBe(expected);
    }
  });

  it("only ever lowers a level, and never touches the stored one", async () => {
    const f = await family();
    const { topicId } = await mathsTest(f);
    await practise(f, topicId, false);
    const [p] = await ownProgress(db, f.child.id, [topicId]);
    // Ten right answers would be "strong"; the stored level stays the ceiling.
    expect(p).toMatchObject({ level: "building_confidence", sessions: 2 });
    expect((await db.mastery.findFirstOrThrow({})).level).toBe("building_confidence");
  });
});

it("a topic the Brain rests is never called Ready (switch on)", async () => {
  vi.stubEnv("INTELLIGENT_HOME", "true");
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
  const f = await family(6);
  const { topicId } = await referredJourney(db, f.child.id, new Date());
  const { eventId } = await mathsTest(f, topicId);
  // The same work that is "ready" above, where the topic does not rest.
  await practise(f, topicId, false);
  expect((await card(f, eventId)).topics[0]).toMatchObject({ resting: true, readiness: "nearly" });
});

it("a good practice test, then two bad rounds after it: the card and the progress page", async () => {
  const f = await family();
  const { eventId, topicId } = await mathsTest(f);
  const testId = (await startPracticeTest(db, f.child, eventId, opts))!;
  await take(f, testId, () => true);
  await db.practiceTest.update({ where: { id: testId }, data: { completedAt: ago(9) } });
  await db.practiceTestAnswer.updateMany({
    where: { practiceTestId: testId },
    data: { answeredAt: ago(9) },
  });
  expect((await card(f, eventId)).topics[0].readiness).toBe("ready");
  await practise(f, topicId, false, false, false);
  // The approved order (Stage 47): a good enough test comes first, also when it is the older of the
  // two. Changing that is the founder's decision (#117). The progress page does say it.
  expect((await card(f, eventId)).topics[0].readiness).toBe("ready");
  const { subjects } = await learningProgress(db, f.child, opts);
  expect(subjects.flatMap((x) => x.items).find((x) => x.topicId === topicId)).toMatchObject({
    state: "learning",
    needsTeaching: true,
  });
});

it("switch off: everything is read as Stage 47 always did (question 361, FD-0079)", async () => {
  vi.stubEnv("INTELLIGENT_HOME", "false");
  resetConfigForTests();
  const f = await family();
  const { eventId, topicId } = await mathsTest(f);
  const testId = (await startPracticeTest(db, f.child, eventId, opts))!;
  await take(f, testId, () => true);
  await metBefore(f.child.id, topicId, testId);
  const c = await card(f, eventId);
  expect(c.topics[0].readiness).toBe("ready");
  expect(c.dressRehearsal!.metBefore).toBe(0);
});
