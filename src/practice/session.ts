/**
 * A practice session: about 10 questions on one topic.
 *
 * - The questions (and their correct answers) are generated when the session starts and kept
 *   on the server. The child's device only ever receives the question, never the answer.
 * - Each question is made at all 3 difficulty levels; the child gets the one for their current
 *   level, which goes up after 2 right in a row and down after a mistake (see levels.ts). The
 *   session starts at the lowest level the child has reached on the topic's objectives, and
 *   each objective remembers the level it was last answered at.
 * - Each question can be answered once, in order. After a wrong first answer the child gets
 *   help and tries again (Stage 49a, src/practice/help.ts); only the first try is evidence.
 * - Every answer is stored, mastery is updated, and XP is given when the session is finished.
 * - Every function checks that the session belongs to the signed-in child.
 */
import { independence } from "@/learning/independence";
import { independentAnswer } from "@/learning/independent-answer";
import { WRITTEN_DB_TYPES } from "@/questions/written";
import { isPictureWord, pictureName, PICTURES } from "@/questions/pictures";
import { pictureWordGivesAnswer } from "@/questions/picture-word-leak";
import { z } from "zod";
import type { Db } from "@/db/client";
import { topicFilter } from "@/curriculum/browse";
import { visibleStatuses } from "@/curriculum/status";
import { Prisma, type ActivityKind } from "@/generated/prisma/client";
import { mixUpToKeep } from "@/evidence/about-the-person";
import { usable } from "@/evidence/corrections";
import { computeMastery, RECENT_WINDOW } from "./mastery";
import { formatNumber, parseWholeNumber, shuffle, type Rng } from "./numbers";
import { nextLevel, questionAtLevel, toLevel, TOP_LEVEL, LEVELS, type Level } from "./levels";
import type { Visual } from "./visuals";
import type { Facts } from "./templates";
import { explain, type Step } from "./tutor";
import {
  boardView,
  markedIds,
  revealBoard,
  trustedBoard,
  type BoardModel,
  type BoardReveal,
  type BoardView,
} from "./board";
import { getConfig } from "@/lib/config";
import { difficultiesEndedBy } from "@/evidence/child";
import { messagesFor } from "@/i18n";
import { boardWordsFor } from "@/i18n/board-words";
import { toLanguage, type Language } from "@/i18n/languages";
import { wayKey, type Way } from "./way-that-failed";
import { awardXp, XP_QUICK_CHALLENGE, XP_SESSION_COMPLETED, XP_WEAK_TOPIC_IMPROVED } from "./xp";
import {
  firstHelpStep,
  helpAllowed,
  helpBefore,
  isFairTwin,
  ruledOutKey,
  twinStrictness,
  type HelpStep,
  type PendingHelp,
} from "./help";

/** Mastery challenge (Stage 34): passed with at most this many wrong (7 of 8). */
export const MASTERY_MAX_WRONG = 1;

/** XP for finishing an activity: a quick challenge (and the 5-question Pizza Shop check) is half a round, so half the XP. */
export const activityXp = (activity: ActivityKind | undefined) =>
  activity === "quick" || activity === "game_check" ? XP_QUICK_CHALLENGE : XP_SESSION_COMPLETED;
import {
  answerInWords,
  markAnswer,
  markKey,
  rightAnswer,
  TRUE_FALSE,
  wrongAnswer,
  type MarkKey,
  type TapView,
} from "@/questions/formats";
import { fromStored, type StoredContent } from "@/questions/import";

export const SESSION_LENGTH = 10;
/** A short round (Stage 32 daily missions: Remember and Keep it strong). */
export const SHORT_SESSION_LENGTH = 5;
export type RoundSize = typeof SESSION_LENGTH | typeof SHORT_SESSION_LENGTH;

/** One question as the child sees it, plus its answer (kept on the server). */
export type Variant = {
  /** "tap": a hand-written question in one of the tap formats (Stage 25a). */
  type: "numeric" | "multiple_choice" | "tap";
  prompt: string;
  choices?: string[];
  answer: string; // the number as digits, or the right choice
  workedStep: string;
  visual?: Visual;
  /** The numbers behind the question, for the tutor. Server only, like the answer. */
  facts?: Facts;
  /** Tap questions: what the screen shows (no answer in it). */
  tap?: TapView;
  /** Tap questions: the answer key, for marking. Server only. */
  mark?: MarkKey;
  /** Smart Teaching Board steps, checked against the answer (src/practice/board.ts). Server only. */
  board?: BoardModel;
};

/**
 * One question slot. Newer sessions keep the question at every level (`variants`) and the
 * level served (`level`, set when the question comes up). Sessions started before levels
 * existed keep a single question in the item itself.
 */
type PlanItem = {
  questionId: string;
  objectiveId: string;
  /** Questions made by code. */
  templateKey?: string;
  /** Hand-written tap questions (one version only, no levels). */
  authoredKey?: string;
  variants?: Variant[];
  level?: Level;
  /**
   * Smart Teaching Board: a fresh question with new numbers put in straight after a question the
   * board helped with, so the child shows they can do it alone. The board is off for it.
   */
  freshCheck?: boolean;
} & Partial<Variant>;

type LevelState = { level: Level; streak: number };

type Plan = {
  items: PlanItem[];
  showsDraft: boolean;
  improvedObjectiveIds: string[];
  /** The child's current level during this session. */
  level?: LevelState;
  /** The child has never practised this topic: the tutor shows an example first. */
  firstTime?: boolean;
  /** The language the questions were made in; the tutor speaks it too. English if missing. */
  language?: Language;
  /** The round's size as asked for (10, or 5 for a short round); 10 if missing (older rounds). */
  size?: number;
  /** Stage 34: the activity (ordinary round if missing). */
  activity?: ActivityKind;
  /** Memory and mastery challenges: no Hint and no "Show me how" before answering. */
  noHints?: boolean;
  /** Mastery challenge: every question at this level (the ATP's own numbers); no climbing. */
  fixedLevel?: Level;
  /** The topics the questions come from (a quick or memory challenge may mix several). */
  topicIds?: string[];
  /** Draft content was allowed when the round started (twin questions follow the same rule). */
  allowDraft?: boolean;
  /** The round came from the Pizza Shop (LE7.09): "Practise again" keeps to today's holds. */
  fromGame?: true;
  /** Stage 49a: help after a wrong first answer that is still open (server only). */
  pending?: PendingHelp;
  /**
   * Stage 49a: questions (by index) where the child watched "Show me how" BEFORE their first
   * answer. That answer is then supported, not independent (src/learning/independence.ts).
   */
  exampleBefore?: number[];
  /**
   * Smart Teaching Board: questions (by index) where the board gave a step before the first
   * answer, with the most steps given. That answer is supported (recorded as a hint shown).
   * Kept on the server, so clearing marks, restarting or changing device never erases it.
   */
  board?: Record<string, number>;
  /** Which way of explaining was on the screen last before a try (way-that-failed.ts). */
  ways?: Record<string, Way>;
  /** Questions taken out since the round was made: nothing new was left, or one was withdrawn. */
  leftOut?: number;
};

/** The question the child gets for this slot. */
function served(item: PlanItem): Variant {
  if (item.variants) return item.variants[(item.level ?? 1) - 1];
  return item as Variant;
}

type Learner = {
  id: string;
  gradeNumber: number;
  language?: string;
  /** Which languages and Grade 7 art subjects the child takes. Not given: no subject left out. */
  homeLanguage?: string;
  artForms?: readonly string[];
};

/** A copy, so that changes to the plan never change the stored version read with it. */
const readPlan = (json: Prisma.JsonValue) => structuredClone(json) as unknown as Plan;

/**
 * Mastery (topic labels) counts topic-practice answers only; check-ups have their own rules.
 * Only the child's own answers count (founder decision 1, 18 December 2026): answers after a
 * hint, an example or Smart Teaching Board help stay in the history as learning activity.
 */
const masteryAnswers = (learnerId: string) => ({
  learnerProfileId: learnerId,
  practiceSession: { kind: "practice" as const },
  ...independentAnswer,
});

/** Questions this child may practise for a topic (visible status, own grade, active version). */
async function practiceQuestions(db: Db, learner: Learner, topicId: string, allowDraft: boolean) {
  return questionsForTopics(db, learner, [topicId], allowDraft);
}

/**
 * Which questions count as everyday practice for this learner and these topics. One rule, shared
 * by every query below, so "is there anything?" and "give me the questions" never disagree.
 */
export function practiceQuestionWhere(learner: Learner, topicIds: string[], allowDraft: boolean) {
  const statuses = visibleStatuses(allowDraft);
  return {
    // Made by code, or hand-written with a marking plan (Stage 25a).
    OR: [{ source: "template" }, { source: "authored", authoredKey: { not: null } }],
    // Written answers (Stage 46) are for practice tests only, never everyday practice.
    type: { notIn: WRITTEN_DB_TYPES },
    status: { in: statuses },
    objective: {
      status: { in: statuses },
      topic: {
        id: { in: topicIds },
        // As on the lists and topic pages: no topic of a subject this child does not take.
        ...topicFilter({
          gradeNumber: learner.gradeNumber,
          allowDraftContent: allowDraft,
          homeLanguage: learner.homeLanguage ? toLanguage(learner.homeLanguage) : undefined,
          artForms: learner.artForms,
        }),
      },
    },
  } satisfies Prisma.QuestionWhereInput;
}

/** The same, for several topics at once (practice tests, Stage 31d). */
export async function questionsForTopics(
  db: Db,
  learner: Learner,
  topicIds: string[],
  allowDraft: boolean,
) {
  return db.question.findMany({
    where: practiceQuestionWhere(learner, topicIds, allowDraft),
    include: {
      objective: { select: { status: true, topicId: true, topic: { select: { status: true } } } },
    },
    // A fixed order, so the same seeded shuffle always picks the same questions (the demo
    // history and tests rely on it); without it Postgres returns rows in storage order.
    orderBy: [{ objective: { sortOrder: "asc" } }, { templateKey: "asc" }, { authoredKey: "asc" }],
  });
}

/** Is there anything to practise? Reads one id, not the whole question bank (Phase 0). */
export async function hasPracticeQuestions(
  db: Db,
  learner: Learner,
  topicId: string,
  allowDraft: boolean,
  /** Objectives not to ask today, as in startPractice. */
  held?: ReadonlySet<string>,
) {
  if (!z.uuid().safeParse(topicId).success) return false;
  const found = await db.question.findFirst({
    where: {
      AND: [
        practiceQuestionWhere(learner, [topicId], allowDraft),
        ...(held?.size
          ? [
              {
                objectiveId: { notIn: [...held] },
                // Puzzles are never part of an ordinary round (isPuzzle).
                NOT: { templateKey: { startsWith: "puzzle." } },
              },
            ]
          : []),
      ],
    },
    select: { id: true },
  });
  return found !== null;
}

/**
 * The same question for many topics in one query (the study plan, Phase 0): returns the topic
 * ids that have something to practise. Reads at most one small row per objective.
 */
export async function topicsWithPracticeQuestions(
  db: Db,
  learner: Learner,
  topicIds: string[],
  allowDraft: boolean,
  /** Objectives left out (a practice test never asks these today). */
  without: ReadonlySet<string> = new Set(),
) {
  const ids = topicIds.filter((id) => z.uuid().safeParse(id).success);
  if (ids.length === 0) return new Set<string>();
  const rows = await db.question.findMany({
    where: practiceQuestionWhere(learner, ids, allowDraft),
    select: { objectiveId: true, objective: { select: { topicId: true } } },
    distinct: ["objectiveId"],
  });
  return new Set(rows.filter((r) => !without.has(r.objectiveId)).map((r) => r.objective.topicId));
}

/** Start a session; returns its id, or null if there is nothing to practise. */
export async function startPractice(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: {
    allowDraftContent: boolean;
    rng?: Rng;
    now?: Date;
    size?: RoundSize;
    fromGame?: boolean;
    /** Objectives not to ask today (planner/held-objectives.ts); none left: no round. */
    heldObjectives?: ReadonlySet<string>;
  },
) {
  if (!z.uuid().safeParse(topicId).success) return null;
  const size = opts.size === SHORT_SESSION_LENGTH ? SHORT_SESSION_LENGTH : SESSION_LENGTH;
  // Puzzles are their own activity (Stage 34): never part of an ordinary round.
  const questions = (await practiceQuestions(db, learner, topicId, opts.allowDraftContent)).filter(
    (q) => !isPuzzle(q) && !opts.heldObjectives?.has(q.objectiveId),
  );
  return createSession(db, learner, topicId, questions, { ...opts, size, activity: "round" });
}

export type PracticeQuestion = Awaited<ReturnType<typeof questionsForTopics>>[number];

/** A puzzle made by code (Stage 34c): its template key starts with "puzzle.". */
export const isPuzzle = (q: { templateKey: string | null }) =>
  !!q.templateKey?.startsWith("puzzle.");

/**
 * Make the session for a list of questions (ordinary rounds and the Stage 34 activities).
 * `length` questions are spread evenly over the list in a random order, or the list's own order
 * with `inOrder` (the memory challenge asks the oldest first). Hand-written questions have one
 * fixed answer, so asking one twice teaches nothing: a list of only those gets each once.
 */
export async function createSession(
  db: Db,
  learner: Learner,
  topicId: string,
  questions: PracticeQuestion[],
  opts: {
    rng?: Rng;
    now?: Date;
    size: number;
    activity: ActivityKind;
    inOrder?: boolean;
    noHints?: boolean;
    fixedLevel?: Level;
    allowDraftContent?: boolean;
    fromGame?: boolean;
  },
) {
  const rng = opts.rng ?? Math.random;
  const language = toLanguage(learner.language);
  const m = messagesFor(language);
  if (questions.length === 0) return null;

  // Where this child is on each objective (new objectives start at level 1).
  const remembered = await db.mastery.findMany({
    where: {
      learnerProfileId: learner.id,
      objectiveId: { in: questions.map((q) => q.objectiveId) },
    },
    select: { objectiveId: true, difficultyLevel: true },
  });
  const reached = new Map(remembered.map((m) => [m.objectiveId, toLevel(m.difficultyLevel)]));
  const startLevel =
    opts.fixedLevel ??
    (Math.min(...questions.map((q) => reached.get(q.objectiveId) ?? 1)) as Level);

  const length = questions.every((q) => q.source === "authored")
    ? Math.min(opts.size, questions.length)
    : opts.size;
  const items: PlanItem[] = [];
  while (items.length < length) {
    for (const q of opts.inOrder ? questions : shuffle(rng, questions)) {
      if (items.length === length) break;
      if (q.source === "authored") {
        items.push({
          questionId: q.id,
          objectiveId: q.objectiveId,
          authoredKey: q.authoredKey!,
          ...tapVariant(q.authoredKey!, q.content, language, rng),
        });
        continue;
      }
      const variants = LEVELS.map((level) =>
        templateVariant(q.templateKey!, q.params, level, rng, m),
      );
      items.push({
        questionId: q.id,
        objectiveId: q.objectiveId,
        templateKey: q.templateKey!,
        variants,
        ...(opts.fixedLevel && { level: opts.fixedLevel }),
      });
    }
  }
  if (items[0].variants) items[0].level = startLevel;
  const showsDraft = questions.some(
    (q) =>
      q.status !== "approved" ||
      q.objective.status !== "approved" ||
      q.objective.topic.status !== "approved",
  );
  const plan: Plan = {
    items,
    showsDraft,
    improvedObjectiveIds: [],
    level: { level: startLevel, streak: 0 },
    firstTime: remembered.length === 0,
    language,
    size: opts.size,
    activity: opts.activity,
    ...(opts.noHints && { noHints: true }),
    ...(opts.fixedLevel && { fixedLevel: opts.fixedLevel }),
    topicIds: [...new Set(questions.map((q) => q.objective.topicId))],
    allowDraft: !!opts.allowDraftContent,
    ...(opts.fromGame && { fromGame: true as const }),
  };
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learner.id,
      topicId,
      activity: opts.activity,
      ...(opts.now && { startedAt: opts.now }),
      plan: plan as unknown as Prisma.InputJsonValue,
    },
  });
  return session.id;
}

/** A question made by code, at one level. */
export function templateVariant(
  templateKey: string,
  params: Prisma.JsonValue,
  level: Level,
  rng: Rng,
  m: ReturnType<typeof messagesFor>,
): Variant {
  const g = questionAtLevel(templateKey, params, level, rng, m);
  return {
    type: g.type,
    prompt: g.prompt,
    choices: g.type === "multiple_choice" ? g.choices : undefined,
    answer: g.type === "numeric" ? String(g.answer) : g.answer,
    workedStep: g.workedStep,
    visual: g.visual,
    facts: g.facts,
    board: trustedBoard(g.board, g.prompt, String(g.answer), templateKey),
  };
}

/**
 * A hand-written tap question in the child's language: options shuffled (true/false always
 * "True" then "False"), the answer key kept for marking on the server.
 */
export function tapVariant(key: string, content: unknown, language: Language, rng: Rng): Variant {
  const q = fromStored(key, "", content);
  const block = q[language];
  const passage = (content as StoredContent).passageText?.[language];
  // A language subject is in its own language, "True" and "False" too, whatever the app's language.
  const wordLanguage = (content as StoredContent).ownLanguage ?? (language === "af" ? "af" : "en");
  const t = messagesFor(wordLanguage).kids;
  const entries = (r: Record<string, string> | undefined) =>
    Object.entries(r ?? {}).map(([k, text]) => ({ key: k, text }));
  // Grades 1-3: a picture on an option (the checks keep these words on the picture list).
  const emoji = (k: string) => {
    const w = q.pictures?.[k];
    return w && isPictureWord(w) ? { emoji: PICTURES[w] } : {};
  };
  let options: { key: string; text: string; emoji?: string }[] =
    q.format === "true_false"
      ? TRUE_FALSE.map((k) => ({ key: k, text: k === "true" ? t.trueWord : t.falseWord }))
      : shuffle(rng, entries(block.options)).map((o) => ({ ...o, ...emoji(o.key) }));
  // "Put in order" never starts in the right order.
  const inOrder = () => options.map((o) => o.key).join(",") === (q.answer as string[]).join(",");
  for (let i = 0; q.format === "order" && inOrder() && i < 20; i++) options = shuffle(rng, options);
  if (q.format === "order" && inOrder()) options = [...options].reverse();
  // "Make the word" never shows the tiles already spelling the word.
  const spelt = () => options.map((o) => o.text).join("") === q.answer;
  for (let i = 0; q.format === "build_word" && spelt() && i < 20; i++) {
    options = shuffle(rng, options);
  }
  if (q.format === "build_word" && spelt()) options = [...options].reverse();
  const picture = q.picture && isPictureWord(q.picture) ? q.picture : null;
  return {
    type: "tap",
    prompt: block.prompt,
    answer: answerInWords(q, language, { true: t.trueWord, false: t.falseWord }),
    workedStep: block.why,
    tap: {
      format: q.format,
      ...(passage && { passage }),
      prompt: block.prompt,
      options,
      ...(q.format === "match" && { targets: shuffle(rng, entries(block.targets)) }),
      hint: block.hint,
      ...(q.wordLanguage && { wordLanguage: q.wordLanguage }),
      ...(picture && {
        picture: {
          emoji: PICTURES[picture],
          // Its name in the question's language (the checks make sure it has one).
          word: pictureName(picture, wordLanguage) ?? picture,
          // A-SAF-5: never print the picture's name when that name is a right answer.
          ...(pictureWordGivesAnswer(q, wordLanguage) && { wordHidden: true }),
        },
      }),
      ...(q.showWords === false && { showWords: false }),
      language: wordLanguage,
    },
    mark: markKey(q),
  };
}

async function ownSession(db: Db, learnerId: string, sessionId: string) {
  if (!z.uuid().safeParse(sessionId).success) return null;
  return db.practiceSession.findFirst({
    // Topic practice only: check-ups and skill practice have their own code (src/diagnosis).
    where: { id: sessionId, learnerProfileId: learnerId, kind: "practice" },
    include: {
      topic: { select: { id: true, title: true, subject: { select: { code: true } } } },
      _count: { select: { attempts: true } },
      xpEntries: { select: { amount: true } },
    },
  });
}

/** A question as the child's screen shows it: never its answer. */
export type QuestionView = {
  type: Variant["type"];
  prompt: string;
  choices?: string[];
  visual: Visual | null;
  level: number | null;
  tap: TapView | null;
  /** Smart Teaching Board: where the quantities are, never the steps. Null when it is off. */
  board: BoardView | null;
};

const questionView = (
  item: Variant,
  level: number | null,
  noHints = false,
  board: BoardView | null = null,
): QuestionView => ({
  type: item.type,
  prompt: item.prompt,
  choices: item.choices,
  visual: item.visual ?? null,
  level,
  tap: item.tap ? (noHints ? { ...item.tap, hint: "" } : item.tap) : null,
  board,
});

type OwnSession = NonNullable<Awaited<ReturnType<typeof ownSession>>>;

/**
 * Where the Smart Teaching Board may help: only where practice help is already allowed
 * (ordinary, quick and puzzle maths rounds with hints on), never on a fresh check, never in
 * memory or mastery challenges, tests, check-ups or lessons (they do not use this code).
 */
function boardFor(s: OwnSession, plan: Plan, slot: PlanItem | undefined): BoardModel | null {
  if (!slot || plan.noHints || plan.pending || s.completedAt || slot.freshCheck) return null;
  if (s.activity && !["round", "quick", "puzzle"].includes(s.activity)) return null;
  if (s.topic.subject.code !== "MATH") return null;
  return served(slot).board ?? null;
}

function boardWords(language: Language | undefined) {
  const w = boardWordsFor(messagesFor(language).mq);
  return { ready: w.ready, notEnough: w.notEnough, next: w.next };
}

/** A question explained once the child has finished trying it: the answer and how it works. */
export type Explained = { correctAnswer: string; workedStep: string; tutor: Step[] | null };

const explained = (item: Variant, language: Language | undefined): Explained => ({
  correctAnswer: shownAnswer(item),
  workedStep: item.workedStep,
  tutor: item.facts ? explain(item.facts, messagesFor(language)).steps : null,
});

/** What the screen needs for the open help step (Stage 49a). No answer while a try is open. */
export type HelpView =
  | {
      step: "again";
      /** Choices to grey out (an option key, or a maths choice's position). */
      ruledOut: string[];
      /** The question's hint (tap questions), shown straight away. */
      hint: string | null;
      /** Maths: "Show me how" can work out a similar example. */
      canShowExample: boolean;
      /** A typed number: what the child answered, to look at again. */
      given: string | null;
    }
  | {
      step: "twin";
      /** The first question, explained (its answer is no secret any more). */
      first: Explained;
      /** The twin, to try alone. */
      twin: QuestionView;
    };

function helpView(plan: Plan, slot: PlanItem, given: string | null): HelpView | null {
  const p = plan.pending;
  if (!p) return null;
  const item = served(slot);
  if (p.step === "again") {
    return {
      step: "again",
      ruledOut: p.ruledOut,
      hint: item.tap?.hint || null,
      canShowExample: !!slot.variants && !!item.facts,
      given: item.type === "numeric" ? given : null,
    };
  }
  return {
    step: "twin",
    first: explained(item, plan.language),
    twin: questionView(p.twin!, slot.variants ? (slot.level ?? 1) : null),
  };
}

/**
 * Two requests on one round at once (a phone retrying while another reply is on its way): each
 * reads the round's plan, then writes it back. A plan is written only if nobody changed it in
 * between; otherwise the whole request runs again on the fresh plan (`retryOnPlanChange`).
 */
class PlanChanged extends Error {}

async function writePlan(
  db: Pick<Db, "$executeRaw">,
  sessionId: string,
  before: Prisma.JsonValue,
  plan: Plan,
  counts: { answered?: boolean; correct?: boolean; completedAt?: Date } = {},
) {
  // jsonb "=" compares the stored plan by value (key order does not matter).
  const changed = await db.$executeRaw`
    UPDATE app.practice_sessions
    SET plan = ${JSON.stringify(plan)}::jsonb,
        "questionCount" = "questionCount" + ${counts.answered ? 1 : 0},
        "correctCount" = "correctCount" + ${counts.correct ? 1 : 0},
        "completedAt" = COALESCE(${counts.completedAt ?? null}::timestamp(3), "completedAt")
    WHERE id = ${sessionId}::uuid AND plan = ${JSON.stringify(before)}::jsonb`;
  if (changed !== 1) throw new PlanChanged();
}

async function retryOnPlanChange<T>(run: () => Promise<T>): Promise<T> {
  for (let tries = 1; ; tries++) {
    try {
      return await run();
    } catch (e) {
      if (!(e instanceof PlanChanged) || tries >= 5) throw e;
    }
  }
}

/** What the practice screen shows. Never includes the answer to the current question. */
export async function practiceView(db: Db, learnerId: string, sessionId: string) {
  const s = await ownSession(db, learnerId, sessionId);
  if (!s) return null;
  const plan = readPlan(s.plan);
  // Help still open (Stage 49a) comes first, even after the last question.
  const helpSlot = plan.pending ? plan.items[plan.pending.index] : undefined;
  const index = plan.pending ? plan.pending.index : s._count.attempts;
  const slot = helpSlot ?? (s.completedAt ? undefined : plan.items[index]);
  const item = slot && served(slot);
  let given: string | null = null;
  if (helpSlot && item?.type === "numeric") {
    const a = await db.attempt.findUnique({
      where: { practiceSessionId_questionIndex: { practiceSessionId: s.id, questionIndex: index } },
      select: { answerGiven: true },
    });
    given = a ? formatNumber(Number(a.answerGiven)) : null;
  }
  const rightWithHelp = await db.helpTry.count({
    where: { attempt: { practiceSessionId: s.id }, isCorrect: true },
  });
  const leftOut = plan.leftOut ?? 0;
  return {
    sessionId: s.id,
    topic: s.topic,
    activity: s.activity,
    /** Memory and mastery challenges: no Hint and no "Show me how" before answering. */
    noHints: !!plan.noHints,
    /** Started from the Pizza Shop: its check, or practice after a hard game. */
    fromGame: s.activity === "game_check" || !!plan.fromGame,
    /**
     * The challenge's pass mark (mastery challenge): at most one wrong of the questions it was made
     * with. Fewer were asked (`shorter`): the mark stays, and it is not a passed challenge.
     */
    passMark:
      s.activity === "mastery"
        ? Math.max(1, plan.items.length + leftOut - MASTERY_MAX_WRONG)
        : null,
    /** Questions were taken out since it was made, so it is shorter than it said. */
    shorter: leftOut > 0,
    /** The number of questions it was made with. */
    planned: plan.items.length + leftOut,
    showsDraft: plan.showsDraft,
    total: plan.items.length,
    index,
    completed: !!s.completedAt,
    correctCount: s.correctCount,
    /** Questions put right after help (Stage 49a): never part of the "x out of y". */
    rightWithHelp,
    xpEarned: s.xpEntries.reduce((n, x) => n + x.amount, 0),
    /** Open the tutor's example straight away (first question on a new topic). */
    startWithTutor:
      index === 0 && !plan.pending && !!plan.firstTime && !!item?.facts && !plan.noHints,
    current:
      item && slot
        ? questionView(
            item,
            slot.variants ? (slot.level ?? 1) : null,
            plan.noHints,
            ((b) => (b ? boardView(b, boardWords(plan.language)) : null))(boardFor(s, plan, slot)),
          )
        : null,
    /** The open help step, or null (Stage 49a). */
    help: helpSlot ? helpView(plan, helpSlot, given) : null,
    /** The last question's help is still open: the round is over once it is done. */
    lastQuestion: index === plan.items.length - 1,
  };
}

/**
 * The result of an answer already given, for a phone whose connection dropped after the
 * server recorded it (mobile API). Records nothing. While help on that question is still open
 * the answer stays secret, exactly as in submitAnswer; afterwards it is explained again.
 * XP and "level up" are not repeated: they were given once, with the first reply.
 */
export async function answeredResult(
  db: Db,
  learnerId: string,
  sessionId: string,
  index: number,
  /** The answer sent again: only the same answer gets the recorded result back. */
  answer: string,
): Promise<AnswerResult> {
  const s = await ownSession(db, learnerId, sessionId);
  if (!s) return { ok: false, reason: "not_found" };
  const plan = readPlan(s.plan);
  const slot = Number.isInteger(index) ? plan.items[index] : undefined;
  if (!slot) return { ok: false, reason: "not_found" };
  const attempt = await db.attempt.findUnique({
    where: { practiceSessionId_questionIndex: { practiceSessionId: s.id, questionIndex: index } },
    select: { isCorrect: true, answerGiven: true },
  });
  if (!attempt) return { ok: false, reason: "not_found" };
  const item = served(slot);
  // A different answer to a question already answered is refused, never re-marked.
  const sent = markVariant(item, answer);
  if (!sent.ok || sent.answerGiven !== attempt.answerGiven) {
    return { ok: false, reason: "already_answered" };
  }
  const finished = index === plan.items.length - 1;
  const base = { ok: true as const, correct: attempt.isCorrect, finished, levelUp: false };
  if (plan.pending?.index === index) {
    const given = item.type === "numeric" ? shownAnswerOf(attempt.answerGiven) : null;
    return {
      ...base,
      correctAnswer: "",
      workedStep: "",
      tutor: null,
      help: helpView(plan, slot, given),
    };
  }
  return { ...base, ...explained(item, plan.language), help: null };
}

/** Is this the answer a twin already has on record? (The twin itself is stored without its key.) */
function sameTwinAnswer(shown: StoredTwin, sent: string, given: string) {
  if (shown.choices) return shown.choices[Number(sent)] === given;
  if (!shown.format) return String(parseWholeNumber(sent)) === given;
  // Ticks and pairs are stored sorted; a word in small letters.
  const parts = (x: string) => x.trim().toLowerCase().split(",").sort().join(",");
  return shown.format === "choose_all" || shown.format === "match"
    ? parts(sent) === parts(given)
    : sent.trim().toLowerCase() === given.toLowerCase();
}
type StoredTwin = {
  choices?: string[] | null;
  format?: string;
  correctAnswer: string;
  workedStep: string;
};

/**
 * The same for a try after help, or "Show me the answer": what was recorded for that step, when
 * its reply never reached the child. Records and marks nothing. Only while it is the child's
 * last answered question, and never for a different answer than the recorded one. A twin has its
 * answer and worked step again, but not the tutor's steps: those are not stored.
 */
export async function helpedResult(
  db: Db,
  learnerId: string,
  input: { sessionId: string; index: number; step: HelpStep; answer?: string; gaveUp?: boolean },
): Promise<HelpResult> {
  const s = await ownSession(db, learnerId, input.sessionId);
  if (!s) return { ok: false, reason: "not_found" };
  const plan = readPlan(s.plan);
  const slot = plan.items[input.index];
  if (!slot || input.index !== s._count.attempts - 1)
    return { ok: false, reason: "already_answered" };
  const tries = await db.helpTry.findMany({
    where: { attempt: { practiceSessionId: s.id, questionIndex: input.index } },
  });
  const t = tries.find((x) => x.step === input.step);
  if (!t || (input.step === "again" && tries.length > 1))
    return { ok: false, reason: "already_answered" };
  const item = served(slot);
  const twin = t.step === "twin" ? (t.shown as StoredTwin) : null;
  if (!t.gaveUp && !input.gaveUp) {
    const sent = input.answer ?? "";
    const marked = twin ? null : markVariant(item, sent);
    const same = twin
      ? sameTwinAnswer(twin, sent, t.answerGiven)
      : marked?.ok && marked.answerGiven === t.answerGiven;
    if (!same) return { ok: false, reason: "already_answered" };
  }
  const open = plan.pending?.index === input.index;
  return {
    ok: true,
    outcome: t.gaveUp
      ? "shown"
      : twin
        ? t.isCorrect
          ? "twin_right"
          : "twin_wrong"
        : t.isCorrect
          ? "got_it"
          : open
            ? "twin"
            : "explained",
    explained: twin
      ? {
          correctAnswer:
            twin.choices || twin.format
              ? twin.correctAnswer
              : formatNumber(Number(twin.correctAnswer)),
          workedStep: twin.workedStep,
          tutor: null,
        }
      : explained(item, plan.language),
    help: open ? helpView(plan, slot, null) : null,
    finished: !open && input.index === plan.items.length - 1,
  };
}

/** Mark an answer to a question (the same rules for practice and practice tests). */
export function markVariant(
  item: Variant,
  answer: string,
):
  | { ok: true; answerGiven: string; correct: boolean; mixUp: string | null }
  | { ok: false; reason: "not_a_number" | "bad_choice" | "cannot_mark" } {
  if (item.type === "tap") {
    const r = item.mark ? markAnswer(item.mark, answer) : ({ status: "unmarkable" } as const);
    if (r.status === "unmarkable") return { ok: false, reason: "cannot_mark" };
    return {
      ok: true,
      answerGiven: r.given,
      correct: r.status === "right",
      mixUp: r.mixUp ?? null,
    };
  }
  if (item.type === "numeric") {
    const n = parseWholeNumber(answer);
    if (n === null) return { ok: false, reason: "not_a_number" };
    return { ok: true, answerGiven: String(n), correct: String(n) === item.answer, mixUp: null };
  }
  const i = Number(answer);
  const choice = Number.isInteger(i) ? item.choices?.[i] : undefined;
  if (choice === undefined) return { ok: false, reason: "bad_choice" };
  return { ok: true, answerGiven: choice, correct: choice === item.answer, mixUp: null };
}

/** The right answer as shown to the child (numbers with spaces between thousands). */
export const shownAnswer = (item: Variant) =>
  item.type === "numeric" ? formatNumber(Number(item.answer)) : item.answer;

/** A typed number as the child sees it again ("1 250"). */
const shownAnswerOf = (given: string) => formatNumber(Number(given));

/** How many questions made by code to try before giving up on a twin. */
const TWIN_TRIES = 40;

/**
 * A twin for the question in `slot` (Stage 49a): the same kind of question, never the same
 * one. Made by code: new numbers at the same level. Hand-written: another question on the same
 * objective that this round does not ask (so no later answer is given away), that the child
 * may see (approved, or draft where drafts are allowed). Null when there is none.
 */
async function findTwin(
  db: Db,
  plan: Plan,
  slot: PlanItem,
  rng: Rng,
): Promise<PendingHelp["twin"] | null> {
  const original = served(slot);
  if (slot.templateKey) {
    const q = await db.question.findUnique({
      where: { id: slot.questionId },
      select: { templateKey: true, params: true },
    });
    if (!q?.templateKey) return null;
    const level: Level = slot.variants ? (slot.level ?? 1) : TOP_LEVEL;
    const m = messagesFor(plan.language);
    for (let n = 0; n < TWIN_TRIES; n++) {
      const v = templateVariant(q.templateKey, q.params, level, rng, m);
      if (isFairTwin(original, v, twinStrictness(n, TWIN_TRIES))) {
        return { questionId: slot.questionId, templateKey: q.templateKey, ...v };
      }
    }
    return null;
  }
  if (!slot.authoredKey) return null;
  const inRound = [...new Set(plan.items.map((i) => i.questionId))];
  const statuses = visibleStatuses(!!plan.allowDraft);
  const candidates = await db.question.findMany({
    where: {
      objectiveId: slot.objectiveId,
      source: "authored",
      authoredKey: { not: null },
      type: { notIn: WRITTEN_DB_TYPES },
      status: { in: statuses },
      id: { notIn: inRound },
    },
    orderBy: { authoredKey: "asc" },
    select: { id: true, authoredKey: true, content: true },
  });
  if (candidates.length === 0) return null;
  const pick = candidates[Math.floor(rng() * candidates.length)];
  const v = tapVariant(pick.authoredKey!, pick.content, plan.language ?? "en", rng);
  return { questionId: pick.id, authoredKey: pick.authoredKey!, ...v };
}

/** What happened after a try with help (Stage 49a). */
export type HelpResult =
  | {
      ok: true;
      /**
       * - got_it: the same question, right after help;
       * - twin: wrong again; the first question is explained and a twin follows;
       * - explained: wrong again and there is no twin: the question is explained;
       * - twin_right / twin_wrong: how the twin went (explained either way);
       * - shown: the child tapped "Show me the answer".
       */
      outcome: "got_it" | "twin" | "explained" | "twin_right" | "twin_wrong" | "shown";
      /** The question just finished, explained (the twin's, after a twin). */
      explained: Explained;
      /** The open help step (only after "twin"). */
      help: HelpView | null;
      /** The round is over once this help is done (it was the last question). */
      finished: boolean;
    }
  | {
      ok: false;
      reason: "not_found" | "already_answered" | "not_a_number" | "bad_choice" | "cannot_mark";
    };

type HelpInput = {
  sessionId: string;
  index: number;
  step: HelpStep;
  answer?: string;
  gaveUp?: boolean;
  /** As in AnswerInput. */
  way?: Way;
};

/**
 * A try after help, or "Show me the answer" (`gaveUp`). Checks the session is this child's
 * and that this help step is the one open. Stored in help_tries only: mastery, levels, the
 * round's score and XP never change.
 */
export async function submitHelp(
  db: Db,
  learnerId: string,
  input: HelpInput,
  now = new Date(),
  rng: Rng = Math.random,
): Promise<HelpResult> {
  return retryOnPlanChange(() => submitHelpOnce(db, learnerId, input, now, rng));
}

async function submitHelpOnce(
  db: Db,
  learnerId: string,
  input: HelpInput,
  now: Date,
  rng: Rng,
): Promise<HelpResult> {
  const s = await ownSession(db, learnerId, input.sessionId);
  if (!s) return { ok: false, reason: "not_found" };
  const plan = readPlan(s.plan);
  const p = plan.pending;
  if (!p || p.index !== input.index || p.step !== input.step) {
    return { ok: false, reason: "already_answered" };
  }
  const slot = plan.items[p.index];
  const first = served(slot);
  const question = p.step === "twin" ? p.twin! : first;
  const attempt = await db.attempt.findUnique({
    where: { practiceSessionId_questionIndex: { practiceSessionId: s.id, questionIndex: p.index } },
    select: { id: true },
  });
  if (!attempt) return { ok: false, reason: "not_found" };

  let answerGiven = "";
  let correct = false;
  let mixUp: string | null = null;
  if (!input.gaveUp) {
    const marked = markVariant(question, input.answer ?? "");
    if (!marked.ok) return marked;
    ({ answerGiven, correct, mixUp } = marked);
  }

  // What comes next.
  let outcome: Extract<HelpResult, { ok: true }>["outcome"];
  let next: PendingHelp | undefined;
  if (input.gaveUp) outcome = "shown";
  else if (p.step === "twin") outcome = correct ? "twin_right" : "twin_wrong";
  else if (correct) outcome = "got_it";
  else {
    const twin = await findTwin(db, plan, slot, rng);
    outcome = twin ? "twin" : "explained";
    if (twin) next = { index: p.index, step: "twin", ruledOut: [], twin };
  }
  const helpKind = helpBefore(question, p);
  // Before the new question a word lesson opens without a record: that try is never the child's own.
  if (input.way && (p.exampleShown || p.step === "twin"))
    plan.ways = { ...plan.ways, [wayKey(p.index, p.step)]: input.way };
  plan.pending = next;

  try {
    await db.$transaction(async (tx) => {
      await tx.helpTry.create({
        data: {
          attemptId: attempt.id,
          learnerProfileId: learnerId,
          step: p.step,
          help: helpKind,
          ...(p.step === "twin" && {
            questionId: p.twin!.questionId,
            shown: {
              prompt: question.prompt,
              choices: question.choices ?? null,
              // null: it had no picture. Older records do not say (no-repeats.ts, givenBefore).
              visual: question.visual ?? null,
              correctAnswer: question.answer,
              workedStep: question.workedStep,
              templateKey: p.twin!.templateKey ?? null,
              ...(question.tap && {
                authoredKey: p.twin!.authoredKey,
                format: question.tap.format,
                options: question.tap.options,
                targets: question.tap.targets ?? null,
              }),
            },
          }),
          answerGiven,
          isCorrect: correct,
          gaveUp: !!input.gaveUp,
          misconceptionCode: mixUpToKeep(
            mixUp,
            p.step === "twin" ? p.twin!.authoredKey : slot.authoredKey,
          ),
          answeredAt: now,
        },
      });
      await writePlan(tx, s.id, s.plan, plan);
    });
  } catch (e) {
    // Two taps at once: one try per step.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false, reason: "already_answered" };
    }
    throw e;
  }
  return {
    ok: true,
    outcome,
    // After "twin" the first question is explained inside `help`; otherwise the one just tried.
    explained: explained(question, plan.language),
    help: next ? helpView(plan, slot, null) : null,
    finished: !next && p.index === plan.items.length - 1,
  };
}

export type AnswerResult =
  | {
      ok: true;
      correct: boolean;
      correctAnswer: string;
      workedStep: string;
      /** The tutor's step-by-step explanation of THIS question (shown after answering). */
      tutor: Step[] | null;
      finished: boolean;
      /** The round moved up a level (celebrated). Always false with INTELLIGENT_HOME. */
      levelUp: boolean;
      xp?: { earned: number; reachedDailyCap: boolean };
      /**
       * Stage 49a: a wrong first answer opens help, and then correctAnswer, workedStep and
       * tutor are left empty (the child has not finished with this question yet).
       */
      help: HelpView | null;
    }
  | {
      ok: false;
      /** cannot_mark: a tap answer the code cannot read (e.g. not finished); never counted. */
      reason: "not_found" | "already_answered" | "not_a_number" | "bad_choice" | "cannot_mark";
    };

type AnswerInput = {
  sessionId: string;
  index: number;
  answer: string;
  timeTakenMs?: number;
  /** The child opened the question's hint before answering (Stage 49a). */
  hintShown?: boolean;
  /** A lesson was open at this try: the way of explaining on its screen last. Missing: not known. */
  way?: Way;
};

/** A fresh question from the same template, fair against the one just helped with. */
async function freshCheck(db: Db, plan: Plan, slot: PlanItem, rng: Rng): Promise<PlanItem | null> {
  if (!slot.templateKey || !slot.variants) return null;
  const q = await db.question.findUnique({
    where: { id: slot.questionId },
    select: { templateKey: true, params: true },
  });
  if (!q?.templateKey) return null;
  const level: Level = slot.level ?? 1;
  const m = messagesFor(plan.language);
  const original = served(slot);
  for (let n = 0; n < TWIN_TRIES; n++) {
    const variants = LEVELS.map((l) => templateVariant(q.templateKey!, q.params, l, rng, m));
    // The check must ask the same kind of problem the board helped with (one template can make
    // several kinds, e.g. a rate or a share in a ratio): the generator's own board family says so.
    if (variants[level - 1].board?.family !== original.board?.family) continue;
    // Never the answer the board has just shown.
    if (variants[level - 1].answer === original.answer) continue;
    if (!isFairTwin(original, variants[level - 1], twinStrictness(n, TWIN_TRIES))) continue;
    return {
      questionId: slot.questionId,
      objectiveId: slot.objectiveId,
      templateKey: slot.templateKey,
      variants,
      level,
      freshCheck: true,
    };
  }
  return null;
}

export type BoardResult =
  | ({ ok: true; index: number } & BoardReveal)
  | { ok: false; reason: "not_found" | "not_available" | "stale" };

/**
 * Smart Teaching Board: the steps the child's marks unlock on the current question. Marks are
 * quantity ids from the view; only their set counts, never their order. When a step will be
 * given, the question is first recorded as helped (then its answer is supported). Taking marks
 * away gives fewer steps but never removes that record.
 */
export async function boardHelp(
  db: Db,
  learnerId: string,
  input: { sessionId: string; index: number; marks: string[]; next: number },
): Promise<BoardResult> {
  return retryOnPlanChange(() => boardHelpOnce(db, learnerId, input));
}

async function boardHelpOnce(
  db: Db,
  learnerId: string,
  input: { sessionId: string; index: number; marks: string[]; next: number },
): Promise<BoardResult> {
  const s = await ownSession(db, learnerId, input.sessionId);
  if (!s) return { ok: false, reason: "not_found" };
  const plan = readPlan(s.plan);
  const index = s._count.attempts;
  const slot = plan.items[index];
  const board = boardFor(s, plan, slot);
  if (!board) return { ok: false, reason: "not_available" };
  // A screen still showing a question that was already answered.
  if (input.index !== index) return { ok: false, reason: "stale" };
  const marks = markedIds(board, input.marks);
  const reveal = revealBoard(board, marks, input.next);
  const key = String(index);
  if (reveal.steps.length > (plan.board?.[key] ?? 0)) {
    // Recorded before the step is sent (founder decision 1).
    plan.board = { ...plan.board, [key]: reveal.steps.length };
    await writePlan(db, s.id, s.plan, plan);
  }
  return { ok: true, index, ...reveal };
}

export async function submitAnswer(
  db: Db,
  learnerId: string,
  input: AnswerInput,
  now = new Date(),
  rng: Rng = Math.random,
): Promise<AnswerResult> {
  return retryOnPlanChange(() => submitAnswerOnce(db, learnerId, input, now, rng));
}

async function submitAnswerOnce(
  db: Db,
  learnerId: string,
  input: AnswerInput,
  now: Date,
  rng: Rng,
): Promise<AnswerResult> {
  const s = await ownSession(db, learnerId, input.sessionId);
  if (!s || s.completedAt) return { ok: false, reason: "not_found" };
  const plan = readPlan(s.plan);
  if (input.index !== s._count.attempts || input.index >= plan.items.length) {
    return { ok: false, reason: "already_answered" };
  }
  // Moving on to the next question closes any help still open (the screen always finishes it
  // first; only a script could skip it). Nothing more is recorded for the skipped help.
  plan.pending = undefined;
  const slot = plan.items[input.index];
  const item = served(slot);

  const marked = markVariant(item, input.answer);
  if (!marked.ok) return marked;
  const { answerGiven, correct, mixUp } = marked;
  // The Smart Teaching Board giving a step counts as a hint (founder decision 1, 17 Dec 2026).
  const boardSteps = plan.board?.[String(input.index)] ?? 0;
  // After board help, a fresh question with new numbers comes next, with the board off.
  if (boardSteps > 0 && !slot.freshCheck && !plan.items[input.index + 1]?.freshCheck) {
    const fresh = await freshCheck(db, plan, slot, rng);
    if (fresh) plan.items.splice(input.index + 1, 0, fresh);
  }
  const finished = input.index === plan.items.length - 1;

  // Was this the child's own, unaided work? (The one rule: src/learning/independence.ts.)
  // A hint only counts as seen where there was one to open.
  const hintBefore = (!!input.hintShown && !!item.tap?.hint && !plan.noHints) || boardSteps > 0;
  const exampleBefore = !!plan.exampleBefore?.includes(input.index);
  if (input.way && exampleBefore)
    plan.ways = { ...plan.ways, [wayKey(input.index, "first")]: input.way };
  const { independent } = independence({ attempt: "first", hintBefore, exampleBefore });

  // Stage 49a: a wrong first answer opens help, then another try. The answer stays secret.
  if (!correct && helpAllowed(plan)) {
    const key = ruledOutKey(item, item.type === "tap" ? answerGiven : input.answer);
    const ruledOut = key === null ? [] : [key];
    const step = firstHelpStep(item, ruledOut);
    const twin = step === "twin" ? await findTwin(db, plan, slot, rng) : null;
    if (step === "again") plan.pending = { index: input.index, step, ruledOut };
    else if (twin) plan.pending = { index: input.index, step, ruledOut: [], twin };
    // A guess-only question with no twin: no help step, the answer is explained as before.
  }

  // Move the level up or down, and set the level of the next question.
  const { intelligentHome } = getConfig();
  const answeredAt: Level = slot.variants ? (slot.level ?? 1) : TOP_LEVEL;
  let levelNow: Level = answeredAt;
  let levelUp = false;
  // A supported answer leaves the level as it is: no climb, and never a drop for asking for
  // help (Stage 49, spec section 4.10).
  if (plan.level && slot.variants && !plan.fixedLevel && independent) {
    plan.level = nextLevel(plan.level, correct);
    levelUp = plan.level.level > answeredAt;
    levelNow = plan.level.level;
    const next = plan.items[input.index + 1];
    if (next) next.level = plan.level.level;
    // A step up in difficulty is not the child moving up: it also follows right answers straight
    // after teaching. With INTELLIGENT_HOME the questions get harder without a word (#117).
    if (intelligentHome) levelUp = false;
  }
  // Board help also breaks a run of right answers, so the fresh check that follows cannot make
  // the child climb on its own (right straight after an explanation is not yet evidence).
  if (plan.level && boardSteps > 0) plan.level = { ...plan.level, streak: 0 };

  const timeTakenMs =
    input.timeTakenMs === undefined
      ? null
      : Math.max(0, Math.min(Math.round(input.timeTakenMs), 30 * 60_000));

  try {
    const xp = await db.$transaction(async (tx) => {
      await tx.attempt.create({
        data: {
          practiceSessionId: s.id,
          questionIndex: input.index,
          learnerProfileId: learnerId,
          objectiveId: slot.objectiveId,
          questionId: slot.questionId,
          shown: {
            prompt: item.prompt,
            choices: item.choices ?? null,
            correctAnswer: item.answer,
            workedStep: item.workedStep,
            templateKey: slot.templateKey ?? null,
            level: answeredAt,
            ...(boardSteps > 0 && { boardSteps }),
            ...(item.tap && {
              authoredKey: slot.authoredKey,
              format: item.tap.format,
              options: item.tap.options,
              targets: item.tap.targets ?? null,
            }),
          },
          answerGiven,
          isCorrect: correct,
          // The mix-up this wrong tap MAY show; one answer is never enough to tell a parent.
          misconceptionCode: mixUpToKeep(mixUp, slot.authoredKey),
          hintShown: hintBefore,
          exampleShown: exampleBefore,
          timeTakenMs,
          answeredAt: now,
        },
      });

      // Mastery for this objective, from all of this child's answers on it.
      const [answers, before] = await Promise.all([
        tx.attempt.findMany({
          where: { ...masteryAnswers(learnerId), objectiveId: slot.objectiveId },
          orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
          select: {
            practiceSessionId: true,
            questionId: true,
            question: { select: { authoredKey: true } },
            shown: true,
            answeredAt: true,
            isCorrect: true,
          },
        }),
        tx.mastery.findUnique({
          where: {
            learnerProfileId_objectiveId: {
              learnerProfileId: learnerId,
              objectiveId: slot.objectiveId,
            },
          },
        }),
      ]);
      const roundsIn = (xs: typeof answers) => new Set(xs.map((a) => a.practiceSessionId)).size;
      // Answers to a question that was marked wrongly stay in the history, but the level does not
      // rest on them (#117, src/evidence/corrections.ts).
      const counted = answers.filter((a) => usable(a, a.question).mark);
      const m = computeMastery({
        attempts: counted.length,
        sessions: roundsIn(counted),
        recent: counted.slice(-RECENT_WINDOW).map((a) => a.isCorrect),
        // "Strong" only counts at the ATP's own numbers, not on the easier levels.
        atTopLevel: answeredAt === TOP_LEVEL || levelNow === TOP_LEVEL,
      });
      const data = {
        attemptsCount: answers.length,
        correctCount: answers.filter((a) => a.isCorrect).length,
        sessionsCount: roundsIn(answers),
        // Practised, so never "not started". With no answer left that counts, nothing can settle a
        // difficulty stored before.
        level: answers.length && m.level === "not_started" ? ("getting_started" as const) : m.level,
        needsPractice: counted.length ? m.needsPractice : (before?.needsPractice ?? false),
        lastPractisedAt: now,
        ...(slot.variants && { difficultyLevel: levelNow }),
      };
      await tx.mastery.upsert({
        where: {
          learnerProfileId_objectiveId: {
            learnerProfileId: learnerId,
            objectiveId: slot.objectiveId,
          },
        },
        create: { learnerProfileId: learnerId, objectiveId: slot.objectiveId, ...data },
        update: data,
      });
      // "Improved" is an academic claim: only the child's own answer can show it. With
      // INTELLIGENT_HOME the one reader of evidence says so, once the round is done: the stored
      // flag also ends with right answers straight after teaching (#117, WP01).
      if (intelligentHome) {
        if (finished)
          plan.improvedObjectiveIds = await difficultiesEndedBy(tx as Db, learnerId, s.id);
      } else if (independent && before?.needsPractice && !data.needsPractice) {
        plan.improvedObjectiveIds = [...new Set([...plan.improvedObjectiveIds, slot.objectiveId])];
      }

      await writePlan(tx, s.id, s.plan, plan, {
        answered: true,
        correct,
        completedAt: finished ? now : undefined,
      });

      if (!finished) return undefined;
      const awards: Parameters<typeof awardXp>[3] = [
        { reason: "session_completed", amount: activityXp(plan.activity) },
      ];
      if (plan.improvedObjectiveIds.length > 0) {
        awards.push({ reason: "weak_topic_improved", amount: XP_WEAK_TOPIC_IMPROVED });
      }
      return awardXp(tx, learnerId, s.id, awards, now);
    });

    if (plan.pending) {
      return {
        ok: true,
        correct,
        correctAnswer: "",
        workedStep: "",
        tutor: null,
        finished,
        levelUp,
        xp,
        help: helpView(plan, slot, item.type === "numeric" ? shownAnswerOf(answerGiven) : null),
      };
    }
    return {
      ok: true,
      correct,
      ...explained(item, plan.language),
      finished,
      levelUp,
      xp,
      help: null,
    };
  } catch (e) {
    // Two taps on "Check" at once: the database allows only one answer per question.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false, reason: "already_answered" };
    }
    throw e;
  }
}

/**
 * The answer a child would give for the current question, right or wrong. Only for the
 * made-up demo history and for tests: it reads the answer key, so never send it to a screen.
 */
export async function scriptedAnswer(db: Db, sessionId: string, index: number, right: boolean) {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return scripted(served(readPlan(s.plan).items[index]), right);
}

function scripted(item: Variant, right: boolean, ruledOut: string[] = []) {
  if (item.type === "tap") {
    if (right) return rightAnswer(item.mark!);
    // A wrong key not already greyed out, where there is one.
    const other = item.mark!.keys.find((k) => k !== item.mark!.answer && !ruledOut.includes(k));
    return ruledOut.length > 0 && other ? other : wrongAnswer(item.mark!);
  }
  if (item.type === "numeric") return right ? item.answer : String(Number(item.answer) + 1);
  const k = item.choices!.indexOf(item.answer);
  if (right) return String(k);
  const wrong = item.choices!.map((_, i) => String(i)).filter((i) => i !== String(k));
  return wrong.find((i) => !ruledOut.includes(i)) ?? wrong[0];
}

/**
 * The same, for the open help step (Stage 49a): the twin's answer at step "twin". For the
 * made-up demo history and tests only.
 */
export async function scriptedHelpAnswer(db: Db, sessionId: string, right: boolean) {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  const plan = readPlan(s.plan);
  const p = plan.pending;
  if (!p) return null;
  const item = p.step === "twin" ? p.twin! : served(plan.items[p.index]);
  return { index: p.index, step: p.step, answer: scripted(item, right, p.ruledOut) };
}

/**
 * "Show me how" before answering: the tutor works through a SIMILAR question with different
 * numbers (same kind, same level), so the child's own answer is not given away.
 */
export async function tutorExample(
  db: Db,
  learnerId: string,
  sessionId: string,
  rng: Rng = Math.random,
): Promise<{ prompt: string; steps: Step[] } | null> {
  return retryOnPlanChange(() => tutorExampleOnce(db, learnerId, sessionId, rng));
}

async function tutorExampleOnce(
  db: Db,
  learnerId: string,
  sessionId: string,
  rng: Rng,
): Promise<{ prompt: string; steps: Step[] } | null> {
  const s = await ownSession(db, learnerId, sessionId);
  if (!s) return null;
  const plan = readPlan(s.plan);
  if (plan.noHints) return null;
  // During help (Stage 49a): the question being tried again. Otherwise the current question.
  const helping = plan.pending?.step === "again";
  // The twin step already explained the question; nothing to show before the twin.
  if (plan.pending && !helping) return null;
  if (s.completedAt && !helping) return null;
  const slot = plan.items[helping ? plan.pending!.index : s._count.attempts];
  if (!slot?.variants) return null;
  const question = await db.question.findUnique({
    where: { id: slot.questionId },
    select: { templateKey: true, params: true },
  });
  if (!question?.templateKey) return null;
  const index = helping ? plan.pending!.index : s._count.attempts;
  // Remember the example was seen: during help (49a), or before the first answer (then that
  // answer is supported, not independent).
  const seen = helping ? !!plan.pending!.exampleShown : !!plan.exampleBefore?.includes(index);
  if (!seen) {
    if (helping) plan.pending!.exampleShown = true;
    else plan.exampleBefore = [...(plan.exampleBefore ?? []), index];
    await writePlan(db, s.id, s.plan, plan);
  }
  const m = messagesFor(plan.language);
  const level = slot.level ?? 1;
  const current = served(slot);
  for (let tries = 0; tries < 40; tries++) {
    const g = questionAtLevel(question.templateKey, question.params, level, rng, m);
    // Never explain the child's own question or reach its answer. Try first for an example
    // whose answer is not one of the child's choices either (small levels may not have one).
    const exampleAnswer = g.type === "numeric" ? String(g.answer) : g.answer;
    const giveaway =
      exampleAnswer === current.answer ||
      (tries < 30 && (current.choices?.includes(exampleAnswer) ?? false)) ||
      (g.prompt === current.prompt && current.type === "numeric");
    if (giveaway) continue;
    return { prompt: g.prompt, steps: explain(g.facts, m).steps };
  }
  return null;
}

export async function totalXp(db: Db, learnerId: string) {
  const r = await db.xpLedger.aggregate({
    where: { learnerProfileId: learnerId },
    _sum: { amount: true },
  });
  return r._sum.amount ?? 0;
}
