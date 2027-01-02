/**
 * The phone's practice tests (mobile API v1): a practice test before a test or exam on the
 * child's own calendar, and the short "Where are we?" check. This is where written answers live
 * (Stage 46): short typed answers are marked by the app against the memo's accepted answers;
 * longer ones wait for a grown-up to tick the memo's points (never marked by AI).
 *
 * Every function is a thin door into the website's own code (src/exams/practice-test.ts, as
 * src/app/kids/calendar/page.tsx and src/app/kids/test/actions.ts use it): the same question
 * choice, marking, XP and "nothing about right or wrong until the end". Nothing is marked here.
 *
 * Answers stay on the server: the test view never holds a right answer, accepted answers or a
 * memo; the result after the last answer holds only what the website's child result screen
 * shows (the parent's memo points are never sent to the child's phone).
 */
import { testLengthLine } from "@/i18n/test-length";
import { freshTest } from "@/practice/no-repeats";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import type { Prisma } from "@/generated/prisma/client";
import type { Db } from "@/db/client";
import { learnerOptions, subjectsForGrade, topicTitles } from "@/curriculum/browse";
import { childTopicName } from "./topic-name";
import { describe as describeVisual } from "@/components/kids/Visual";
import { topicsAfterTest } from "@/exams/after-test";
import { checkedTestResult } from "@/exams/checked-answers";
import { repeatedInTests } from "@/exams/own-work";
import { startPracticeTest, testView, topicsOfPlan } from "@/exams/practice-test";
import { sameTypedAnswer } from "@/exams/typed-answer";
import {
  answerTestToday,
  checkSkips,
  openTestToday,
  startCheckToday,
  testScreen,
} from "@/exams/where-are-we";
import { messagesFor } from "@/i18n";
import { restingMessagesFor } from "@/i18n/resting";
import { afterTestMessagesFor } from "@/i18n/after-test";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import { examCentreMessagesFor } from "@/i18n/exam-centre";
import { addDays, childCalendar, todayInSA } from "@/lib/calendar";
import { shownXp } from "@/lib/calm-rewards";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { mobileBody } from "@/lib/mobile-device-api";
import type { MobileLearner } from "@/lib/mobile-curriculum";
import { heldObjectives, stillAsksHeld } from "@/learning/planner/held-objectives";
import { phoneSubjectStep } from "@/lib/mobile-tutor";
import { practiceWithheld, testOffer } from "@/lib/test-offers";

const VERSION = 1;
const invalid = () => mobileJson({ error: "invalid_request" }, 400);
const notFound = () => mobileJson({ error: "not_found" }, 404);

/** How far ahead tests are listed (the website's calendar pages up to 8 weeks ahead). */
export const TESTS_AHEAD_DAYS = 56;
/** A start sent again within this time gets the untouched test it already made. */
export const TEST_START_REUSE_MS = 2 * 60_000;

/** Why an answer was not taken, as an HTTP status (all mean: nothing was stored). */
const STATUS: Record<string, number> = {
  not_found: 404,
  already_answered: 409,
  not_a_number: 422,
  bad_choice: 422,
  cannot_mark: 422,
  empty: 422,
  too_long: 422,
  not_allowed: 422,
  long_number: 422,
};

const Start = z.object({ eventId: z.uuid(), kind: z.enum(["full", "check"]).optional() }).strict();
const Answer = z
  .object({
    index: z.number().int().min(0).max(99),
    // A number, a choice, tapped keys, or a typed answer: the server tidies it and checks its
    // length (at most 300 characters after tidying) and characters before anything is stored.
    answer: z.string().max(600),
    // Which screen of the test it was given on, as GET tests/{testId} said it.
    screen: z.number().int().min(0).max(99).optional(),
    timeTakenMs: z.number().min(0).max(86_400_000).optional(),
  })
  .strict();

type Ctx = { params: Promise<{ testId: string }> };
async function testIdOf(ctx: Ctx) {
  const id = z.uuid().safeParse((await ctx.params).testId);
  return id.success ? id.data : null;
}

const openTest = {
  id: true,
  plan: true,
  _count: { select: { answers: true } },
} as const;
/** Would this unfinished test still ask a skill the Brain waits with or stopped (question 363)? */
async function waits(
  db: Db,
  learner: MobileLearner,
  t: {
    plan: Prisma.JsonValue;
    _count: { answers: number };
  } | null,
) {
  if (!t) return false;
  // The topics the test was built from: the calendar entry may have changed since.
  const topicIds = topicsOfPlan(t.plan);
  return stillAsksHeld(t.plan, t._count.answers, await heldObjectives(db, learner, topicIds));
}

/** The child's tests and exams from today on, with what can be practised for each. */
export async function testsForChild(db: Db, learner: MobileLearner, allowDraftContent: boolean) {
  const today = todayInSA();
  const events = await childCalendar(db, learner.id, today, addDays(today, TESTS_AHEAD_DAYS));
  const { subjects, showsDraft } = await subjectsForGrade(
    db,
    learnerOptions(learner, allowDraftContent),
  );
  const seen = new Set<string>();
  const tests = [];
  for (const e of events) {
    if ((e.kind !== "test" && e.kind !== "exam") || seen.has(e.id)) continue;
    seen.add(e.id);
    // The website's own rules: with the intelligent homepage switch, no practice test (new or
    // unfinished) while the Brain rests one of its topics. The phone is given no reason.
    const { canTest, check } = await testOffer(db, learner, e.id, { allowDraftContent });
    const held = await practiceWithheld(db, learner, e.id, { allowDraftContent });
    // An unfinished full practice test for this event, to carry on with.
    const open = await db.practiceTest.findFirst({
      where: {
        learnerProfileId: learner.id,
        calendarEventId: e.id,
        kind: "full",
        completedAt: null,
      },
      orderBy: { startedAt: "desc" },
      select: openTest,
    });
    tests.push({
      eventId: e.id,
      kind: e.kind,
      title: e.title,
      day: e.day,
      subjectCode: e.subject?.code ?? null,
      subjectName: subjects.find((s) => s.code === e.subject?.code)?.name ?? null,
      canPractise: canTest,
      openTestId: held || (await waits(db, learner, open)) ? null : (open?.id ?? null),
      check: check ? { offered: true, continueTestId: check.continueId } : null,
    });
  }
  return { version: VERSION, tests, showsDraft };
}

/** GET tests: the child's coming tests and exams, and the practice each one offers. */
export async function mobileTests(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  return mobileJson(
    await testsForChild(getLearnerDb(), auth.session.learner, getConfig().allowDraftContent),
  );
}

/**
 * POST tests {eventId, kind?}: start a full practice test ("full", default) or the "Where are we?"
 * check ("check", only while offered; an unfinished check carries on). 201 with a new test, 200
 * with `resumed: true` for one already started (a repeated start, or the open check).
 */
export async function mobileStartTest(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const input = Start.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const { eventId } = input.data;
  const kind = input.data.kind ?? "full";
  const learner = auth.session.learner;
  const allowDraftContent = getConfig().allowDraftContent;
  const db = getLearnerDb();
  const resumed = (testId: string) =>
    mobileJson({ version: VERSION, testId, kind, resumed: true }, 200);

  if (kind === "check") {
    // #95: without a skill that rests or was stopped today, exactly as the website.
    const check = await startCheckToday(db, learner, eventId, { allowDraftContent });
    if (!check) return mobileJson({ error: "not_available" }, 404);
    if (check.resumed) return resumed(check.testId);
    return mobileJson({ version: VERSION, testId: check.testId, kind, resumed: false }, 201);
  } else {
    // Planner decision 1 (FD-0077), checked again on the server as on the website.
    if (await practiceWithheld(db, learner, eventId, { allowDraftContent }))
      return mobileJson({ error: "not_available" }, 404);
    // The same start sent again after a lost reply: the untouched test it already made.
    const again = await db.practiceTest.findFirst({
      where: {
        learnerProfileId: learner.id,
        calendarEventId: eventId,
        kind: "full",
        completedAt: null,
        startedAt: { gte: new Date(Date.now() - TEST_START_REUSE_MS) },
        answers: { none: {} },
      },
      orderBy: { startedAt: "desc" },
      select: openTest,
    });
    if (again && !(await waits(db, learner, again))) return resumed(again.id);
  }
  const testId = await startPracticeTest(db, learner, eventId, { allowDraftContent, kind });
  // Not the child's own test or exam, or nothing in the app to ask for its topics yet.
  if (!testId) return mobileJson({ error: "not_available" }, 404);
  return mobileJson({ version: VERSION, testId, kind, resumed: false }, 201);
}

/** GET tests/{testId}: the current question (never its answer) and progress. */
export async function mobileTestView(request: Request, ctx: Ctx) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const testId = await testIdOf(ctx);
  if (!testId) return notFound();
  const { allowDraftContent } = getConfig();
  await openTestToday(getLearnerDb(), auth.session.learner, testId, { allowDraftContent });
  await freshTest(getLearnerDb(), auth.session.learner.id, testId);
  // The screen number first, as on the website: a question taken out in between is then noticed.
  const screen = await testScreen(getLearnerDb(), auth.session.learner.id, testId);
  const view = await testView(getLearnerDb(), auth.session.learner.id, testId);
  if (!view) return notFound();
  const m = messagesFor(auth.session.learner.language);
  const current = view.current
    ? {
        ...view.current,
        choices: view.current.choices ?? null,
        visualText: view.current.visual ? describeVisual(view.current.visual, m) : null,
      }
    : null;
  // LE4.02: only a practice exam has this: its name, and the part this question stands in.
  const exam = view.exam && {
    title: practiceExamMessagesFor(auth.session.learner.language).name(view.exam),
    section: view.exam.section,
    marks: view.exam.marks,
  };
  // The true number of questions, as on the website (a check is not called a test).
  const { language } = auth.session.learner;
  const length = view.kind === "check" ? null : testLengthLine(language, view.total);
  return mobileJson({
    version: VERSION,
    ...view,
    ...(exam && { exam }),
    ...(length && { length }),
    screen,
    current,
  });
}

/**
 * POST tests/{testId}/answer: store one answer. Says nothing about right or wrong (as the website)
 * until the test is finished. The same answer sent again after a lost reply gets
 * `{finished, replayed: true}`; nothing is stored twice and XP is given once.
 */
export async function mobileTestAnswer(request: Request, ctx: Ctx) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const testId = await testIdOf(ctx);
  if (!testId) return notFound();
  const input = Answer.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const db = getLearnerDb();
  const learnerId = auth.session.learner.id;
  const { allowDraftContent } = getConfig();
  const result = await answerTestToday(
    db,
    auth.session.learner,
    { testId, ...input.data },
    { allowDraftContent },
  );
  if (result.ok)
    return mobileJson({ version: VERSION, finished: result.finished, replayed: false });
  if (result.reason === "already_answered" || result.reason === "not_found") {
    const same = await sameTypedAnswer(db, learnerId, { testId, ...input.data });
    if (same) return mobileJson({ version: VERSION, finished: same.finished, replayed: true });
  }
  // `line`: what this answer needs, in the child's language (typed answers only).
  return mobileJson(
    { error: result.reason, ...(result.line && { line: result.line }) },
    STATUS[result.reason] ?? 400,
  );
}

/**
 * GET tests/{testId}/result: once finished, the mark and each answer exactly as the website's
 * child result screen shows them (written answers: what the child wrote, the marks, a good answer
 * when not full marks; answers still waiting for a grown-up say so). A check shows no score.
 */
export async function mobileTestResult(request: Request, ctx: Ctx) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const testId = await testIdOf(ctx);
  if (!testId) return notFound();
  const r = await checkedTestResult(getLearnerDb(), auth.session.learner.id, testId);
  if (!r) return mobileJson({ error: "not_finished" }, 404);
  // Stage 47: the "Where are we?" check shows no score and no answers (it only shapes the study
  // plan), exactly as the website's result page.
  if (r.kind === "check") {
    const { allowDraftContent } = getConfig();
    const skips = await checkSkips(getLearnerDb(), auth.session.learner, testId, {
      allowDraftContent,
    });
    return mobileJson({
      version: VERSION,
      id: r.id,
      subjectCode: r.subjectCode,
      title: r.title,
      kind: r.kind,
      eventId: r.eventId,
      xpEarned: shownXp(r.xpEarned),
      showsDraft: r.showsDraft,
      ...(skips && { skipped: restingMessagesFor(auth.session.learner.language).skipped }),
    });
  }
  const after = await afterTest(auth.session, r);
  return mobileJson({
    version: VERSION,
    ...(after && { after }),
    ...(r.exam && {
      exam: {
        term: r.exam.term,
        title: practiceExamMessagesFor(auth.session.learner.language).name(r.exam),
      },
    }),
    id: r.id,
    subjectCode: r.subjectCode,
    title: r.title,
    kind: r.kind,
    correct: r.correct,
    total: r.total,
    marksAwarded: r.marksAwarded,
    marksTotal: r.marksTotal,
    waitingCount: r.waitingCount,
    previous: r.previous,
    eventId: r.eventId,
    xpEarned: shownXp(r.xpEarned),
    showsDraft: r.showsDraft,
    onPaper: r.onPaper,
    answers: r.answers.map((a) => ({
      index: a.index,
      prompt: a.prompt,
      given: a.given,
      correct: a.correct,
      // The right (or good) answer only where the website shows it: not full marks, or waiting.
      right: a.correct && a.markedBy !== "waiting" ? null : a.right,
      workedStep: a.written ? null : a.workedStep,
      marks: a.marks,
      marksAwarded: a.marksAwarded,
      markedBy: a.markedBy,
      writtenFormat: a.written?.format ?? null,
    })),
  });
}

/**
 * What a finished practice test says and leads to (LE4.16, LE4.17, LE4.23), in the website's own
 * words and order (its result page): the marks, what went well, questions met before, topics the
 * test could not ask, and the planner's one next step. Facts only, never a verdict on the child.
 * Null with the intelligent homepage switch off: the phone then shows the result as before.
 */
async function afterTest(
  session: { deviceId: string; learner: MobileLearner; keeps?: boolean },
  r: NonNullable<Awaited<ReturnType<typeof checkedTestResult>>>,
) {
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) return null;
  const db = getLearnerDb();
  const { learner } = session;
  const m = messagesFor(learner.language);
  const w = afterTestMessagesFor(learner.language);
  const went = topicsAfterTest(r.answers);
  const [next, titles, met] = await Promise.all([
    phoneSubjectStep(db, session, r.subjectCode, { topicIds: r.topicIds, notYetIds: went.notYet }),
    topicTitles(db, r.topicIds, learnerOptions(learner, allowDraftContent)),
    repeatedInTests(db, learner.id, [r.id]).then((x) => x.get(r.id)!.size),
  ]);
  const names = (ids: string[]) =>
    ids.flatMap((id) => childTopicName(learner)(titles.get(id) ?? "") || []);
  const good = names(went.allRight.length > 0 ? went.allRight : went.someRight);
  const notAsked = [...names(r.missingTopicIds), ...r.partsNotAsked];
  // Marks still waiting for a grown-up are said apart, never counted as wrong.
  const waiting = r.answers.reduce((s, a) => s + (a.markedBy === "waiting" ? a.marks : 0), 0);
  const before = r.previous;
  const nextTopicId = next && "topicId" in next.step ? next.step.topicId : null;
  const nextOn = went.notYet.find((id) => id === nextTopicId);
  return {
    score: r.marksTotal > waiting ? m.test.outOf(r.marksAwarded, r.marksTotal - waiting) : null,
    lines: [
      ...(waiting > 0 ? [m.test.waitingMarks(waiting)] : []),
      ...(before && waiting === 0
        ? [
            before.marksTotal === r.marksTotal && r.marksAwarded > before.marksAwarded
              ? m.test.upFrom(before.marksAwarded)
              : m.test.lastTime(before.marksAwarded, before.marksTotal),
          ]
        : []),
      good.length === 0
        ? w.finished
        : `${went.allRight.length > 0 ? w.allRight : w.someRight} ${good.join("; ")}`,
      ...(met > 0 ? [w.metBefore(met)] : []),
      ...(notAsked.length > 0 ? [`${w.notAsked} ${notAsked.join("; ")}. ${w.useBook}`] : []),
    ],
    notYet: nextOn ? w.notYet(childTopicName(learner)(titles.get(nextOn) ?? "")) : null,
    next: next && { ...next, title: examCentreMessagesFor(learner.language).next },
  };
}
