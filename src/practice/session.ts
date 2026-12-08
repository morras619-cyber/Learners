/**
 * A practice session: about 10 questions on one topic.
 *
 * - The questions (and their correct answers) are generated when the session starts and kept
 *   on the server. The child's device only ever receives the question, never the answer.
 * - Each question is made at all 3 difficulty levels; the child gets the one for their current
 *   level, which goes up after 2 right in a row and down after a mistake (see levels.ts). The
 *   session starts at the lowest level the child has reached on the topic's objectives, and
 *   each objective remembers the level it was last answered at.
 * - Each question can be answered once, in order.
 * - Every answer is stored, mastery is updated, and XP is given when the session is finished.
 * - Every function checks that the session belongs to the signed-in child.
 */
import { WRITTEN_DB_TYPES } from "@/questions/written";
import { isPictureWord, pictureName, PICTURES } from "@/questions/pictures";
import { z } from "zod";
import type { Db } from "@/db/client";
import { topicFilter } from "@/curriculum/browse";
import { visibleStatuses } from "@/curriculum/status";
import { Prisma, type ActivityKind } from "@/generated/prisma/client";
import { computeMastery, RECENT_WINDOW } from "./mastery";
import { formatNumber, parseWholeNumber, shuffle, type Rng } from "./numbers";
import { nextLevel, questionAtLevel, toLevel, TOP_LEVEL, LEVELS, type Level } from "./levels";
import type { Visual } from "./visuals";
import type { Facts } from "./templates";
import { explain, type Step } from "./tutor";
import { messagesFor } from "@/i18n";
import { toLanguage, type Language } from "@/i18n/languages";
import { awardXp, XP_QUICK_CHALLENGE, XP_SESSION_COMPLETED, XP_WEAK_TOPIC_IMPROVED } from "./xp";

/** Mastery challenge (Stage 34): passed with at most this many wrong (7 of 8). */
export const MASTERY_MAX_WRONG = 1;

/** XP for finishing an activity: a quick challenge is half a round, so half the XP. */
export const activityXp = (activity: ActivityKind | undefined) =>
  activity === "quick" ? XP_QUICK_CHALLENGE : XP_SESSION_COMPLETED;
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
};

/** The question the child gets for this slot. */
function served(item: PlanItem): Variant {
  if (item.variants) return item.variants[(item.level ?? 1) - 1];
  return item as Variant;
}

type Learner = { id: string; gradeNumber: number; language?: string };

const readPlan = (json: Prisma.JsonValue) => json as unknown as Plan;

/** Mastery (topic labels) counts topic-practice answers only; check-ups have their own rules. */
const masteryAnswers = (learnerId: string) => ({
  learnerProfileId: learnerId,
  practiceSession: { kind: "practice" as const },
});

/** Questions this child may practise for a topic (visible status, own grade, active version). */
async function practiceQuestions(db: Db, learner: Learner, topicId: string, allowDraft: boolean) {
  return questionsForTopics(db, learner, [topicId], allowDraft);
}

/** The same, for several topics at once (practice tests, Stage 31d). */
export async function questionsForTopics(
  db: Db,
  learner: Learner,
  topicIds: string[],
  allowDraft: boolean,
) {
  const statuses = visibleStatuses(allowDraft);
  return db.question.findMany({
    where: {
      // Made by code, or hand-written with a marking plan (Stage 25a).
      OR: [{ source: "template" }, { source: "authored", authoredKey: { not: null } }],
      // Written answers (Stage 46) are for practice tests only, never everyday practice.
      type: { notIn: WRITTEN_DB_TYPES },
      status: { in: statuses },
      objective: {
        status: { in: statuses },
        topic: {
          id: { in: topicIds },
          ...topicFilter({ gradeNumber: learner.gradeNumber, allowDraftContent: allowDraft }),
        },
      },
    },
    include: {
      objective: { select: { status: true, topicId: true, topic: { select: { status: true } } } },
    },
    // A fixed order, so the same seeded shuffle always picks the same questions (the demo
    // history and tests rely on it); without it Postgres returns rows in storage order.
    orderBy: [{ objective: { sortOrder: "asc" } }, { templateKey: "asc" }, { authoredKey: "asc" }],
  });
}

export async function hasPracticeQuestions(
  db: Db,
  learner: Learner,
  topicId: string,
  allowDraft: boolean,
) {
  if (!z.uuid().safeParse(topicId).success) return false;
  return (await practiceQuestions(db, learner, topicId, allowDraft)).length > 0;
}

/** Start a session; returns its id, or null if there is nothing to practise. */
export async function startPractice(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: { allowDraftContent: boolean; rng?: Rng; now?: Date; size?: RoundSize },
) {
  if (!z.uuid().safeParse(topicId).success) return null;
  const size = opts.size === SHORT_SESSION_LENGTH ? SHORT_SESSION_LENGTH : SESSION_LENGTH;
  // Puzzles are their own activity (Stage 34): never part of an ordinary round.
  const questions = (await practiceQuestions(db, learner, topicId, opts.allowDraftContent)).filter(
    (q) => !isPuzzle(q),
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
  const t = messagesFor(language).kids;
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
          word:
            pictureName(
              picture,
              (content as StoredContent).ownLanguage ?? (language === "af" ? "af" : "en"),
            ) ?? picture,
        },
      }),
      ...(q.showWords === false && { showWords: false }),
      language: (content as StoredContent).ownLanguage ?? (language === "af" ? "af" : "en"),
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

/** What the practice screen shows. Never includes the answer to the current question. */
export async function practiceView(db: Db, learnerId: string, sessionId: string) {
  const s = await ownSession(db, learnerId, sessionId);
  if (!s) return null;
  const plan = readPlan(s.plan);
  const index = s._count.attempts;
  const slot = s.completedAt ? undefined : plan.items[index];
  const item = slot && served(slot);
  return {
    sessionId: s.id,
    topic: s.topic,
    activity: s.activity,
    /** Memory and mastery challenges: no Hint and no "Show me how" before answering. */
    noHints: !!plan.noHints,
    /** The challenge's pass mark (mastery challenge): at most one wrong. */
    passMark: s.activity === "mastery" ? Math.max(1, plan.items.length - MASTERY_MAX_WRONG) : null,
    showsDraft: plan.showsDraft,
    total: plan.items.length,
    index,
    completed: !!s.completedAt,
    correctCount: s.correctCount,
    xpEarned: s.xpEntries.reduce((n, x) => n + x.amount, 0),
    /** Open the tutor's example straight away (first question on a new topic). */
    startWithTutor: index === 0 && !!plan.firstTime && !!item?.facts && !plan.noHints,
    current: item
      ? {
          type: item.type,
          prompt: item.prompt,
          choices: item.choices,
          visual: item.visual ?? null,
          level: slot?.variants ? (slot.level ?? 1) : null,
          tap: item.tap ? (plan.noHints ? { ...item.tap, hint: "" } : item.tap) : null,
        }
      : null,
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

export type AnswerResult =
  | {
      ok: true;
      correct: boolean;
      correctAnswer: string;
      workedStep: string;
      /** The tutor's step-by-step explanation of THIS question (shown after answering). */
      tutor: Step[] | null;
      finished: boolean;
      /** The child moved up a level on this objective (time to celebrate). */
      levelUp: boolean;
      xp?: { earned: number; reachedDailyCap: boolean };
    }
  | {
      ok: false;
      /** cannot_mark: a tap answer the code cannot read (e.g. not finished); never counted. */
      reason: "not_found" | "already_answered" | "not_a_number" | "bad_choice" | "cannot_mark";
    };

export async function submitAnswer(
  db: Db,
  learnerId: string,
  input: { sessionId: string; index: number; answer: string; timeTakenMs?: number },
  now = new Date(),
): Promise<AnswerResult> {
  const s = await ownSession(db, learnerId, input.sessionId);
  if (!s || s.completedAt) return { ok: false, reason: "not_found" };
  const plan = readPlan(s.plan);
  if (input.index !== s._count.attempts || input.index >= plan.items.length) {
    return { ok: false, reason: "already_answered" };
  }
  const slot = plan.items[input.index];
  const item = served(slot);

  const marked = markVariant(item, input.answer);
  if (!marked.ok) return marked;
  const { answerGiven, correct, mixUp } = marked;
  const finished = input.index === plan.items.length - 1;

  // Move the level up or down, and set the level of the next question.
  const answeredAt: Level = slot.variants ? (slot.level ?? 1) : TOP_LEVEL;
  let levelNow: Level = answeredAt;
  let levelUp = false;
  if (plan.level && slot.variants && !plan.fixedLevel) {
    plan.level = nextLevel(plan.level, correct);
    levelUp = plan.level.level > answeredAt;
    levelNow = plan.level.level;
    const next = plan.items[input.index + 1];
    if (next) next.level = plan.level.level;
  }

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
          misconceptionCode: mixUp,
          timeTakenMs,
          answeredAt: now,
        },
      });

      // Mastery for this objective, from all of this child's answers on it.
      const [attempts, sessions, recent, before] = await Promise.all([
        tx.attempt.count({
          where: { ...masteryAnswers(learnerId), objectiveId: slot.objectiveId },
        }),
        tx.attempt.groupBy({
          by: ["practiceSessionId"],
          where: { ...masteryAnswers(learnerId), objectiveId: slot.objectiveId },
        }),
        tx.attempt.findMany({
          where: { ...masteryAnswers(learnerId), objectiveId: slot.objectiveId },
          orderBy: [{ answeredAt: "desc" }, { questionIndex: "desc" }],
          take: RECENT_WINDOW,
          select: { isCorrect: true },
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
      const correctTotal = await tx.attempt.count({
        where: { ...masteryAnswers(learnerId), objectiveId: slot.objectiveId, isCorrect: true },
      });
      const m = computeMastery({
        attempts,
        sessions: sessions.length,
        recent: recent.map((r) => r.isCorrect).reverse(),
        // "Strong" only counts at the ATP's own numbers, not on the easier levels.
        atTopLevel: answeredAt === TOP_LEVEL || levelNow === TOP_LEVEL,
      });
      const data = {
        attemptsCount: attempts,
        correctCount: correctTotal,
        sessionsCount: sessions.length,
        level: m.level,
        needsPractice: m.needsPractice,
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
      if (before?.needsPractice && !m.needsPractice) {
        plan.improvedObjectiveIds = [...new Set([...plan.improvedObjectiveIds, slot.objectiveId])];
      }

      await tx.practiceSession.update({
        where: { id: s.id },
        data: {
          questionCount: { increment: 1 },
          correctCount: { increment: correct ? 1 : 0 },
          completedAt: finished ? now : undefined,
          plan: plan as unknown as Prisma.InputJsonValue,
        },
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

    return {
      ok: true,
      correct,
      correctAnswer: shownAnswer(item),
      workedStep: item.workedStep,
      tutor: item.facts ? explain(item.facts, messagesFor(plan.language)).steps : null,
      finished,
      levelUp,
      xp,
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
  const item = served(readPlan(s.plan).items[index]);
  if (item.type === "tap") return right ? rightAnswer(item.mark!) : wrongAnswer(item.mark!);
  if (item.type === "numeric") return right ? item.answer : String(Number(item.answer) + 1);
  const k = item.choices!.indexOf(item.answer);
  return String(right ? k : (k + 1) % item.choices!.length);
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
  const s = await ownSession(db, learnerId, sessionId);
  if (!s || s.completedAt) return null;
  const plan = readPlan(s.plan);
  if (plan.noHints) return null;
  const slot = plan.items[s._count.attempts];
  if (!slot?.variants) return null;
  const m = messagesFor(plan.language);
  const question = await db.question.findUnique({
    where: { id: slot.questionId },
    select: { templateKey: true, params: true },
  });
  if (!question?.templateKey) return null;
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
