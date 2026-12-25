/**
 * LE8.14 (#67 gap 15): one week of one child, for the parent who signed in. The practice, time
 * and topics are weeklySummary's (dashboard.ts); everything about learning is parentProgress's,
 * limited to the week. Read-only; another family's child throws ChildNotFoundError.
 */
import "server-only";
import { visibleStatuses } from "@/curriculum/status";
import type { Db } from "@/db/client";
import { saDay } from "@/diagnosis/evidence";
import { addDays, mondayOf, todayInSA } from "@/lib/calendar";
import { weeklySummary } from "./dashboard";
import {
  parentProgress,
  type Answer,
  type ParentProgress,
  type ParentProgressOpts,
} from "./parent-progress";

/** How many weeks back a parent can page. */
export const WEEKS_BACK = 26;

/** The Monday asked for: a real date, not in the future and not too long ago; else this week's. */
export function weekAsked(week: string | undefined, today: string): string {
  const now = mondayOf(today);
  if (!week || !/^\d{4}-\d{2}-\d{2}$/.test(week)) return now;
  const d = new Date(`${week}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== week) return now;
  const monday = mondayOf(week);
  return monday > now || monday < addDays(now, -7 * WEEKS_BACK) ? now : monday;
}

export type ParentWeek = {
  p: ParentProgress;
  /** Monday and Sunday, "YYYY-MM-DD". */
  from: string;
  to: string;
  /** The weeks the parent can go to, or null. */
  before: string | null;
  after: string | null;
  sessions: number;
  minutes: number;
  topics: { id: string; title: string; subject: string }[];
  answers: Answer[];
  improved: ParentProgress["improved"];
  lessons: ParentProgress["lessons"];
};

export async function parentWeek(
  db: Db,
  parentId: string,
  childId: string,
  o: ParentProgressOpts & { week?: string },
): Promise<ParentWeek> {
  const today = todayInSA(o.now ?? new Date());
  const from = weekAsked(o.week, today);
  const to = addDays(from, 6);
  const p = await parentProgress(db, parentId, childId, o);
  const summary = await weeklySummary(db, parentId, new Date(`${from}T12:00:00Z`));
  const mine = summary.children.find((c) => c.childId === childId);
  const within = (day: string) => day >= from && day <= to;
  const names =
    o.language === "af"
      ? await db.topic.findMany({
          where: { id: { in: mine?.topicsPractised.map((t) => t.topicId) ?? [] } },
          select: {
            id: true,
            names: {
              where: { language: "af", status: { in: visibleStatuses(o.allowDraftContent) } },
              select: { title: true },
            },
            subject: { select: { names: { where: { language: "af" }, select: { name: true } } } },
          },
        })
      : [];
  return {
    p,
    from,
    to,
    before: from > addDays(mondayOf(today), -7 * WEEKS_BACK) ? addDays(from, -7) : null,
    after: from < mondayOf(today) ? addDays(from, 7) : null,
    sessions: mine?.sessions ?? 0,
    minutes: mine?.minutes ?? 0,
    topics: (mine?.topicsPractised ?? []).map((t) => {
      const n = names.find((x) => x.id === t.topicId);
      return {
        id: t.topicId,
        title: n?.names[0]?.title ?? t.title,
        subject: n?.subject.names[0]?.name ?? t.subject,
      };
    }),
    answers: p.subjects.flatMap((s) => s.answers).filter((a) => within(saDay(a.at))),
    improved: p.improved.filter((x) => within(x.day)),
    lessons: p.lessons.filter((x) => within(saDay(x.record.taughtAt))),
  };
}
