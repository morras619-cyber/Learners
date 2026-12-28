/**
 * The parent dashboard: what each child has been doing and how they are getting on.
 *
 * Every function takes the signed-in parent's id and only ever looks at that parent's own
 * children (through guardian_links). Asking about any other child gives ChildNotFoundError.
 *
 * Wording is deliberately gentle: topics get "Getting started", "Building confidence" or
 * "Strong", never a percentage. A topic is only suggested for practice when the cautious
 * mastery rule (src/practice/mastery.ts) has flagged it: several answers over 2+ sessions.
 */
import { masteryStars } from "@/practice/activities";
import type { Db } from "@/db/client";
import { namesForParent } from "@/curriculum/browse";
import { getConfig } from "@/lib/config";
import { getChild } from "@/lib/learners";
import {
  countedDifferently,
  evidenceOf,
  progressFromOwnWork,
  type EvidenceReader,
} from "@/evidence/child";
import { isOwn } from "@/evidence/classes";
import { tally } from "./day-work";
import { LEVEL_LABELS, type MasteryResult } from "@/practice/mastery";
import { closedByApp, type SittingPlan } from "@/learning/engine/own-work";
import { journeyTaught } from "@/learning/fractions-brain";

type Level = MasteryResult["level"];

/** One answer counts for at most 3 minutes, so a phone left lying on a question does not add hours. */
export const MAX_COUNTED_MS_PER_ANSWER = 3 * 60_000;
export const RECENT_ACTIVITY_COUNT = 10;

const SA_OFFSET_MS = 2 * 3600_000; // South Africa is UTC+2 all year (no daylight saving)
const DAY_MS = 24 * 3600_000;

/** Monday 00:00 South African time of the week containing `now`. */
export function startOfSaWeek(now: Date): Date {
  const local = now.getTime() + SA_OFFSET_MS;
  const dayStart = Math.floor(local / DAY_MS) * DAY_MS;
  const daysSinceMonday = (new Date(dayStart).getUTCDay() + 6) % 7;
  return new Date(dayStart - daysSinceMonday * DAY_MS - SA_OFFSET_MS);
}

const countedMs = (ms: number | null) => Math.min(ms ?? 0, MAX_COUNTED_MS_PER_ANSWER);

/** Whole minutes, rounded; any practice at all counts as at least 1 minute. */
export const toMinutes = (ms: number) => (ms <= 0 ? 0 : Math.max(1, Math.round(ms / 60_000)));

/**
 * A topic's label from its objectives' levels. Cautious: the topic only gets a label once
 * ALL the objectives the child has practised reach it ("lowest wins").
 */
export function topicLevel(levels: Level[]): Level {
  const practised = levels.filter((l) => l !== "not_started");
  if (practised.length === 0) return "not_started";
  const order: Level[] = ["getting_started", "building_confidence", "strong"];
  return order[Math.min(...practised.map((l) => order.indexOf(l)))];
}

type Activity = {
  sessions: number;
  timeMs: number;
  topicIds: Set<string>;
};

async function activitySince(db: Db, childId: string, since: Date, until?: Date) {
  const attempts = await db.attempt.findMany({
    where: { learnerProfileId: childId, answeredAt: { gte: since, ...(until && { lt: until }) } },
    select: {
      practiceSessionId: true,
      timeTakenMs: true,
      practiceSession: { select: { topicId: true } },
    },
  });
  const a: Activity = { sessions: 0, timeMs: 0, topicIds: new Set() };
  const sessions = new Set<string>();
  for (const x of attempts) {
    sessions.add(x.practiceSessionId);
    a.timeMs += countedMs(x.timeTakenMs);
    a.topicIds.add(x.practiceSession.topicId);
  }
  a.sessions = sessions.size;
  return a;
}

/** The cards on the parent's account page: one per child. */
export async function familyOverview(db: Db, parentId: string, now?: Date) {
  const children = await db.learnerProfile.findMany({
    where: { guardianLinks: { some: { userId: parentId } } },
    select: {
      id: true,
      nickname: true,
      gradeNumber: true,
      avatarKey: true,
      pinLockedUntil: true,
      language: true,
    },
    orderBy: { createdAt: "asc" },
  });
  // The clock is read only after the database (Next.js prefetching requires this).
  const at = now ?? new Date();
  const weekStart = startOfSaWeek(at);
  return Promise.all(
    children.map(async (c) => {
      const [last, week] = await Promise.all([
        db.attempt.findFirst({
          where: { learnerProfileId: c.id },
          orderBy: { answeredAt: "desc" },
          select: { answeredAt: true },
        }),
        activitySince(db, c.id, weekStart),
      ]);
      return {
        ...c,
        locked: !!c.pinLockedUntil && c.pinLockedUntil > at,
        lastActiveAt: last?.answeredAt ?? null,
        thisWeek: {
          sessions: week.sessions,
          minutes: toMinutes(week.timeMs),
          topics: week.topicIds.size,
        },
      };
    }),
  );
}

/** One child's progress page. Throws ChildNotFoundError unless it is this parent's child. */
export async function childProgress(
  db: Db,
  parentId: string,
  childId: string,
  /** Names in the parent's language: used for "recent activity" (LE8.25). */
  opts: { language?: "en" | "af"; allowDraftContent: boolean; evidence?: EvidenceReader } = {
    allowDraftContent: false,
  },
) {
  const child = await getChild(db, parentId, childId);

  const [stored, sessions] = await Promise.all([
    db.mastery.findMany({
      where: { learnerProfileId: child.id },
      include: {
        objective: {
          select: {
            id: true,
            code: true,
            text: true,
            status: true,
            topic: {
              select: {
                id: true,
                code: true,
                title: true,
                status: true,
                sortOrder: true,
                subject: { select: { name: true } },
                term: { select: { number: true } },
              },
            },
          },
        },
      },
    }),
    db.practiceSession.findMany({
      where: { learnerProfileId: child.id, attempts: { some: {} } },
      orderBy: { startedAt: "desc" },
      take: RECENT_ACTIVITY_COUNT,
      select: {
        id: true,
        kind: true,
        activity: true,
        startedAt: true,
        completedAt: true,
        plan: true,
        questionCount: true,
        correctCount: true,
        topic: {
          select: {
            id: true,
            title: true,
            status: true,
            subject: { select: { code: true, name: true } },
          },
        },
      },
    }),
  ]);

  // A label is never higher than the child's own work gives (src/evidence): right answers straight
  // after a lesson, or on a question met before, do not make a topic "Strong".
  const mastery = stored.filter((m) => m.attemptsCount > 0);
  const practised = [...new Set(stored.map((m) => m.objective.topic.id))];
  const evidence = await (opts.evidence?.(child.id) ?? evidenceOf(db, child.id, practised));
  const own = new Map(
    (await progressFromOwnWork(db, child.id, practised, evidence)).map((r) => [r.objectiveId, r]),
  );
  // Beside the label: a child who answered well after an explanation never reads only as "started".
  const answersOn = (topicId: string) =>
    tally(
      evidence
        .filter((a) => a.kind === "practice" && a.topicId === topicId)
        .map((a) => ({
          at: a.at,
          correct: a.correct === true,
          own: isOwn(a.how),
          how: a.how,
          ...(a.withdrawn && { withdrawn: true as const }),
        })),
    );

  // Group objectives into topics, topics into subject + term.
  type TopicRow = {
    id: string;
    title: string;
    subject: string;
    term: number;
    sortOrder: number;
    level: Level;
    label: string;
    objectivesPractised: number;
  };
  const byTopic = new Map<string, { row: TopicRow; levels: Level[] }>();
  for (const m of mastery) {
    const t = m.objective.topic;
    let entry = byTopic.get(t.id);
    if (!entry) {
      entry = {
        row: {
          id: t.id,
          title: t.title,
          subject: t.subject.name,
          term: t.term.number,
          sortOrder: t.sortOrder,
          level: "not_started",
          label: "",
          objectivesPractised: 0,
        },
        levels: [],
      };
      byTopic.set(t.id, entry);
    }
    entry.levels.push(own.get(m.objectiveId)?.level ?? m.level);
    entry.row.objectivesPractised++;
  }
  // Topics where the child passed a mastery challenge (Stage 34; worked out, not stored).
  const stars = await masteryStars(db, child.id, [...byTopic.keys()]);
  const topics = [...byTopic.values()].map(({ row, levels }) => {
    const level = topicLevel(levels);
    return {
      ...row,
      level,
      label: LEVEL_LABELS[level],
      masteryStar: stars.has(row.id),
      answers: answersOn(row.id),
    };
  });
  topics.sort(
    (a, b) => a.subject.localeCompare(b.subject) || a.term - b.term || a.sortOrder - b.sortOrder,
  );

  // Group for display: subject -> term -> topics.
  const subjects: { name: string; terms: { number: number; topics: typeof topics }[] }[] = [];
  for (const t of topics) {
    let s = subjects.find((x) => x.name === t.subject);
    if (!s) subjects.push((s = { name: t.subject, terms: [] }));
    let term = s.terms.find((x) => x.number === t.term);
    if (!term) s.terms.push((term = { number: t.term, topics: [] }));
    term.topics.push(t);
  }

  // Only objectives with difficulty in several rounds (#117, WP01): never one bad round. Without
  // INTELLIGENT_HOME the page keeps reading the stored flag and its own counts, as before.
  const home = getConfig().intelligentHome;
  const suggestions = (home ? stored : mastery)
    .filter((m) => (home ? own.get(m.objectiveId)?.difficulty === "established" : m.needsPractice))
    .map((m) => ({
      objectiveId: m.objective.id,
      objectiveText: m.objective.text,
      topicId: m.objective.topic.id,
      topicTitle: m.objective.topic.title,
      subject: m.objective.topic.subject.name,
      ...(home
        ? own.get(m.objectiveId)!.practised
        : { answers: m.attemptsCount, sessions: m.sessionsCount }),
    }));

  const names = await namesForParent(
    db,
    sessions.map((s) => s.topic.id),
    opts,
  );
  const recent = sessions.map((s) => ({
    id: s.id,
    at: s.startedAt,
    kind: s.kind,
    activity: s.activity,
    topicTitle: names.topics.get(s.topic.id) ?? s.topic.title,
    subject: names.subjects.get(s.topic.subject.code) ?? s.topic.subject.name,
    // A sitting the app closed at a request was not finished by the child (question 351).
    finished: s.completedAt !== null && !closedByApp(s.plan),
    answered: s.questionCount,
    correct: s.correctCount,
  }));

  const showsDraft =
    mastery.some(
      (m) => m.objective.status !== "approved" || m.objective.topic.status !== "approved",
    ) || sessions.some((s) => s.topic.status !== "approved");

  return {
    child,
    subjects,
    suggestions,
    recent,
    showsDraft,
    recounted: countedDifferently(evidence),
  };
}

/**
 * Did the child really take part in the teaching of this sitting? One only opened and left, or
 * closed by the app, is no teaching to tell a parent about.
 */
function tookPart(x: {
  kind: string;
  plan: unknown;
  completedAt: Date | null;
  _count: { attempts: number };
}) {
  const finished = x.completedAt !== null && !closedByApp(x.plan);
  if (x.kind === "lesson") return finished;
  if (x.kind === "guided") return x._count.attempts > 0;
  const sceneDone = !!(x.plan as SittingPlan | null)?.scene?.done;
  return journeyTaught(x.plan) && (x._count.attempts > 0 || sceneDone || finished);
}

/**
 * One child's practice in a period, for the parent's week and month pages: how often, how long,
 * which topics, how many shop games and practice tests were finished, and how many sittings had
 * teaching in them. Counts only. Same family check as above.
 */
export async function practicePeriod(
  db: Db,
  parentId: string,
  childId: string,
  start: Date,
  end: Date,
) {
  const child = await getChild(db, parentId, childId);
  const inPeriod = { gte: start, lt: end };
  const [done, games, tests, taught] = await Promise.all([
    activitySince(db, child.id, start, end),
    db.gameSession.count({
      where: { learnerProfileId: child.id, finishedAt: inPeriod },
    }),
    db.practiceTest.count({ where: { learnerProfileId: child.id, completedAt: inPeriod } }),
    db.practiceSession.findMany({
      where: {
        learnerProfileId: child.id,
        kind: { in: ["lesson", "guided", "journey"] },
        startedAt: inPeriod,
      },
      select: {
        kind: true,
        plan: true,
        completedAt: true,
        _count: { select: { attempts: true } },
      },
    }),
  ]);
  const topics = await db.topic.findMany({
    where: { id: { in: [...done.topicIds] } },
    select: { id: true, title: true, subject: { select: { code: true, name: true } } },
    orderBy: { sortOrder: "asc" },
  });
  return {
    sessions: done.sessions,
    minutes: toMinutes(done.timeMs),
    topics,
    games,
    tests,
    taught: taught.filter(tookPart).length,
  };
}

// ─── Weekly summary ───

/**
 * What a weekly email to the parent would contain. Built on request from the stored practice
 * data, not saved anywhere (nothing extra to keep or delete). Sending it by email comes later,
 * once an email provider is chosen. `version` lets a later email template check the shape.
 */
export type WeeklySummary = {
  version: 1;
  weekStart: Date;
  weekEnd: Date;
  children: {
    childId: string;
    nickname: string;
    sessions: number;
    minutes: number;
    topicsPractised: { topicId: string; title: string; subject: string }[];
    needsPractice: { title: string; subject: string }[];
  }[];
};

export async function weeklySummary(
  db: Db,
  parentId: string,
  weekStart: Date,
): Promise<WeeklySummary> {
  const start = startOfSaWeek(weekStart);
  const end = new Date(start.getTime() + 7 * DAY_MS);
  const children = await db.learnerProfile.findMany({
    where: { guardianLinks: { some: { userId: parentId } } },
    select: { id: true, nickname: true },
    orderBy: { createdAt: "asc" },
  });
  return {
    version: 1,
    weekStart: start,
    weekEnd: end,
    children: await Promise.all(
      children.map(async (c) => {
        const week = await activitySince(db, c.id, start, end);
        const stored = await db.mastery.findMany({
          where: { learnerProfileId: c.id },
          select: { needsPractice: true, objective: { select: { topicId: true } } },
        });
        const topicIds = (rows: typeof stored) => [
          ...new Set(rows.map((m) => m.objective.topicId)),
        ];
        // As on the family page: without INTELLIGENT_HOME, the stored flag.
        const difficult = getConfig().intelligentHome
          ? (await progressFromOwnWork(db, c.id, topicIds(stored)))
              .filter((r) => r.difficulty === "established")
              .map((r) => r.topicId)
          : topicIds(stored.filter((m) => m.needsPractice));
        const [topics, weak] = await Promise.all([
          db.topic.findMany({
            where: { id: { in: [...week.topicIds] } },
            select: { id: true, title: true, subject: { select: { name: true } } },
            orderBy: { sortOrder: "asc" },
          }),
          db.topic.findMany({
            where: { id: { in: difficult } },
            select: { title: true, subject: { select: { name: true } } },
            orderBy: { sortOrder: "asc" },
          }),
        ]);
        const plain = (t: { title: string; subject: { name: string } }) => ({
          title: t.title,
          subject: t.subject.name,
        });
        return {
          childId: c.id,
          nickname: c.nickname,
          sessions: week.sessions,
          minutes: toMinutes(week.timeMs),
          topicsPractised: topics.map((t) => ({ topicId: t.id, ...plain(t) })),
          needsPractice: weak.map(plain),
        };
      }),
    ),
  };
}
