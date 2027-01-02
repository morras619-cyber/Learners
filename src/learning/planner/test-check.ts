/**
 * After a practice test: a short fresh check on exactly the part that was not right there (founder,
 * 31 December 2026, #176 E3; settles question 550). READ-ONLY until the child starts it.
 *
 * "Part" here is ONE OBJECTIVE of the school plan, the smallest thing a test answer is linked to.
 * Inside it the kind of question that was missed is asked first (lesson-first.ts, `kindsMissed`),
 * where that is known. That only chooses the new questions: nothing narrower is said of the child.
 *
 * A test mark never says anything about the child. It only asks for a few NEW questions on that
 * part; those are an ordinary short round, so the existing evidence rules alone decide what they
 * show, whether a lesson comes (difficulty.ts) and when the child tries alone again.
 *
 * What may ask for one: an answer in a finished test of the last days (the memory challenge's own
 * window), that was marked, whose mark still stands (corrections.ts), on a question new to the child.
 * Never one that waits for a grown-up, was corrected or was met before. Never a part the Brain
 * holds, and not where the topic already has its own help or Brain step (plan.ts).
 * One check for each missed part: any later answer on that part, by any way, ends the request.
 * Where the app has too few new questions on the part, nothing is offered and nothing is claimed.
 */
import "@/practice/fair-draw";
import { learnerOptions, topicFilter } from "@/curriculum/browse";
import type { Db } from "@/db/client";
import { metQuestions, readPlan } from "@/exams/practice-test";
import { notCountedInTests } from "@/exams/ready-evidence";
import { RULES as ACTIVITY } from "@/practice/activities";
import {
  createSession,
  isPuzzle,
  questionsForTopics,
  SHORT_SESSION_LENGTH,
} from "@/practice/session";
import { kindsMissed, askedSkill } from "@/practice/lesson-first";
import { shuffle } from "@/practice/numbers";
import { EARLY_HELP } from "../early-help";
import { heldObjectives } from "./held-objectives";
import { challengeRests } from "./practice-rests";
import type { TestCheck } from "./plan";

type Child = Parameters<typeof challengeRests>[1] & Parameters<typeof questionsForTopics>[1];
type Opts = { allowDraftContent: boolean; now?: Date };

/** At most this many parts in one check, so that each still gets its few questions. */
const PARTS = Math.floor(SHORT_SESSION_LENGTH / EARLY_HELP.meaningfulAnswers);

/** The parts missed in this child's finished tests and not looked at again since. */
async function missedParts(db: Db, learnerId: string, now: Date, topicId?: string) {
  const since = new Date(now.getTime() - ACTIVITY.memory.daysAgo * 86_400_000);
  const tests = await db.practiceTest.findMany({
    where: {
      learnerProfileId: learnerId,
      completedAt: { gte: since, lte: now },
      ...(topicId && { answers: { some: { topicId } } }),
    },
    orderBy: { completedAt: "asc" },
    select: {
      id: true,
      completedAt: true,
      plan: true,
      answers: {
        select: {
          questionIndex: true,
          topicId: true,
          marks: true,
          marksAwarded: true,
          markedBy: true,
        },
      },
    },
  });
  if (tests.length === 0) return [];
  const out = await notCountedInTests(
    db,
    learnerId,
    tests.map((t) => t.id),
  );
  // The latest test that asked a part speaks for it.
  type Part = { topicId: string; lost: number; at: Date; questions: string[] };
  const parts = new Map<string, Part>();
  for (const t of tests) {
    const items = readPlan(t.plan).items;
    const inTest = new Map<string, Part>();
    for (const a of t.answers) {
      const objectiveId = items[a.questionIndex]?.objectiveId;
      if (!objectiveId || a.markedBy === "waiting" || a.marksAwarded === null) continue;
      if (out.get(t.id)!.has(a.questionIndex)) continue;
      const p = inTest.get(objectiveId) ?? {
        topicId: a.topicId,
        lost: 0,
        at: t.completedAt!,
        questions: [],
      };
      const lost = a.marks - a.marksAwarded;
      p.lost += lost;
      const { questionId } = items[a.questionIndex];
      if (lost > 0 && questionId) p.questions.push(questionId);
      inTest.set(objectiveId, p);
    }
    for (const [id, p] of inTest) parts.set(id, p);
  }
  const missed = [...parts].filter(([, p]) => p.lost > 0 && (!topicId || p.topicId === topicId));
  if (missed.length === 0) return [];
  const since2 = await db.attempt.groupBy({
    by: ["objectiveId"],
    where: { learnerProfileId: learnerId, objectiveId: { in: missed.map(([id]) => id) } },
    _max: { answeredAt: true },
  });
  const last = new Map(since2.map((r) => [r.objectiveId, r._max.answeredAt]));
  return missed
    .filter(([id, p]) => !((last.get(id) ?? new Date(0)) > p.at))
    .sort(([, a], [, b]) => b.lost - a.lost)
    .map(([objectiveId, p]) => ({ objectiveId, topicId: p.topicId, questions: p.questions }));
}

/** New questions to ask on these parts today: never a held part, never a question met before. */
async function freshQuestions(db: Db, child: Child, topicIds: string[], opts: Opts) {
  const [all, held] = await Promise.all([
    questionsForTopics(db, child, topicIds, opts.allowDraftContent),
    heldObjectives(db, child, topicIds, opts.now),
  ]);
  const open = all.filter((q) => !isPuzzle(q) && !held.has(q.objectiveId));
  const met = await metQuestions(
    db,
    child.id,
    open.filter((q) => q.source === "authored").map((q) => q.id),
  );
  return { all, fresh: open.filter((q) => !met.has(q.id)) };
}
type Fresh = Awaited<ReturnType<typeof freshQuestions>>["fresh"];

/** The parts, most marks lost first, that have enough new questions (made by code: always). */
const partsToAsk = (missed: { objectiveId: string; topicId: string }[], fresh: Fresh) =>
  missed
    .filter(({ objectiveId }) => {
      const mine = fresh.filter((q) => q.objectiveId === objectiveId);
      return (
        mine.some((q) => q.source === "template") || mine.length >= EARLY_HELP.meaningfulAnswers
      );
    })
    .slice(0, PARTS)
    .map((x) => x.objectiveId);

/** For the planner: the topics where such a check may be offered now. */
export async function testChecks(db: Db, child: Child, opts: Opts): Promise<TestCheck[]> {
  const missed = await missedParts(db, child.id, opts.now ?? new Date());
  if (missed.length === 0) return [];
  const topics = await db.topic.findMany({
    where: {
      id: { in: [...new Set(missed.map((m) => m.topicId))] },
      ...topicFilter(learnerOptions(child, opts.allowDraftContent)),
    },
    select: { id: true, status: true, subject: { select: { code: true } } },
  });
  const { fresh } = await freshQuestions(
    db,
    child,
    topics.map((t) => t.id),
    opts,
  );
  // In the order of what was missed most.
  return [...new Set(missed.map((m) => m.topicId))].flatMap((id) => {
    const t = topics.find((x) => x.id === id);
    const mine = missed.filter((m) => m.topicId === id);
    return t && partsToAsk(mine, fresh).length > 0
      ? [{ topicId: id, subjectCode: t.subject.code, approved: t.status === "approved" }]
      : [];
  });
}

/** So many questions, first of the one list, then of the other. A hand-written one comes once. */
function turnByTurn(one: Fresh, other: Fresh, size: number): Fresh {
  const lists = [[...one], [...other]];
  const out: Fresh = [];
  while (out.length < size && lists.some((l) => l.length > 0)) {
    const list =
      lists.find((l, i) => l.length > 0 && i === out.length % 2) ??
      lists.find((l) => l.length > 0)!;
    const q = list.shift()!;
    out.push(q);
    // Made by code: new numbers every time.
    if (q.source === "template") list.push(q);
  }
  return out;
}

/**
 * Starts the check on one topic: an ordinary short round, with the parts worked out again now.
 * Null: nothing is asked for (any more), the topic rests, or there is too little that is new.
 */
export async function startTestCheck(
  db: Db,
  child: Child & Parameters<typeof createSession>[1],
  topicId: string,
  opts: Opts,
): Promise<string | null> {
  const missed = await missedParts(db, child.id, opts.now ?? new Date(), topicId);
  if (missed.length === 0) return null;
  const { resting } = await challengeRests(db, child, { topicId }, opts);
  if (resting.has(topicId)) return null;
  const { all, fresh } = await freshQuestions(db, child, [topicId], opts);
  const parts = partsToAsk(missed, fresh);
  if (parts.length === 0) return null;
  // Turn by turn over the parts: a part with many questions in the bank does not crowd out another.
  const lists = parts.map((id) => fresh.filter((q) => q.objectiveId === id));
  const each = Math.ceil(SHORT_SESSION_LENGTH / lists.length);
  const topic = await db.topic.findUniqueOrThrow({
    where: { id: topicId },
    select: { subject: { select: { code: true } } },
  });
  const subject = topic.subject.code;
  // Inside a part the kind that was missed goes first, turn by turn with its other kinds.
  const kinds = new Set(
    missed.flatMap((m) =>
      parts.includes(m.objectiveId) ? kindsMissed(m.questions, all, subject, child) : [],
    ),
  );
  const wasMissed = (q: Fresh[number]) => kinds.has(askedSkill(q, subject, child) ?? "");
  const questions = lists.flatMap((list) => {
    const mixed = shuffle(Math.random, list);
    return turnByTurn(
      mixed.filter(wasMissed),
      mixed.filter((q) => !wasMissed(q)),
      each,
    );
  });
  return createSession(db, child, topicId, questions, {
    allowDraftContent: opts.allowDraftContent,
    now: opts.now,
    size: SHORT_SESSION_LENGTH,
    activity: "round",
  });
}
