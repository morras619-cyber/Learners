/**
 * The phone's practice routes (mobile API v1, first milestone). Each one is a thin door into the
 * website's own practice engine (src/practice/session.ts, src/practice/activities.ts): the same
 * question choice, marking, help ladder, tutor, levels, mastery, Learning Brain records and XP.
 * Nothing here marks an answer or decides what a child sees; it checks the phone's child
 * session, reads a small JSON body, and passes the call on with the signed-in child's id.
 *
 * Answers stay on the server: a question is sent without its answer or marking key
 * (`practiceView`), and the answer is only explained once the child has finished with it.
 *
 * Interrupted connections: the database allows one answer per question and one try per help
 * step, so a repeated request never records twice or gives XP twice. A repeated answer gets back
 * the result already recorded (`replayed: true`), so a phone that lost the first reply can carry
 * on. Contracts: docs/mobile/integration/02-mobile-api-contracts.md.
 */
import "@/practice/fair-draw";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { shownXp } from "@/lib/calm-rewards";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { mobileBody } from "@/lib/mobile-device-api";
import {
  phoneLesson,
  phoneWordLesson,
  type PhoneLesson,
  type PhoneWordLesson,
} from "@/lib/mobile-lesson";
import { lessonLines, readsFor, withReading, wordLessonLines } from "@/lib/mobile-read-aloud";
import { opensWithLesson } from "@/practice/lesson-first";
import { roundWords, startLookAgain } from "@/practice/look-again";
import { openRound } from "@/practice/open-round";
import { quietHere, topicHelp } from "@/learning/planner/home";
import { startLessonRound } from "@/learning/planner/start-help";
import { startStudyRound } from "@/learning/planner/study-round";
import { isSkillCheck, skillCheckEnd, startSkillCheck } from "@/learning/planner/skill-check";
import { startTestCheck } from "@/learning/planner/test-check";
import { atTheEnd, onYourOwnLine } from "@/i18n/skill-step";
import { tickedParts } from "@/exams/test-parts";
import {
  answeredResult,
  boardHelp,
  practiceView,
  submitAnswer,
  tutorExample,
  SHORT_SESSION_LENGTH,
  SESSION_LENGTH,
  type Explained,
  type HelpView,
} from "@/practice/session";
import { ownQuestionSteps, showMeHow } from "@/practice/show-me-how";
import type { Step } from "@/practice/tutor";
import { openWordLesson, wordLessonOffered } from "@/practice/words/open";
import { quickSubjects, startMastery, startQuick } from "@/practice/activities";
import { startMemoryCheck } from "@/practice/remember-help";
import { learnerOptions, subjectsForGrade, topicTitles } from "@/curriculum/browse";
import { heldObjectives, stillAsksHeld } from "@/learning/planner/held-objectives";
import { challengeRests } from "@/learning/planner/practice-rests";
import { answerFairly, helpFairly } from "@/practice/fair-twin";
import { explainedNow, saysNothingYet } from "@/practice/explained-at-end";
import { todayInSA } from "@/lib/calendar";
import { practiseAfterCheckup } from "@/practice/after-checkup";
import {
  isInvited,
  isTestCheck,
  markRound,
  ownPracticeToday,
  startInvited,
  startOwnPractice,
  startOwnPuzzles,
  waitsToday,
} from "@/practice/todays-holds";
import { underHalf } from "@/learning/went";
import type { Db } from "@/db/client";
import type { ActivityKind, Prisma } from "@/generated/prisma/client";
import { describe as describeVisual } from "@/components/kids/Visual";
import { childTopicName } from "./topic-name";
import { messagesFor } from "@/i18n";
import { journeyMessagesFor } from "@/i18n/journey";
import { roundLengthLine } from "@/i18n/round-length";
import { sessionEndMessagesFor } from "@/i18n/session-end";
import type { MobileLearner } from "@/lib/mobile-curriculum";
import { phoneSubjectStep } from "@/lib/mobile-tutor";
import { roundEnding } from "@/practice/round-ending";
import { topicsWorkedOn } from "@/practice/session-end";
import { improvedIn } from "@/evidence/child";
import type { Visual } from "@/practice/visuals";

const VERSION = 1;
const invalid = () => mobileJson({ error: "invalid_request" }, 400);
const notFound = () => mobileJson({ error: "not_found" }, 404);

/** Why an answer or help try was not taken, as an HTTP status. */
const STATUS: Record<string, number> = {
  not_found: 404,
  already_answered: 409,
  help_open: 409,
  not_a_number: 422,
  bad_choice: 422,
  cannot_mark: 422,
};
const refused = (reason: string) => mobileJson({ error: reason }, STATUS[reason] ?? 400);

/** A round that still asks what the child stopped for today (#98): kept, but not opened now. */
const waiting = () => mobileJson({ error: "not_available" }, 404);

const TopicStart = z
  .object({
    topicId: z.uuid(),
    size: z.union([z.literal(SESSION_LENGTH), z.literal(SHORT_SESSION_LENGTH)]).optional(),
    /** The child's own finished check-up this follows: then today's rests and holds are kept. */
    after: z.uuid().optional(),
    /** "Show me first": the lesson of the first question opens by itself. */
    lesson: z.literal(true).optional(),
    /** After a practice test: a few new questions on what was not right there (#176). */
    fresh: z.literal(true).optional(),
    /** From today's study: the child's own test, of which only some parts of the topic are asked. */
    forTest: z.uuid().optional(),
    /** The child's own finished round: "Look again" at its end. */
    lookAgain: z.uuid().optional(),
  })
  .strict();
const SubjectStart = z.object({ subjectCode: z.string().min(1).max(16) }).strict();
const TopicOnly = z.object({ topicId: z.uuid() }).strict();

const Answer = z
  .object({
    index: z.number().int().min(0).max(100),
    // A number, a choice, tapped keys ("a,c", "a:1,b:2") or one spelled word (as the website).
    answer: z.string().max(50),
    timeTakenMs: z.number().min(0).max(86_400_000).optional(),
    /**
     * The child opened the question's hint before answering (makes the answer supported). Not told means
     * we do not know, so it counts as supported: never more independent than the evidence.
     */
    hintShown: z.boolean().default(true),
    /** The way of explaining a lesson showed last before this try (way-that-failed.ts). */
    way: z.enum(["lesson", "second_way"]).optional(),
  })
  .strict();

const Help = z
  .object({
    index: z.number().int().min(0).max(100),
    step: z.enum(["again", "twin"]),
    answer: z.string().max(50).optional(),
    gaveUp: z.boolean().optional(),
    /** The way of explaining a lesson showed last before this try (way-that-failed.ts). */
    way: z.enum(["lesson", "second_way"]).optional(),
  })
  .strict()
  .refine((h) => h.gaveUp === true || h.answer !== undefined);

const Board = z
  .object({
    index: z.number().int().min(0).max(100),
    /** Quantity ids from the question view, in any order. */
    marks: z.array(z.string().min(1).max(20)).max(12),
    /** "Next step" taps for a step that needs nothing new marked. */
    next: z.number().int().min(0).max(5),
  })
  .strict();

type Kind = "topic" | "quick" | "memory" | "mastery" | "puzzles";

/** The stored activity of each kind of start. */
const ACTIVITY: Record<Kind, ActivityKind> = {
  topic: "round",
  quick: "quick",
  memory: "memory",
  mastery: "mastery",
  puzzles: "puzzle",
};

/**
 * How long a start that nothing has been answered in yet is given back to the same request again.
 * A phone that lost the reply to a start and sends it again gets the same round back instead of a
 * second, empty one (no schema change: the round itself is the record).
 */
export const START_REUSE_MS = 2 * 60_000;

/**
 * An untouched round of the same kind, for the same topic or subject and size, started by this
 * child in the last two minutes: no answer, no help try (help needs an answer first). Null if none.
 */
async function untouchedStart(
  db: Db,
  learnerId: string,
  kind: Kind,
  match:
    | { topicId: string; size?: number; lesson?: boolean }
    /** An invitation while these parts wait: only a round an invitation made, by its own mark. */
    | { topicId: string; waiting: ReadonlySet<string> }
    /** A round for a test on these parts only: never another round on the topic (#176). */
    | { topicId: string; within: readonly string[] }
    | { subjectCode: string }
    /** "Look again" after this round: only the round it made itself, whatever its topic is. */
    | { lookAgainOf: string },
  rests: Rests = {},
  now = new Date(),
) {
  const where: Prisma.PracticeSessionWhereInput = {
    learnerProfileId: learnerId,
    kind: "practice",
    activity: ACTIVITY[kind],
    completedAt: null,
    startedAt: { gte: new Date(now.getTime() - START_REUSE_MS) },
    attempts: { none: {} },
    ...("lookAgainOf" in match
      ? { plan: { path: ["lookAgainOf"], equals: match.lookAgainOf } }
      : "topicId" in match
        ? { topicId: match.topicId }
        : { topic: { subject: { code: match.subjectCode } } }),
  };
  const rows = await db.practiceSession.findMany({
    where,
    orderBy: { startedAt: "desc" },
    select: { id: true, topicId: true, plan: true },
    take: 3,
  });
  const wanted = "size" in match && match.size ? match.size : SESSION_LENGTH;
  const same = rows.find((r) => {
    if ("waiting" in match)
      // The check after a practice test may ask what waits; the other round leaves it out.
      return (
        (isTestCheck(r.plan) && !asksRested(r, 0, rests)) ||
        (isInvited(r.plan) && !asksRested(r, 0, withQuiet(rests, match.waiting)))
      );
    return (
      // A check of the shared skill step is another round, whatever was asked for.
      !isSkillCheck(r.plan) &&
      // A round that leaves parts out is only for the invitation, never the child's own "Start".
      !isInvited(r.plan) &&
      (kind !== "topic" ||
        "lookAgainOf" in match ||
        ("within" in match && onlyOn(r.plan, match.within)) ||
        (!("within" in match) &&
          !(r.plan as { lookAgainOf?: string }).lookAgainOf &&
          ((r.plan as { size?: number }).size ?? SESSION_LENGTH) === wanted &&
          !!(r.plan as { lessonFirst?: boolean }).lessonFirst ===
            ("lesson" in match && !!match.lesson))) &&
      !asksRested(r, 0, rests)
    );
  });
  return same?.id ?? null;
}

/** Does this round ask only these parts? */
const onlyOn = (plan: unknown, parts: readonly string[]) =>
  ((plan as { items?: { objectiveId?: string }[] }).items ?? []).every(
    (i) => !!i.objectiveId && parts.includes(i.objectiveId),
  );

/** The same rests, with what an invitation leaves out as well. */
const withQuiet = <T extends object>(rests: T & Rests, quiet: ReadonlySet<string>) =>
  quiet.size === 0
    ? rests
    : { ...rests, heldObjectives: new Set([...(rests.heldObjectives ?? []), ...quiet]) };
type Rests = { resting?: ReadonlySet<string>; heldObjectives?: ReadonlySet<string> };
/** Would this unfinished challenge still ask what the Brain rests or holds now (question 373)? */
function asksRested(s: { topicId: string; plan: unknown }, answered: number, r: Rests) {
  const topics = (s.plan as { topicIds?: string[] } | null)?.topicIds ?? [s.topicId];
  return (
    topics.some((id) => r.resting?.has(id)) ||
    stillAsksHeld(s.plan, answered, r.heldObjectives ?? new Set())
  );
}

/** POST practice, practice/quick, practice/memory, practice/mastery, practice/puzzles. */
export function mobileStart(kind: Kind) {
  return async (request: Request) => {
    const auth = await mobileLearner(request);
    if (!auth.ok) return auth.response;
    const learner = auth.session.learner;
    const { allowDraftContent, intelligentHome } = getConfig();
    const opts = { allowDraftContent };
    const raw = await mobileBody(request);
    const db = getLearnerDb();
    // #67 gap 13: with the intelligent homepage switch, a challenge never asks about a topic the
    // Brain rests today (the same rests as practice tests, planner decision 1, #38).
    const awake = async (on: Parameters<typeof challengeRests>[2]) =>
      intelligentHome ? { ...opts, ...(await challengeRests(db, learner, on, opts)) } : opts;
    let rested: Parameters<typeof startQuick>[3] = opts;
    let sessionId: string | null = null;
    let match: Parameters<typeof untouchedStart>[3];
    let begin: () => Promise<string | null>;
    let checkOn: string | null = null;
    if (kind === "topic") {
      const input = TopicStart.safeParse(raw);
      if (!input.success) return invalid();
      const { topicId, after, lesson, lookAgain, fresh, forTest } = input.data;
      const parts = forTest && (await tickedParts(db, learner.id, forTest)).get(topicId);
      // Only an invitation sends `fresh`. The child's own "Start" does not, and a test's parts
      // (`forTest`) are also asked from the calendar's study cards: there nothing is left out.
      const quiet = fresh
        ? await quietHere(db, auth.session.deviceId, learner, topicId, opts)
        : new Set<string>();
      const size = fresh ? SHORT_SESSION_LENGTH : input.data.size;
      match = lookAgain
        ? { lookAgainOf: lookAgain }
        : parts
          ? { topicId, within: parts }
          : quiet.size > 0
            ? { topicId, waiting: quiet }
            : { topicId, size, lesson };
      if (forTest && parts) {
        rested = await awake({ topicId });
        const on = { topicId, eventId: forTest };
        begin = () => startStudyRound(db, auth.session.deviceId, learner, on, opts);
      } else if (after) {
        rested = { ...opts, ...(await challengeRests(db, learner, { topicId }, opts)) };
        begin = async () => {
          const r = await practiseAfterCheckup(db, learner, after, opts);
          return r?.topicId === topicId ? r.sessionId : null;
        };
      } else if (lookAgain) {
        begin = () => startLookAgain(db, learner, lookAgain, opts);
      } else if (fresh && intelligentHome) {
        if (auth.session.keeps) checkOn = topicId;
        rested = await awake({ topicId });
        begin = async () => {
          const check = await startTestCheck(db, learner, topicId, opts);
          if (!check) return startInvited(db, learner, topicId, quiet, opts);
          if (quiet.size > 0) await markRound(db, learner.id, check, { testCheck: true });
          return check;
        };
      } else if (lesson) {
        rested = await awake({ topicId });
        begin = async () =>
          (await startLessonRound(db, auth.session.deviceId, learner, topicId, {
            ...opts,
            size,
          })) ?? (await startOwnPractice(db, learner, topicId, { ...opts, size }));
      } else {
        // #98: the child's own round leaves out a skill they stopped for today.
        rested = { ...opts, heldObjectives: await heldObjectives(db, learner, [topicId]) };
        begin = () => startOwnPractice(db, learner, topicId, { ...opts, size });
      }
    } else if (kind === "quick" || kind === "memory") {
      const input = SubjectStart.safeParse(raw);
      if (!input.success) return invalid();
      const code = input.data.subjectCode;
      match = { subjectCode: code };
      rested = await awake({ subjectCode: code });
      begin = () =>
        kind === "quick"
          ? startQuick(db, learner, code, rested)
          : startMemoryCheck(db, learner, { subjectCode: code }, rested);
    } else {
      const input = TopicOnly.safeParse(raw);
      if (!input.success) return invalid();
      const { topicId } = input.data;
      match = { topicId };
      rested =
        kind === "mastery"
          ? await awake({ topicId })
          : { ...opts, heldObjectives: await heldObjectives(db, learner, [topicId]) };
      begin = () =>
        kind === "mastery"
          ? startMastery(db, learner, topicId, rested)
          : startOwnPuzzles(db, learner, topicId, opts);
    }
    // The shared skill step first, as on the website: the check of today itself, or a new one.
    if (checkOn) {
      const from = new Date();
      const id = await startSkillCheck(db, learner, checkOn, opts);
      const made = id && (await db.practiceSession.findUnique({ where: { id } }));
      if (made) {
        const resumed = made.startedAt < from;
        return mobileJson({ version: VERSION, sessionId: made.id, resumed }, resumed ? 200 : 201);
      }
    }
    // The same start sent again after a lost reply: the round it already made.
    const again = await untouchedStart(db, learner.id, kind, match, rested);
    if (again) return mobileJson({ version: VERSION, sessionId: again, resumed: true }, 200);
    sessionId = await begin();
    // Nothing to practise, a topic this child may not see, or an activity not offered now.
    if (!sessionId) return mobileJson({ error: "not_available" }, 404);
    return mobileJson({ version: VERSION, sessionId, resumed: false }, 201);
  };
}

/** A round's topic as the child reads it everywhere else: their language, in sentence case. */
async function inChildWords<T extends { id: string; title: string }>(
  db: Db,
  learner: MobileLearner,
  topic: T,
): Promise<T> {
  const opts = learnerOptions(learner, getConfig().allowDraftContent);
  const titles = await topicTitles(db, [topic.id], opts);
  return { ...topic, title: childTopicName(learner)(titles.get(topic.id) ?? topic.title) };
}

/** How far back unfinished rounds are offered to carry on with. */
export const OPEN_DAYS = 7;

/**
 * GET practice/open: this child's unfinished practice rounds from the last week, newest first
 * (at most 5), so the phone can carry on after a restart, a new PIN sign-in or a lost reply.
 * Only rounds of the child's own (check-ups, lessons and journeys have their own doors).
 */
export async function mobileOpenPractice(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const db = getLearnerDb();
  const learner = auth.session.learner;
  const learnerId = learner.id;
  const { allowDraftContent, intelligentHome } = getConfig();
  const rows = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      kind: "practice",
      completedAt: null,
      startedAt: { gte: new Date(Date.now() - OPEN_DAYS * 86_400_000) },
    },
    orderBy: { startedAt: "desc" },
    select: {
      id: true,
      startedAt: true,
      topicId: true,
      activity: true,
      plan: true,
      topic: { select: { subject: { select: { code: true } } } },
      _count: { select: { attempts: true } },
    },
    take: 5,
  });
  const open = [];
  for (const r of rows) {
    // A check is carried on with on its own day, as on the website, by an app that can do it.
    const check = isSkillCheck(r.plan);
    if (check && !(auth.session.keeps && todayInSA(r.startedAt) === todayInSA())) continue;
    // #98: any round that still asks a skill the child stopped for today waits.
    if (await waitsToday(db, learner, r.id)) continue;
    // A challenge that would still ask what the Brain rests or holds waits (question 373).
    if (
      intelligentHome &&
      !check &&
      ["quick", "memory", "mastery", "game_check"].includes(r.activity)
    ) {
      const on = { subjectCode: r.topic.subject.code };
      const rests = await challengeRests(db, learner, on, { allowDraftContent });
      if (asksRested(r, r._count.attempts, rests)) continue;
    }
    const v = await practiceView(db, learnerId, r.id);
    if (!v || v.completed || !v.current) continue;
    open.push({
      sessionId: v.sessionId,
      activity: check ? ("round" as const) : v.activity,
      topic: await inChildWords(db, learner, v.topic),
      startedAt: r.startedAt,
      index: v.index,
      total: v.total,
      helpOpen: v.help !== null,
      showsDraft: v.showsDraft,
    });
  }
  return mobileJson({ version: VERSION, open });
}

/** GET practice/quick: the subjects where a quick challenge can start now (website home card). */
export async function mobileQuickSubjects(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const learner = auth.session.learner;
  const { allowDraftContent, intelligentHome } = getConfig();
  const db = getLearnerDb();
  const { subjects, showsDraft } = await subjectsForGrade(
    db,
    learnerOptions(learner, allowDraftContent),
  );
  // The rests of question 373, so a subject is listed only when its challenge can start.
  const rests = intelligentHome
    ? await Promise.all(
        subjects.map((s) =>
          challengeRests(db, learner, { subjectCode: s.code }, { allowDraftContent }),
        ),
      )
    : [];
  const quick = await quickSubjects(
    db,
    learner,
    subjects.map((s) => ({ code: s.code, name: s.name })),
    {
      allowDraftContent,
      resting: new Set(rests.flatMap((r) => [...r.resting])),
      heldObjectives: new Set(rests.flatMap((r) => [...r.heldObjectives])),
    },
  );
  return mobileJson({ version: VERSION, subjects: quick, showsDraft });
}

/** The engine's result without its internal `ok` flag (the HTTP status says it). */
function withoutOk<T extends { ok: true }>(result: T): Omit<T, "ok"> {
  const copy: Partial<T> = { ...result };
  delete copy.ok;
  return copy as Omit<T, "ok">;
}

type Ctx = { params: Promise<{ sessionId: string }> };

async function sessionIdOf(ctx: Ctx) {
  const id = z.uuid().safeParse((await ctx.params).sessionId);
  return id.success ? id.data : null;
}

/**
 * A question's picture also as words (the website's own screen-reader description), so the phone
 * can read it aloud and has something to show while it learns to draw a new picture kind.
 */
function withVisualText<T extends { visual: Visual | null } | null>(q: T, language: unknown): T {
  if (!q || !q.visual) return q;
  return { ...q, visualText: describeVisual(q.visual, messagesFor(language)) };
}

const drafts = () => ({ drafts: getConfig().allowDraftContent });
type WithLesson = Explained & { lesson?: PhoneLesson };
/** The lesson with the recordings of its lines, where there are any (#109). */
const withReads = (lesson: PhoneLesson, learner: MobileLearner) => ({
  ...lesson,
  ...readsFor(learner.language, lessonLines(lesson), "lesson"),
});

/**
 * A question that is finished, with its own steps as a lesson to play (as the website's "Show me
 * the steps"). `tutor` stays as it was, for an app that does not know lessons. While the answer is
 * still a secret there are no steps, and so no lesson.
 */
async function withOwnLesson<T extends Explained>(
  learner: MobileLearner,
  at: { sessionId: string; index: number },
  shown: T,
): Promise<T & WithLesson> {
  const own = await ownQuestionSteps(getLearnerDb(), learner.id, at, shown, drafts());
  if (!own.tutor || !own.handsOn) return shown;
  const { tutor: steps, onesHeading, handsOn } = own;
  const lesson = withReads(
    phoneLesson({ prompt: null, steps, onesHeading, handsOn }, learner.language),
    learner,
  );
  return { ...shown, lesson };
}

/** The open help step: the twin's picture in words, and the first question's steps as a lesson. */
async function openHelpStep(
  learner: MobileLearner,
  at: { sessionId: string; index: number },
  help: HelpView | null,
) {
  if (help?.step !== "twin") return help;
  return {
    ...help,
    first: await withOwnLesson(learner, at, help.first),
    twin: withReading(withVisualText(help.twin, learner.language), learner, {
      index: at.index,
      noHints: false, // the phone keeps the round's own `noHints` and says nothing in a challenge
    }),
  };
}

/** Is there a word lesson for the hand-written question now on the screen? (Draft lessons.) */
async function wordLessonNow(learnerId: string, sessionId: string) {
  return (await wordLessonOffered(getLearnerDb(), learnerId, sessionId, drafts()))
    ? { wordLesson: true }
    : {};
}

/**
 * A check of the shared skill step says nothing about its answers before the last one
 * (practice/explained-at-end.ts). To an app that did not say it can do that (`keeps`) such a round is
 * not there; one that is finished is an ordinary round to look back at. Null: another round.
 */
async function skillCheck(db: Db, learnerId: string, id: string) {
  const s = await db.practiceSession.findFirst({
    where: { id, learnerProfileId: learnerId },
    select: { plan: true, completedAt: true },
  });
  return s && isSkillCheck(s.plan) ? { finished: !!s.completedAt } : null;
}

/** The website's own words while a check runs, and every question again when it is done. */
async function checkWords(learner: MobileLearner, sessionId: string, finished: boolean) {
  const w = atTheEnd(learner.language);
  if (!finished) return { explainedLater: w.later };
  const m = messagesFor(learner.language);
  const answers = await explainedNow(getLearnerDb(), learner.id, sessionId);
  if (answers.length === 0) return {};
  return {
    explained: {
      title: w.title,
      answers: answers.map((x) => ({
        question: `${x.index + 1}. ${x.prompt}`,
        correct: x.correct,
        said: m.help.youSaid(x.given),
        ...(!x.correct && {
          rightAnswer: `${m.kids.rightAnswerWas} ${x.correctAnswer}`,
          workedStep: x.workedStep,
        }),
      })),
    },
  };
}

/** GET practice/{sessionId}: the current question (never its answer), progress and help. */
export async function mobilePracticeView(request: Request, ctx: Ctx) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await sessionIdOf(ctx);
  if (!sessionId) return notFound();
  const { learner } = auth.session;
  const check = await skillCheck(getLearnerDb(), learner.id, sessionId);
  if (check && !check.finished && !auth.session.keeps) return notFound();
  if (await waitsToday(getLearnerDb(), learner, sessionId)) return waiting();
  await openRound(getLearnerDb(), learner.id, sessionId);
  const view = await practiceView(getLearnerDb(), learner.id, sessionId);
  if (!view) return notFound();
  const { language } = learner;
  const end = view.completed && !view.help ? await roundEnd(auth.session, view) : null;
  return mobileJson({
    version: VERSION,
    ...view,
    // The later check is stored as a look back, but it never says "You remembered".
    activity: check ? ("round" as const) : view.activity,
    // While it runs, nothing in the reply says how it is going.
    ...(check && !view.completed && { correctCount: 0, rightWithHelp: 0 }),
    ...(check &&
      auth.session.keeps &&
      (await checkWords(learner, sessionId, view.completed && !view.help))),
    // As on the website: said while it runs and at the end, when questions were taken out.
    lengthNote: roundLengthLine(language, { ...view, completed: view.completed && !view.help }),
    // The phone has only the old steps (see mobileExample): calm, they wait for a tap there too.
    // Unless the child asked for the lesson first.
    startWithTutor:
      (view.startWithTutor && !getConfig().intelligentHome) ||
      (await opensWithLesson(getLearnerDb(), learner.id, sessionId)),
    topic: await inChildWords(getLearnerDb(), auth.session.learner, view.topic),
    xpEarned: check && !view.completed ? 0 : shownXp(view.xpEarned),
    current: withReading(withVisualText(view.current, language), learner, view),
    help: await openHelpStep(learner, { sessionId, index: view.index }, view.help),
    ...(view.current && (await wordLessonNow(learner.id, sessionId))),
    ...(end && { end }),
  });
}

/**
 * The calm end of a round (LE1.06), in the website's own words (its practice page): what was
 * worked on (no XP line, LE1.09), that this is a good place to stop, and at most the planner's one step, said last.
 * Null with the intelligent homepage switch off: the phone then ends a round as before.
 */
async function roundEnd(
  session: { deviceId: string; learner: MobileLearner; keeps?: boolean },
  view: NonNullable<Awaited<ReturnType<typeof practiceView>>>,
) {
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) return null;
  const db = getLearnerDb();
  const { learner } = session;
  const m = messagesFor(learner.language);
  const w = sessionEndMessagesFor(learner.language);
  const worked = await topicsWorkedOn(
    db,
    learner.id,
    view.sessionId,
    learnerOptions(learner, allowDraftContent),
  );
  const next = await phoneSubjectStep(db, session, view.topic.subject.code, {
    topicIds: worked.map((t) => t.id),
  });
  const short = underHalf(view.correctCount, view.total);
  // As on the website: every way of helping was tried here, so a grown-up can help now.
  const withGrownUp =
    view.activity === "round" &&
    short &&
    (await topicHelp(db, session.deviceId, learner, view.topic.id, { allowDraftContent }))?.way ===
      null;
  const topicIds = worked.map((t) => t.id);
  const { correctCount, total } = view;
  const equal =
    (await roundEnding(db, learner, { correctCount, total, topicIds }, { allowDraftContent })) ===
    "choose";
  // As on the website's practice page (#117).
  const better = (await improvedIn(db, learner.id, view.sessionId)).length > 0;
  const again =
    !next &&
    view.activity === "round" &&
    (await ownPracticeToday(db, learner, view.topic.id, { allowDraftContent })).practice
      ? { label: m.kids.practiseAgain, topicId: view.topic.id }
      : null;
  const own = await roundWords(db, learner, view.sessionId, { allowDraftContent });
  const alone = onYourOwnLine(
    learner.language,
    (await skillCheckEnd(db, learner, view.sessionId))?.right,
  );
  return {
    lines: [
      // Fewer than half right: how many were answered, never "0 out of 10" (as on the website).
      short
        ? journeyMessagesFor(learner.language).answered(view.total)
        : m.kids.youGot(view.correctCount, view.total),
      ...(withGrownUp ? [journeyMessagesFor(learner.language).finishedGrownUp] : []),
      ...(worked.length > 0
        ? [`${w.workedOn} ${worked.map((t) => childTopicName(learner)(t.title)).join("; ")}`]
        : []),
      ...(better ? [w.better] : []),
      ...(view.rightWithHelp > 0
        ? [(short ? w.withHelp : m.help.rightWithHelp)(view.rightWithHelp)]
        : []),
      // The shared skill step asks one kind: its own count says it, once.
      ...(alone ? [alone] : own.managed ? [w.managed(own.managed)] : []),
    ],
    ...(own.again && {
      lookAgain: {
        line: w.mayHelp,
        label: w.lookAgain(own.again),
        topicId: view.topic.id,
        sessionId: view.sessionId,
      },
    }),
    goodStop: equal ? w.choose : w.goodStop,
    stop: w.stop,
    next: next && { ...next, line: equal ? next.line : `${w.ifMore} ${next.line}` },
    // #86, as on the website: `carryOn` is there when carrying on and stopping are equal buttons.
    ...(equal && { carryOn: w.carryOn }),
    // No step from the planner: this topic once more, without what the child stopped (#98).
    again,
  };
}

/** POST practice/{sessionId}/answer. */
export async function mobileAnswer(request: Request, ctx: Ctx) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await sessionIdOf(ctx);
  if (!sessionId) return notFound();
  const input = Answer.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const db = getLearnerDb();
  const learner = auth.session.learner;
  const learnerId = learner.id;
  if (!auth.session.keeps && (await skillCheck(db, learnerId, sessionId))) return notFound();
  // While help on a question is open, the phone must finish it (POST help) before moving on.
  // The engine would close it silently (the website never skips it), so refuse here.
  const waits = await waitsToday(db, learner, sessionId);
  const now = await practiceView(db, learnerId, sessionId);
  if (!now) return waits ? waiting() : notFound();
  if (!waits && now.help && input.data.index !== now.index) return refused("help_open");
  const at = { sessionId, index: input.data.index };
  const reply = async (
    replayed: boolean,
    r: Extract<Awaited<ReturnType<typeof submitAnswer>>, { ok: true }>,
  ) => {
    // As on the website (kids/practice/actions.ts): kept, and nothing else.
    if (await saysNothingYet(db, learnerId, sessionId))
      return mobileJson({ version: VERSION, replayed, kept: true });
    return mobileJson({
      version: VERSION,
      replayed,
      ...withoutOk(await withOwnLesson(learner, at, r)),
      help: await openHelpStep(learner, at, r.help),
      ...(r.help && (await wordLessonNow(learnerId, sessionId))),
    });
  };
  const result: Awaited<ReturnType<typeof answerFairly>> = waits
    ? { ok: false, reason: "not_found" }
    : await answerFairly(db, learnerId, { sessionId, ...input.data });
  if (result.ok) return reply(false, result);
  if (result.reason === "already_answered" || result.reason === "not_found") {
    // The same answer sent again (the first reply was lost), or the round already finished:
    // give back what was recorded. Nothing is recorded again.
    const again = await answeredResult(
      db,
      learnerId,
      sessionId,
      input.data.index,
      input.data.answer,
    );
    if (again.ok) return reply(true, again);
  }
  return waits ? waiting() : refused(result.reason);
}

/** POST practice/{sessionId}/help: a try after help, or "Show me the answer" (gaveUp). */
export async function mobileHelp(request: Request, ctx: Ctx) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await sessionIdOf(ctx);
  if (!sessionId) return notFound();
  const input = Help.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const { learner } = auth.session;
  if (await waitsToday(getLearnerDb(), learner, sessionId)) return waiting();
  const result = await helpFairly(getLearnerDb(), learner.id, { sessionId, ...input.data });
  if (!result.ok) return refused(result.reason);
  const at = { sessionId, index: input.data.index };
  return mobileJson({
    version: VERSION,
    ...withoutOk(result),
    explained: await withOwnLesson(learner, at, result.explained),
    help: await openHelpStep(learner, at, result.help),
    ...(result.help && (await wordLessonNow(learner.id, sessionId))),
  });
}

/**
 * POST practice/{sessionId}/example: "Show me how", a worked example like the current question
 * (never the question itself). Seen before the first answer, that answer counts as supported.
 *
 * `prompt` and `steps` are the steps in words, as before. Where draft lessons may be shown, the
 * website's hands-on lesson comes with them in `lesson` (pictures, things to do, a second way), or
 * for a hand-written question its lesson in `wordLesson`. The functions called here check that the
 * round is this child's and record the help before anything is sent.
 */
export async function mobileExample(request: Request, ctx: Ctx) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await sessionIdOf(ctx);
  if (!sessionId) return notFound();
  const db = getLearnerDb();
  const { learner } = auth.session;
  if (await waitsToday(db, learner, sessionId)) return waiting();
  const old = await tutorExample(db, learner.id, sessionId);
  // The website's lesson. It may be there when `old` is not: then the help was written down, and
  // no example of the template was safe.
  const shown = drafts().drafts ? await showMeHow(db, learner.id, sessionId, drafts()) : null;
  const words = (steps: Step[]) =>
    steps.map(({ say }) => ({ say, scene: { kind: "lines" as const, lines: [] } }));
  // An older app reads `prompt` and `steps`. For a kind without a drafted lesson the old ones can
  // hold the child's own answer, so it gets the checked example too.
  const example =
    shown && !shown.another?.length
      ? { prompt: shown.prompt, steps: shown.steps }
      : (old ?? (shown && { prompt: shown.prompt, steps: words(shown.steps) }));
  if (example) {
    const lesson: PhoneLesson | null =
      shown && shown.handsOn
        ? withReads(phoneLesson({ ...shown, handsOn: shown.handsOn }, learner.language), learner)
        : null;
    // Only with the lesson: the plain steps above need not be the way the lesson would begin with.
    const way = lesson && shown?.way;
    return mobileJson({
      version: VERSION,
      ...example,
      ...(way && { way }),
      ...(lesson && { lesson }),
    });
  }
  const found = await openWordLesson(db, learner.id, sessionId, drafts());
  if (!found) return mobileJson({ error: "not_available" }, 404);
  const wordLesson: PhoneWordLesson = phoneWordLesson(found, learner);
  return mobileJson({
    version: VERSION,
    prompt: found.prompt,
    steps: found.steps.map(({ say }) => ({ say })),
    way: found.way,
    wordLesson: {
      ...wordLesson,
      ...readsFor(wordLesson.language, wordLessonLines(wordLesson), "lesson"),
    },
  });
}

/**
 * POST practice/{sessionId}/board: the Smart Teaching Board's steps for the child's marks.
 * A step is recorded as help on the server before it is sent (then the answer is supported).
 */
export async function mobileBoard(request: Request, ctx: Ctx) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const sessionId = await sessionIdOf(ctx);
  if (!sessionId) return notFound();
  const input = Board.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  if (await waitsToday(getLearnerDb(), auth.session.learner, sessionId)) return waiting();
  const result = await boardHelp(getLearnerDb(), auth.session.learner.id, {
    sessionId,
    ...input.data,
  });
  if (!result.ok) {
    if (result.reason === "not_found") return notFound();
    return mobileJson({ error: result.reason }, result.reason === "stale" ? 409 : 404);
  }
  return mobileJson({ version: VERSION, ...withoutOk(result) });
}
