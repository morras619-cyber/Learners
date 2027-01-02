/**
 * LE8.14 (#67 gap 15): one week or one month of one child, for the parent who signed in. The
 * practice, time, topics and games are practicePeriod's (dashboard.ts); everything about learning
 * is parentProgress's, limited to the period. Read-only; another family's child throws ChildNotFoundError.
 */
import { countedOf, type Counted } from "./day-work";
import "server-only";
import { namesForParent } from "@/curriculum/browse";
import type { Db } from "@/db/client";
import { saDay } from "@/diagnosis/evidence";
import { officialName, parentTopicName } from "@/i18n/topic-names-for-parents";
import { addDays, mondayOf, saDayStart, todayInSA } from "@/lib/calendar";
import { lessonsOpened } from "@/practice/what-i-did";
import { practicePeriod } from "./dashboard";
import {
  parentProgress,
  type Answer,
  type ParentProgress,
  type ParentProgressOpts,
} from "./parent-progress";
import { monthBars, weekBars, type WorkBars } from "./parent-story";
import { tellApart } from "./tell-apart";

/** How many weeks back a parent can page. */
export const WEEKS_BACK = 26;
/** The same half year in months. */
export const MONTHS_BACK = 6;

/** The Monday asked for: a real date, not in the future and not too long ago; else this week's. */
export function weekAsked(week: string | undefined, today: string): string {
  const now = mondayOf(today);
  if (!week || !/^\d{4}-\d{2}-\d{2}$/.test(week)) return now;
  const d = new Date(`${week}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== week) return now;
  const monday = mondayOf(week);
  return monday > now || monday < addDays(now, -7 * WEEKS_BACK) ? now : monday;
}

/** The first day of the month asked for ("2026-12"), as strictly as the week; else this month. */
export function monthAsked(month: string | undefined, today: string): string {
  const now = `${today.slice(0, 7)}-01`;
  if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return now;
  const first = `${month}-01`;
  return first > now || first < monthsOn(now, -MONTHS_BACK) ? now : first;
}

/** The first day of the month `n` months after the month starting on `first`. */
export function monthsOn(first: string, n: number): string {
  const d = new Date(`${first}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
}

export type ParentWeek = {
  p: ParentProgress;
  kind: "week" | "month";
  /** The first and last day, "YYYY-MM-DD". */
  from: string;
  to: string;
  /** The first day of the weeks (or months) the parent can go to, or null. */
  before: string | null;
  after: string | null;
  sessions: number;
  minutes: number;
  /** `official`: the name in the school plan, where `title` is a friendlier one. */
  topics: { id: string; title: string; subject: string; official: string | null }[];
  /** Shop games finished (LE8.19): that they were played, never a claim about learning. */
  games: number;
  /** Practice tests finished, and sittings with teaching in them: that they happened, no more. */
  tests: number;
  taught: number;
  /** On how many practice questions "Show me how" was opened. */
  helpLessons: number;
  /** Lessons opened, where that is more than `taught` (which needs an answer); else 0. */
  opened: number;
  answers: Answer[];
  /** The same questions as the bars, right and not. */
  counted: Counted;
  /** The questions of each day (or each week of the month). */
  work: WorkBars;
  improved: ParentProgress["improved"];
  lessons: ParentProgress["lessons"];
};

export async function parentWeek(
  db: Db,
  parentId: string,
  childId: string,
  o: ParentProgressOpts & { week?: string },
): Promise<ParentWeek> {
  const now = mondayOf(todayInSA(o.now ?? new Date()));
  const from = weekAsked(o.week, now);
  return parentPeriod(db, parentId, childId, o, {
    kind: "week",
    from,
    to: addDays(from, 6),
    before: from > addDays(now, -7 * WEEKS_BACK) ? addDays(from, -7) : null,
    after: from < now ? addDays(from, 7) : null,
  });
}

/** LE8.15: one calendar month, read exactly like a week. */
export async function parentMonth(
  db: Db,
  parentId: string,
  childId: string,
  o: ParentProgressOpts & { month?: string },
): Promise<ParentWeek> {
  const today = todayInSA(o.now ?? new Date());
  const now = monthAsked(undefined, today);
  const from = monthAsked(o.month, today);
  return parentPeriod(db, parentId, childId, o, {
    kind: "month",
    from,
    to: addDays(monthsOn(from, 1), -1),
    before: from > monthsOn(now, -MONTHS_BACK) ? monthsOn(from, -1) : null,
    after: from < now ? monthsOn(from, 1) : null,
  });
}

async function parentPeriod(
  db: Db,
  parentId: string,
  childId: string,
  o: ParentProgressOpts,
  period: Pick<ParentWeek, "kind" | "from" | "to" | "before" | "after">,
): Promise<ParentWeek> {
  const { from, to } = period;
  const p = await parentProgress(db, parentId, childId, o);
  const done = await practicePeriod(
    db,
    parentId,
    childId,
    saDayStart(from),
    saDayStart(addDays(to, 1)),
  );
  // getChild was asked twice above: this child is in this parent's family.
  const helpLessons = await lessonsOpened(db, childId, {
    gte: saDayStart(from),
    lt: saDayStart(addDays(to, 1)),
  });
  const started = await db.practiceSession.count({
    where: {
      learnerProfileId: childId,
      kind: "lesson",
      startedAt: { gte: saDayStart(from), lt: saDayStart(addDays(to, 1)) },
    },
  });
  const names = await namesForParent(
    db,
    done.topics.map((t) => t.id),
    o,
  );
  const plan = await db.topic.findMany({
    where: { id: { in: done.topics.map((t) => t.id) } },
    select: { id: true, weeks: true, term: { select: { number: true } } },
  });
  const reader = { gradeNumber: p.child.grade, language: o.language };
  const topics = done.topics.map((t) => ({
    id: t.id,
    title: parentTopicName(reader)(names.topics.get(t.id) ?? t.title),
    official: officialName(reader, names.topics.get(t.id) ?? t.title),
    subject: names.subjects.get(t.subject.code) ?? t.subject.name,
  }));
  // The page names the subject beside each topic, so only the term and the weeks are added.
  const apart = (subject: string) =>
    tellApart(
      topics.flatMap((t) => {
        const at = plan.find((x) => x.id === t.id);
        return t.subject === subject && at
          ? [{ ...t, subject: null, term: at.term.number, weeks: at.weeks }]
          : [];
      }),
      o.language,
    );
  const within = (day: string) => day >= from && day <= to;
  const work =
    period.kind === "month"
      ? monthBars(p.work, from, to, todayInSA(o.now))
      : weekBars(p.work, from, todayInSA(o.now));
  return {
    p,
    ...period,
    sessions: done.sessions,
    minutes: done.minutes,
    games: done.games,
    tests: done.tests,
    taught: done.taught,
    helpLessons,
    opened: started > done.taught ? started : 0,
    topics: topics.map((t) => ({ ...t, title: apart(t.subject).get(t.id) ?? t.title })),
    answers: p.subjects.flatMap((s) => s.answers).filter((a) => within(saDay(a.at))),
    work,
    counted: countedOf(work.bars),
    improved: p.improved.filter((x) => within(x.day)),
    lessons: p.lessons.filter((x) => within(saDay(x.record.taughtAt))),
  };
}
