/**
 * Study plans (Stage 31c): reads what the planner needs from the database and stores the few
 * things a family chooses. The plan itself is never stored; it is worked out each time from the
 * calendar, the study times, the child's progress and the parent's changes, so it adjusts after
 * every session and every missed day by itself.
 *
 * Parent functions take the signed-in parent's ID and only reach that parent's own children
 * (getChild throws ChildNotFoundError otherwise). Child functions take the logged-in child's ID.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { notCountedInTests, progressForReady } from "@/exams/ready-evidence";
import { heldTopics } from "@/learning/planner/test-holds";
import { tutorStepInTopic } from "@/learning/tutor";
import { brainStudyNeed } from "@/practice/brain-states";
import { topicsWithPracticeQuestions } from "@/practice/session";
import {
  REPEAT_KINDS,
  addDays,
  childCalendar,
  dateToDay,
  dayToDate,
  saDayStart,
  todayInSA,
} from "./calendar";
import { getConfig } from "./config";
import { activeDayKind, isHoliday, type DayKindOf } from "./day-kind";
import { getChild } from "./learners";
import {
  DEFAULT_AVAILABILITY,
  SESSION_MINUTES,
  makePlan,
  roundsFor,
  type Availability,
  type Evidence,
  type PlanDay,
  type PlanTest,
  type PlanTopic,
} from "./study-plan";

type Learner = {
  id: string;
  gradeNumber: number;
  language: string;
  homeLanguage: string;
  artForms: string[];
};

export const AvailabilitySchema = z.object({
  weekdays: z
    .array(z.coerce.number().int().min(1).max(7))
    .min(1, { error: "Please choose at least one day." })
    .max(7)
    .transform((d) => [...new Set(d)].sort()),
  minutes: z.coerce.number().refine((m) => (SESSION_MINUTES as readonly number[]).includes(m), {
    error: "Please choose a session length.",
  }),
  busyDaysOff: z.boolean(),
});

const DayInput = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export async function availabilityFor(
  db: Db,
  learnerId: string,
): Promise<Availability & { set: boolean }> {
  const row = await db.studyAvailability.findUnique({ where: { learnerProfileId: learnerId } });
  return row
    ? { weekdays: row.weekdays, minutes: row.minutes, busyDaysOff: row.busyDaysOff, set: true }
    : { ...DEFAULT_AVAILABILITY, set: false };
}

// ─── Parent changes (scoped to the parent's own children) ───

export async function saveAvailability(
  db: Db,
  parentId: string,
  childId: string,
  input: z.input<typeof AvailabilitySchema>,
) {
  const child = await getChild(db, parentId, childId);
  const v = AvailabilitySchema.parse(input);
  await db.studyAvailability.upsert({
    where: { learnerProfileId: child.id },
    create: { learnerProfileId: child.id, ...v },
    update: v,
  });
}

/** Skip a study day, or undo the skip. Adding an extra day removes a skip, and the other way. */
export async function setStudyDay(
  db: Db,
  parentId: string,
  childId: string,
  day: string,
  change: "skip" | "extra",
  on: boolean,
  now = new Date(),
) {
  const child = await getChild(db, parentId, childId);
  const today = todayInSA(now);
  if (!DayInput.safeParse(day).success || dateToDay(dayToDate(day)) !== day) return false;
  if (day < today || day > addDays(today, 366)) return false;
  const key = { learnerProfileId: child.id, day: dayToDate(day) };
  if (on) {
    await db.$transaction([
      db.studyDay.deleteMany({ where: { ...key, change: change === "skip" ? "extra" : "skip" } }),
      db.studyDay.upsert({
        where: { learnerProfileId_day_change: { ...key, change } },
        create: { ...key, change },
        update: {},
      }),
    ]);
  } else {
    await db.studyDay.deleteMany({ where: { ...key, change } });
  }
  return true;
}

// ─── The plan ───

/** `dayKindOf`: holidays are not switched on yet (day-kind.ts); tests pass the verified dates. */
export type PlanOpts = {
  allowDraftContent: boolean;
  now?: Date;
  dayKindOf?: DayKindOf;
  /** For the parent's own view only: names in the parent's language (English when not given). */
  language?: "en" | "af";
};

/** Worked out for one child, with names in the parent's language (parent) or the child's language (child). */
export async function planFor(db: Db, learner: Learner, opts: PlanOpts & { forParent: boolean }) {
  const today = todayInSA(opts.now);
  const options = {
    ...learnerOptions(learner, opts.allowDraftContent),
    ...(opts.forParent ? { language: opts.language ?? "en" } : {}),
  };
  const availability = await availabilityFor(db, learner.id);
  const events = await db.calendarEvent.findMany({
    where: {
      learnerProfileId: learner.id,
      kind: { in: ["test", "exam"] },
      date: { gte: dayToDate(today) },
      topics: { some: {} },
    },
    select: {
      id: true,
      kind: true,
      title: true,
      date: true,
      subject: { select: { code: true } },
      topics: { select: { topicId: true } },
    },
    orderBy: { date: "asc" },
    take: 20,
  });
  let showsDraft = false;
  const tests: PlanTest[] = [];
  const evidence = await evidenceFor(
    db,
    learner.id,
    events.flatMap((e) => e.topics.map((t) => t.topicId)),
  );
  // LE5.09: where the Brain knows the topic (Grade 6 fractions), it says how much time the topic
  // needs, so the plan and My Progress never disagree. Other topics stay as they are.
  const brainKnows = new Set<string>();
  if (getConfig().intelligentHome) {
    const need = await brainStudyNeed(
      db,
      learner,
      [...new Set(events.flatMap((e) => e.topics.map((t) => t.topicId)))],
      opts,
    );
    for (const [topicId, n] of need) {
      brainKnows.add(topicId);
      evidence.set(topicId, {
        evidence: n.evidence,
        lastPractised: n.lastPractised ? todayInSA(n.lastPractised) : null,
      });
    }
  }
  const checks = await checkResults(
    db,
    learner.id,
    events.map((e) => e.id),
  );
  // One grouped query for every topic of every test, instead of one whole question bank per
  // topic (Phase 0).
  const practiseable = await topicsWithPracticeQuestions(
    db,
    learner,
    events.flatMap((e) => e.topics.map((t) => t.topicId)),
    opts.allowDraftContent,
  );
  // One Brain for every surface (#38, LE5.25): with the intelligent homepage switch on, the plan
  // leaves out a topic the Brain holds, exactly as the board and the practice tests do.
  const held = getConfig().intelligentHome
    ? await heldTopics(
        events.flatMap((e) => e.topics.map((t) => t.topicId)),
        (topicId, pausedOut) =>
          tutorStepInTopic(db, learner, topicId, {
            allowDraftContent: opts.allowDraftContent,
            now: opts.now,
            pausedOut,
          }),
      )
    : new Set<string>();
  for (const e of events) {
    const topics: PlanTopic[] = [];
    let subjectName = e.subject?.code ?? "";
    for (const { topicId } of e.topics) {
      // Only topics the child can still see (a retired or hidden topic drops out).
      const topic = await topicForLearner(db, topicId, options);
      if (!topic) continue;
      showsDraft ||= topic.showsDraft;
      subjectName = topic.subject.name;
      topics.push({
        id: topicId,
        title: topic.title,
        practise: practiseable.has(topicId),
        ...(evidence.get(topicId) ?? { evidence: "new", lastPractised: null }),
        ...(checks.get(e.id)?.has(topicId) && { checkLow: true }),
        ...(held.has(topicId) && { held: true }),
        ...(brainKnows.has(topicId) && { brain: true }),
      });
    }
    tests.push({
      eventId: e.id,
      title: e.title,
      kind: e.kind as "test" | "exam",
      day: dateToDay(e.date),
      subject: { code: e.subject?.code ?? "", name: subjectName },
      topics,
    });
  }
  const last = tests.length > 0 ? tests[tests.length - 1].day : today;
  const [occurrences, changes] = await Promise.all([
    childCalendar(db, learner.id, today, last),
    db.studyDay.findMany({
      where: { learnerProfileId: learner.id, day: { gte: dayToDate(today) } },
      select: { day: true, change: true },
    }),
  ]);
  const busyDays = new Set(
    occurrences.filter((o) => REPEAT_KINDS.includes(o.kind)).map((o) => o.day),
  );
  const daysWith = (c: string) =>
    new Set(changes.filter((x) => x.change === c).map((x) => dateToDay(x.day)));
  const dayKindOf = opts.dayKindOf ?? activeDayKind;
  const holidays = new Set<string>();
  for (let d = today; d <= last; d = addDays(d, 1)) if (isHoliday(dayKindOf(d))) holidays.add(d);
  const plan = makePlan({
    today,
    tests,
    availability,
    busyDays,
    holidays,
    skipped: daysWith("skip"),
    extra: daysWith("extra"),
  });
  return {
    today,
    availability,
    plan,
    tests,
    skipped: [...daysWith("skip")].sort(),
    extra: [...daysWith("extra")].sort(),
    busyDays,
    holidays,
    showsDraft,
    rounds: roundsFor(availability.minutes),
  };
}

/** A topic went poorly in a "Where are we?" check: under half its marks, with at least 2. */
export const CHECK_LOW = { minMarks: 2, share: 0.5 } as const;

/**
 * Stage 47: for each test, the topics that went poorly in its latest finished "Where are we?"
 * check. Used only to share out the study days; never shown as a judgement of the child.
 */
async function checkResults(db: Db, learnerId: string, eventIds: string[]) {
  const out = new Map<string, Set<string>>();
  if (eventIds.length === 0) return out;
  const tests = await db.practiceTest.findMany({
    where: {
      learnerProfileId: learnerId,
      calendarEventId: { in: eventIds },
      kind: "check",
      completedAt: { not: null },
    },
    orderBy: { completedAt: "desc" },
    select: {
      id: true,
      calendarEventId: true,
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
  const repeated = await notCountedInTests(
    db,
    learnerId,
    tests.map((t) => t.id),
  );
  for (const t of tests) {
    if (!t.calendarEventId || out.has(t.calendarEventId)) continue; // the latest only
    const byTopic = new Map<string, { got: number; of: number }>();
    for (const a of t.answers) {
      if (a.markedBy === "waiting" || repeated.get(t.id)!.has(a.questionIndex)) continue;
      const m = byTopic.get(a.topicId) ?? { got: 0, of: 0 };
      m.got += a.marksAwarded ?? 0;
      m.of += a.marks;
      byTopic.set(a.topicId, m);
    }
    out.set(
      t.calendarEventId,
      new Set(
        [...byTopic]
          .filter(([, m]) => m.of >= CHECK_LOW.minMarks && m.got / m.of < CHECK_LOW.share)
          .map(([id]) => id),
      ),
    );
  }
  return out;
}

/** How sure we are about each topic, from the existing cautious progress rules (mastery). */
async function evidenceFor(db: Db, learnerId: string, topicIds: string[]) {
  // Which answers count: question 361, src/exams/ready-evidence.ts.
  const rows = await progressForReady(db, learnerId, topicIds);
  const out = new Map<string, { evidence: Evidence; lastPractised: string | null }>();
  for (const id of new Set(topicIds)) {
    const mine = rows.filter(
      (r) => r.topicId === id && (r.level !== "not_started" || r.needsPractice),
    );
    if (mine.length === 0) continue;
    const last = mine
      .map((r) => r.lastPractisedAt)
      .filter((d): d is Date => d !== null)
      .sort((a, b) => b.getTime() - a.getTime())[0];
    out.set(id, {
      // needsPractice needs several answers, with wrong ones in at least two sessions.
      evidence: mine.some((r) => r.needsPractice)
        ? "difficult"
        : mine.every((r) => r.level === "strong")
          ? "strong"
          : "in_progress",
      lastPractised: last ? todayInSA(last) : null,
    });
  }
  return out;
}

/** Start of a South African day as a moment in time (South Africa has no summer time). */

/** Today's session for a child: what to do, and how much is done. */
export async function todaysSession(db: Db, learner: Learner, opts: PlanOpts) {
  const data = await planFor(db, learner, { ...opts, forParent: false });
  const day = data.plan.find((d) => d.day === data.today);
  if (!day) return { ...data, session: null };
  const testTopics = data.tests.find((t) => t.eventId === day.test.eventId)!.topics;
  // Rounds done today on any topic of this test (the plan may move topics after a session).
  const roundsDone = await db.practiceSession.count({
    where: {
      learnerProfileId: learner.id,
      kind: "practice",
      // Ordinary rounds only: Stage 34 challenges are the child's own extra choice.
      activity: "round",
      completedAt: { gte: saDayStart(data.today), lt: saDayStart(addDays(data.today, 1)) },
      topicId: { in: testTopics.map((t) => t.id) },
    },
  });
  const bookOnly = day.kind !== "test_day" && day.topics.every((t) => !t.practise);
  const bookDone =
    bookOnly &&
    (await db.studyDay.count({
      where: { learnerProfileId: learner.id, day: dayToDate(data.today), change: "done" },
    })) > 0;
  const done = day.kind === "test_day" ? false : bookOnly ? bookDone : roundsDone >= data.rounds;
  return { ...data, session: { ...day, roundsDone, bookOnly, done } satisfies SessionView };
}
export type SessionView = PlanDay & { roundsDone: number; bookOnly: boolean; done: boolean };

/** The child taps "I did it" on a day with only school-book revision. Today only. */
export async function markBookDayDone(db: Db, learner: Learner, opts: PlanOpts) {
  const { session, today } = await todaysSession(db, learner, opts);
  if (!session?.bookOnly) return false;
  await db.studyDay.upsert({
    where: {
      learnerProfileId_day_change: {
        learnerProfileId: learner.id,
        day: dayToDate(today),
        change: "done",
      },
    },
    create: { learnerProfileId: learner.id, day: dayToDate(today), change: "done" },
    update: {},
  });
  return true;
}

/** The parent's view of one child's plan. */
export async function studyPlanForParent(
  db: Db,
  parentId: string,
  childId: string,
  opts: PlanOpts,
) {
  const child = await getChild(db, parentId, childId);
  return { child, ...(await planFor(db, child, { ...opts, forParent: true })) };
}
