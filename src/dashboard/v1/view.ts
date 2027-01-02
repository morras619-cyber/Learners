/**
 * Parent Dashboard V1.0 (issue #67): what the approved screens show, taken from the accounts the
 * app already makes for a parent (parent-progress.ts, parent-week.ts, the family calendar). It
 * only arranges them. No level, count or advice is worked out here that those did not already
 * decide, so the dashboard cannot say something else than "How it is going" does.
 *
 * Read-only, versioned, and built from ids. What the app cannot honestly show is withheld and
 * said, never filled in: there are no comparable checks on different dates yet, so there is no
 * line of understanding over time.
 */
import {
  calmWords,
  shortDate,
  shortNext,
  shortYou,
  whyNext,
} from "@/app/account/children/[childId]/progress/calm-words";
import { eventTitle } from "@/i18n/event-title";
import { plainAnswer } from "@/app/account/children/[childId]/progress/plain-answer";
import {
  nextText,
  progressWords,
  youText,
} from "@/app/account/children/[childId]/progress/progress-words";
import { displayTitle } from "@/components/kids/title";
import { saDay } from "@/diagnosis/evidence";
import { count, FINISHED_SHOWN } from "@/dashboard/day-work";
import type { FinishedTest, Group, ParentProgress, YouCan } from "@/dashboard/parent-progress";
import { WRITTEN_MIN_GRADE } from "@/questions/written";
import type { ParentWeek } from "@/dashboard/parent-week";
import { dashboardWords, dayText } from "@/i18n/parent/dashboard-v1";
import { countedChange, leftOutLine, markedByParent } from "@/i18n/parent/evidence";
import { titleWithPart, topicSays, type TopicSays } from "@/i18n/parent/topic-says";
import { youngCheckWords } from "@/i18n/parent/young-checks";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import type { ParentLanguage } from "@/learning/engine/parent-words";

export type Child = { id: string; nickname: string; grade: number; avatarKey: string };
export type TopicView = {
  id: string;
  /** The topic it belongs to: the same id, unless it is one skill of a topic. */
  topicId: string;
  title: string;
  /** The title, with the one part that is hard where only a part is. */
  named: string;
  group: Group;
  /** Shown without help, and the later check is still to come. */
  waiting: boolean;
  /** What goes well, what needs attention, what comes next, and the evidence for a fold. */
  says: TopicSays;
  own: { right: number; of: number };
  helped: number;
  /** Said when some answers are counted nowhere (the question had a mistake); null: none. */
  leftOut: string | null;
  /** The day of a later check at which it was still remembered. */
  rememberedOn: string | null;
};
export type SubjectView = { code: string; name: string; topics: TopicView[] };
/** Something that happened (a day) or that is offered or under way now (no day). */
export type HelpEvent = {
  id: string;
  subject: string | null;
  title: string;
} & (
  | {
      kind: "lesson";
      day: string;
      verdict: ParentProgress["lessons"][number]["record"]["verdict"] | "mixed";
    }
  | { kind: "shown" | "remembered"; day: string }
  /** Teaching step by step: under way now, or finished on a day the records do not give. */
  | { kind: "journey" | "finished"; day: null; status: string }
);
export type TestView = {
  id: string;
  kind: "test" | "exam";
  day: string;
  title: string;
  subject: { code: string; name: string } | null;
  /** The topics the family chose for it, each as it stands; empty: none chosen yet. */
  scope: {
    id: string;
    title: string;
    group: Group;
    /** Its group in words, and the title with its hard part: absent where nothing was seen yet. */
    label?: string;
    named?: string;
    /** Only single skills of its topic were seen so far, so nothing is said of the whole topic. */
    part?: true;
  }[];
  /** The latest finished practice test in the same subject: its own marks, never a forecast. */
  practice: {
    day: string;
    marks: number;
    of: number;
    waiting: number;
    metBefore: number;
    /** Of `of`: marks on answers a parent marked (FD-0124). */
    byParent: number;
  } | null;
};
/** One row: `result` beside the subject, and what else the mark needs to be read fairly. */
export type FinishedView = Pick<FinishedTest, "id" | "kind" | "subject" | "marks" | "of"> & {
  day: string;
  title: string;
  result: string;
  /** The same, in its parts: the subject and the day, the mark, and the ticks and crosses. */
  about: string;
  mark: string | null;
  tally: FinishedTest["tally"] | null;
  notes: string;
};
export type DashboardView = {
  version: 1;
  language: ParentLanguage;
  today: string;
  child: Child;
  family: Child[];
  draft: boolean;
  subjects: SubjectView[];
  understanding: { state: "withheld"; reason: "no_comparable_checks" };
  week: { from: string; to: string; days: Day[]; leftOut: string | null };
  helpOpened: number;
  /** Older answers count as "alone" no longer: the page says why, as the other pages do. */
  recounted: { title: string; text: string } | null;
  /** All of them, oldest first; the screen chooses its subject or week and then shows the latest. */
  events: HelpEvent[];
  /** "How is my child?" in the app's one plain answer; `early`: nothing can be said yet. */
  answer: { early: boolean; text: string | null };
  /** What the one planner offers next, and why when something else was harder; null: nothing told. */
  next: { text: string; why: string | null; recommended: boolean } | null;
  /** Real requests to the parent, each of them. */
  asks: { kind: "asked" | "check_answers"; text: string; status: string | null }[];
  /** Something the parent can do if they like, or that nothing is needed; null beside a request. */
  idea: string | null;
  /** Null: could not be read now. That is not "no tests". */
  tests: TestView[] | null;
  /** What the child finished on the test pages, the latest first; the calendar plays no part. */
  finished: FinishedView[];
  /** Said where nothing was finished yet; Grades 1 to 3 get no practice tests (#105). */
  finishedNone: string;
  /** The first and last month the calendar can show, "YYYY-MM". */
  months: { from: string; to: string };
};
export type Day = { day: string; alone: number; helped: number; ahead: boolean };

/** A test or exam of the family calendar, with its names already in the parent's language. */
export type CalendarTest = Pick<TestView, "id" | "kind" | "day" | "title" | "subject"> & {
  topics: { id: string; title: string }[];
};

/** The short check finds out where to start: its row gives no mark (its own page does). */
export function finishedView(
  x: FinishedTest,
  language: ParentLanguage,
  today: string,
): FinishedView {
  const t = dashboardWords(language);
  const exam = practiceExamMessagesFor(language);
  const day = saDay(x.at);
  const marked = x.kind !== "check";
  const mark = !marked
    ? null
    : x.waiting === 0
      ? t.finishedMarks(x.marks, x.of)
      : x.of > 0
        ? t.finishedSoFar(x.marks, x.of)
        : t.finishedUnmarked;
  const year = day.slice(0, 4) !== today.slice(0, 4) ? day.slice(0, 4) : null;
  return {
    id: x.id,
    kind: x.kind,
    subject: x.subject,
    marks: x.marks,
    of: x.of,
    day,
    title: x.paper
      ? exam.name(x.paper)
      : t.finishedKind(x.kind, x.calendarTitle && eventTitle(x.calendarTitle, language)),
    result: [x.subjectName, mark, year].filter(Boolean).join(" · "),
    about: [x.subjectName, [dayText(day, language), year].filter(Boolean).join(" ")].join(" · "),
    mark,
    tally: marked ? x.tally : null,
    notes: [
      x.terms.length > 0
        ? `${exam.covers(x.terms)}.`
        : x.topics.length > 0 &&
          t.finishedAbout(x.topics.slice(0, 2).join("; "), x.topics.length - 2),
      x.waiting > 0 && t.waiting(x.waiting),
      marked && x.metBefore > 0 && t.metBefore(x.metBefore),
      marked && x.byParent > 0 && markedByParent(x.byParent, x.of, language),
    ]
      .filter(Boolean)
      .join(" "),
  };
}

/** The planner's offer and the requests, in the sentences the parent's other pages use. */
function sayings(p: ParentProgress) {
  const c = calmWords(p.language);
  const w = progressWords(p.language);
  const n = p.child.nickname;
  const day = (d: string) => shortDate(new Date(`${d}T12:00:00Z`), p.language);
  const you = (y: YouCan) => {
    const as = "title" in y ? { ...y, title: displayTitle(y.title) } : y;
    return shortYou(as, n, c) ?? youText(as, n, w);
  };
  const next = "title" in p.next ? { ...p.next, title: displayTitle(p.next.title) } : p.next;
  const asks = [p.youCan, ...p.alsoAsked].flatMap((y) =>
    y.kind === "asked" || y.kind === "check_answers"
      ? [{ kind: y.kind, text: you(y), status: y.kind === "asked" ? (y.status ?? null) : null }]
      : [],
  );
  return {
    // The teacher is asked about this very skill, so no lesson on it is announced beside that.
    next:
      p.next.kind === "offer" && p.next.withTeacher
        ? null
        : {
            text: shortNext(next, n, c, day) ?? nextText(next, n, w, day),
            why: whyNext(p),
            recommended: next.kind === "offer",
          },
    asks,
    idea: p.youCan.kind === "asked" || p.youCan.kind === "check_answers" ? null : you(p.youCan),
  };
}

export function dashboardView(
  w: ParentWeek,
  o: {
    now: Date;
    family: Child[];
    tests: CalendarTest[] | null;
    months: DashboardView["months"];
  },
): DashboardView {
  const { p } = w;
  const answer = plainAnswer(p);
  const leftOut = (n: number) => (n > 0 ? leftOutLine(n, p.language) : null);
  // An improvement is a skill's, told by its name: where two skills share it, neither is claimed.
  const rememberedOn = (subject: string, title: string, items: readonly { title: string }[]) =>
    items.filter((x) => x.title === title).length === 1
      ? (p.improved.find(
          (x) => x.level === "remembers_it" && x.subject === subject && x.title === title,
        )?.day ?? null)
      : null;
  const subjects = p.subjects
    .filter((s) => s.items.length > 0)
    .map((s) => ({
      code: s.code,
      name: s.name,
      topics: s.items.map((x) => {
        const first = x.answers.filter((a) => !a.again && !a.withdrawn);
        return {
          id: x.id,
          topicId: x.topicId ?? x.id,
          title: displayTitle(x.title),
          named: titleWithPart(x),
          group: x.group,
          waiting: !!x.waiting,
          says: topicSays(x, p.child.nickname, p.language),
          own: count(first.filter((a) => a.own)),
          helped: first.filter((a) => !a.own).length,
          leftOut: leftOut(x.answers.filter((a) => a.withdrawn && !a.again).length),
          rememberedOn: x.notYetLater ? null : rememberedOn(s.code, x.title, s.items),
        };
      }),
    }));
  const known = subjects.flatMap((s) => s.topics);
  const happened: (HelpEvent & { day: string })[] = [
    ...p.lessons.map((l) => ({
      id: `lesson-${l.title}-${l.record.taughtAt.getTime()}`,
      kind: "lesson" as const,
      subject: l.subject,
      title: displayTitle(l.title),
      day: saDay(l.record.taughtAt),
      verdict: l.mixed ? ("mixed" as const) : l.record.verdict,
    })),
    ...p.improved.map((x) => ({
      id: `improved-${x.subject}-${x.title}`,
      kind: x.level === "remembers_it" ? ("remembered" as const) : ("shown" as const),
      subject: x.subject,
      title: displayTitle(x.title),
      day: x.day,
    })),
  ];
  const taught = p.journeys.map((j, i) => ({
    id: `journey-${i}`,
    kind: j.open ? ("journey" as const) : ("finished" as const),
    subject: j.subject || null,
    title: displayTitle(j.title),
    day: null,
    status: j.status,
  }));
  return {
    version: 1,
    language: p.language,
    today: saDay(o.now),
    child: p.child,
    family: o.family,
    draft: p.showsDraft,
    subjects,
    understanding: { state: "withheld", reason: "no_comparable_checks" },
    week: {
      from: w.from,
      to: w.to,
      days: w.work.bars.map((b) => ({
        day: b.from,
        alone: b.alone,
        helped: b.helped,
        ahead: b.ahead,
      })),
      leftOut: leftOut(w.work.bars.reduce((n, b) => n + (b.leftOut ?? 0), 0)),
    },
    helpOpened: p.helpLessons,
    recounted: p.recounted ? countedChange(p.language) : null,
    events: [
      ...taught.filter((j) => j.kind === "finished"),
      ...happened.sort((a, b) => a.day.localeCompare(b.day)),
      ...taught.filter((j) => j.kind === "journey"),
    ],
    answer: { early: answer.early, text: answer.main },
    ...sayings(p),
    tests:
      o.tests &&
      o.tests.map(({ topics: chosen, ...t }) => {
        const done = p.tests.findLast((x) => x.subject === t.subject?.code);
        return {
          ...t,
          // A topic followed skill by skill stands there with each skill: they are never joined.
          scope: chosen.flatMap((x): TestView["scope"] => {
            const mine = known.filter((k) => k.topicId === x.id);
            const whole = mine.some((k) => k.id === k.topicId);
            return mine.length > 0
              ? mine.map(({ id, title, group, named, says }) => ({
                  id,
                  title,
                  group,
                  named,
                  label: says.label,
                  ...(!whole && { part: true as const }),
                }))
              : [{ id: x.id, title: displayTitle(x.title), group: "unknown" as const }];
          }),
          practice: done
            ? {
                day: saDay(done.at),
                marks: done.marks,
                of: done.of,
                waiting: done.waiting,
                metBefore: done.metBefore,
                byParent: done.byParent,
              }
            : null,
        };
      }),
    finished: p.finished
      .slice(0, FINISHED_SHOWN)
      .map((x) => finishedView(x, p.language, saDay(o.now))),
    finishedNone:
      p.child.grade >= WRITTEN_MIN_GRADE
        ? dashboardWords(p.language).finishedNone
        : youngCheckWords(p.language).none(p.child.nickname),
    months: o.months,
  };
}
