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
  timeInSA,
  todayInSA,
} from "./calendar";
import { getConfig } from "./config";
import { activeDayKind, isHoliday, type DayKindOf } from "./day-kind";
import { getChild } from "./learners";
import {
  DEFAULT_AVAILABILITY,
  PLAN_DAYS,
  SESSION_MINUTES,
  isOptional,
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
  const examWeeks = getConfig().intelligentHome;
  const plan = makePlan({
    today,
    tests: examWeeks ? await withWorkDone(db, learner.id, tests, today) : tests,
    examWeeks,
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

/** Sittings that are a practice round of the study plan (see todaysSession). */
const rounds = (intelligentHome: boolean) =>
  intelligentHome
    ? {
        OR: [
          { kind: "practice" as const, activity: "round" as const },
          { kind: { notIn: ["practice" as const, "lesson" as const] } },
        ],
      }
    : { kind: "practice" as const, activity: "round" as const };

/** Each paper with the days before today on which the child finished work on it (study-plan.ts). */
async function withWorkDone(db: Db, learnerId: string, tests: PlanTest[], today: string) {
  // One paper shares its days with no other: nothing to weigh.
  if (tests.length < 2) return tests;
  const completedAt = {
    gte: saDayStart(addDays(tests[0].day, -PLAN_DAYS)),
    lt: saDayStart(today),
  };
  const topicId = { in: tests.flatMap((t) => t.topics.map((x) => x.id)) };
  const [sittings, answers] = await Promise.all([
    db.practiceSession.findMany({
      where: { learnerProfileId: learnerId, ...rounds(true), completedAt, topicId },
      select: { topicId: true, completedAt: true },
    }),
    db.practiceTestAnswer.findMany({
      where: { topicId, practiceTest: { learnerProfileId: learnerId, completedAt } },
      select: { topicId: true, practiceTest: { select: { completedAt: true } } },
    }),
  ]);
  const work = [
    ...sittings,
    ...answers.map((a) => ({ topicId: a.topicId, completedAt: a.practiceTest.completedAt })),
  ].map((w) => ({ topicId: w.topicId, day: todayInSA(w.completedAt!) }));
  return tests.map((t) => {
    const from = addDays(t.day, -PLAN_DAYS);
    const days = new Set(
      work.flatMap((w) =>
        w.day >= from && t.topics.some((x) => x.id === w.topicId) ? [w.day] : [],
      ),
    );
    return { ...t, had: { days: days.size, last: [...days].sort().at(-1) ?? "" } };
  });
}

/** A topic went poorly in a "Where are we?" check: under half its marks, with at least 2. */
export const CHECK_LOW = { minMarks: 2, share: 0.5 } as const;

/**
 * Stage 47: for each test, the topics that went poorly in its latest finished "Where are we?"
 * check or, in exam weeks (#176), its latest finished practice test, whichever was last. Used only to share out the study days; never shown as a judgement of the child.
 */
async function checkResults(db: Db, learnerId: string, eventIds: string[]) {
  const out = new Map<string, Set<string>>();
  if (eventIds.length === 0) return out;
  const tests = await db.practiceTest.findMany({
    where: {
      learnerProfileId: learnerId,
      calendarEventId: { in: eventIds },
      ...(!getConfig().intelligentHome && { kind: "check" as const }),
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

/** Today's session for a child: what to do, and how much is done. */
export async function todaysSession(db: Db, learner: Learner, opts: PlanOpts) {
  const data = await planFor(db, learner, { ...opts, forParent: false });
  const todays = data.plan.filter((d) => d.day === data.today);
  const papers = todays.filter((d) => d.kind === "test_day");
  // A paper that is over is no longer the day's card (#176). Without an end time its card stays,
  // with no warm-up in the afternoon.
  const written =
    papers.length > 0 && getConfig().intelligentHome
      ? await papersWritten(db, learner.id, papers, opts.now)
      : { over: new Set<string>(), unsure: new Set<string>() };
  const planned = todays
    .filter((d) => d.kind !== "test_day" || !written.over.has(d.test.eventId))
    .map((d) =>
      d.kind === "test_day" && written.unsure.has(d.test.eventId) ? { ...d, topics: [] } : d,
    );
  if (planned.length === 0) return { ...data, session: null };
  // Ordinary rounds only: Stage 34 challenges are the child's own extra choice. Where a study card
  // opens the Brain's own step (#176), that sitting is the round, so the work is never doubled.
  const finished = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learner.id,
      ...rounds(getConfig().intelligentHome),
      completedAt: { gte: saDayStart(data.today), lt: saDayStart(addDays(data.today, 1)) },
    },
    select: { topicId: true },
  });
  // Rounds done today on any topic of this test (the plan may move topics after a session).
  const doneFor = (d: PlanDay) => {
    const topics = data.tests.find((t) => t.eventId === d.test.eventId)!.topics;
    return finished.filter((r) => topics.some((t) => t.id === r.topicId)).length;
  };
  const isBook = (d: PlanDay) => !isOptional(d) && d.topics.every((t) => !t.practise);
  const next = planned.find((d) => d.kind === "next_paper");
  if (next && papers.length > 0) {
    // The next paper's one round counts inside the day's own minutes, with everything else done.
    const used = await doneToday(db, learner.id, data.today);
    const open = used < data.rounds && doneFor(next) === 0;
    const paper = planned.find((d) => d.kind === "test_day");
    const view = { roundsDone: 0, bookOnly: false };
    return paper
      ? {
          ...data,
          session: {
            ...paper,
            ...view,
            done: false,
            // No minutes left today: no more rounds, not for this paper either.
            ...(used >= data.rounds && { topics: [] }),
            also: open ? next : null,
          } satisfies SessionView,
        }
      : {
          ...data,
          rounds: 1,
          session: { ...next, ...view, done: !open, also: null } satisfies SessionView,
        };
  }
  const day = planned[0];
  const second = planned.find((d) => d !== day && d.rounds !== undefined);
  if (second && day.rounds !== undefined) {
    // Two papers share the session: each its own round, one that is only in the book apart.
    const toDo = [day, second].filter((d) => !isBook(d));
    if (toDo.length > 0) {
      const rounds = toDo.reduce((s, d) => s + d.rounds!, 0);
      const roundsDone = toDo.reduce((s, d) => s + Math.min(d.rounds!, doneFor(d)), 0);
      return {
        ...data,
        rounds,
        session: {
          ...day,
          roundsDone,
          bookOnly: false,
          done: roundsDone >= rounds,
          also: second,
        } satisfies SessionView,
      };
    }
  }
  const roundsDone = doneFor(day);
  const bookOnly = isBook(day) && (!second || isBook(second));
  const bookDone =
    bookOnly &&
    (await db.studyDay.count({
      where: { learnerProfileId: learner.id, day: dayToDate(data.today), change: "done" },
    })) > 0;
  const done = day.kind === "test_day" ? false : bookOnly ? bookDone : roundsDone >= data.rounds;
  return {
    ...data,
    session: { ...day, roundsDone, bookOnly, done, also: second ?? null } satisfies SessionView,
  };
}
export type SessionView = PlanDay & {
  roundsDone: number;
  bookOnly: boolean;
  done: boolean;
  /** Close papers: the other one that shares today's session, or one optional look at the next. */
  also: PlanDay | null;
};

/** The topics today's session shows to practise, each with its subject. */
export const sessionTopics = (s: SessionView) =>
  [{ ...s, topics: s.kind === "test_day" ? s.topics.slice(0, 1) : s.topics }, s.also].flatMap((d) =>
    (d?.topics ?? [])
      .filter((t) => t.practise)
      .map((t) => ({ id: t.id, subjectCode: d!.test.subject.code })),
  );

/** Every sitting finished today, of any kind: practice, a check, a lesson step, a practice test. */
async function doneToday(db: Db, learnerId: string, today: string) {
  const completedAt = { gte: saDayStart(today), lt: saDayStart(addDays(today, 1)) };
  const where = { learnerProfileId: learnerId, completedAt };
  const [sittings, tests] = await Promise.all([
    db.practiceSession.count({ where }),
    db.practiceTest.count({ where }),
  ]);
  return sittings + tests;
}

/**
 * From now on a paper without an end time is no longer prepared for. That is only what we suggest:
 * whether it was written we do not know, so nothing says it was.
 */
export const PREPARE_UNTIL = "14:00";

/** Which of today's papers are over by the end time on the calendar, and which may still be on. */
async function papersWritten(db: Db, learnerId: string, papers: PlanDay[], now?: Date) {
  const rows = await db.calendarEvent.findMany({
    where: { learnerProfileId: learnerId, id: { in: papers.map((p) => p.test.eventId) } },
    select: { id: true, endTime: true },
  });
  const time = timeInSA(now ?? new Date());
  const ids = (xs: typeof rows) => new Set(xs.map((r) => r.id));
  return {
    over: ids(rows.filter((r) => r.endTime !== null && time >= r.endTime)),
    unsure: ids(rows.filter((r) => r.endTime === null && time >= PREPARE_UNTIL)),
  };
}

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
