/**
 * Daily missions (Stage 32): the database side of "Today's adventure".
 *
 * - The mission is worked out the first time it is asked for on a South African day, from what
 *   the app already knows (the study plan, the check-ups, mastery, "in class now" and the
 *   curriculum order), and then kept for that day (one row per child per day).
 * - A step is ticked by ANY matching activity the child finished on the mission's day, wherever
 *   it was started: a practice round of that size or bigger on that topic, a check-up step on
 *   that topic, or "I did it" for school-book revision. A round counts for the day it was
 *   started, unless it was finished before the mission was made. One activity ticks one step.
 * - When every step is ticked the mission is finished once (an "only if not yet finished"
 *   update) and the bonus is added in the same transaction. The bonus row's unique
 *   dailyMissionId stops a second bonus even when two requests arrive at the same moment.
 *
 * Child functions take the signed-in child and only ever read that child's own mission. Parent
 * functions go through getChild (ChildNotFoundError for another family's child).
 * Spec: docs/specs/stage-32-daily-missions.md.
 */
import "@/practice/fair-draw";
import { WRITTEN_DB_TYPES } from "@/questions/written";
import { z } from "zod";
import type { Db } from "@/db/client";
import { progressFromOwnWork } from "@/evidence/child";
import { Prisma } from "@/generated/prisma/client";
import { learnerOptions, topicFilter, type Options } from "@/curriculum/browse";
import { classTopicsForLearner, topicForLearner } from "@/curriculum/browse";
import { visibleStatuses } from "@/curriculum/status";
import { checkupTopicIds, topicDiagnosis } from "@/diagnosis/report";
import { addDays, dateToDay, dayToDate, daysBetween, todayInSA, weekdayOf } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { activeDayKind, isHoliday, type DayKindOf } from "@/lib/day-kind";
import { planFor } from "@/lib/study";
import { dueForMemory, startMemory } from "@/practice/activities";
import { startPractice, type RoundSize } from "@/practice/session";
import { XP_MISSION_BONUS, awardXp } from "@/practice/xp";
import { PACE_ANSWERS, secondsPerQuestion } from "./pace";
import {
  RULES,
  dueAfter,
  makeMission,
  swapChoice,
  topicState,
  type MissionInput,
  type MissionStep,
  type StepKind,
  type TopicFact,
  type TopicRef,
} from "./plan";
import { closedByApp } from "@/learning/engine/own-work";

type Learner = {
  id: string;
  gradeNumber: number;
  language: string;
  homeLanguage: string;
  artForms: string[];
};
type Opts = { allowDraftContent: boolean; now?: Date; dayKindOf?: DayKindOf };

/** Swaps ("Something else") per step. */
export const MAX_SWAPS = 2;
/** Days of history the parent sees. */
export const HISTORY_DAYS = 14;

/** A step as kept in the mission. */
export type StoredStep = MissionStep & {
  swaps: number;
  /** Topics swapped away from this step (not offered again). */
  swappedAway: string[];
  /** The activity that ticked it: a practice session's id, or "book" for "I did it". */
  doneBy: string | null;
};

const ROUND_KINDS: readonly StepKind[] = [
  "get_ready",
  "remember",
  "keep_strong",
  "in_class",
  "new",
];
const CHECKUP_KINDS = ["lesson", "guided", "independent", "retest", "checkup"] as const;

/** Start of a South African day as a moment in time (South Africa has no summer time). */
const saDayStart = (day: string) => new Date(`${day}T00:00:00+02:00`);
/**
 * Stage 34: a round ticks a step only if it is an ordinary round, or a memory challenge on that
 * topic alone (a Remember step started from the mission). Quick and mastery challenges and
 * puzzles are the child's own choice and never tick a step.
 */
const roundForStep = (x: { activity: string; plan: unknown }, topicId: string) => {
  if (x.activity === "round") return true;
  const topics = (x.plan as { topicIds?: unknown } | null)?.topicIds;
  return (
    x.activity === "memory" && Array.isArray(topics) && topics.length === 1 && topics[0] === topicId
  );
};
const roundSize = (plan: unknown) => {
  const size = (plan as { size?: unknown } | null)?.size;
  return typeof size === "number" ? size : RULES.roundSize;
};

export const StepIndexSchema = z.coerce
  .number()
  .int()
  .min(0)
  .max(RULES.maxSteps - 1);

// ─── The facts about the child (for plan.ts) ───

/** Topics (of these) that this child has practice questions for. */
async function topicsWithQuestions(
  db: Db,
  learner: Learner,
  topicIds: string[],
  allowDraft: boolean,
) {
  if (topicIds.length === 0) return new Set<string>();
  const statuses = visibleStatuses(allowDraft);
  const rows = await db.objective.findMany({
    where: {
      topicId: { in: topicIds },
      status: { in: statuses },
      topic: topicFilter({ gradeNumber: learner.gradeNumber, allowDraftContent: allowDraft }),
      questions: {
        some: {
          OR: [{ source: "template" }, { source: "authored", authoredKey: { not: null } }],
          // Written answers (Stage 46) are for practice tests only.
          type: { notIn: WRITTEN_DB_TYPES },
          status: { in: statuses },
        },
      },
    },
    select: { topicId: true },
    distinct: ["topicId"],
  });
  return new Set(rows.map((r) => r.topicId));
}

/**
 * The term by the calendar month. An approximation until school term dates are in the app
 * (flagged to the founder): January-March term 1, April-June 2, July-September 3, then 4.
 */
export const termOf = (day: string) => Math.ceil(Number(day.slice(5, 7)) / 3);

/** Everything plan.ts needs about this child today. */
export async function missionFacts(
  db: Db,
  learner: Learner,
  opts: Opts,
): Promise<MissionInput & { showsDraft: boolean }> {
  const now = opts.now ?? new Date();
  const today = todayInSA(now);
  const options: Options = learnerOptions(learner, opts.allowDraftContent);
  const allowDraft = opts.allowDraftContent;
  let showsDraft = false;

  // The study plan: today's kind of day and its sessions (Stage 31c).
  const study = await planFor(db, learner, {
    allowDraftContent: allowDraft,
    forParent: false,
    now,
    dayKindOf: opts.dayKindOf,
  });
  showsDraft ||= study.showsDraft;
  const { availability } = study;
  // A school or public holiday (LE5.18): no mission is asked for, unless the parent added the day.
  const holiday = isHoliday((opts.dayKindOf ?? activeDayKind)(today));
  const usual =
    !holiday &&
    availability.weekdays.includes(weekdayOf(today)) &&
    !(availability.busyDaysOff && study.busyDays.has(today));
  const studyDay: MissionInput["studyDay"] = study.skipped.includes(today)
    ? "skipped"
    : usual
      ? "study"
      : study.extra.includes(today)
        ? "extra"
        : holiday
          ? "skipped"
          : "off";
  const planToday = study.plan
    .filter((d) => d.day === today)
    .map((d) => ({
      eventId: d.test.eventId,
      title: d.test.title,
      testDay: d.test.day,
      kind: d.kind,
      topics: d.topics.map((t) => ({
        id: t.id,
        subjectCode: d.test.subject.code,
        title: t.title,
        practise: t.practise,
      })),
    }));
  const testSubjects = [
    ...new Set(
      study.tests
        .filter((t) => t.day <= addDays(today, RULES.testSoonDays))
        .map((t) => t.subject.code),
    ),
  ];

  // Check-up skills with a next step (as on the home screen).
  const fixTopics: TopicRef[] = [];
  for (const id of await checkupTopicIds(db, learner, allowDraft)) {
    const d = await topicDiagnosis(db, learner, id, { allowDraftContent: allowDraft, now });
    if (!d?.plans.some((p) => p.steps.some((s) => s.status === "next"))) continue;
    const topic = await topicForLearner(db, id, options);
    if (!topic) continue;
    showsDraft ||= topic.showsDraft;
    fixTopics.push({ id, subjectCode: topic.subject.code, title: topic.title });
  }

  // Practised topics: their state and when they were last practised.
  const stored = await db.mastery.findMany({
    where: { learnerProfileId: learner.id },
    // A fixed order: without it, two equally due topics could change places from one day to the next.
    orderBy: { objectiveId: "asc" },
    select: {
      objectiveId: true,
      level: true,
      needsPractice: true,
      lastPractisedAt: true,
      objective: {
        select: { topicId: true, topic: { select: { subject: { select: { code: true } } } } },
      },
    },
  });
  // "Keep it strong" is only said of what the child did alone, not straight after a lesson
  // (src/evidence): the level can only be lower than the stored one.
  // Without INTELLIGENT_HOME the mission reads what it always read: the stored level and flag.
  const home = getConfig().intelligentHome;
  const own = new Map(
    (home
      ? await progressFromOwnWork(db, learner.id, [
          ...new Set(stored.map((r) => r.objective.topicId)),
        ])
      : []
    ).map((r) => [r.objectiveId, r]),
  );
  // "Flagged" is difficulty in several rounds, from the same reader as the pages (#117, WP01).
  const rows = stored
    .map((r) => ({
      ...r,
      level: own.get(r.objectiveId)?.level ?? r.level,
      needsPractice: home ? own.get(r.objectiveId)?.difficulty === "established" : r.needsPractice,
    }))
    .filter((r) => r.level !== "not_started" || r.needsPractice);
  const byTopic = new Map<string, typeof rows>();
  for (const r of rows)
    byTopic.set(r.objective.topicId, [...(byTopic.get(r.objective.topicId) ?? []), r]);
  const keptStrong = new Set(
    (
      await db.dailyMission.findMany({
        where: { learnerProfileId: learner.id, day: { lt: dayToDate(today) } },
        select: { steps: true },
      })
    ).flatMap((m) =>
      (m.steps as StoredStep[])
        .filter((s) => s.kind === "keep_strong" && s.doneBy)
        .map((s) => s.topic.id),
    ),
  );
  const facts: TopicFact[] = [];
  for (const [topicId, objectives] of byTopic) {
    const state = topicState(objectives);
    const last = objectives
      .map((o) => o.lastPractisedAt)
      .filter((d): d is Date => d !== null)
      .sort((a, b) => b.getTime() - a.getTime())[0];
    if (!state || !last) continue;
    facts.push({
      id: topicId,
      subjectCode: objectives[0].objective.topic.subject.code,
      title: "",
      state,
      lastPractised: todayInSA(last),
      keptStrong: keptStrong.has(topicId),
    });
  }
  // Only topics due today can become steps: those need a visible title and questions.
  const due = facts.filter((t) => daysBetween(t.lastPractised, today) >= dueAfter(t));
  const askable = await topicsWithQuestions(
    db,
    learner,
    due.map((t) => t.id),
    allowDraft,
  );
  const hidden = new Set<string>();
  for (const t of due) {
    const topic = askable.has(t.id) ? await topicForLearner(db, t.id, options) : null;
    if (!topic) {
      hidden.add(t.id);
      continue;
    }
    showsDraft ||= topic.showsDraft;
    t.title = topic.title;
  }
  const topics = facts.filter((t) => !hidden.has(t.id));

  // In class now, with questions.
  const classRows = await classTopicsForLearner(db, learner.id, options);
  const classAskable = await topicsWithQuestions(
    db,
    learner,
    classRows.map((c) => c.topicId),
    allowDraft,
  );
  const inClass = classRows
    .filter((c) => classAskable.has(c.topicId))
    .map((c) => {
      showsDraft ||= c.draft;
      return { id: c.topicId, subjectCode: c.subjectCode, title: c.title };
    });

  // Something new: per subject, the first topic of this term not started yet, in ATP order.
  const started = new Set(byTopic.keys());
  const termTopics = await db.topic.findMany({
    where: { ...topicFilter(options), term: { number: termOf(today) } },
    select: { id: true, subject: { select: { code: true } } },
    orderBy: [{ subject: { name: "asc" } }, { sortOrder: "asc" }],
  });
  const fresh = termTopics.filter((t) => !started.has(t.id));
  const freshAskable = await topicsWithQuestions(
    db,
    learner,
    fresh.map((t) => t.id),
    allowDraft,
  );
  const nextNew: TopicRef[] = [];
  const subjectsDone = new Set<string>();
  for (const t of fresh) {
    if (subjectsDone.has(t.subject.code) || !freshAskable.has(t.id)) continue;
    const topic = await topicForLearner(db, t.id, options);
    if (!topic) continue;
    subjectsDone.add(t.subject.code);
    showsDraft ||= topic.showsDraft;
    nextNew.push({ id: t.id, subjectCode: topic.subject.code, title: topic.title });
  }

  // The child's own pace, from their last answers (worked out now, never stored).
  const answers = await db.attempt.findMany({
    where: { learnerProfileId: learner.id, timeTakenMs: { not: null } },
    orderBy: { answeredAt: "desc" },
    take: PACE_ANSWERS,
    select: { timeTakenMs: true },
  });

  // Topics already finished today. A sitting the app closed because a request for a grown-up
  // ended its journey was not finished by the child (question 351).
  const doneToday = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learner.id,
      startedAt: { gte: saDayStart(today), lt: saDayStart(addDays(today, 1)) },
      completedAt: { not: null },
    },
    select: { topicId: true, plan: true },
  });

  return {
    day: today,
    studyDay,
    minutes: availability.minutes,
    planToday,
    fixTopics,
    topics,
    testSubjects,
    inClass,
    nextNew,
    secondsPerQuestion: secondsPerQuestion(answers.map((a) => a.timeTakenMs)),
    practisedToday: [
      ...new Set(doneToday.filter((d) => !closedByApp(d.plan)).map((d) => d.topicId)),
    ],
    showsDraft,
  };
}

// ─── Today's mission (child) ───

type Row = {
  id: string;
  day: Date;
  steps: Prisma.JsonValue;
  createdAt: Date;
  completedAt: Date | null;
};

const stepsOf = (row: Row) => row.steps as unknown as StoredStep[];

/** Whether missions are on for this child (the parent's switch). */
export async function missionsOn(db: Db, learnerId: string) {
  const row = await db.learnerProfile.findUnique({
    where: { id: learnerId },
    select: { missionsOn: true },
  });
  return row?.missionsOn ?? false;
}

/** Today's mission row, made now if there is none yet. */
async function todaysRow(db: Db, learner: Learner, opts: Opts): Promise<Row> {
  const now = opts.now ?? new Date();
  const day = dayToDate(todayInSA(now));
  const key = { learnerProfileId_day: { learnerProfileId: learner.id, day } };
  const existing = await db.dailyMission.findUnique({ where: key });
  if (existing) return existing;
  const mission = makeMission(await missionFacts(db, learner, { ...opts, now }));
  const steps: StoredStep[] = mission.steps.map((s) => ({
    ...s,
    swaps: 0,
    swappedAway: [],
    doneBy: null,
  }));
  try {
    return await db.dailyMission.create({
      data: {
        learnerProfileId: learner.id,
        day,
        steps: steps as unknown as Prisma.InputJsonValue,
        createdAt: now,
      },
    });
  } catch (e) {
    // Made at the same moment by another request: use that one.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      return db.dailyMission.findUniqueOrThrow({ where: key });
    throw e;
  }
}

/**
 * Tick the steps that activities finished today have done (from anywhere in the app), and
 * finish the mission (with its bonus) once every step is done. Returns the updated row.
 */
async function tick(db: Db, learnerId: string, row: Row, now: Date): Promise<Row> {
  if (stepsOf(row).length === 0) return row;
  const day = dateToDay(row.day);
  let updated = row;
  if (stepsOf(row).some((s) => !s.doneBy)) {
    const [sessions, bookDays] = await Promise.all([
      db.practiceSession.findMany({
        where: {
          learnerProfileId: learnerId,
          startedAt: { gte: saDayStart(day), lt: saDayStart(addDays(day, 1)) },
          completedAt: { gte: row.createdAt },
        },
        orderBy: { completedAt: "asc" },
        select: { id: true, kind: true, topicId: true, plan: true, activity: true },
      }),
      db.studyDay.count({
        where: {
          learnerProfileId: learnerId,
          day: row.day,
          change: "done",
          createdAt: { gte: row.createdAt },
        },
      }),
    ]);
    updated = await changeSteps(db, row.id, (steps) => {
      let changed = false;
      const used = new Set(steps.map((s) => s.doneBy).filter((x): x is string => !!x));
      for (const step of steps) {
        if (step.doneBy) continue;
        const match =
          step.kind === "book"
            ? bookDays > 0 && !used.has("book")
              ? { id: "book" }
              : undefined
            : sessions.find(
                (x) =>
                  !used.has(x.id) &&
                  x.topicId === step.topic.id &&
                  (step.kind === "fix"
                    ? (CHECKUP_KINDS as readonly string[]).includes(x.kind)
                    : x.kind === "practice" &&
                      roundForStep(x, step.topic.id) &&
                      roundSize(x.plan) >= (step.size ?? RULES.roundSize)),
              );
        if (match) {
          step.doneBy = match.id;
          used.add(match.id);
          changed = true;
        }
      }
      return changed ? steps : null;
    });
  }
  if (!updated.completedAt && stepsOf(updated).every((s) => s.doneBy)) {
    await finish(db, learnerId, updated.id, now);
    updated = await db.dailyMission.findUniqueOrThrow({ where: { id: row.id } });
  }
  return updated;
}

/**
 * Change a mission's steps with the row locked, so two requests at the same moment (a double
 * tap, two open screens) cannot undo each other's change. `change` gets the current steps and
 * returns the new ones, or null to leave them as they are.
 */
async function changeSteps(
  db: Db,
  id: string,
  change: (steps: StoredStep[]) => StoredStep[] | null,
): Promise<Row> {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM "app"."daily_missions" WHERE "id" = ${id}::uuid FOR UPDATE`;
    const row = await tx.dailyMission.findUniqueOrThrow({ where: { id } });
    const steps = change(stepsOf(row));
    if (!steps) return row;
    return tx.dailyMission.update({
      where: { id },
      data: { steps: steps as unknown as Prisma.InputJsonValue },
    });
  });
}

/** Finish the mission once and add the bonus, within the daily cap, in one transaction. */
async function finish(db: Db, learnerId: string, missionId: string, now: Date) {
  try {
    await db.$transaction(async (tx) => {
      const { count } = await tx.dailyMission.updateMany({
        where: { id: missionId, learnerProfileId: learnerId, completedAt: null },
        data: { completedAt: now },
      });
      if (count === 0) return; // already finished by another request
      await awardXp(
        tx,
        learnerId,
        { dailyMissionId: missionId },
        [{ reason: "mission_completed", amount: XP_MISSION_BONUS }],
        now,
      );
    });
  } catch (e) {
    // A second bonus for the same mission: the database refused it, which is what we want.
    if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
  }
}

/** Today's mission with its steps ticked; null when the parent turned missions off. */
export async function todaysMission(db: Db, learner: Learner, opts: Opts) {
  if (!(await missionsOn(db, learner.id))) return null;
  const now = opts.now ?? new Date();
  const row = await tick(db, learner.id, await todaysRow(db, learner, { ...opts, now }), now);
  return missionView(db, learner.id, row);
}
export type MissionView = Awaited<ReturnType<typeof missionView>>;

/** What the child's screens show: the steps, how far each started round is, and the time. */
async function missionView(db: Db, learnerId: string, row: Row) {
  const steps = stepsOf(row);
  const day = dateToDay(row.day);
  const open = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      kind: "practice",
      startedAt: { gte: saDayStart(day), lt: saDayStart(addDays(day, 1)) },
      completedAt: null,
      topicId: { in: steps.map((s) => s.topic.id) },
    },
    orderBy: { startedAt: "desc" },
    select: {
      id: true,
      topicId: true,
      plan: true,
      activity: true,
      _count: { select: { attempts: true } },
    },
  });
  // Which activity ticked each step (Stage 34: a Remember step may be a memory challenge).
  const doneBy = steps.map((s) => s.doneBy).filter((x): x is string => !!x && x !== "book");
  const ticked = new Map(
    (
      await db.practiceSession.findMany({
        where: { id: { in: doneBy }, learnerProfileId: learnerId },
        select: { id: true, activity: true },
      })
    ).map((x) => [x.id, x.activity]),
  );
  // Any step on a topic not yet approved (draft or in review): the screen shows the prototype banner.
  const draftTopics = await db.topic.count({
    where: { id: { in: steps.map((s) => s.topic.id) }, status: { not: "approved" } },
  });
  return {
    id: row.id,
    day,
    showsDraft: draftTopics > 0,
    done: row.completedAt !== null,
    minutes: steps.reduce((s, x) => s + x.minutes, 0),
    steps: steps.map((s, index) => {
      const started = ROUND_KINDS.includes(s.kind)
        ? open.find(
            (o) =>
              o.topicId === s.topic.id &&
              roundForStep(o, s.topic.id) &&
              roundSize(o.plan) >= (s.size ?? 0),
          )
        : undefined;
      return {
        index,
        kind: s.kind,
        topic: s.topic,
        size: s.size,
        minutes: s.minutes,
        reason: s.reason,
        done: s.doneBy !== null,
        /** The activity that did the step ("round" unless a challenge did it). */
        activity: (s.doneBy && ticked.get(s.doneBy)) || "round",
        canSwap: !s.doneBy && s.kind !== "get_ready" && s.swaps < MAX_SWAPS,
        /** "Carry on (3 of 5)": answers given in the unfinished round of this step. */
        progress: !s.doneBy && started ? { answered: started._count.attempts } : null,
      };
    }),
  };
}

/**
 * Did this finished round tick a step of today's mission? (Ticks first; never makes a mission.)
 * For the "Back to my adventure" button at the end of a round.
 */
export async function roundInMission(
  db: Db,
  learnerId: string,
  sessionId: string,
  now = new Date(),
) {
  if (!(await missionsOn(db, learnerId))) return false;
  const row = await ownTodaysRow(db, learnerId, now);
  if (!row) return false;
  const ticked = await tick(db, learnerId, row, now);
  return stepsOf(ticked).some((s) => s.doneBy === sessionId);
}

export type Reaction = "finished" | "better" | "level_up" | "tricky";

/**
 * The animal's short line after a step, from what actually happened in that round: moved up a
 * level, did better than last time on this topic, found it hard (fewer than half right), or
 * just finished. Null unless it is this child's own round that ticked a step today.
 */
export async function stepReaction(
  db: Db,
  learnerId: string,
  sessionId: unknown,
  now = new Date(),
): Promise<Reaction | null> {
  const id = z.uuid().safeParse(sessionId);
  if (!id.success) return null;
  const row = await ownTodaysRow(db, learnerId, now);
  if (!row || !stepsOf(row).some((s) => s.doneBy === id.data)) return null;
  const s = await db.practiceSession.findFirst({
    where: { id: id.data, learnerProfileId: learnerId, completedAt: { not: null } },
    select: {
      topicId: true,
      kind: true,
      startedAt: true,
      plan: true,
      questionCount: true,
      correctCount: true,
    },
  });
  if (!s) return null;
  if (s.kind !== "practice" || s.questionCount === 0) return "finished";
  const improved = (s.plan as { improvedObjectiveIds?: unknown[] }).improvedObjectiveIds ?? [];
  if (improved.length > 0) return "level_up";
  const share = s.correctCount / s.questionCount;
  const before = await db.practiceSession.findFirst({
    where: {
      learnerProfileId: learnerId,
      topicId: s.topicId,
      kind: "practice",
      completedAt: { not: null },
      startedAt: { lt: s.startedAt },
      questionCount: { gt: 0 },
    },
    orderBy: { startedAt: "desc" },
    select: { questionCount: true, correctCount: true },
  });
  if (before && share > before.correctCount / before.questionCount) return "better";
  if (share < 0.5) return "tricky";
  return "finished";
}

/** The child's own mission for today (no new one is made). */
async function ownTodaysRow(db: Db, learnerId: string, now: Date) {
  return db.dailyMission.findUnique({
    where: {
      learnerProfileId_day: { learnerProfileId: learnerId, day: dayToDate(todayInSA(now)) },
    },
  });
}

export type StepStart =
  | { ok: true; to: "session"; sessionId: string }
  | { ok: true; to: "topic"; topicId: string }
  | { ok: true; to: "study" }
  | { ok: false };

/**
 * Open a step: a round carries on where the child stopped (the newest unfinished round of that
 * size on the topic today), or a new one starts; Fix a mix-up opens the topic's check-up steps;
 * school-book revision opens "Today's session".
 */
export async function startStep(
  db: Db,
  learner: Learner,
  index: unknown,
  opts: Opts & { rng?: () => number },
): Promise<StepStart> {
  const i = StepIndexSchema.safeParse(index);
  const now = opts.now ?? new Date();
  if (!i.success || !(await missionsOn(db, learner.id))) return { ok: false };
  const row = await ownTodaysRow(db, learner.id, now);
  const step = row ? stepsOf(row)[i.data] : undefined;
  if (!row || !step) return { ok: false };
  if (step.kind === "fix") return { ok: true, to: "topic", topicId: step.topic.id };
  if (step.kind === "book") return { ok: true, to: "study" };
  const day = dateToDay(row.day);
  const open = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learner.id,
      kind: "practice",
      topicId: step.topic.id,
      startedAt: { gte: saDayStart(day), lt: saDayStart(addDays(day, 1)) },
      completedAt: null,
    },
    orderBy: { startedAt: "desc" },
    select: { id: true, plan: true, activity: true },
  });
  const carryOn = open.find(
    (o) => roundForStep(o, step.topic.id) && roundSize(o.plan) >= (step.size ?? RULES.roundSize),
  );
  if (carryOn) return { ok: true, to: "session", sessionId: carryOn.id };
  const size = (step.size ?? RULES.roundSize) as RoundSize;
  // Today's mission was made for the subjects the child took this morning. If a parent has changed
  // the languages or art subjects since, a step already promised still opens; tomorrow's is new.
  const asThisMorning = {
    id: learner.id,
    gradeNumber: learner.gradeNumber,
    language: learner.language,
  };
  // Stage 34: Remember on a topic last practised a week or more ago is a memory challenge.
  const memory =
    step.kind === "remember" && (await dueForMemory(db, learner.id, step.topic.id, now))
      ? await startMemory(
          db,
          learner,
          { topicId: step.topic.id, size },
          { allowDraftContent: opts.allowDraftContent, rng: opts.rng, now },
        )
      : null;
  const sessionId =
    memory ??
    (await startPractice(db, asThisMorning, step.topic.id, {
      allowDraftContent: opts.allowDraftContent,
      rng: opts.rng,
      now,
      size,
    }));
  return sessionId ? { ok: true, to: "session", sessionId } : { ok: false };
}

/** "Something else": swap a step that is not done for another choice (at most 2 per step). */
export async function swapStep(db: Db, learner: Learner, index: unknown, opts: Opts) {
  const i = StepIndexSchema.safeParse(index);
  const now = opts.now ?? new Date();
  if (!i.success || !(await missionsOn(db, learner.id))) return false;
  const row = await ownTodaysRow(db, learner.id, now);
  if (!row || row.completedAt) return false;
  const steps = stepsOf(row);
  const step = steps[i.data];
  if (!step || step.doneBy || step.kind === "get_ready" || step.swaps >= MAX_SWAPS) return false;
  const facts = await missionFacts(db, learner, { ...opts, now });
  let swapped = false;
  await changeSteps(db, row.id, (current) => {
    // Only if the step is still the one the child saw (a double tap swaps once).
    const same = current[i.data];
    if (!same || same.topic.id !== step.topic.id || same.swaps !== step.swaps || same.doneBy)
      return null;
    const exclude = new Set([...current.map((s) => s.topic.id), ...same.swappedAway]);
    const choice = swapChoice(facts, same, exclude);
    if (!choice) return null;
    current[i.data] = {
      ...choice,
      swaps: same.swaps + 1,
      swappedAway: [...same.swappedAway, same.topic.id],
      doneBy: null,
    };
    swapped = true;
    return current;
  });
  return swapped;
}

/** "I did it" for a school-book revision step. */
export async function markBookStepDone(db: Db, learner: Learner, index: unknown, opts: Opts) {
  const i = StepIndexSchema.safeParse(index);
  const now = opts.now ?? new Date();
  if (!i.success || !(await missionsOn(db, learner.id))) return false;
  const row = await ownTodaysRow(db, learner.id, now);
  const step = row ? stepsOf(row)[i.data] : undefined;
  if (!row || step?.kind !== "book") return false;
  await db.studyDay.upsert({
    where: {
      learnerProfileId_day_change: { learnerProfileId: learner.id, day: row.day, change: "done" },
    },
    create: { learnerProfileId: learner.id, day: row.day, change: "done", createdAt: now },
    update: {},
  });
  await tick(db, learner.id, row, now);
  return true;
}

/**
 * The end-of-adventure screen: the steps done, the topics practised, the XP from the mission's
 * rounds and the bonus, and topics that moved up a level. Only positive things. Null until the
 * mission is finished.
 */
export async function missionEnd(db: Db, learner: Learner, opts: Opts) {
  const now = opts.now ?? new Date();
  const row = await ownTodaysRow(db, learner.id, now);
  if (!row?.completedAt) return null;
  const steps = stepsOf(row);
  const sessionIds = steps.map((s) => s.doneBy).filter((x): x is string => !!x && x !== "book");
  const [xp, sessions] = await Promise.all([
    db.xpLedger.findMany({
      where: {
        learnerProfileId: learner.id,
        OR: [{ practiceSessionId: { in: sessionIds } }, { dailyMissionId: row.id }],
      },
      select: { amount: true, dailyMissionId: true },
    }),
    db.practiceSession.findMany({
      where: { id: { in: sessionIds }, learnerProfileId: learner.id },
      select: { topicId: true, plan: true },
    }),
  ]);
  const bonus = xp.filter((x) => x.dailyMissionId).reduce((s, x) => s + x.amount, 0);
  const steps_ = steps.map((s) => ({ kind: s.kind, topic: s.topic }));
  const titles = new Map(steps.map((s) => [s.topic.id, s.topic.title]));
  const levelUps = [
    ...new Set(
      sessions
        .filter(
          (s) =>
            ((s.plan as { improvedObjectiveIds?: string[] }).improvedObjectiveIds ?? []).length > 0,
        )
        .map((s) => s.topicId),
    ),
  ].map((id) => ({ topicId: id, title: titles.get(id) ?? "" }));
  return {
    steps: steps_,
    topics: [...new Map(steps.map((s) => [s.topic.id, s.topic])).values()],
    xp: xp.filter((x) => !x.dailyMissionId).reduce((s, x) => s + x.amount, 0),
    bonus,
    /** The daily XP limit was reached: the kind message instead of a missing bonus. */
    reachedDailyCap: bonus < XP_MISSION_BONUS,
    levelUps,
  };
}

// ─── For the parent (always the parent's own child) ───

/** The switch: daily missions on or off for one child. Nothing else changes. */
export async function setMissionsOn(db: Db, parentId: string, childId: string, on: boolean) {
  const child = await getChild(db, parentId, childId);
  await db.learnerProfile.update({
    where: { id: child.id },
    data: { missionsOn: z.boolean().parse(on) },
  });
}

/**
 * The parent's view: the switch, the last 14 days (offered, steps done, finished) and today's
 * steps with the reason for each, with English topic names.
 */
export async function missionsForParent(
  db: Db,
  parentId: string,
  childId: string,
  opts: { now?: Date } = {},
) {
  const child = await getChild(db, parentId, childId);
  const today = todayInSA(opts.now);
  const [on, rows] = await Promise.all([
    missionsOn(db, child.id),
    db.dailyMission.findMany({
      where: {
        learnerProfileId: child.id,
        day: { gte: dayToDate(addDays(today, 1 - HISTORY_DAYS)), lte: dayToDate(today) },
      },
      orderBy: { day: "desc" },
    }),
  ]);
  const todayRow = rows.find((r) => dateToDay(r.day) === today);
  const todaySteps = todayRow ? stepsOf(todayRow) : [];
  const english = new Map(
    (
      await db.topic.findMany({
        where: { id: { in: todaySteps.map((s) => s.topic.id) } },
        select: { id: true, title: true },
      })
    ).map((t) => [t.id, t.title]),
  );
  return {
    child,
    missionsOn: on,
    days: rows.map((r) => {
      const steps = stepsOf(r);
      return {
        day: dateToDay(r.day),
        steps: steps.length,
        done: steps.filter((s) => s.doneBy).length,
        finished: r.completedAt !== null,
      };
    }),
    today: todaySteps.map((s) => ({
      kind: s.kind,
      topic: { ...s.topic, title: english.get(s.topic.id) ?? s.topic.title },
      size: s.size,
      minutes: s.minutes,
      reason: s.reason,
      balance: s.balance ?? false,
      done: s.doneBy !== null,
    })),
  };
}
