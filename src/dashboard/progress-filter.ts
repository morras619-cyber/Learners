/**
 * LE8.37: one subject and one period of the parent's progress page. It only leaves things out of
 * what parentProgress already read for this parent's own child: no query, no new conclusion. The
 * group of a topic ("can do alone") is always about now and comes from all the child's work.
 * What comes next and what the parent can do are never filtered, so no request can be hidden.
 */
import { saDay } from "@/diagnosis/evidence";
import { mondayOf } from "@/lib/calendar";
import { countedOf } from "./day-work";
import type { ReportTerm } from "@/lib/school-calendar";
import type { ParentProgress } from "./parent-progress";

/** "term" is this school term, or in a holiday the last one (#82); only when its dates are known. */
export const PERIODS = ["all", "term", "month", "week"] as const;
export type Period = (typeof PERIODS)[number];
export type ProgressFilter = { subject: string | null; period: Period };

/** Every subject with practice or a finished practice test: a child may have done only tests. */
export function subjectsWorked(p: Pick<ParentProgress, "subjects" | "tests">) {
  const all = new Map(p.subjects.map((s) => [s.code, s.name]));
  for (const t of p.tests) if (!all.has(t.subject)) all.set(t.subject, t.subjectName);
  return [...all].map(([code, name]) => ({ code, name }));
}

/** From the address of the page. Anything unknown means "everything". */
export function readFilter(
  q: { subject?: unknown; period?: unknown },
  p: Pick<ParentProgress, "subjects" | "tests">,
  term: ReportTerm | null = null,
): ProgressFilter {
  return {
    subject: subjectsWorked(p).find((s) => s.code === q.subject)?.code ?? null,
    period: PERIODS.find((x) => x === q.period && (x !== "term" || term)) ?? "all",
  };
}

/** First and last day of a period; null: no limit on that side. */
function spanOf(period: Period, today: string, term: ReportTerm | null) {
  if (period === "week") return { from: mondayOf(today), to: null };
  if (period === "month") return { from: `${today.slice(0, 8)}01`, to: null };
  // Work done in the holiday is not work of the term before it.
  if (period === "term") return { from: term?.start ?? null, to: term?.end ?? null };
  return { from: null, to: null };
}

/** The questions of the chosen period, right and not: the same count as the bars. */
export const countedIn = (
  p: ParentProgress,
  period: Period,
  today: string,
  term: ReportTerm | null = null,
) => {
  const { from, to } = spanOf(period, today, term);
  return countedOf(
    p.work.filter((w) => (from === null || w.day >= from) && (to === null || w.day <= to)),
  );
};

export function filterProgress(
  p: ParentProgress,
  { subject, period }: ProgressFilter,
  today: string,
  term: ReportTerm | null = null,
): ParentProgress {
  const { from, to } = spanOf(period, today, term);
  const inSubject = (x: { subject: string }) => subject === null || x.subject === subject;
  const since = (day: string) => (from === null || day >= from) && (to === null || day <= to);
  const recent = <T extends { at: Date }>(xs: T[]) => xs.filter((x) => since(saDay(x.at)));
  const subjects = p.subjects
    .filter((s) => subject === null || s.code === subject)
    .map((s) => ({
      ...s,
      items: s.items
        .map((x) => ({ ...x, answers: recent(x.answers) }))
        .filter((x) => from === null || x.answers.length > 0),
      answers: recent(s.answers),
    }))
    .filter((s) => from === null || s.answers.length > 0);
  return {
    ...p,
    subjects,
    // Never cut to the period: the bars themselves are about one week or month.
    work: p.work.filter(inSubject),
    improved: p.improved.filter((x) => inSubject(x) && since(x.day)),
    lessons: p.lessons.filter((x) => inSubject(x) && since(saDay(x.record.taughtAt))),
    tests: recent(p.tests.filter(inSubject)),
    // A journey has no single date here: in a period only the open ones, as on the weekly page.
    journeys: p.journeys.filter((x) => inSubject(x) && (from === null || x.open)),
  };
}
