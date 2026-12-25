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
import { z } from "zod";
import { getDb } from "@/db/client";
import type { Db } from "@/db/client";
import { learnerOptions, subjectsForGrade } from "@/curriculum/browse";
import { describe as describeVisual } from "@/components/kids/Visual";
import {
  checkOffer,
  sameStoredTestAnswer,
  startPracticeTest,
  submitTestAnswer,
  testResult,
  testView,
} from "@/exams/practice-test";
import { messagesFor } from "@/i18n";
import { addDays, childCalendar, todayInSA } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { mobileBody } from "@/lib/mobile-device-api";
import type { MobileLearner } from "@/lib/mobile-curriculum";
import { heldObjectives, stillAsksHeld } from "@/learning/planner/held-objectives";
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
  calendarEvent: { select: { topics: { select: { topicId: true } } } },
  _count: { select: { answers: true } },
} as const;
/** Would this unfinished test still ask a skill the Brain waits with or stopped (question 363)? */
async function waits(
  db: Db,
  learner: MobileLearner,
  t: {
    plan: unknown;
    calendarEvent: { topics: { topicId: string }[] } | null;
    _count: { answers: number };
  } | null,
) {
  if (!t) return false;
  const topicIds = t.calendarEvent?.topics.map((x) => x.topicId) ?? [];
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
    await testsForChild(getDb(), auth.session.learner, getConfig().allowDraftContent),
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
  const db = getDb();
  const resumed = (testId: string) =>
    mobileJson({ version: VERSION, testId, kind, resumed: true }, 200);

  if (kind === "check") {
    const offer = await checkOffer(db, learner, eventId, { allowDraftContent });
    if (!offer) return mobileJson({ error: "not_available" }, 404);
    if (offer.continueId) return resumed(offer.continueId);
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
  const view = await testView(getDb(), auth.session.learner.id, testId);
  if (!view) return notFound();
  const m = messagesFor(auth.session.learner.language);
  const current = view.current
    ? {
        ...view.current,
        choices: view.current.choices ?? null,
        visualText: view.current.visual ? describeVisual(view.current.visual, m) : null,
      }
    : null;
  return mobileJson({ version: VERSION, ...view, current });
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
  const db = getDb();
  const learnerId = auth.session.learner.id;
  const result = await submitTestAnswer(db, learnerId, { testId, ...input.data });
  if (result.ok)
    return mobileJson({ version: VERSION, finished: result.finished, replayed: false });
  if (result.reason === "already_answered" || result.reason === "not_found") {
    const same = await sameStoredTestAnswer(db, learnerId, { testId, ...input.data });
    if (same) return mobileJson({ version: VERSION, finished: same.finished, replayed: true });
  }
  return mobileJson({ error: result.reason }, STATUS[result.reason] ?? 400);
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
  const r = await testResult(getDb(), auth.session.learner.id, testId);
  if (!r) return mobileJson({ error: "not_finished" }, 404);
  // Stage 47: the "Where are we?" check shows no score and no answers (it only shapes the study
  // plan), exactly as the website's result page.
  if (r.kind === "check") {
    return mobileJson({
      version: VERSION,
      id: r.id,
      subjectCode: r.subjectCode,
      title: r.title,
      kind: r.kind,
      eventId: r.eventId,
      xpEarned: r.xpEarned,
      showsDraft: r.showsDraft,
    });
  }
  return mobileJson({
    version: VERSION,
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
    xpEarned: r.xpEarned,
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
