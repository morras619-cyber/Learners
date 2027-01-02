/**
 * The round the planner offers on a topic the child finds hard (FD-0098, #146): never simply the
 * same round again. It is "Show me first" (lesson-first.ts), short, on the parts of the topic that
 * were hard; session.ts marks and records it as always. There are three ways:
 *  - "lesson": the lesson of the first question opens by itself;
 *  - "second_way": the lesson about the kind of question that was explained last, beginning with its
 *    second way;
 *  - "smaller": the lesson and every question at the easiest level, for a child who works above it.
 * Which way comes next is the planner's (learning/planner/plan.ts, `nextHelp`). Opening the lesson
 * counts as help with that question, exactly as "Show me how" always does, and it can be closed at
 * once. The lessons are drafts: where drafts are off there is no lesson way.
 */
import "@/practice/fair-draw";
import type { Prisma } from "@/generated/prisma/client";
import type { Db } from "@/db/client";
import { messagesFor } from "@/i18n";
import { toLanguage } from "@/i18n/languages";
import { evidenceOf, type EvidenceAnswer } from "@/evidence/child";
import { helpWayOf, wayShownIn } from "@/learning/planner/own-work";
import type { HelpWay } from "@/learning/planner/plan";
import type { Learner } from "@/diagnosis/checkup";
import { HOW_TO_KINDS } from "./how-to";
import { LEVELS, type Level } from "./levels";
import { askedSkill, canAsk, kindsMissed, madeFor, startWithLesson } from "./lesson-first";
import type { Rng } from "./numbers";
import {
  isPuzzle,
  questionsForTopics,
  SHORT_SESSION_LENGTH,
  tapVariant,
  templateVariant,
  type PracticeQuestion,
  type Variant,
} from "./session";
import { skillOfSum } from "./skill-asked";
import { hasMethods } from "./skill-kinds";
import { wordLessonsFor } from "./words/open";
import { startOfSaDay } from "./xp";

type Opts = {
  allowDraftContent: boolean;
  /** What the Brain holds today (planner/held-objectives.ts, practice-rests.ts). */
  heldObjectives?: ReadonlySet<string>;
  resting?: ReadonlySet<string>;
  now?: Date;
  rng?: Rng;
  /** After a check that did not go well enough: the lesson must be about this very skill. */
  skill?: string;
};

/**
 * The extra fields of such a round's plan; the rest of the plan is session.ts's own. `lessonLevel`: the
 * level its first sum is really from (sumsOf).
 */
type HelpPlan = { helpWay: HelpWay; secondWay?: true; lessonLevel?: Level };

const EASIEST = LEVELS[0];

/** The lesson for this question, if there is one: no lesson, one way, or two ways. */
function waysToTeach(q: PracticeQuestion, subject: string, learner: Learner, drafts: boolean) {
  if (!drafts) return 0;
  // A maths lesson always comes with its second way (how-to/kit.ts); a kind without a written
  // lesson has an example with its steps ("Show me how"), and no honest second way.
  if (q.templateKey) return HOW_TO_KINDS.includes(q.templateKey) ? 2 : 1;
  const { authoredKey } = q;
  const shown = tapVariant(authoredKey!, q.content, toLanguage(learner.language), () => 0.5);
  const lessons = wordLessonsFor({ authoredKey, ...shown }, subject, learner.gradeNumber);
  return lessons.length === 0 ? 0 : lessons.some((l) => l.another?.length) ? 2 : 1;
}

/** What may be asked on the topic today, and what each way could begin with. */
async function material(
  db: Db,
  learner: Learner,
  topicId: string,
  hard: ReadonlySet<string>,
  opts: Opts,
) {
  const topic = await db.topic.findUnique({
    where: { id: topicId },
    select: { subject: { select: { code: true } } },
  });
  if (!topic) return null;
  const all = (await questionsForTopics(db, learner, [topicId], opts.allowDraftContent)).filter(
    (q) => !isPuzzle(q) && !opts.heldObjectives?.has(q.objectiveId),
  );
  if (all.length === 0) return null;
  const about = all.filter((q) => hard.has(q.objectiveId));
  // Hand-written questions are asked once each: a few of those are filled up from the topic.
  const enough = about.some((q) => q.source !== "authored") || about.length >= SHORT_SESSION_LENGTH;
  const questions = enough
    ? about
    : [...about, ...all.filter((q) => !about.some((x) => x.id === q.id))];
  const teach = (q: PracticeQuestion) =>
    waysToTeach(q, topic.subject.code, learner, opts.allowDraftContent);
  const levels = await db.mastery.findMany({
    where: {
      learnerProfileId: learner.id,
      objectiveId: { in: questions.map((q) => q.objectiveId) },
    },
    select: { objectiveId: true, difficultyLevel: true },
  });
  const above = new Set(
    levels.filter((l) => l.difficultyLevel > EASIEST).map((l) => l.objectiveId),
  );
  const easier = questions.filter(
    (q) => !!q.templateKey && above.has(q.objectiveId) && teach(q) > 0,
  );
  const subject = topic.subject.code;
  /** May this question begin the round? At the easiest level where the way asks for that. */
  const begins = (q: PracticeQuestion, levels?: readonly Level[]) =>
    !opts.skill || canAsk(q, opts.skill, subject, learner, levels);
  return { all, questions, teach, easier, begins, subject };
}

/** The ways to help that exist for this child on this topic today, or null: nothing to ask. */
export async function helpWaysHere(
  db: Db,
  learner: Learner,
  topicId: string,
  hard: ReadonlySet<string>,
  opts: Opts,
): Promise<HelpWay[] | null> {
  const m = await material(db, learner, topicId, hard, opts);
  if (!m) return null;
  const most = Math.max(0, ...m.questions.filter((q) => m.begins(q)).map(m.teach));
  return [
    ...(most >= 1 ? (["lesson"] as const) : []),
    ...(most >= 2 ? (["second_way"] as const) : []),
    ...(m.easier.some((q) => m.begins(q, [EASIEST])) ? (["smaller"] as const) : []),
  ];
}

const isId = (id: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

/**
 * Starts the round, or goes on with today's unfinished one on the topic. Null when that way is not
 * there (any more). `learner` must belong to the signed-in session; `hard` are the objectives it is
 * about (planner/difficulty.ts).
 */
export async function startHelpRound(
  db: Db,
  learner: Learner,
  topicId: string,
  way: HelpWay,
  hard: ReadonlySet<string>,
  opts: Opts & {
    /** What went wrong there lately, newest first: the lesson is about its kind, where one exists. */
    missed?: readonly string[];
    /** For a test that asks only these parts: an unfinished round that asks more is not its own. */
    only?: readonly string[];
  },
): Promise<string | null> {
  if (!isId(topicId) || opts.resting?.has(topicId)) return null;
  const now = opts.now ?? new Date();
  const before = await helpRounds(db, learner.id, { topicId });
  const today = startOfSaDay(now);
  const { only } = opts;
  const open = before.find(
    (r) =>
      r.startedAt >= today && !r.finished && (!only || r.asks.every((id) => only.includes(id))),
  );
  if (open) return open.id;

  const m = await material(db, learner, topicId, hard, opts);
  if (!m) return null;
  const may = new Set((way === "smaller" ? m.easier : m.questions).map((q) => q.objectiveId));
  const leftOut = m.all.map((q) => q.objectiveId).filter((id) => !may.has(id));
  // A lesson with two ways goes before a plain example; the second way needs one.
  // But help with the kind that went wrong goes before a fuller lesson on a kind that did not.
  const from = way === "smaller" ? m.easier : m.questions;
  const { missed = [] } = opts;
  // The skill of a check goes before both, where these parts can ask it.
  const levels = way === "smaller" ? [EASIEST] : LEVELS;
  const about = opts.skill ? from.filter((q) => m.begins(q, levels) && m.teach(q) > 0) : [];
  const wrong =
    about.length > 0
      ? about
      : kindsMissed(missed, m.all, m.subject, learner)
          .map((k) => from.filter((q) => askedSkill(q, m.subject, learner) === k))
          .find((qs) => qs.some((q) => m.teach(q) > 0));
  const best = way === "second_way" ? 2 : Math.max(1, ...(wrong ?? from).map(m.teach));
  // Another way of what was explained: a second way about another kind of sum is not one. Where
  // that kind may not be asked now, the round begins with what there is.
  const explained =
    way === "second_way"
      ? before.findLast((r) => (r.used ?? r.way) === "lesson")?.first
      : undefined;
  const id = await startWithLesson(db, learner, topicId, {
    ...opts,
    heldObjectives: new Set([...(opts.heldObjectives ?? []), ...leftOut]),
    size: SHORT_SESSION_LENGTH,
    examples: true,
    suits: (q) => m.teach(q) >= best && (about.length === 0 || about.some((x) => x.id === q.id)),
    explained,
    missed,
    ...(way === "smaller" && { fixedLevel: EASIEST }),
  });
  if (!id) return null;
  const mine = { id, learnerProfileId: learner.id };
  const { plan } = await db.practiceSession.findFirstOrThrow({
    where: mine,
    select: { plan: true },
  });
  const extra: HelpPlan = {
    helpWay: way,
    ...(way === "second_way" && { secondWay: true }),
  };
  const { items, ...rest } = plan as Prisma.JsonObject & { items: Item[] };
  const same =
    about.length > 0 ? sumsOf(items, opts.skill!, m.all, m.subject, learner, opts.rng) : null;
  await db.practiceSession.updateMany({
    where: mine,
    data: {
      plan: {
        ...{ ...rest, items: same?.items ?? items, ...extra },
        ...(same?.level && { lessonLevel: same.level }),
      } as unknown as Prisma.InputJsonValue,
    },
  });
  return id;
}

type Item = { questionId: string; variants?: Variant[]; level?: Level };
/** Draw this many times before saying that a level does not ask this skill. */
const DRAWS = 60;

/**
 * A setting can ask more than one skill, by its numbers (skill-asked.ts). Here every question of the
 * setting gets numbers that ask this one: the lesson on the first, and the tries after it. A level
 * that never asks it keeps its own question, but the first takes the nearest easier one, or else the
 * nearest harder one: the lesson must be about this skill. `level`: the one that first sum is from.
 */
function sumsOf(
  items: Item[],
  skill: string,
  questions: readonly PracticeQuestion[],
  subject: string,
  learner: Learner,
  rng: Rng = Math.random,
): { items: Item[]; level?: Level } {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const m = messagesFor(toLanguage(learner.language));
  const taken = new Set<string>();
  let from: Level | undefined;
  const out = items.map((item, i) => {
    const q = byId.get(item.questionId);
    if (!q?.templateKey || !item.variants || !hasMethods(subject, q.templateKey)) return item;
    const made = madeFor(q, subject, learner);
    const drawn = LEVELS.map((level) => {
      if (!canAsk(q, skill, subject, learner, [level])) return null;
      for (let n = 0; n < DRAWS; n++) {
        const v = templateVariant(q.templateKey!, q.params, level, rng, m);
        if (!taken.has(v.prompt) && skillOfSum(made, v) === skill) return v;
      }
      return null;
    });
    /** The level itself, or else the nearest easier one, or else the nearest harder one. */
    const nearest = (at: number) =>
      [...LEVELS.keys()]
        .filter((n) => drawn[n])
        .sort((a, b) => +(a > at) - +(b > at) || Math.abs(a - at) - Math.abs(b - at))[0];
    const variants = item.variants.map(
      (own, at) => drawn[at] ?? (i === 0 ? drawn[nearest(at)] : null) ?? own,
    );
    if (i === 0) from = LEVELS[nearest(LEVELS.indexOf(item.level ?? EASIEST))];
    for (const v of variants) taken.add(v.prompt);
    return { ...item, variants };
  });
  return { items: out, level: from };
}

/** This child's help rounds, oldest first (topicRounds below). */
export async function helpRounds(
  db: Db,
  learnerId: string,
  on: { topicId?: string; since?: Date } = {},
) {
  return (await topicRounds(db, learnerId)).flatMap((r) =>
    r.way && (!on.topicId || r.topicId === on.topicId) && (!on.since || r.startedAt >= on.since)
      ? [{ ...r, way: r.way }]
      : [],
  );
}

/**
 * The rounds on every topic that had a help round, oldest first: the help rounds (`way`, also the
 * child's own "Show me first") and the ordinary ones (`way` null). Answers are those of the one
 * evidence reader whose mark can be used (evidence/child.ts). `unaided` counts the ones without a
 * hint or example in the question itself; in a help round that only says whether the way helped,
 * it is never the child's own work. `opened`: the lesson of the first question was really opened;
 * `used`: the way that was on its screen last, where that is known.
 */
export async function topicRounds(db: Db, learnerId: string, evidence?: readonly EvidenceAnswer[]) {
  const helped = await db.$queryRaw<{ topicId: string }[]>`
    SELECT DISTINCT "topicId" FROM app.practice_sessions
    WHERE "learnerProfileId" = ${learnerId}::uuid AND kind = 'practice'
      AND (plan ? 'helpWay' OR plan ? 'lessonFirst')`;
  if (helped.length === 0) return [];
  const rows = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      kind: "practice",
      activity: "round",
      topicId: { in: helped.map((h) => h.topicId) },
    },
    orderBy: { startedAt: "asc" },
    select: {
      id: true,
      topicId: true,
      startedAt: true,
      completedAt: true,
      plan: true,
    },
  });
  const all =
    evidence ?? (await evidenceOf(db, learnerId, [...new Set(rows.map((r) => r.topicId))]));
  const bySession = Map.groupBy(
    all.filter((a) => a.kind === "practice" && a.correct !== null),
    (a) => a.session,
  );
  return rows.map(({ id, topicId, startedAt, completedAt, plan }) => {
    const p = plan as {
      helpWay?: HelpWay;
      lookAgainOf?: string;
      exampleBefore?: number[];
      taughtSkill?: string;
      lessonLevel?: Level;
      items?: { questionId: string; objectiveId: string; level?: Level }[];
    };
    const answers = bySession.get(id) ?? [];
    const unaided = answers.filter((a) => a.unaided);
    const level = p.lessonLevel ?? p.items?.[0]?.level;
    return {
      id,
      topicId,
      startedAt,
      way: helpWayOf(plan),
      used: wayShownIn(plan),
      /** The first question: the lesson was about its kind. */
      first: p.items?.[0]?.questionId,
      /** The level of that question, where it has one: what the child was helped with. */
      ...(level && { level }),
      /** The parts of the topic it asks. */
      asks: (p.items ?? []).map((i) => i.objectiveId),
      /** Offered by the planner, not the child's own "Show me first" or "Look again". */
      offered: !!p.helpWay && !p.lookAgainOf,
      finished: completedAt !== null,
      opened: !!p.exampleBefore?.includes(0),
      /** A hand-written first question, with the skill step on: what its lesson was really about. */
      ...(p.taughtSkill && { taught: p.taughtSkill }),
      answered: answers.length,
      unaided: unaided.length,
      unaidedRight: unaided.filter((a) => a.correct).length,
    };
  });
}
