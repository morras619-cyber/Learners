/**
 * Parent Dashboard V1.0: reads one child for the parent who signed in. Every function it uses is
 * already limited to this parent's own children (getChild), and it does so again on every request:
 * another family's child is "not found". Reads only; nothing about the visit is stored.
 */
import "server-only";
import { eventTitle } from "@/i18n/event-title";
import { namesForParent } from "@/curriculum/browse";
import { parentWeek } from "@/dashboard/parent-week";
import type { Db } from "@/db/client";
import { parentTopicName } from "@/i18n/topic-names-for-parents";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { childCalendar, todayInSA } from "@/lib/calendar";
import { listChildren } from "@/lib/learners";
import { logServerError } from "@/lib/server-log";
import { tellApart } from "../tell-apart";
import { dashboardView, type CalendarTest, type DashboardView } from "./view";

/** This month and the next 24: as far ahead as a test can be put on the calendar (calendar.ts). */
const MONTHS = 24;
const monthOn = (month: string, n: number) => {
  const d = new Date(`${month}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
};

export async function loadDashboard(
  db: Db,
  parentId: string,
  childId: string,
  o: {
    language: ParentLanguage;
    allowDraftContent: boolean;
    teachingEngine: boolean;
    now?: Date;
  },
): Promise<DashboardView> {
  const now = o.now ?? new Date();
  // First, and alone: it throws for a child who is not this parent's.
  const week = await parentWeek(db, parentId, childId, { ...o, now });
  const month = todayInSA(now).slice(0, 7);
  const months = { from: month, to: monthOn(month, MONTHS) };
  const [family, tests] = await Promise.all([
    listChildren(db, parentId),
    testsOf(db, week.p.child, months, o).catch((error) => {
      // The learning still shows; the page says that the tests cannot be shown now.
      logServerError(error, { event: "parent_dashboard_tests" });
      return null;
    }),
  ]);
  const view = dashboardView(week, {
    now,
    family: family.map((c) => ({
      id: c.id,
      nickname: c.nickname,
      grade: c.gradeNumber,
      avatarKey: c.avatarKey,
    })),
    tests: tests?.items ?? null,
    months,
  });
  return { ...view, draft: view.draft || !!tests?.draft };
}

/** Tests and exams on the family calendar. Call only for a child already checked. */
async function testsOf(
  db: Db,
  child: { id: string; grade: number },
  months: DashboardView["months"],
  o: { language: ParentLanguage; allowDraftContent: boolean },
): Promise<{ items: CalendarTest[]; draft: boolean }> {
  const last = new Date(`${monthOn(months.to, 1)}-01T00:00:00Z`);
  last.setUTCDate(0);
  const events = (
    await childCalendar(db, child.id, `${months.from}-01`, last.toISOString().slice(0, 10))
  ).filter((e) => e.kind === "test" || e.kind === "exam");
  const ids = [...new Set(events.flatMap((e) => e.topics.map((t) => t.id)))];
  const [names, plan] = await Promise.all([
    namesForParent(db, ids, o),
    db.topic.findMany({
      where: { id: { in: ids } },
      select: { id: true, status: true, weeks: true, term: { select: { number: true } } },
    }),
  ]);
  const nameOf = parentTopicName({ gradeNumber: child.grade, language: o.language });
  // The same printed name in two terms of the plan: each says which one it is.
  const apart = (chosen: { id: string; title: string }[]) => {
    const told = tellApart(
      chosen.map((t) => {
        const at = plan.find((x) => x.id === t.id);
        const title = nameOf(names.topics.get(t.id) ?? t.title);
        return {
          id: t.id,
          title,
          subject: null,
          term: at?.term.number ?? 0,
          weeks: at?.weeks ?? "",
        };
      }),
      o.language,
    );
    return chosen.map((t) => ({ id: t.id, title: told.get(t.id) ?? t.title }));
  };
  return {
    draft: plan.some((t) => t.status !== "approved"),
    items: events.map((e) => ({
      id: e.id,
      kind: e.kind as "test" | "exam",
      day: e.day,
      title: eventTitle(e.title, o.language),
      subject: e.subject && {
        code: e.subject.code,
        name: names.subjects.get(e.subject.code) ?? e.subject.name,
      },
      topics: apart(e.topics),
    })),
  };
}
