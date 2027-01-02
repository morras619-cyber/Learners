/**
 * The phone's teaching journeys (mobile API v1, Priority 2). Only where the TEACHING_ENGINE switch
 * is on, which can never be in production: everywhere else every route answers 404, exactly as the
 * website hides the journey cards and pages.
 *
 * Each function is a thin door into the shared teaching engine (src/learning/engine/sitting.ts, as
 * src/app/kids/journey/actions.ts and the journey and lesson pages use it): the engine alone
 * decides what is taught, when a lesson, worked example, hint, independent check or memory check
 * (seven and 21 days) comes, what counts as independent evidence, and when the journey ends or
 * asks for a grown-up. Nothing here marks an answer or moves a journey on.
 *
 * A sitting carries on where it stopped: a journey card that says "resume" starts the same
 * sitting again. Interrupted connections: one answer per question is stored and every change to
 * a journey is checked against the journey's own count of events, so a repeated request never
 * counts twice. The same answer sent again gets back what was recorded (`replayed: true`).
 * Contracts: docs/mobile/integration/02-mobile-api-contracts.md.
 */
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import type { Db } from "@/db/client";
import { describe as describeVisual } from "@/components/kids/Visual";
import { lessonFor, mixUpText, type DxHelpView } from "@/diagnosis/checkup";
import { markDx, type DxQuestion } from "@/diagnosis/generators";
import { messagesFor } from "@/i18n";
import type { Language } from "@/i18n/languages";
import {
  finishJourneyLesson,
  sittingView,
  startExtraPractice,
  startSkillSitting,
  stopJourneySitting,
  submitJourneyAnswer,
  submitJourneyHelp,
  submitSceneAction,
} from "@/learning/engine/sitting";
import { sittingWithEnd } from "@/learning/went";
import { rewardsHidden, shownXp } from "@/lib/calm-rewards";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import {
  fractionsLesson,
  helpForPhone,
  lessonForPhone,
  withVisualText,
} from "@/lib/mobile-checkups";
import { mobileBody } from "@/lib/mobile-device-api";

const VERSION = 1;
const invalid = () => mobileJson({ error: "invalid_request" }, 400);
const notFound = () => mobileJson({ error: "not_found" }, 404);

const STATUS: Record<string, number> = {
  not_found: 404,
  not_available: 404,
  wait: 409,
  already_answered: 409,
  help_open: 409,
  lesson_first: 409,
  no_lesson: 409,
  scene_first: 409,
  not_current: 409,
  done: 409,
  not_a_number: 422,
  not_a_fraction: 422,
  bad_choice: 422,
};
const refused = (reason: string) => mobileJson({ error: reason }, STATUS[reason] ?? 400);

const Start = z.object({ skillId: z.uuid() }).strict();
// The website's limits (src/app/kids/journey/actions.ts).
const Answer = z
  .object({
    index: z.number().int().min(0).max(1000),
    answer: z.string().max(50),
    notSure: z.boolean().optional(),
    hintShown: z.boolean().optional(),
  })
  .strict();
const Help = z
  .object({
    index: z.number().int().min(0).max(1000),
    step: z.enum(["again", "twin"]),
    answer: z.string().max(50).optional(),
    gaveUp: z.boolean().optional(),
  })
  .strict();
const LessonDone = z.object({ explanation: z.union([z.literal(1), z.literal(2)]) }).strict();
const SceneAct = z
  .object({
    frameId: z.string().regex(/^[A-Za-z][A-Za-z0-9_.+-]{0,119}$/),
    choiceId: z
      .string()
      .regex(/^option-\d{1,2}$/)
      .nullable(),
  })
  .strict();

type Ctx = { params: Promise<{ sessionId: string }> };
async function sessionIdOf(ctx: Ctx) {
  const id = z.uuid().safeParse((await ctx.params).sessionId);
  return id.success ? id.data : null;
}

/** The signed-in child, only while the teaching engine runs (never in production). */
async function journeyLearner(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth;
  if (!getConfig().teachingEngine) return { ok: false as const, response: notFound() };
  return auth;
}

/** A sitting as the phone shows it, with its lesson to read first (if the engine asked for one). */
export async function sittingForPhone(
  db: Db,
  learner: { id: string; gradeNumber: number; language: string },
  sessionId: string,
) {
  const view = await sittingWithEnd(db, learner.id, sessionId);
  if (!view) return null;
  let lesson = null;
  if (view.lesson && view.lessonSkillId) {
    // The lesson's own skill: the journey's, or the earlier skill of a v4.4 step back.
    const l = await lessonFor(
      db,
      learner,
      view.lessonSkillId,
      getConfig().allowDraftContent,
      view.lesson === 2 ? 2 : 1,
    );
    // Only the explanation the engine asked for, never the quiet fallback to the first one
    // ("B helped" must rest on B), exactly as the website's lesson page.
    if (l && l.explanation === view.lesson)
      lesson = lessonForPhone(l, learner.language, await fractionsLesson(db, view.lessonSkillId));
  }
  const m = messagesFor(learner.language);
  return {
    version: VERSION,
    sessionId: view.sessionId,
    skillId: view.skillId,
    topicId: view.topicId,
    skillName: view.skillName,
    showsDraft: view.showsDraft,
    index: view.index,
    // A-B51-3 (G7; only on a "v4.3-b51" journey's sitting, so every other payload is unchanged).
    ...(view.canStop && { canStop: true }),
    ...(view.stopped && { stopped: true }),
    completed: view.completed,
    xpEarned: shownXp(view.xpEarned),
    /** The explanation to read before any question (1, or 2 for "another way"), or null. */
    lessonExplanation: view.lesson,
    lesson: view.scene ? null : lesson,
    /** The teaching scene to do first: its current frame only (null when there is none). */
    scene: view.scene,
    current: view.lesson ? null : withVisualText(view.current, learner.language),
    mode: view.lesson ? null : view.mode,
    feedback: view.feedback,
    example: view.example
      ? {
          ...view.example,
          visualText: view.example.visual ? describeVisual(view.example.visual, m) : null,
        }
      : null,
    help: helpForPhone(view.help, learner.language),
    extra: view.extra,
    answered: view.answered,
    end: view.end,
  };
}

/**
 * POST journeys {skillId}: the child taps a skill's journey card. Carries on the sitting under
 * way, or starts today's sitting. 409 `wait` with `on` (the day to come back) when nothing is due.
 */
export async function mobileStartJourney(request: Request) {
  const auth = await journeyLearner(request);
  if (!auth.ok) return auth.response;
  const input = Start.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const r = await startSkillSitting(getLearnerDb(), auth.session.learner, input.data.skillId);
  if (!r.ok) return mobileJson({ error: r.reason, on: r.on ?? null }, STATUS[r.reason]);
  return mobileJson({ version: VERSION, sessionId: r.sessionId });
}

/**
 * POST journeys/extra {skillId}: "Practise more" once today's sitting is done (the card says
 * "wait"). Never evidence: the journey does not move on.
 */
export async function mobileStartExtraPractice(request: Request) {
  const auth = await journeyLearner(request);
  if (!auth.ok) return auth.response;
  const input = Start.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const r = await startExtraPractice(getLearnerDb(), auth.session.learner, input.data.skillId);
  if (!r.ok) return mobileJson({ error: r.reason, on: r.on ?? null }, STATUS[r.reason]);
  return mobileJson({ version: VERSION, sessionId: r.sessionId });
}

/** GET journeys/{sessionId}: the sitting now (lesson, question, help or the end). */
export async function mobileJourneyView(request: Request, ctx: Ctx) {
  const auth = await journeyLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await sessionIdOf(ctx);
  if (!sessionId) return notFound();
  const view = await sittingForPhone(getLearnerDb(), auth.session.learner, sessionId);
  if (!view) return notFound();
  // #114: a sitting begun before its lesson was held waits, as on the website.
  if (view.lessonExplanation && !view.lesson && !view.scene && !view.completed && !view.stopped)
    return refused("not_available");
  return mobileJson(view);
}

type StoredJItem = { q: DxQuestion; purpose: string; helpAfterWrong: boolean };

/**
 * The answer already recorded for this question of a sitting, if the resent answer is the same
 * one (the first reply was lost). Right or wrong only where the engine shows it; while help on
 * this question is still open, only the help. Null when nothing was recorded or it differs.
 */
export async function replayedJourneyAnswer(
  db: Db,
  learnerId: string,
  sessionId: string,
  input: { index: number; answer: string; notSure?: boolean },
) {
  const s = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: "journey" },
    select: { plan: true, completedAt: true, _count: { select: { attempts: true } } },
  });
  if (!s) return null;
  const attempt = await db.attempt.findFirst({
    where: {
      practiceSessionId: sessionId,
      questionIndex: input.index,
      learnerProfileId: learnerId,
    },
    select: { answerGiven: true, isCorrect: true, misconceptionCode: true },
  });
  if (!attempt) return null;
  const plan = s.plan as unknown as { items: StoredJItem[]; language: Language };
  const item = plan.items[input.index];
  if (!item) return null;
  let given = "?";
  if (!input.notSure) {
    const marked = markDx(item.q, input.answer);
    if (!marked.ok) return null;
    given = marked.answerGiven;
  }
  if (given !== attempt.answerGiven) return null;
  const finished = !!s.completedAt && input.index === s._count.attempts - 1;
  const view = await sittingView(db, learnerId, sessionId);
  if (view?.help && view.index === input.index) {
    return {
      finished,
      feedback: { correct: false, correctAnswer: "", workedStep: "", mixUp: null },
      help: view.help as DxHelpView,
    };
  }
  // The engine shows right or wrong after practice questions, and after help that ended.
  const show =
    item.purpose === "practice" ||
    item.purpose === "extra-practice" ||
    (item.helpAfterWrong && !attempt.isCorrect);
  if (!show) return { finished, feedback: null, help: null };
  const q = item.q;
  return {
    finished,
    help: null,
    feedback: {
      correct: attempt.isCorrect,
      correctAnswer:
        q.type === "multiple_choice"
          ? (q.choices.find((c) => c.key === q.answer)?.label ?? q.answer)
          : q.answer,
      workedStep: q.workedStep,
      mixUp: attempt.isCorrect ? null : mixUpText(plan.language, attempt.misconceptionCode),
    },
  };
}

/** POST journeys/{sessionId}/answer {index, answer, notSure?, hintShown?}: a first try. */
export async function mobileJourneyAnswer(request: Request, ctx: Ctx) {
  const auth = await journeyLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await sessionIdOf(ctx);
  if (!sessionId) return notFound();
  const input = Answer.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const db = getLearnerDb();
  const learner = auth.session.learner;
  const now = await sittingView(db, learner.id, sessionId);
  if (!now) return notFound();
  if (now.lesson) return refused("lesson_first");
  // A teaching scene ("another way" too) is finished before the sitting's questions.
  if (now.scene) return refused("scene_first");
  if (now.help && input.data.index !== now.index) return refused("help_open");
  const r = await submitJourneyAnswer(db, learner, { sessionId, ...input.data });
  if (r.ok) {
    return mobileJson({
      version: VERSION,
      replayed: false,
      finished: r.finished,
      feedback: r.feedback,
      help: helpForPhone(r.help, learner.language),
      xp: rewardsHidden() ? null : (r.xp ?? null),
    });
  }
  if (r.reason === "already_answered" || r.reason === "not_found") {
    const again = await replayedJourneyAnswer(db, learner.id, sessionId, input.data);
    if (again) {
      return mobileJson({
        version: VERSION,
        replayed: true,
        finished: again.finished,
        feedback: again.feedback,
        help: helpForPhone(again.help, learner.language),
        xp: null,
      });
    }
  }
  return refused(r.reason);
}

/** POST journeys/{sessionId}/help {index, step, answer?, gaveUp?}: a try after help. */
export async function mobileJourneyHelp(request: Request, ctx: Ctx) {
  const auth = await journeyLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await sessionIdOf(ctx);
  if (!sessionId) return notFound();
  const input = Help.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const learner = auth.session.learner;
  const r = await submitJourneyHelp(getLearnerDb(), learner, { sessionId, ...input.data });
  if (!r.ok) return refused(r.reason);
  return mobileJson({
    version: VERSION,
    outcome: r.outcome,
    explained: r.explained,
    help: helpForPhone(r.help, learner.language),
    finished: r.finished,
  });
}

/**
 * POST journeys/{sessionId}/stop (A-B51-3, G7): the child stops the sitting under way. Only the
 * signed-in child's own sitting; no side effects (stopJourneySitting). Not on a "v4.3-b51"
 * journey: "not_available", as before the slice.
 */
export async function mobileJourneyStop(request: Request, ctx: Ctx) {
  const auth = await journeyLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await sessionIdOf(ctx);
  if (!sessionId) return notFound();
  const r = await stopJourneySitting(getLearnerDb(), auth.session.learner.id, sessionId);
  return r.ok ? mobileJson({ version: VERSION, stopped: true }) : refused(r.reason);
}

/**
 * POST journeys/{sessionId}/lesson-done {explanation}: the child read the sitting's lesson to the
 * end. Only the explanation the engine asked for is taken. Sent again once the lesson is already
 * done, it answers `replayed: true` and changes nothing.
 */
export async function mobileJourneyLessonDone(request: Request, ctx: Ctx) {
  const auth = await journeyLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await sessionIdOf(ctx);
  if (!sessionId) return notFound();
  const input = LessonDone.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const db = getLearnerDb();
  const learner = auth.session.learner;
  const before = await sittingView(db, learner.id, sessionId);
  if (!before) return notFound();
  // Stopped today (G7): its lesson is hidden, which is not the same as read.
  if (before.stopped) return refused("not_available");
  if (!before.lesson) {
    // Already read (a lost reply). v4.4: after a lesson the engine always asks its "after the
    // lesson" questions in the same sitting, so those show the lesson was read here. v4.5 marks
    // the sitting `taught` instead (its first question after a lesson is practice; FD-0067
    // correction d). Otherwise this sitting never had a lesson to finish.
    const row = await db.practiceSession.findFirst({
      where: { id: sessionId, learnerProfileId: learner.id, kind: "journey" },
      select: { plan: true },
    });
    const plan = row?.plan as { taught?: boolean; items?: { purpose?: string }[] } | null;
    const items = plan?.items ?? [];
    if (!plan?.taught && !items.some((i) => i.purpose === "after-explain"))
      return refused("no_lesson");
    return mobileJson({ version: VERSION, done: true, replayed: true });
  }
  // The server decides how explanation A is taught: while its teaching scene is under way, the
  // lesson is finished by the scene's last frame, never skipped from the phone.
  if (before.scene?.why === "lesson") return refused("scene_first");
  const ok = await finishJourneyLesson(db, learner, sessionId, input.data.explanation);
  if (!ok) return refused("not_available");
  return mobileJson({ version: VERSION, done: true, replayed: false });
}

/**
 * POST journeys/{sessionId}/scene {frameId, choiceId}: the child acted on the teaching scene's
 * current frame (choiceId: the option tapped, or null for the frame's one action). Answers with
 * the sitting as the phone shows it: the next frame only, or the questions once the scene ends.
 * Teaching only: nothing is marked and nothing counts as evidence.
 */
export async function mobileJourneyScene(request: Request, ctx: Ctx) {
  const auth = await journeyLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await sessionIdOf(ctx);
  if (!sessionId) return notFound();
  const input = SceneAct.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const db = getLearnerDb();
  const learner = auth.session.learner;
  const r = await submitSceneAction(db, learner, { sessionId, ...input.data });
  if (!r.ok) return refused(r.reason);
  const view = await sittingForPhone(db, learner, sessionId);
  if (!view) return notFound();
  return mobileJson({ ...view, replayed: r.replayed });
}
