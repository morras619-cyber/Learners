/**
 * LE8.01, LE8.33: what the phone's parent area reads. Every function takes the signed-in parent's
 * id and asks the SAME function the website's parent page asks; here the answer is only written
 * down for the phone. Nothing is worked out, chosen or marked here (no second engine).
 *
 * To read only: it records nothing and changes nothing the parent or child did. One tidy-up runs
 * as on the website: opening the calendar (home, calendar) removes the family's own events, study
 * days and missions that are past their keeping time (purgeOldEvents, src/lib/calendar.ts).
 * Another family's child, test or event gives null, exactly like one that does not
 * exist. The routes that call this are in mobile-parent-api.ts and are off by default: a parent
 * cannot sign in on the phone yet (founder decision D2, open question 430).
 */
import "server-only";
import type { Language } from "@/i18n/languages";
import { eventTitle } from "@/i18n/event-title";
import { learningPageData } from "@/app/account/children/[childId]/learning/learning-data";
import type { JourneyBoxProps } from "@/app/account/children/[childId]/learning/JourneyBox";
import { calmWords, whyNext } from "@/app/account/children/[childId]/progress/calm-words";
import { plainAnswer } from "@/app/account/children/[childId]/progress/plain-answer";
import { displayTitle } from "@/components/kids/title";
import { familyOverview } from "@/dashboard/dashboard";
import {
  GROUPS,
  parentProgress,
  tally,
  type Tally,
  type Improved,
  type ParentItem,
  type ParentProgress,
  type Taught,
} from "@/dashboard/parent-progress";
import {
  besideRequest,
  currentStory,
  dashboardStory,
  highlights,
  saidOnDashboard,
  saidToNeed,
  totalOf,
  type Highlights,
  type WorkBars,
} from "@/dashboard/parent-story";
import { parentMonth, parentWeek, type ParentWeek } from "@/dashboard/parent-week";
import { countedIn, filterProgress, readFilter, subjectsWorked } from "@/dashboard/progress-filter";
import type { Counted } from "@/dashboard/day-work";
import type { Db } from "@/db/client";
import { evidenceReader } from "@/evidence/child";
import { saDay } from "@/diagnosis/evidence";
import { checkedTestReport, checkedTestsForParent } from "@/exams/checked-answers";
import { readyForTest, ReadyNotFoundError, upcomingReady, type ReadyCard } from "@/exams/ready";
import { helpLessons, lessonLines } from "@/i18n/help-lessons";
import { correctedLater, countedChange, evidenceLines } from "@/i18n/parent/evidence";
import { barLabel, barSays, dayText, headingOf, sayText, storyWords } from "@/i18n/parent/story";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import { topicSays } from "@/i18n/parent/topic-says";
import { waitingWords } from "@/i18n/waiting-answers";
import { inThePlan } from "@/i18n/topic-names-for-parents";
import { showsNothingToDo } from "@/learning/engine/parent-box-rules";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { familyCalendar, todayInSA } from "@/lib/calendar";
import { ChildNotFoundError, listChildren } from "@/lib/learners";
import { logServerError } from "@/lib/server-log";
import { toldElsewhere } from "@/lib/told-elsewhere";

const VERSION = 1;

export type MobileParentOpts = {
  language: ParentLanguage;
  allowDraftContent: boolean;
  teachingEngine: boolean;
  now?: Date;
};

/** One topic in the words the website's progress page shows; the phone adds none of its own. */
function saysOf(x: ParentItem, nickname: string, language: ParentLanguage) {
  const { label, means, lines, next, moreTitle, more } = topicSays(x, nickname, language);
  return {
    label,
    means,
    lines: [...lines.map(({ title, text }) => ({ title, text })), ...(next ? [next] : [])],
    moreTitle,
    more,
  };
}

/** Not this parent's own: the same answer as something that does not exist. */
async function ownOrNull<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (e) {
    if (e instanceof ChildNotFoundError || e instanceof ReadyNotFoundError) return null;
    throw e;
  }
}

const timeOf = (d: Date) =>
  d.toLocaleTimeString("en-ZA", {
    timeZone: "Africa/Johannesburg",
    hour: "2-digit",
    minute: "2-digit",
  });

// ─── The parts more than one screen shows ───

const named = <T extends object>(x: T): T =>
  "title" in x && typeof x.title === "string" ? { ...x, title: displayTitle(x.title) } : x;
/** `why`: what was hard and does not come next, in the website's own words. */
const nextOf = (p: ParentProgress, said: readonly string[]) => {
  if (p.next.kind === "none")
    return { kind: p.next.kind, situation: p.next.situation, why: whyNext(p, said) };
  if (p.next.kind !== "offer") return p.next;
  const next = { ...p.next };
  delete next.before; // told in `why`
  return { ...named(next), why: whyNext(p, said) };
};
const childOf = (p: ParentProgress) => ({
  id: p.child.id,
  nickname: p.child.nickname,
  grade: p.child.grade,
});
const improvedOf = (xs: readonly Improved[]) =>
  xs.map(({ title, day, level, aloneOn }) => ({
    title: displayTitle(title),
    day,
    level,
    aloneOn,
  }));
const lessonsOf = (xs: readonly Taught[]) =>
  xs.map(({ title, record: r, mixed }) => ({
    title: displayTitle(title),
    day: saDay(r.taughtAt),
    before: { right: r.before.right, of: r.before.answers },
    after: { right: r.anotherDay.right, of: r.anotherDay.answers },
    verdict: r.verdict,
    stillRight: r.later?.passed === true,
    /** The answers since the lesson do not bear "better" out. */
    mixed: mixed === true,
  }));
const journeysOf = (p: ParentProgress, onlyOpen = false) =>
  p.journeys
    .filter((j) => !onlyOpen || j.open)
    .map(({ title, label, status }) => ({ title: displayTitle(title), label, status }));
const readyOf = (c: ReadyCard) => ({
  eventId: c.eventId,
  childId: c.child.id,
  title: c.title,
  kind: c.kind,
  day: c.day,
  subjectName: c.subjectName,
  ready: c.ready,
  /** What the parent said of what the test covers, and its books, in the website's words. */
  about: c.about,
  sentence: c.sentence,
  topics: c.topics.map((t) => ({
    id: t.id,
    title: displayTitle(t.title),
    readiness: t.readiness,
    practise: t.practise,
    onlyParts: !!t.parts,
    markedByParent: !!t.markedByParent,
  })),
});
type FamilyItem = Awaited<ReturnType<typeof familyCalendar>>["items"][number];
const eventOf = (language: Language) => (e: FamilyItem) => ({
  id: e.id,
  day: e.day,
  kind: e.kind,
  title: eventTitle(e.title, language),
  subjectName: e.subject?.name ?? null,
  startTime: e.startTime,
  endTime: e.endTime,
  topics: e.topics.length,
  /** A book, story, play or poem is recorded: then "topics not known yet" is not said. */
  hasWorks: e.works.length > 0,
  weekly: e.repeatsWeeklyUntil !== null,
  done: e.done,
  child: { id: e.child.id, nickname: e.child.nickname, avatarKey: e.child.avatarKey },
});

/**
 * The bars of a week or month and what went well or needed help, already in the website's own words
 * (src/i18n/parent/story.ts): the phone only draws it. An older app does not read it.
 */
function storyOf(
  { work, h, last }: { work: WorkBars; h: Highlights; last?: string | null },
  o: { language: ParentLanguage; title: string; none: string },
) {
  const { language } = o;
  const t = storyWords(language);
  const sum = totalOf(work);
  const any = sum.questions > 0;
  return {
    title: o.title,
    questions: any ? t.questions(sum.questions) : null,
    none: any ? null : [o.none, last && t.last(dayText(last, language))].filter(Boolean).join(" "),
    bars: work.bars.map((b, i) => ({
      label: barLabel(b, i, work.kind, language),
      alone: b.alone,
      helped: b.helped,
      ahead: b.ahead,
      now: b.now,
      says: barSays(b, language),
    })),
    key: { alone: `${sum.alone} ${t.alone}`, helped: `${sum.helped} ${t.helped}` },
    /** Said above what is named, when it is about all the work and not this week's. */
    soFar: any ? null : t.soFar,
    named: (["well", "help"] as const)
      .filter((k) => h[k].items.length > 0)
      .map((k) => ({
        id: k,
        judged: h[k].judged,
        heading: headingOf(h, k, language),
        items: h[k].items.map((n) => ({
          title: displayTitle(n.title),
          say: sayText(n, language),
        })),
      })),
  };
}
/** The questions of the bars, right and not; `after` and `note` are lines of words (story.ts). */
const countedFor = (
  { own, helped, after, unmarked = 0, kinds, leftOut, byParent }: Tally & Partial<Counted>,
  language: ParentLanguage,
) => ({
  own,
  helped,
  after: after > 0 ? storyWords(language).rightAfter(after) : null,
  note: unmarked > 0 ? storyWords(language).unmarked(unmarked) : null,
  /** What the answers can and cannot show, in words (older apps leave it out). */
  kinds: evidenceLines({ own, helped, unmarked, kinds, leftOut, byParent }, language),
});
/** This week, for one child of the family; null before the first work. */
const weekStory = (p: ParentProgress, today: string) => {
  const t = storyWords(p.language);
  if (p.work.length === 0) return null;
  const s = currentStory(p, today);
  return storyOf(
    { ...s, h: besideRequest(s.h, p) },
    { language: p.language, title: t.thisWeek, none: t.noneWeek },
  );
};
/** `growth`: also how much is still remembered, where the steps themselves are not drawn. */
const answerOf = (p: ParentProgress, growth = false, short = false) => {
  const { main, activity, checkup, facts, remembered } = plainAnswer(p, short);
  return {
    main,
    facts: facts.map((f) => f.text),
    more: [activity, checkup, growth ? remembered : null].filter((x) => x !== null),
  };
};

// ─── The screens ───

/** The family home (as src/app/account/page.tsx): each child with one line, and what is coming. */
export async function parentHome(db: Db, parentId: string, o: MobileParentOpts) {
  const { language, allowDraftContent, now } = o;
  const evidence = evidenceReader(db);
  const [children, ready, calendar] = await Promise.all([
    familyOverview(db, parentId, now),
    upcomingReady(db, parentId, { allowDraftContent, language, now, evidence }),
    familyCalendar(db, parentId, { days: 8, language, now }),
  ]);
  const learning = await Promise.all(
    children.map((c) =>
      // As on the website: one child's account that cannot be made never closes the page.
      parentProgress(db, parentId, c.id, { ...o, evidence }).catch((error) => {
        logServerError(error, { event: "phone_parent_home" });
        return null;
      }),
    ),
  );
  return {
    version: VERSION,
    today: calendar.today,
    showsDraft: ready.showsDraft || learning.some((p) => p?.showsDraft),
    children: children.map((c, i) => {
      const p = learning[i];
      const items = p?.subjects.flatMap((s) => s.items) ?? [];
      return {
        id: c.id,
        nickname: c.nickname,
        grade: c.gradeNumber,
        avatarKey: c.avatarKey,
        locked: c.locked,
        lastActive: c.lastActiveAt && { day: saDay(c.lastActiveAt), time: timeOf(c.lastActiveAt) },
        learning: p && {
          // Today's work, told in the website's own words (an older app does not show it).
          activity: p.activity?.today ? calmWords(language).activity(p.activity) : null,
          groups: GROUPS.map((group) => ({
            group,
            count: items.filter((x) => x.group === group).length,
          })),
          answer: answerOf(p, true, children.length > 1),
          story: weekStory(p, calendar.today),
          // One short line for each child: how the teaching stands is told on the child's page.
          youCan:
            p.youCan.kind === "asked"
              ? named({
                  kind: p.youCan.kind,
                  title: p.youCan.title,
                  ...(p.youCan.teacher && { teacher: true as const }),
                })
              : named(p.youCan),
          /** Every other request, the same short way. */
          alsoAsked: p.alsoAsked.map((y) =>
            named(
              y.kind === "asked"
                ? {
                    kind: y.kind,
                    title: y.title,
                    ...(y.teacher && { teacher: true as const }),
                  }
                : y,
            ),
          ),
        },
      };
    }),
    /** Why some numbers are lower than before (as on the website); null where none is. */
    changed: learning.some((p) => p?.recounted) ? countedChange(language) : null,
    coming: ready.cards.map(readyOf),
    reminders: calendar.reminders.map(eventOf(language)),
  };
}

/** The child's dashboard and the topics and lessons behind it, for one subject and period. */
export const parentChildProgress = (
  db: Db,
  parentId: string,
  childId: string,
  o: MobileParentOpts & { subject?: string; period?: string },
) =>
  ownOrNull(async () => {
    const { language, allowDraftContent, now } = o;
    const evidence = evidenceReader(db);
    const all = await parentProgress(db, parentId, childId, { ...o, evidence });
    const [family, tests] = await Promise.all([
      listChildren(db, parentId),
      // Without the coming tests the page still opens, as on the website.
      upcomingReady(db, parentId, {
        allowDraftContent,
        language,
        now,
        childId,
        evidence,
      }).catch((error) => {
        logServerError(error, { event: "phone_parent_progress" });
        return { cards: [], showsDraft: false };
      }),
    ]);
    const today = todayInSA(now);
    const filter = readFilter(o, all);
    const p = filterProgress(all, filter, today);
    const month = filter.period === "month";
    const t = storyWords(language);
    const dashboard = dashboardStory(p, today, month ? "month" : "week");
    return {
      version: VERSION,
      language,
      today,
      showsDraft: all.showsDraft || tests.showsDraft,
      child: childOf(all),
      family: family.map(({ id, nickname, avatarKey }) => ({ id, nickname, avatarKey })),
      filter,
      /** Every subject with work in it, whatever is chosen: the choices of the filter. */
      choices: subjectsWorked(all),
      /** Before the filter: was anything practised, and is any skill followed in steps shown alone? */
      practised: all.subjects.length > 0,
      changed: all.recounted ? countedChange(language) : null,
      aloneBefore: all.subjects.some((s) => s.items.some((x) => x.steps && x.group === "alone")),
      tests: p.tests.map(({ at, ...t }) => ({ ...t, day: saDay(at) })),
      improved: improvedOf(p.improved),
      subjects: p.subjects.map((s) => ({
        code: s.code,
        name: s.name,
        practised: s.practised,
        items: s.items.map((x) => ({
          id: x.id,
          title: displayTitle(x.title),
          official: x.official ? inThePlan(language, x.official) : null,
          group: x.group,
          steps: x.steps === true,
          slippedSince: x.slippedSince ?? null,
          notYetLater: x.notYetLater ?? null,
          answers: countedFor(tally(x.answers), language),
          /** The website's own words about it, ready to show (topic-says.ts). */
          says: saysOf(x, all.child.nickname, language),
        })),
      })),
      answers: countedFor(countedIn(p, filter.period, today), language),
      /** About everything, whatever is chosen (as on the website). */
      answer: answerOf(all),
      story:
        all.work.length === 0
          ? null
          : storyOf(dashboard, {
              language,
              title: month ? t.thisMonth : t.thisWeek,
              none: month ? t.noneMonth : t.noneWeek,
            }),
      next: nextOf(p, saidOnDashboard(p, dashboard.h, all)),
      youCan: named(p.youCan),
      alsoAsked: p.alsoAsked.map(named),
      coming: tests.cards.map(readyOf),
      helpLessons: helpLessons(language, all.child.nickname, all.helpLessons, "soFar"),
      lessons: lessonsOf(p.lessons.slice(0, 5)),
      journeys: journeysOf(p),
      /** Lessons in steps that this period leaves out (they carry no single date). */
      moreJourneys: filter.period !== "all" && all.journeys.length > p.journeys.length,
    };
  });

const periodOf = (d: ParentWeek) => {
  const now = d.after === null;
  const picked = highlights(d.p, { from: d.from, to: d.to, now });
  return {
    version: VERSION,
    language: d.p.language,
    showsDraft: d.p.showsDraft,
    child: childOf(d.p),
    kind: d.kind,
    from: d.from,
    to: d.to,
    before: d.before,
    after: d.after,
    sessions: d.sessions,
    minutes: d.minutes,
    games: d.games,
    tests: d.tests,
    taught: d.taught,
    topics: d.topics.map((t) => ({
      ...t,
      title: displayTitle(t.title),
      official: t.official && inThePlan(d.p.language, t.official),
    })),
    helpLessons: lessonLines(d),
    answers: countedFor(d.counted, d.p.language),
    /** Null when no question was answered. */
    story:
      totalOf(d.work).questions === 0
        ? null
        : storyOf(
            { work: d.work, h: now ? besideRequest(picked, d.p) : picked },
            { language: d.p.language, title: "", none: "" },
          ),
    improved: improvedOf(d.improved),
    lessons: lessonsOf(d.lessons),
    journeys: now ? journeysOf(d.p, true) : [],
    /** Teaching the lists above leave out is told on the child's own page (as on the website). */
    toldElsewhere: toldElsewhere({
      taught: d.taught,
      lessons: d.lessons,
      shown: now ? d.p.journeys.filter((j) => j.open) : [],
      all: d.p.journeys,
    }),
    // About now, so an earlier week or month leaves them out.
    next: now
      ? nextOf(
          d.p,
          saidToNeed(totalOf(d.work).questions > 0 ? besideRequest(picked, d.p) : null, d.p),
        )
      : null,
    youCan: now ? named(d.p.youCan) : null,
    alsoAsked: now ? d.p.alsoAsked.map(named) : [],
  };
};
export const parentWeekPage = (
  db: Db,
  parentId: string,
  childId: string,
  o: MobileParentOpts & { week?: string },
) => ownOrNull(async () => periodOf(await parentWeek(db, parentId, childId, o)));
export const parentMonthPage = (
  db: Db,
  parentId: string,
  childId: string,
  o: MobileParentOpts & { month?: string },
) => ownOrNull(async () => periodOf(await parentMonth(db, parentId, childId, o)));

/** The teaching in steps, in the words of the website's own boxes (JourneyBox.tsx). */
export const parentLessons = (db: Db, parentId: string, childId: string, o: MobileParentOpts) =>
  ownOrNull(async () => {
    const d = await learningPageData(db, parentId, childId, { ...o, today: todayInSA(o.now) });
    const boxes = [
      ...d.topics.flatMap((t) => t.skills.flatMap((s) => d.journeysOf(s))),
      ...d.others.flatMap((s) => s.journeys),
    ];
    const boxOf = (b: JourneyBoxProps) => {
      const { view, update, headsUp } = b;
      return {
        about: b.mixUpText,
        /** `about` names a mix-up; without one it says what is practised. */
        mixUp: !b.noMixUp,
        episode: b.episode,
        label: view.label,
        status: view.status,
        steps: view.steps
          ? [view.steps.observed, view.steps.taught, view.steps.initial, view.steps.lasting].filter(
              (x): x is string => !!x,
            )
          : [],
        next: view.next,
        practice: view.practice,
        headsUp: headsUp
          ? {
              title: headsUp.title,
              lines: [headsUp.text, headsUp.doing, headsUp.optional, headsUp.after].filter(
                (x): x is string => !!x,
              ),
            }
          : null,
        update: update
          ? {
              heading: update.heading,
              learning: update.learning,
              parts: [
                { title: update.hard.title, lines: [update.hard.text] },
                { title: update.did.title, lines: update.did.items },
                { title: update.next.title, lines: [update.next.text] },
                { title: update.change.title, lines: [update.change.text] },
              ],
              request: update.request && {
                title: update.request.title,
                lines: [update.request.tried, update.request.ask, update.request.noRush],
              },
            }
          : null,
        /** A request without an update: what was asked, and what to try together. */
        asked:
          !update && view.parentAsked ? { text: view.parentAsked, doTogether: b.doTogether } : null,
        nothingToDo: showsNothingToDo(b),
        timeline: view.timeline.map((t) => ({ on: t.on, text: t.text })),
        seenElsewhere: view.seenElsewhere,
      };
    };
    return {
      version: VERSION,
      language: o.language,
      showsDraft: d.showsDraft || d.hasJourneys,
      child: d.child,
      lessons: boxes.map(boxOf),
    };
  });

/** The practice tests of one child, newest first. */
export const parentTests = (db: Db, parentId: string, childId: string, o: MobileParentOpts) =>
  ownOrNull(async () => {
    const { child, tests } = await checkedTestsForParent(db, parentId, childId, o.language);
    return {
      version: VERSION,
      today: todayInSA(o.now),
      child: { id: child.id, nickname: child.nickname },
      tests: tests.map((t) => ({
        id: t.id,
        kind: t.kind,
        title: t.exam
          ? practiceExamMessagesFor(o.language).name(t.exam)
          : t.calendarEvent
            ? eventTitle(t.calendarEvent.title, o.language)
            : t.subject.name,
        subjectName: t.subject.name,
        day: saDay(t.startedAt),
        time: timeOf(t.startedAt),
        completed: t.completedAt !== null,
        answered: t.questionCount,
        total: t.total,
        marks: t.marksAwarded,
        /** Checked answers only: what waits is told apart (`waiting`). */
        of: t.marksChecked,
        waiting: t.waitingCount,
        byParent: t.byParent,
      })),
    };
  });

/** One practice test, with the answers and the marking guide: for the parent only. */
export const parentTestReport = (
  db: Db,
  parentId: string,
  childId: string,
  testId: string,
  o: MobileParentOpts,
) =>
  ownOrNull(async () => {
    const { language, allowDraftContent } = o;
    const r = await checkedTestReport(db, parentId, childId, testId, {
      language,
      allowDraftContent,
    });
    if (!r) return null;
    const { test } = r;
    const x = practiceExamMessagesFor(language);
    const ww = waitingWords(language);
    const paperMarks = r.asked.reduce((sum, a) => sum + a.marks, 0);
    return {
      version: VERSION,
      language,
      today: todayInSA(o.now),
      /** Its questions and marking guide are drafts: the website's page always says so too. */
      showsDraft: true,
      child: { id: r.child.id, nickname: r.child.nickname },
      id: test.id,
      title: r.exam
        ? x.name(r.exam)
        : test.eventTitle
          ? eventTitle(test.eventTitle, language)
          : test.subjectName,
      subjectName: test.subjectName,
      shapedLike: test.blueprintTitle,
      day: saDay(test.startedAt),
      time: timeOf(test.startedAt),
      completed: test.completed,
      total: test.total,
      marks: test.marksAwarded,
      of: test.marksChecked,
      minutes: test.minutes,
      minutesTaken: test.minutesTaken,
      metBefore: r.metBefore,
      /** A mistake was found in some of its questions later (older apps leave it out). */
      corrected: r.corrected.length > 0 ? correctedLater(r.corrected.length, language) : null,
      perTopic: r.perTopic.map((t) => ({
        id: t.id,
        title: t.title,
        marks: t.marksAwarded,
        of: t.marksChecked,
        notAnswered: t.questions - t.answered,
        waiting: t.waiting,
        waitingText: test.completed && t.waiting > 0 ? ww.waiting(t.waiting) : null,
      })),
      workOnNext: test.completed ? r.workOnNext.map((t) => t.title) : [],
      /** What that advice rests on, and the topics nothing can be said about yet. */
      restsOn: ww.restsOn,
      notKnownYet:
        test.completed && r.notKnownYet.length > 0
          ? ww.notKnown(r.notKnownYet.map((t) => t.title).join("; "))
          : null,
      mixUps: r.mixUps,
      onPaper: r.onPaper,
      missingTopics: r.missingTopics,
      partsNotAsked: r.partsNotAsked,
      /** A practice exam (LE4.09): the website's own words on what it is and is not. */
      exam: !r.exam
        ? null
        : {
            about: x.parent.about,
            onPaper: x.parent.onPaper,
            lines: [
              [
                `${x.covers(r.exam.covers)}.`,
                r.exam.notAsked.length + r.missingTopics.length > 0 && x.notEveryTopic,
                r.exam.schoolMarks > paperMarks && x.parent.shorter(paperMarks, r.exam.schoolMarks),
              ]
                .filter(Boolean)
                .join(" "),
              `${x.parent.notTheSchools} ${x.parent.notCompared}`,
              r.exam.notAsked.length > 0 && `${x.parent.notAsked} ${r.exam.notAsked.join("; ")}.`,
              r.exam.leftOut && x.parent.leftOut,
              r.exam.otherTermSections.length > 0 &&
                `${x.parent.otherTerms} ${r.exam.otherTermSections.join("; ")}.`,
              r.exam.missingSections.length > 0 &&
                `${x.parent.missing} ${r.exam.missingSections.join("; ")}.`,
            ].filter((line): line is string => !!line),
          },
      answers: r.answers.map((a) => ({
        index: a.index,
        prompt: a.prompt,
        given: a.given,
        right: a.right,
        correct: a.correct,
        workedStep: a.workedStep,
        marks: a.marks,
        marksAwarded: a.marksAwarded,
        markedBy: a.markedBy,
        nearMiss: a.nearMiss,
        written: a.written && {
          onPaper: a.written.format === "on_paper",
          accept: a.written.accept.slice(1),
          points:
            a.written.points.join("|") === a.written.pointsEn.join("|") ? [] : a.written.points,
          pointsEn: a.written.pointsEn,
          pointsTicked: a.pointsTicked ?? [],
          reasonNeedsFirst: a.written.reasonNeedsFirst === true,
          spellingCounts: a.written.spellingCounts === true,
        },
      })),
    };
  });

/** "Ready for the test?" with "Help tonight" (contains answers): for the parent only. */
export const parentReady = (db: Db, parentId: string, eventId: string, o: MobileParentOpts) =>
  ownOrNull(async () => {
    const { allowDraftContent, language, now } = o;
    const r = await readyForTest(db, parentId, eventId, { allowDraftContent, language, now });
    const marks = (
      m: { got: number; of: number; waiting: number; byParent: number } | null | undefined,
    ) => (m ? { got: m.got, of: m.of, waiting: m.waiting, byParent: m.byParent } : null);
    return {
      version: VERSION,
      today: r.today,
      showsDraft: r.showsDraft,
      child: { id: r.child.id, nickname: r.child.nickname },
      event: r.event,
      card: r.card && {
        ...readyOf(r.card),
        sentence: r.card.sentence,
        // The website's own three lines, in the parent's language.
        brief: r.brief && {
          lines: r.brief.lines.map(({ title, text }) => ({ title, text })),
          scope: r.brief.scope,
        },
        shortOfDays: r.card.shortOfDays,
        check: marks(r.card.check),
        rehearsal: marks(r.card.dressRehearsal),
        metBefore: r.card.dressRehearsal?.metBefore ?? 0,
        notAlone: r.card.dressRehearsal?.notAlone ?? 0,
      },
      help: r.help && {
        topic: displayTitle(r.help.topic.title),
        questions: r.help.questions,
        watchOut: r.help.watchOut && { kind: r.help.watchOut.kind, text: r.help.watchOut.text },
      },
    };
  });

/** The family's calendar to read: 4 weeks, or 12. */
export async function parentCalendar(
  db: Db,
  parentId: string,
  o: MobileParentOpts & { weeks?: string },
) {
  const weeks = o.weeks === "12" ? 12 : 4;
  const { language, now } = o;
  const c = await familyCalendar(db, parentId, { days: weeks * 7, language, now });
  return {
    version: VERSION,
    today: c.today,
    weeks,
    children: c.children.map(({ id, nickname, avatarKey }) => ({ id, nickname, avatarKey })),
    items: c.items.map(eventOf(o.language)),
    reminders: c.reminders.map(eventOf(o.language)),
  };
}
