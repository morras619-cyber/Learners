/**
 * Stage 34: the activities next to an ordinary practice round (docs/specs/stage-34-activity-types.md).
 *
 * - Quick challenge: 5 questions mixed from topics the child has practised in one subject.
 * - Memory challenge: 6 questions on objectives last practised 7 or more days ago, oldest
 *   first, no hints before answering.
 * - Mastery challenge: 8 questions over the objectives practised in a topic, at the ATP's own
 *   numbers, no hints; passed with at most one wrong (a star on the topic). Once a day.
 * - Puzzles: 3 Maths puzzles made by code (templates "puzzle.*", Stage 34c).
 *
 * None has a clock and none locks anything. Every function is scoped to the signed-in child and
 * only uses topics and questions the child may see (grade, language subjects, art forms,
 * status). All numbers are in RULES, to be reviewed by a teacher like the other learning rules.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { learnerOptions, topicFilter } from "@/curriculum/browse";
import { classTopicIds } from "@/lib/class-topics";
import { getConfig } from "@/lib/config";
import { progressFromOwnWork } from "@/evidence/child";
import { fromStored, type StoredContent } from "@/questions/import";
import { TOP_LEVEL } from "./levels";
import { shuffle, type Rng } from "./numbers";
import {
  createSession,
  isPuzzle,
  MASTERY_MAX_WRONG,
  practiceQuestionWhere,
  questionsForTopics,
  type PracticeQuestion,
} from "./session";
import { startOfSaDay } from "./xp";

export const RULES = {
  quick: { size: 5, minTopics: 2 },
  memory: { size: 6, minObjectives: 3, daysAgo: 7 },
  mastery: { size: 8, minSessions: 2, minAnswers: 15, minQuestions: 5 },
  puzzle: { size: 3 },
} as const;

const DAY_MS = 24 * 3600_000;

type Learner = {
  id: string;
  gradeNumber: number;
  language: string;
  homeLanguage: string;
  artForms: string[];
};
type Opts = {
  allowDraftContent: boolean;
  now?: Date;
  rng?: Rng;
  /** Topics the Brain rests now (planner/practice-rests.ts): no question comes from them. */
  resting?: ReadonlySet<string>;
  /** Objectives a challenge must not ask today (planner/held-objectives.ts, question 363). */
  heldObjectives?: ReadonlySet<string>;
};

/** Without the resting topics. */
const awake = (topicIds: string[], { resting }: Opts) =>
  resting ? topicIds.filter((id) => !resting.has(id)) : topicIds;

/** Without the objectives held today. */
const askable = <T extends { objectiveId: string }>(rows: T[], { heldObjectives }: Opts) =>
  heldObjectives?.size ? rows.filter((r) => !heldObjectives.has(r.objectiveId)) : rows;

const SubjectCode = z.string().regex(/^[A-Z]{2,10}$/);

/** The topics of a subject this child may see (none for a subject they do not take). */
async function visibleTopicIds(db: Db, learner: Learner, subjectCode: string, allowDraft: boolean) {
  if (!SubjectCode.safeParse(subjectCode).success) return [];
  const filter = topicFilter(learnerOptions(learner, allowDraft));
  const rows = await db.topic.findMany({
    where: { AND: [filter, { subject: { code: subjectCode } }] },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

/** Is the topic one this child may see? */
async function visibleTopic(db: Db, learner: Learner, topicId: string, allowDraft: boolean) {
  if (!z.uuid().safeParse(topicId).success) return false;
  const filter = topicFilter(learnerOptions(learner, allowDraft));
  return (await db.topic.count({ where: { AND: [filter, { id: topicId }] } })) > 0;
}

/** This child's practised objectives in some topics (from their own learning records). */
function practised(db: Db, learnerId: string, topicIds: string[]) {
  return db.mastery.findMany({
    where: {
      learnerProfileId: learnerId,
      attemptsCount: { gt: 0 },
      objective: { topicId: { in: topicIds } },
    },
    select: {
      objectiveId: true,
      needsPractice: true,
      lastPractisedAt: true,
      objective: { select: { topicId: true } },
    },
    orderBy: [{ lastPractisedAt: "asc" }, { objectiveId: "asc" }],
  });
}

/** A quick question: no spelling keyboard and no long reading passage. */
function isQuick(q: Pick<PracticeQuestion, "source" | "templateKey" | "authoredKey" | "content">) {
  if (isPuzzle(q)) return false;
  if (q.source !== "authored") return true;
  const content = q.content as StoredContent;
  if (content.passageText) return false;
  return fromStored(q.authoredKey!, "", content).format !== "spell";
}

/** Questions without puzzles (puzzles are only ever their own activity). */
const notPuzzles = (qs: PracticeQuestion[]) => qs.filter((q) => !isPuzzle(q));

/** One question per group in turn (groups and their questions shuffled), up to `n`. */
function spread<T>(rng: Rng, groups: T[][], n: number): T[] {
  const queues = shuffle(
    rng,
    groups.filter((g) => g.length > 0).map((g) => shuffle(rng, g)),
  );
  const out: T[] = [];
  while (out.length < n && queues.some((q) => q.length > 0)) {
    for (const q of queues) {
      const next = q.shift();
      if (next !== undefined && out.length < n) out.push(next);
    }
  }
  return out;
}

function byKey<T>(items: T[], key: (t: T) => string) {
  const m = new Map<string, T[]>();
  for (const i of items) m.set(key(i), [...(m.get(key(i)) ?? []), i]);
  return m;
}

/** Objectives last practised at least RULES.memory.daysAgo days ago, oldest first. */
async function memoryObjectives(db: Db, learnerId: string, topicIds: string[], now: Date) {
  const cutoff = new Date(now.getTime() - RULES.memory.daysAgo * DAY_MS);
  return (await practised(db, learnerId, topicIds)).filter(
    (p) => p.lastPractisedAt && p.lastPractisedAt <= cutoff,
  );
}

// ---------------------------------------------------------------------------------------------
// What is offered

/** The subject page and home screen: can this child start a quick or memory challenge? */
export async function subjectOffers(db: Db, learner: Learner, subjectCode: string, opts: Opts) {
  const now = opts.now ?? new Date();
  const topics = awake(
    await visibleTopicIds(db, learner, subjectCode, opts.allowDraftContent),
    opts,
  );
  if (topics.length === 0) return { quick: false, memory: false };
  const done = askable(await practised(db, learner.id, topics), opts);
  const quickTopics = new Set(done.map((d) => d.objective.topicId));
  const memory = askable(await memoryObjectives(db, learner.id, topics, now), opts);
  return {
    quick:
      quickTopics.size >= RULES.quick.minTopics &&
      (await hasQuickQuestion(db, learner, [...quickTopics], opts.allowDraftContent)),
    memory: memory.length >= RULES.memory.minObjectives,
  };
}

/**
 * Is any quick question available on these topics? The same answer as loading every question and
 * testing isQuick, but a made-by-code question is found with a one-row query, and only
 * hand-written questions (whose wording decides it) are read in full (Phase 0).
 */
async function hasQuickQuestion(db: Db, learner: Learner, topicIds: string[], allowDraft: boolean) {
  const where = practiceQuestionWhere(learner, topicIds, allowDraft);
  const byCode = await db.question.findFirst({
    where: {
      AND: [
        where,
        { source: { not: "authored" } },
        { OR: [{ templateKey: null }, { NOT: { templateKey: { startsWith: "puzzle." } } }] },
      ],
    },
    select: { id: true },
  });
  if (byCode) return true;
  const handWritten = await db.question.findMany({
    where: { AND: [where, { source: "authored" }] },
    select: { source: true, templateKey: true, authoredKey: true, content: true },
  });
  return handWritten.some(isQuick);
}

/** Subjects where a quick challenge is possible (the home screen card). */
export async function quickSubjects(
  db: Db,
  learner: Learner,
  subjects: { code: string; name: string }[],
  opts: Opts,
) {
  const out: { code: string; name: string }[] = [];
  for (const s of subjects) {
    if ((await subjectOffers(db, learner, s.code, opts)).quick) out.push(s);
  }
  return out;
}

/** Did this child pass a mastery challenge on these topics? (The star; nothing new stored.) */
export async function masteryStars(db: Db, learnerId: string, topicIds: string[]) {
  const rows = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      kind: "practice",
      activity: "mastery",
      topicId: { in: topicIds },
      completedAt: { not: null },
      questionCount: { gt: 0 },
    },
    select: { id: true, topicId: true, questionCount: true, correctCount: true },
  });
  const passed = rows.filter((r) => r.questionCount - r.correctCount <= MASTERY_MAX_WRONG);
  if (passed.length === 0) return new Set<string>();
  // One that lost questions on the way is not the challenge the star is for (session.ts, `shorter`).
  const shorter = await db.practiceSession.findMany({
    where: { id: { in: passed.map((r) => r.id) }, plan: { path: ["leftOut"], gte: 1 } },
    select: { id: true },
  });
  const short = new Set(shorter.map((r) => r.id));
  return new Set(passed.filter((r) => !short.has(r.id)).map((r) => r.topicId));
}

/** The topic page: mastery challenge (offered, done today, star) and puzzles. */
export async function topicOffers(db: Db, learner: Learner, topicId: string, opts: Opts) {
  const now = opts.now ?? new Date();
  const none = { mastery: false, masteryTriedToday: false, star: false, puzzle: false };
  if (!(await visibleTopic(db, learner, topicId, opts.allowDraftContent))) return none;
  const questions = await questionsForTopics(db, learner, [topicId], opts.allowDraftContent);
  const [ready, today, stars] = await Promise.all([
    masteryReady(db, learner.id, topicId, questions),
    masteryToday(db, learner.id, topicId, now),
    masteryStars(db, learner.id, [topicId]),
  ]);
  return {
    mastery: ready && !today?.completedAt && !masteryRests(topicId, questions, opts),
    masteryTriedToday: !!today?.completedAt,
    star: stars.has(topicId),
    puzzle: questions.some(isPuzzle),
  };
}

/** A mastery challenge speaks about the whole topic, so one held skill in it holds it today. */
const masteryRests = (topicId: string, questions: PracticeQuestion[], opts: Opts) =>
  !!opts.resting?.has(topicId) || questions.some((q) => !!opts.heldObjectives?.has(q.objectiveId));

/** Ready for a mastery challenge: practised enough, nothing flagged, enough questions. */
async function masteryReady(
  db: Db,
  learnerId: string,
  topicId: string,
  questions: PracticeQuestion[],
) {
  const done = await practised(db, learnerId, [topicId]);
  if (done.length === 0 || done.some((d) => d.needsPractice)) return false;
  // The stored flag also ends with right answers straight after teaching. Where the pages still
  // say the topic is difficult, no challenge is offered either (#117, WP01).
  if (
    getConfig().intelligentHome &&
    (await progressFromOwnWork(db, learnerId, [topicId])).some(
      (r) => r.difficulty === "established",
    )
  )
    return false;
  const answers = { learnerProfileId: learnerId, practiceSession: { kind: "practice" as const } };
  const [answerCount, sessions] = await Promise.all([
    db.attempt.count({ where: { ...answers, objective: { topicId } } }),
    db.attempt.groupBy({
      by: ["practiceSessionId"],
      where: { ...answers, objective: { topicId } },
    }),
  ]);
  if (answerCount < RULES.mastery.minAnswers || sessions.length < RULES.mastery.minSessions) {
    return false;
  }
  // Questions made by code never run out; hand-written ones are asked once each.
  const pool = masteryQuestions(questions, done);
  return pool.some((q) => q.source !== "authored") || pool.length >= RULES.mastery.minQuestions;
}

/** Today's mastery challenge on this topic, if one was started (South African day). */
function masteryToday(db: Db, learnerId: string, topicId: string, now: Date) {
  return db.practiceSession.findFirst({
    where: {
      learnerProfileId: learnerId,
      kind: "practice",
      activity: "mastery",
      topicId,
      startedAt: { gte: startOfSaDay(now) },
    },
    orderBy: { startedAt: "desc" },
    select: { id: true, completedAt: true },
  });
}

/** The questions a mastery challenge may use: on practised objectives, no puzzles. */
function masteryQuestions(
  questions: PracticeQuestion[],
  done: { objectiveId: string }[],
): PracticeQuestion[] {
  const objectives = new Set(done.map((d) => d.objectiveId));
  return notPuzzles(questions).filter((q) => objectives.has(q.objectiveId));
}

// ---------------------------------------------------------------------------------------------
// Starting an activity (each returns the new session's id, or null when it is not offered)

export async function startQuick(db: Db, learner: Learner, subjectCode: string, opts: Opts) {
  const rng = opts.rng ?? Math.random;
  const topics = awake(
    await visibleTopicIds(db, learner, subjectCode, opts.allowDraftContent),
    opts,
  );
  if (topics.length === 0) return null;
  const done = new Set(
    askable(await practised(db, learner.id, topics), opts).map((d) => d.objective.topicId),
  );
  if (done.size < RULES.quick.minTopics) return null;
  const inClass = (await classTopicIds(db, learner.id)).get(subjectCode);
  if (inClass && topics.includes(inClass)) done.add(inClass);
  const questions = askable(
    await questionsForTopics(db, learner, [...done], opts.allowDraftContent),
    opts,
  ).filter(isQuick);
  if (questions.length === 0) return null;
  const chosen = spread(
    rng,
    [...byKey(questions, (q) => q.objective.topicId).values()],
    RULES.quick.size,
  );
  return createSession(db, learner, chosen[0].objective.topicId, chosen, {
    ...opts,
    size: RULES.quick.size,
    activity: "quick",
    inOrder: true,
  });
}

/**
 * A memory challenge on a subject (from its page), or on one topic (a mission's Remember step,
 * `size` 5, when the topic was last practised 7 or more days ago).
 */
export async function startMemory(
  db: Db,
  learner: Learner,
  on: { subjectCode: string } | { topicId: string; size: number },
  opts: Opts & {
    /** Of these, one leads the questions on its objective (remember-help.ts). */
    first?: (questions: readonly PracticeQuestion[]) => Promise<ReadonlySet<string>>;
  },
) {
  const now = opts.now ?? new Date();
  const rng = opts.rng ?? Math.random;
  const single = "topicId" in on;
  const visible = single
    ? (await visibleTopic(db, learner, on.topicId, opts.allowDraftContent))
      ? [on.topicId]
      : []
    : await visibleTopicIds(db, learner, on.subjectCode, opts.allowDraftContent);
  const topics = awake(visible, opts);
  if (topics.length === 0) return null;
  const old = askable(await memoryObjectives(db, learner.id, topics, now), opts);
  if (old.length < (single ? 1 : RULES.memory.minObjectives)) return null;
  const size = single ? on.size : RULES.memory.size;
  const questions = notPuzzles(
    await questionsForTopics(db, learner, topics, opts.allowDraftContent),
  );
  const byObjective = byKey(questions, (q) => q.objectiveId);
  const first = await opts.first?.(questions);
  // One question per objective, oldest first; round again if there are fewer objectives.
  const chosen: PracticeQuestion[] = [];
  const pools = old
    .map((o) => shuffle(rng, byObjective.get(o.objectiveId) ?? []))
    .map((p) => {
      const lead = first && p.find((q) => first.has(q.id));
      return lead ? [lead, ...p.filter((q) => q !== lead)] : p;
    })
    .filter((p) => p.length > 0);
  while (chosen.length < size && pools.some((p) => p.length > 0)) {
    for (const p of pools) {
      const q = p.shift();
      if (q && chosen.length < size) chosen.push(q);
    }
  }
  if (chosen.length === 0) return null;
  return createSession(db, learner, single ? on.topicId : chosen[0].objective.topicId, chosen, {
    ...opts,
    size,
    activity: "memory",
    inOrder: true,
    noHints: true,
  });
}

/** Was this topic last practised long enough ago for a memory challenge (missions)? */
export async function dueForMemory(db: Db, learnerId: string, topicId: string, now: Date) {
  const done = await practised(db, learnerId, [topicId]);
  const last = Math.max(...done.map((d) => d.lastPractisedAt?.getTime() ?? 0));
  return done.length > 0 && last <= now.getTime() - RULES.memory.daysAgo * DAY_MS;
}

export async function startMastery(db: Db, learner: Learner, topicId: string, opts: Opts) {
  const now = opts.now ?? new Date();
  const rng = opts.rng ?? Math.random;
  if (!(await visibleTopic(db, learner, topicId, opts.allowDraftContent))) return null;
  const questions = await questionsForTopics(db, learner, [topicId], opts.allowDraftContent);
  if (masteryRests(topicId, questions, opts)) return null;
  // Once a day: an unfinished one carries on; a finished one waits until tomorrow.
  const today = await masteryToday(db, learner.id, topicId, now);
  if (today) return today.completedAt ? null : today.id;
  if (!(await masteryReady(db, learner.id, topicId, questions))) return null;
  const done = await practised(db, learner.id, [topicId]);
  const pool = masteryQuestions(questions, done);
  // Every practised objective once if they fit, then more, spread evenly.
  const chosen = spread(rng, [...byKey(pool, (q) => q.objectiveId).values()], RULES.mastery.size);
  return createSession(db, learner, topicId, chosen, {
    ...opts,
    size: RULES.mastery.size,
    activity: "mastery",
    inOrder: true,
    noHints: true,
    fixedLevel: TOP_LEVEL,
  });
}

export async function startPuzzles(db: Db, learner: Learner, topicId: string, opts: Opts) {
  if (!(await visibleTopic(db, learner, topicId, opts.allowDraftContent))) return null;
  const questions = (
    await questionsForTopics(db, learner, [topicId], opts.allowDraftContent)
  ).filter(isPuzzle);
  if (questions.length === 0) return null;
  return createSession(db, learner, topicId, questions, {
    ...opts,
    size: RULES.puzzle.size,
    activity: "puzzle",
  });
}
