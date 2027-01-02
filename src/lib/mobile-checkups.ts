/**
 * The phone's check-ups, next steps and lessons (mobile API v1, Priority 2). Each function is a
 * thin door into the website's own diagnosis engine (src/diagnosis/checkup.ts and report.ts, as
 * src/app/kids/checkup/actions.ts and the child's topic, check-up and lesson pages use it): the
 * same question choice, follow-up questions, marking, mix-up detection, help ladder, evidence
 * rules, step order, stickers and XP. Nothing here marks an answer or decides what a child sees.
 *
 * What the child sees is what the website's child screens show, never more:
 *   - a topic's check-up button and next steps, never a label such as "needs help", a score or
 *     the parent's findings (those are parent-only);
 *   - a question without its answer; right or wrong only in "practise with hints" and "practise
 *     on my own" (check-ups and "show what you learnt" find out rather than teach, so they say
 *     nothing about right or wrong, as on the website);
 *   - a skill the teaching journey teaches has no separate steps (its journey card instead).
 *
 * Interrupted connections: the database allows one answer per question, so a repeated answer is
 * never stored twice and XP is given once. The same answer sent again gets back what was
 * recorded (`replayed: true`); a different one is refused. Contracts:
 * docs/mobile/integration/02-mobile-api-contracts.md.
 */
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import type { Db } from "@/db/client";
import { describe as describeVisual } from "@/components/kids/Visual";
import {
  checkupStatus,
  completeLesson,
  openLesson,
  dxView,
  recordCheckupReason,
  lessonFor,
  mixUpText,
  submitDx,
  submitDxHelp,
  type DxHelpView,
  type DxScreenQuestion,
} from "@/diagnosis/checkup";
import { markDx, type DxQuestion } from "@/diagnosis/generators";
import {
  startOpenStep,
  stepsWaitToday,
  withoutHeldLesson,
  type OpenPlan,
  onlyRepeats,
} from "@/diagnosis/held-steps";
import { topicDiagnosis } from "@/diagnosis/report";
import { heldLessonMessagesFor } from "@/i18n/held-lesson";
import { learnerOptions, topicTitles } from "@/curriculum/browse";
import { afterEnd, stepEnd } from "@/diagnosis/step-end";
import { messagesFor } from "@/i18n";
import { kindEndMessagesFor } from "@/i18n/kind-end";
import { toLanguage, type Language } from "@/i18n/languages";
import { journeyCards, journeySkillIds, type JourneyCard } from "@/learning/engine/sitting";
import { guardPlans, lessonAllowed, lessonWay } from "@/learning/engine/b51/guard";
import { REASON_IDEAS, type ReasonCode } from "@/learning/fractions-ideas";
import { awardSticker } from "@/learning/stickers";
import { checkupRests, openCheckupToday, startCheckupToday } from "@/diagnosis/checkup-today";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { restingMessagesFor } from "@/i18n/resting";
import { rewardsHidden, shownXp } from "@/lib/calm-rewards";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { mobileBody } from "@/lib/mobile-device-api";
import { readsFor } from "@/lib/mobile-read-aloud";
import fractionsFile from "../../data/diagnostics/grade6_fractions.json";
import type { MobileLearner } from "@/lib/mobile-curriculum";
import { childTopicName } from "@/lib/topic-name";

const VERSION = 1;
const invalid = () => mobileJson({ error: "invalid_request" }, 400);
const notFound = () => mobileJson({ error: "not_found" }, 404);

/** Why a request was not taken, as an HTTP status (all mean: nothing was stored). */
const STATUS: Record<string, number> = {
  not_found: 404,
  not_available: 404,
  already_answered: 409,
  help_open: 409,
  done_today: 409,
  not_unlocked: 409,
  not_next: 409,
  in_journey: 409,
  not_a_number: 422,
  not_a_fraction: 422,
  bad_choice: 422,
};
const refused = (reason: string) => mobileJson({ error: reason }, STATUS[reason] ?? 400);

const StartCheckup = z.object({ topicId: z.uuid() }).strict();
const Step = z
  .object({ skillId: z.uuid(), kind: z.enum(["lesson", "guided", "independent", "retest"]) })
  .strict();
// The website's limits (src/app/kids/checkup/actions.ts): a number, a fraction like "2 3/4" or
// a choice key, never free text (checked again when marked).
const Answer = z
  .object({
    index: z.number().int().min(0).max(100),
    answer: z.string().max(50),
    notSure: z.boolean().optional(),
    hintShown: z.boolean().optional(),
  })
  .strict();
const Help = z
  .object({
    index: z.number().int().min(0).max(100),
    step: z.enum(["again", "twin"]),
    answer: z.string().max(50).optional(),
    gaveUp: z.boolean().optional(),
  })
  .strict();
/** A lesson "finished" sent again within this time is the same reading (a lost reply). */
export const LESSON_REPEAT_MS = 2 * 60_000;
const LessonDone = z.object({ explanation: z.union([z.literal(1), z.literal(2)]) }).strict();

type Params<K extends string> = { params: Promise<Record<K, string>> };
async function uuidParam<K extends string>(ctx: Params<K>, key: K) {
  const id = z.uuid().safeParse((await ctx.params)[key]);
  return id.success ? id.data : null;
}

/** A question for the phone: never its answer, with words describing its picture. */
export function withVisualText<T extends DxScreenQuestion | null>(q: T, language: string) {
  if (!q) return null;
  return {
    ...q,
    visualText: q.visual ? describeVisual(q.visual, messagesFor(language)) : null,
  };
}

/** The open help step for the phone (the twin's picture described too). */
export function helpForPhone(help: DxHelpView | null, language: string) {
  if (!help || help.step === "again") return help;
  return { ...help, twin: withVisualText(help.twin, language) };
}

/** A journey card as the child's topic screen shows it, in the child's language. */
export function cardForPhone(c: JourneyCard, language: Language) {
  return {
    skillId: c.skillId,
    name: language === "af" ? c.childNameAf : c.childName,
    state: c.state,
    on: c.on,
    memoryCheck: c.memoryCheck,
    finished: c.finished,
    // No "Practise more" on the phone, as on the website's card: the child stopped here today
    // (G7), the last practice had nothing right (b51/practice-stop.ts), or a pause. Absent otherwise.
    ...((c.stopped || c.practiceStopped || c.pause) && { stopped: true as const }),
    ...(c.pause && { pause: c.pause }),
  };
}

/**
 * A topic's check-up and next steps for the child, exactly as the website's topic panel
 * (src/app/kids/checkup/CheckupPanel.tsx) shows them. Null when the topic has no check-up for
 * this child (another grade, or draft content while drafts are off).
 */
export async function childTopicSteps(
  db: Db,
  learner: MobileLearner,
  topicId: string,
  allowDraftContent: boolean,
  now?: Date,
) {
  const d = await topicDiagnosis(db, learner, topicId, { allowDraftContent, now });
  if (!d) return null;
  const language = toLanguage(learner.language);
  const t = messagesFor(language).dx.ui;
  // Skills the teaching engine teaches show one journey card instead of the four steps. Empty
  // when the TEACHING_ENGINE switch is off (never on in production).
  const cards = await journeyCards(db, learner, topicId, now);
  // #95: the check-up skips what rests or was stopped today; nothing else left: it rests too.
  const rests = await checkupRests(db, learner, topicId, { allowDraftContent, now });
  const inJourney = new Set(cards.map((c) => c.skillId));
  const why = (p: OpenPlan) =>
    p.lessonHeld
      ? heldLessonMessagesFor(language).why
      : p.why === "once_more"
        ? t.whyOnceMore
        : p.why === "another_way"
          ? t.whyAnotherWay
          : p.why === "fell_back"
            ? t.whyFellBack
            : p.why === "go_back" && p.stepBackFor
              ? t.whyGoBack(language === "af" ? p.stepBackFor.childNameAf : p.stepBackFor.childName)
              : null;
  // Today's check-up is done: no button until tomorrow.
  // v4.5: at the daily question limit there is no check-up today either.
  // #99: the steps wait too, also while a check-up is still open.
  const limit = await stepsWaitToday(db, learner.id, now);
  const done = (d.checkups.doneToday || d.checkups.dailyLimit) && !d.checkups.unfinished;
  return {
    version: VERSION,
    topicId: d.topic.id,
    showsDraft: d.showsDraft,
    checkup: {
      doneToday: done || !rests.left,
      ...(!rests.left
        ? { rests: childProgressMessagesFor(language).resting }
        : rests.resting && !done && { rests: restingMessagesFor(language).skipped }),
      unfinished: d.checkups.unfinished,
      // v4.5: enough questions for today: the phone offers nothing more here. Absent otherwise.
      ...(limit && { dailyLimit: true as const }),
      firstTime: d.checkups.finished === 0 && !d.checkups.unfinished,
    },
    journeys: cards.map((c) => cardForPhone(c, language)),
    // A-B51-3 (review B2; off unless B51_SLICE1): the same guarded plans as the web panel.
    // #114: a held "another way" gives way to practice, also as on the website.
    steps: (
      await withoutHeldLesson(
        db,
        learner.id,
        await guardPlans(
          db,
          learner.id,
          d.plans.filter((p) => !inJourney.has(p.skillId)),
        ),
        now,
      )
    ).map((p) => ({
      skillId: p.skillId,
      name: language === "af" ? p.childNameAf : p.childName,
      why: p.why === "first" ? null : p.why,
      whyText: why(p),
      // Which explanation the lesson step opens (2 = "Learn it another way").
      explanation: p.explanation,
      steps: p.steps.map((s) => ({ kind: s.kind, status: s.status })),
    })),
  };
}

/** GET topics/{topicId}/steps: the topic's check-up button and the child's next steps. */
export async function mobileTopicSteps(request: Request, ctx: Params<"topicId">) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const topicId = await uuidParam(ctx, "topicId");
  if (!topicId) return notFound();
  const r = await childTopicSteps(
    getLearnerDb(),
    auth.session.learner,
    topicId,
    getConfig().allowDraftContent,
  );
  return r ? mobileJson(r) : mobileJson({ error: "not_available" }, 404);
}

/**
 * POST checkups {topicId}: start today's check-up (201), or carry on with the unfinished one
 * (200, `resumed: true`). One check-up a day per topic.
 */
export async function mobileStartCheckup(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const input = StartCheckup.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const db = getLearnerDb();
  const learner = auth.session.learner;
  const { topicId } = input.data;
  const before = await checkupStatus(db, learner.id, topicId);
  const allowDraftContent = getConfig().allowDraftContent;
  // #95: without a skill that rests or was stopped today, exactly as the website.
  const r = await startCheckupToday(db, learner, topicId, { allowDraftContent });
  if (!r.ok) return refused(r.reason);
  const resumed = before.unfinishedId === r.sessionId;
  return mobileJson({ version: VERSION, sessionId: r.sessionId, resumed }, resumed ? 200 : 201);
}

/**
 * POST topics/{topicId}/steps {skillId, kind}: open the child's NEXT step for a skill. Only a
 * step the plan offers now can be started (checked on the server). A lesson answers with the
 * explanation to read (GET lessons/{skillId}?way=...); a practice step answers with its session
 * (an unfinished one is carried on).
 */
export async function mobileStartStep(request: Request, ctx: Params<"topicId">) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const topicId = await uuidParam(ctx, "topicId");
  if (!topicId) return notFound();
  const input = Step.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const db = getLearnerDb();
  const learner = auth.session.learner;
  const { skillId, kind } = input.data;
  // A skill the teaching engine teaches has no separate steps (its journey card instead).
  if ((await journeySkillIds(db, learner, topicId)).has(skillId)) return refused("in_journey");
  const r = await startOpenStep(db, learner, topicId, skillId, kind, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (!r.ok) return refused(r.reason);
  if (r.kind === "lesson") {
    return mobileJson({ version: VERSION, kind: "lesson", skillId, explanation: r.explanation });
  }
  return mobileJson({ version: VERSION, kind: "session", sessionId: r.sessionId }, 201);
}

/** A topic's name as this child reads it. */
async function topicTitleFor(learner: MobileLearner, topicId: string) {
  const opts = learnerOptions(learner, getConfig().allowDraftContent);
  return childTopicName(learner)(
    (await topicTitles(getLearnerDb(), [topicId], opts)).get(topicId) ?? "",
  );
}

/** GET checkups/{sessionId}: the current question (never its answer), progress and open help. */
export async function mobileCheckupView(request: Request, ctx: Params<"sessionId">) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await uuidParam(ctx, "sessionId");
  if (!sessionId) return notFound();
  const { learner } = auth.session;
  // #95: a skill that rests or was stopped today is not asked, also in a check-up begun before.
  const today = await openCheckupToday(getLearnerDb(), learner, sessionId, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (today.waits) return refused("not_available");
  const view = await dxView(getLearnerDb(), learner.id, sessionId);
  if (!view) return notFound();
  const { language } = learner;
  // The last screen in the website's own words; a check-up's never says how it went.
  const opts = { allowDraftContent: getConfig().allowDraftContent };
  const ended = !view.current;
  const after =
    ended && view.kind === "checkup"
      ? await afterEnd(getLearnerDb(), learner, view, opts)
      : undefined;
  const end = ended ? await stepEnd(getLearnerDb(), learner, view, opts, after) : null;
  return mobileJson({
    version: VERSION,
    sessionId: view.sessionId,
    kind: view.kind,
    topicId: view.topic.id,
    skillId: view.skillId,
    skillName: view.skillName,
    showsDraft: view.showsDraft,
    total: view.total,
    index: view.index,
    completed: view.completed,
    xpEarned: shownXp(view.xpEarned),
    current: withVisualText(view.current, language),
    help: helpForPhone(view.help, language),
    rightWithHelp: view.rightWithHelp,
    ...(end && { end }),
    // After a check-up with no step yet: practise the same topic (POST practice with `after`).
    ...(after?.kind === "practise" && {
      practise: {
        label: kindEndMessagesFor(language).practise(await topicTitleFor(learner, view.topic.id)),
        subjectCode: view.topic.subject.code,
      },
    }),
  });
}

type StoredShown = {
  choices: { key: string; label: string }[] | null;
  correctAnswer: string;
  workedStep: string;
};

/**
 * The answer already recorded for this question, if the resent answer is the same one (the
 * first reply was lost). Rebuilt from what was stored: right or wrong only where the website
 * shows it, and while help on this question is still open, only the help (never the answer).
 * Null when nothing was recorded, or the answer differs.
 */
export async function replayedCheckupAnswer(
  db: Db,
  learnerId: string,
  sessionId: string,
  input: { index: number; answer: string; notSure?: boolean },
) {
  const s = await db.practiceSession.findFirst({
    where: {
      id: sessionId,
      learnerProfileId: learnerId,
      kind: { in: ["checkup", "guided", "independent", "retest"] },
    },
    select: { kind: true, plan: true, completedAt: true, _count: { select: { attempts: true } } },
  });
  if (!s) return null;
  const attempt = await db.attempt.findFirst({
    where: {
      practiceSessionId: sessionId,
      questionIndex: input.index,
      learnerProfileId: learnerId,
    },
    select: { answerGiven: true, isCorrect: true, misconceptionCode: true, shown: true },
  });
  if (!attempt) return null;
  const plan = s.plan as unknown as { items: { q: DxQuestion }[]; language: Language };
  const q = plan.items[input.index]?.q;
  if (!q) return null;
  let given = "?";
  if (!input.notSure) {
    const marked = markDx(q, input.answer);
    if (!marked.ok) return null;
    given = marked.answerGiven;
  }
  if (given !== attempt.answerGiven) return null;

  const finished = !!s.completedAt && input.index === s._count.attempts - 1;
  const view = await dxView(db, learnerId, sessionId);
  if (view?.help && view.index === input.index) {
    // Help on this question is still open: not quite, and the answer stays a secret for now.
    return {
      finished,
      feedback: { correct: false, correctAnswer: "", workedStep: "", mixUp: null },
      help: view.help,
    };
  }
  if (s.kind !== "guided" && s.kind !== "independent")
    return { finished, feedback: null, help: null };
  const shown = attempt.shown as unknown as StoredShown;
  return {
    finished,
    help: null,
    feedback: {
      correct: attempt.isCorrect,
      correctAnswer:
        shown.choices?.find((c) => c.key === shown.correctAnswer)?.label ?? shown.correctAnswer,
      workedStep: shown.workedStep,
      mixUp:
        s.kind === "guided" && !attempt.isCorrect
          ? mixUpText(plan.language, attempt.misconceptionCode)
          : null,
    },
  };
}

/**
 * POST checkups/{sessionId}/answer {index, answer, notSure?, hintShown?}: store one answer.
 * In check-ups and "show what you learnt" the reply says nothing about right or wrong. On the
 * last answer of a practice step it may bring the "Never gave up" sticker (cosmetic).
 */
export async function mobileCheckupAnswer(request: Request, ctx: Params<"sessionId">) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await uuidParam(ctx, "sessionId");
  if (!sessionId) return notFound();
  const input = Answer.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const db = getLearnerDb();
  const learner = auth.session.learner;
  const language = learner.language;
  const opts = { allowDraftContent: getConfig().allowDraftContent };
  // While help on a question is open, the phone must finish it (POST help) before moving on.
  // The engine would close it silently (the website never skips it), so refuse here.
  const today = await openCheckupToday(db, learner, sessionId, opts);
  if (today.waits) return refused("not_available");
  const now = await dxView(db, learner.id, sessionId);
  if (!now) return notFound();
  if (now.help && input.data.index !== now.index) return refused("help_open");
  // Decision 271, as the website (src/app/kids/checkup/actions.ts): the engine may ask "How did
  // you choose your answer?" after a check-up answer is marked (never in practice).
  const r: Awaited<ReturnType<typeof submitDx>> = today.ended
    ? { ok: false, reason: "not_found" }
    : await submitDx(
        today.db,
        learner.id,
        { sessionId, ...input.data },
        { ...opts, offerReason: true },
      );
  if (r.ok) {
    const sticker = r.finished ? await awardSticker(db, learner, sessionId, opts) : null;
    return mobileJson({
      version: VERSION,
      replayed: false,
      finished: r.finished,
      feedback: r.feedback,
      help: helpForPhone(r.help, language),
      xp: rewardsHidden() ? null : (r.xp ?? null),
      sticker,
      // The reason question's words and choices, or null. Never says right or wrong.
      reasonAsk: ("reasonAsk" in r && r.reasonAsk) || null,
    });
  }
  if (r.reason === "already_answered" || r.reason === "not_found") {
    const again = await replayedCheckupAnswer(db, learner.id, sessionId, input.data);
    if (again) {
      return mobileJson({
        version: VERSION,
        replayed: true,
        finished: again.finished,
        feedback: again.feedback,
        help: helpForPhone(again.help, language),
        xp: null,
        sticker: null,
      });
    }
  }
  return refused(r.reason);
}

/**
 * POST checkups/{sessionId}/help {index, step, answer?, gaveUp?}: a try after help in "practise
 * with hints" or "practise on my own", or "Show me the answer" (gaveUp). Only the help step that
 * is open now is taken; a repeated try is refused (409) and the phone reads the view again.
 */
export async function mobileCheckupHelp(request: Request, ctx: Params<"sessionId">) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await uuidParam(ctx, "sessionId");
  if (!sessionId) return notFound();
  const input = Help.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const db = getLearnerDb();
  const learner = auth.session.learner;
  const opts = { allowDraftContent: getConfig().allowDraftContent };
  const today = await openCheckupToday(db, learner, sessionId, opts);
  if (today.waits || today.ended) return refused("not_available");
  const r = await submitDxHelp(today.db, learner.id, { sessionId, ...input.data }, opts);
  if (!r.ok) return refused(r.reason);
  // The help can end the last question: the same sticker check as after an answer.
  const sticker = r.finished ? await awardSticker(db, learner, sessionId, opts) : null;
  return mobileJson({
    version: VERSION,
    outcome: r.outcome,
    explained: r.explained,
    help: helpForPhone(r.help, learner.language),
    finished: r.finished,
    sticker,
  });
}

const Reason = z
  .object({
    index: z.number().int().min(0).max(100),
    // A code from the fixed list, or null for Skip. Never free text.
    code: z.enum(Object.keys(REASON_IDEAS) as [ReasonCode, ...ReasonCode[]]).nullable(),
  })
  .strict();
const REASON_STATUS: Record<string, number> = {
  not_found: 404,
  not_asked: 409,
  already_given: 409,
  busy: 409,
  bad_choice: 422,
};

/**
 * POST checkups/{sessionId}/reason {index, code}: the reason the child chose for a check-up
 * answer the engine asked about (decision 271), or Skip (code null: nothing is stored). Only
 * this child's check-up, only a question that was asked about, once, and only a choice offered.
 * Observation only: the answer, its mark and the evidence stay exactly as they were.
 */
export async function mobileCheckupReason(request: Request, ctx: Params<"sessionId">) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await uuidParam(ctx, "sessionId");
  if (!sessionId) return notFound();
  const input = Reason.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const r = await recordCheckupReason(getLearnerDb(), auth.session.learner.id, {
    sessionId,
    ...input.data,
  });
  if (!r.ok) return mobileJson({ error: r.reason }, REASON_STATUS[r.reason] ?? 400);
  return mobileJson({ version: VERSION, saved: input.data.code !== null });
}

/** A lesson for the phone: each step's picture described in words too. */
export function lessonForPhone(
  lesson: NonNullable<Awaited<ReturnType<typeof lessonFor>>>,
  language: string,
  explore = false,
) {
  const m = messagesFor(lesson.english ? "en" : language);
  return {
    ...readsFor(
      lesson.english ? "en" : language,
      lesson.steps.map((s) => s.text),
      "lesson",
    ),
    skillId: lesson.skillId,
    /**
     * The phone's hands-on fraction explorer (P0.1) belongs to the Grade 6 fractions lessons
     * only: a dots picture in another lesson (D3's rows of dots for 3 x 4) is not a fraction.
     */
    explore,
    topicId: lesson.topicId,
    title: lesson.title,
    explanation: lesson.explanation,
    hasOtherWay: lesson.hasOtherWay,
    english: lesson.english,
    showsDraft: lesson.showsDraft,
    steps: lesson.steps.map((s) => ({
      text: s.text,
      visual: s.visual ?? null,
      visualText: s.visual ? describeVisual(s.visual, m) : null,
    })),
  };
}

const FRACTION_SKILLS = new Set(fractionsFile.skills.map((s) => s.code));

/** Does this lesson's skill come from the Grade 6 fractions check-up (the explorer's lessons)? */
export async function fractionsLesson(db: Db, skillId: string) {
  const row = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: { code: true },
  });
  return !!row && FRACTION_SKILLS.has(row.code);
}

/** GET lessons/{skillId}?way=1|2: a skill's lesson ("way=2" is "Learn it another way"). */
export async function mobileLesson(request: Request, ctx: Params<"skillId">) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const skillId = await uuidParam(ctx, "skillId");
  if (!skillId) return notFound();
  const asked = new URL(request.url).searchParams.get("way") === "2" ? 2 : 1;
  const learner = auth.session.learner;
  const db = getLearnerDb();
  // A-B51-3 (G6; off unless B51_SLICE1): never an explanation that failed for this child.
  const way = await lessonWay(db, learner.id, skillId, asked);
  if (way === null) return refused("not_available");
  const lesson = await lessonFor(db, learner, skillId, getConfig().allowDraftContent, way);
  if (!lesson) return notFound();
  if (
    !(await lessonAllowed(db, learner.id, skillId, lesson.explanation)) ||
    // #114: "another way" is held back; the first one again would only repeat what did not help.
    (await onlyRepeats(db, skillId, asked, lesson))
  )
    return refused("not_available");
  // A skill a teaching journey is teaching gets its lessons from the journey alone, so the
  // engine decides when the second explanation comes ("B helped" must rest on B coming then).
  if ((await journeySkillIds(db, learner, lesson.topicId)).has(skillId))
    return refused("in_journey");
  // MIF1.2: the phone fetches a lesson when the child opens it, so opening is recorded here
  // (finished or not): answers later that day count as straight after teaching.
  await openLesson(db, learner, skillId, {
    allowDraftContent: getConfig().allowDraftContent,
    explanation: way,
  });
  return mobileJson({
    version: VERSION,
    ...lessonForPhone(lesson, learner.language, await fractionsLesson(db, skillId)),
  });
}

/** POST lessons/{skillId}/complete {explanation}: the child read the lesson to the end. */
export async function mobileLessonDone(request: Request, ctx: Params<"skillId">) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const skillId = await uuidParam(ctx, "skillId");
  if (!skillId) return notFound();
  const input = LessonDone.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const db = getLearnerDb();
  const learner = auth.session.learner;
  const allowDraftContent = getConfig().allowDraftContent;
  // The lesson really shown: a skill without a second explanation shows the first one.
  const lesson = await lessonFor(db, learner, skillId, allowDraftContent, input.data.explanation);
  if (!lesson) return notFound();
  // A-B51-3 (G6; off unless B51_SLICE1): a failed explanation is never recorded as read.
  if (
    !(await lessonAllowed(db, learner.id, skillId, lesson.explanation)) ||
    // #114: the held "another way" was never shown, so nothing was read to the end.
    (await onlyRepeats(db, skillId, input.data.explanation, lesson))
  )
    return refused("not_available");
  if ((await journeySkillIds(db, learner, lesson.topicId)).has(skillId))
    return refused("in_journey");
  // The same "finished" sent again after a lost reply: already recorded, so nothing more.
  const again = await db.practiceSession.findFirst({
    where: {
      learnerProfileId: learner.id,
      skillId,
      kind: "lesson",
      completedAt: { gte: new Date(Date.now() - LESSON_REPEAT_MS) },
      plan: { path: ["explanation"], equals: lesson.explanation },
    },
    select: { id: true },
  });
  if (again) return mobileJson({ version: VERSION, done: true, replayed: true });
  const ok = await completeLesson(db, learner, skillId, {
    allowDraftContent,
    explanation: input.data.explanation,
  });
  if (!ok) return notFound();
  return mobileJson({ version: VERSION, done: true, replayed: false });
}
