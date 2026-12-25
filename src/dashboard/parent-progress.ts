/**
 * LE8 (#67 gap 15): how a child is getting on, for the parent who signed in. Behind
 * INTELLIGENT_HOME (off by default; refused in production).
 *
 * It works out nothing about learning itself. Everything comes from what already decides:
 * - what the child can do alone, is learning, or we cannot tell: the SAME source as the child's
 *   own My Progress (src/practice/child-progress.ts): the Learning Brain for Grade 6 fractions,
 *   the approved progress rules elsewhere;
 * - answers alone and answers with help: the one independence rule (independence.ts);
 * - how teaching went: the teaching journeys' own words, or teaching-record.ts for a lesson
 *   outside a journey;
 * - what comes next: the one shared planner.
 *
 * Family scope: getChild first; another family's child throws ChildNotFoundError. Read-only.
 */
import "server-only";
import { learningPageData } from "@/app/account/children/[childId]/learning/learning-data";
import type { JourneyBoxProps } from "@/app/account/children/[childId]/learning/JourneyBox";
import { visibleStatuses } from "@/curriculum/status";
import type { Db } from "@/db/client";
import { saDay } from "@/diagnosis/evidence";
import { practiceAnswers, repeatedInTests } from "@/exams/own-work";
import { answersToCheck, practiceTestsForParent } from "@/exams/practice-test";
import { classifyAnswers, type Level } from "@/learning/brain";
import { ownWork, type SittingPlan } from "@/learning/engine/own-work";
import { showsNothingToDo } from "@/learning/engine/parent-box-rules";
import { skillNameAf } from "@/learning/engine/parent-content-af";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import type { FractionsSkillBrain } from "@/learning/fractions-brain";
import { plannerFacts } from "@/learning/planner/facts";
import { plan } from "@/learning/planner/plan";
import type { Purpose, Situation } from "@/learning/planner/types";
import { teachingRecord, type TeachingRecord } from "@/learning/teaching-record";
import { todayInSA } from "@/lib/calendar";
import { getChild } from "@/lib/learners";
import { missionsOn } from "@/missions/mission";
import { learningProgress } from "@/practice/child-progress";

/** The four groups. Never a new level: "needs" is "learning" with an existing cautious flag. */
export const GROUPS = ["alone", "learning", "needs", "unknown"] as const;
export type Group = (typeof GROUPS)[number];

/** One answer. `own`: first try, no help, a question new to the child. */
export type Answer = { at: Date; correct: boolean; own: boolean };
export type Count = { right: number; of: number };
export type Tally = { own: Count; helped: Count };

const count = (xs: readonly Answer[]): Count => ({
  right: xs.filter((x) => x.correct).length,
  of: xs.length,
});
export const tally = (xs: readonly Answer[]): Tally => ({
  own: count(xs.filter((x) => x.own)),
  helped: count(xs.filter((x) => !x.own)),
});

export type ParentItem = {
  id: string;
  title: string;
  group: Group;
  answers: Answer[];
  /** The day of a later check that was not all right (the Brain's own check). Never hidden. */
  notYetLater?: string;
};
export type ParentSubject = {
  code: string;
  name: string;
  items: ParentItem[];
  /** Every answer in the subject, also on topics about which nothing can be said yet. */
  answers: Answer[];
  /** Topics practised at all, of the topics Wraggies has for the grade: a count, no judgement. */
  practised: { done: number; of: number };
};
/**
 * The child has now shown a skill alone, or still knew it later. That is what was SEEN: the level
 * also rises when a child who was never wrong has simply answered enough, so it is not called
 * "improved" (that word belongs to a lesson with a difficulty seen before it, teaching-record.ts).
 */
export type Improved = {
  subject: string;
  title: string;
  day: string;
  level: Level;
  /** The day it was first shown alone; null when the Brain's history has no such step. */
  aloneOn: string | null;
};
/** A lesson outside a teaching journey, and what the child showed alone before and after it. */
export type Taught = { subject: string; title: string; record: TeachingRecord<string> };
/** A teaching journey, in the words the parent already sees on "What Wraggies knows". */
export type Journey = {
  /** The subject's code; "" where the skill's subject is not one of the child's. */
  subject: string;
  title: string;
  open: boolean;
  label: JourneyBoxProps["view"]["label"];
  status: string;
};

/**
 * One finished practice test: the child's own work, no hints. Results stand side by side and are
 * never joined or compared: which tests are alike enough waits for a teacher (open question 370).
 */
export type TestResult = {
  id: string;
  /** The subject's code. */
  subject: string;
  subjectName: string;
  at: Date;
  marks: number;
  of: number;
  /** Written answers the parent still has to check: the marks are not final. */
  waiting: number;
  /** Questions the child had met before this test (own-work.ts): not new work. */
  metBefore: number;
};

/** What the one planner would offer next, with the name of what it is about. */
export type Next =
  | { kind: "offer"; purpose: Purpose; title: string; testDay?: string; allAlone?: true }
  | { kind: "none"; situation: Situation }
  | { kind: "off" }
  | { kind: "unavailable" };

/** What the parent can do: a real request first, then an optional idea, else nothing. */
export type YouCan =
  | { kind: "asked"; title: string }
  | { kind: "check_answers"; count: number }
  | { kind: "try_together"; title: string }
  | { kind: "chat" }
  | { kind: "nothing" };

const RANK: Level[] = ["not_enough_evidence", "getting_it", "can_do_alone", "remembers_it"];

/** The Brain's own history: did the level go UP to where it is now? (Never from "not enough".) */
export function improvedOn(u: FractionsSkillBrain["understanding"]): string | null {
  const [before, last] = u.history.slice(-2);
  if (!last || last.level !== u.level || u.pattern === "pattern") return null;
  if (last.level !== "can_do_alone" && last.level !== "remembers_it") return null;
  return RANK.indexOf(before.level) >= 1 && RANK.indexOf(before.level) < RANK.indexOf(last.level)
    ? last.day
    : null;
}

/** The day of the "can do alone" step that the present level stands on. */
export const aloneSince = (u: FractionsSkillBrain["understanding"]): string | null =>
  u.history.findLast((h) => h.level === "can_do_alone")?.day ?? null;

const answersOf = (s: FractionsSkillBrain): Answer[] => [
  ...classifyAnswers(s.input.history, s.input.familiar).map((use, i) => {
    const a = s.input.history.answers[i];
    return { at: a.at, correct: a.correct, own: use === "independent" };
  }),
  ...s.input.history.helpTries
    .filter((t) => !t.gaveUp)
    .map((t) => ({ at: t.at, correct: t.correct, own: false })),
];

/**
 * The answers of a child's teaching sittings. The Brain leaves them to the journey's own account,
 * so without this the page said "with help: no answers yet" of a child taught for weeks. Which of
 * them were the child's own work is the engine's one rule (own-work.ts). Call after getChild.
 */
async function sittingAnswers(db: Db, childId: string) {
  const attempts = await db.attempt.findMany({
    where: { learnerProfileId: childId, practiceSession: { kind: "journey" } },
    orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
    select: {
      answeredAt: true,
      isCorrect: true,
      hintShown: true,
      shown: true,
      questionIndex: true,
      skill: { select: { code: true, topicId: true } },
      practiceSession: { select: { plan: true } },
      helpTries: {
        where: { gaveUp: false },
        select: { answeredAt: true, isCorrect: true },
      },
    },
  });
  return attempts.flatMap((a) => {
    if (!a.skill) return [];
    const about = { skill: a.skill.code, topicId: a.skill.topicId };
    const own = ownWork((a.practiceSession.plan ?? {}) as unknown as SittingPlan, a);
    return [
      { ...about, at: a.answeredAt, correct: a.isCorrect, own },
      ...a.helpTries.map((t) => ({
        ...about,
        at: t.answeredAt,
        correct: t.isCorrect,
        own: false,
      })),
    ];
  });
}

/**
 * The lessons on one skill, newest first, each with its own record. A day of teaching is one
 * lesson; answers after the next day of teaching belong to that one.
 */
export function lessonsTaught(s: Pick<FractionsSkillBrain, "code" | "input">) {
  const { history, familiar } = s.input;
  const teaching = history.sessions
    .filter((x) => x.kind === "lesson" || x.kind === "guided" || x.kind === "journey")
    .sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime());
  const days = [...new Set(teaching.map((x) => saDay(x.startedAt)))];
  const uses = classifyAnswers(history, familiar);
  const answers = history.answers.map((a, i) => ({
    at: a.at,
    correct: a.correct,
    independent: uses[i] === "independent",
  }));
  return days
    .flatMap((day, i) => {
      const lesson = teaching.find(
        (x) => x.kind === "lesson" && x.completedAt && saDay(x.startedAt) === day,
      );
      if (!lesson) return [];
      const next = teaching.find((x) => saDay(x.startedAt) === days[i + 1]);
      return [
        teachingRecord(
          {
            idea: s.code,
            taughtAt: lesson.startedAt,
            explanations: [],
            checks: [],
            stopped: false,
            retry: null,
          },
          answers,
          next?.startedAt ?? null,
        ),
      ];
    })
    .reverse();
}

export type ParentProgress = {
  language: ParentLanguage;
  child: { id: string; nickname: string; grade: number };
  showsDraft: boolean;
  subjects: ParentSubject[];
  improved: Improved[];
  lessons: Taught[];
  journeys: Journey[];
  /** Finished practice tests, oldest first. */
  tests: TestResult[];
  next: Next;
  youCan: YouCan;
};

export type ParentProgressOpts = {
  language: ParentLanguage;
  allowDraftContent: boolean;
  teachingEngine: boolean;
  now?: Date;
};

export async function parentProgress(
  db: Db,
  parentId: string,
  childId: string,
  o: ParentProgressOpts,
): Promise<ParentProgress> {
  const child = await getChild(db, parentId, childId);
  const now = o.now ?? new Date();
  const af = o.language === "af";
  const drafts = { allowDraftContent: o.allowDraftContent };
  const [progress, learning, toCheck, planned, tested] = await Promise.all([
    learningProgress(db, child, drafts),
    learningPageData(db, parentId, childId, {
      language: o.language,
      today: todayInSA(now),
      allowDraftContent: o.allowDraftContent,
      teachingEngine: o.teachingEngine,
      now,
    }),
    answersToCheck(db, parentId, childId),
    whatNext(db, parentId, childId, { ...drafts, now }),
    practiceTestsForParent(db, parentId, childId, o.language),
  ]);
  const topicIds = progress.subjects.flatMap((s) => s.topicIds);
  const [practice, sittings, repeated] = await Promise.all([
    practiceAnswers(db, child.id, topicIds),
    sittingAnswers(db, child.id),
    repeatedInTests(
      db,
      child.id,
      tested.tests.map((t) => t.id),
    ),
  ]);

  // Names in the PARENT's language (the child's own language chooses only what counts).
  const nextTopic = planned.kind === "offer" ? planned.topicId : null;
  const shown = [
    ...new Set([
      ...progress.subjects.flatMap((s) => s.items.map((x) => x.topicId)),
      ...(nextTopic ? [nextTopic] : []),
    ]),
  ];
  const [topics, subjectNames, nextSkill] = await Promise.all([
    db.topic.findMany({
      where: { id: { in: shown } },
      select: {
        id: true,
        title: true,
        status: true,
        names: {
          where: { language: "af", status: { in: visibleStatuses(o.allowDraftContent) } },
          select: { title: true, status: true },
        },
      },
    }),
    db.subject.findMany({
      where: { code: { in: progress.subjects.map((s) => s.code) } },
      select: { code: true, name: true, names: { where: { language: "af" } } },
    }),
    planned.kind === "offer" && planned.skillId
      ? db.diagnosticSkill.findUnique({
          where: { id: planned.skillId },
          select: { code: true, name: true, childNameAf: true },
        })
      : null,
  ]);
  const topicName = (id: string) => {
    const t = topics.find((x) => x.id === id);
    return (af ? t?.names[0]?.title : null) ?? t?.title ?? "";
  };
  const skillName = (s: { code: string; name: string; childNameAf: string }) =>
    af ? skillNameAf(s.code, s.childNameAf) : s.name;

  const subjects = progress.subjects.flatMap((s): ParentSubject[] => {
    const items = s.items.map((x) => ({
      id: x.id,
      title: x.skill ? skillName(x.skill) : topicName(x.topicId),
      group: x.needsTeaching ? ("needs" as const) : x.state,
      ...(x.skill?.understanding.laterCheck?.passed === false && {
        notYetLater: x.skill.understanding.laterCheck.day,
      }),
      answers: x.skill
        ? [...answersOf(x.skill), ...sittings.filter((a) => a.skill === x.skill?.code)]
        : practice.filter((p) => p.topicId === x.topicId),
    }));
    items.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group));
    const answers = [
      ...practice.filter((p) => s.topicIds.includes(p.topicId)),
      ...s.items.flatMap((x) => (x.skill ? answersOf(x.skill) : [])),
      ...sittings.filter((a) => s.topicIds.includes(a.topicId)),
    ];
    if (items.length === 0 && answers.length === 0) return [];
    const n = subjectNames.find((x) => x.code === s.code);
    // LE8.06: how much of the plan was practised at all. A count, never a judgement.
    const done = new Set([
      ...s.items.map((x) => x.topicId),
      ...[...practice, ...sittings].flatMap((a) =>
        s.topicIds.includes(a.topicId) ? [a.topicId] : [],
      ),
    ]).size;
    return [
      {
        code: s.code,
        name: (af ? n?.names[0]?.name : null) ?? n?.name ?? "",
        items,
        answers,
        practised: { done, of: s.topicIds.length },
      },
    ];
  });

  // The routine check-up also comes when everything in the topic is already shown alone.
  const inNextTopic = progress.subjects
    .flatMap((s) => s.items)
    .filter((x) => x.topicId === nextTopic);
  const nextAllAlone =
    inNextTopic.length > 0 && inNextTopic.every((x) => x.state === "alone" && !x.needsTeaching);

  const skills = progress.subjects.flatMap((s) =>
    s.items.flatMap((x) => (x.skill ? [{ ...x.skill, subject: s.code }] : [])),
  );
  const boxes = [
    ...learning.topics.flatMap((t) =>
      t.skills.flatMap((s) =>
        learning.journeysOf(s).map((box) => ({ code: s.code, title: skillName(s), box })),
      ),
    ),
    ...learning.others.flatMap((k) =>
      k.journeys.map((box) => ({ code: k.code, title: k.name, box })),
    ),
  ];
  // For the parent's subject filter (LE8.37): the subject of each journey's skill.
  const journeySubjects = new Map(
    (
      await db.diagnosticSkill.findMany({
        where: { code: { in: boxes.map((b) => b.code) } },
        // The active curriculum last, so its subject wins; an older journey still has one.
        orderBy: { curriculumVersion: { isActive: "asc" } },
        select: { code: true, topic: { select: { subject: { select: { code: true } } } } },
      })
    ).map((s) => [s.code, s.topic.subject.code]),
  );
  // A journey keeps its own account of its answers (the Brain does not read them), so a skill
  // with a journey never gets a second, different verdict from teaching-record.ts.
  const inJourney = new Set(boxes.map((b) => b.code));
  const aloneNow = new Set(
    progress.subjects.flatMap((s) =>
      s.items.flatMap((x) => (x.skill && x.state === "alone" ? [x.skill.code] : [])),
    ),
  );
  // Teaching-record's own rule (plan 8.4): not shown to a parent before the teacher's review, so
  // only where drafts are allowed (never the default in production) and with the draft banner.
  const lessons = o.allowDraftContent
    ? skills
        .filter((s) => !inJourney.has(s.code))
        .flatMap((s) =>
          lessonsTaught(s).map((record) => ({ subject: s.subject, title: skillName(s), record })),
        )
        .sort((a, b) => b.record.taughtAt.getTime() - a.record.taughtAt.getTime())
    : [];

  return {
    language: o.language,
    child: { id: child.id, nickname: child.nickname, grade: child.gradeNumber },
    showsDraft:
      progress.showsDraft ||
      lessons.length > 0 ||
      boxes.length > 0 ||
      topics.some(
        (t) => t.status !== "approved" || (af && t.names[0] && t.names[0].status !== "approved"),
      ) ||
      nextSkill !== null,
    subjects,
    improved: skills
      .flatMap((s) => {
        const day = improvedOn(s.understanding);
        return day
          ? [
              {
                subject: s.subject,
                title: skillName(s),
                day,
                level: s.understanding.level,
                aloneOn: aloneSince(s.understanding),
              },
            ]
          : [];
      })
      .sort((a, b) => b.day.localeCompare(a.day)),
    lessons,
    journeys: boxes.map(({ code, title, box }) => ({
      subject: journeySubjects.get(code) ?? "",
      title,
      open: box.view.label !== "Finished" && box.view.label !== "Stopped early",
      label: box.view.label,
      status: box.view.status,
    })),
    // Full tests only: the short "Where are we?" check finds out where to start, it is no result.
    tests: tested.tests
      .flatMap((t) =>
        t.completedAt && t.kind === "full" && t.marksTotal > 0
          ? [
              {
                id: t.id,
                subject: t.subject.code,
                subjectName: t.subject.name,
                at: t.completedAt,
                marks: t.marksAwarded,
                of: t.marksTotal,
                waiting: t.waitingCount,
                metBefore: repeated.get(t.id)?.size ?? 0,
              },
            ]
          : [],
      )
      .sort((a, b) => a.at.getTime() - b.at.getTime()),
    next:
      planned.kind === "offer"
        ? {
            kind: "offer",
            purpose: planned.purpose,
            title: nextSkill ? skillName(nextSkill) : topicName(planned.topicId),
            ...(planned.testDay && { testDay: planned.testDay }),
            ...(nextAllAlone && { allAlone: true as const }),
          }
        : planned,
    // An old request is not repeated once the child can do that skill alone.
    youCan: youCan(
      boxes.filter((b) => !aloneNow.has(b.code)),
      toCheck,
      subjects,
    ),
  };
}

type Planned =
  | { kind: "offer"; purpose: Purpose; topicId: string; skillId?: string; testDay?: string }
  | Exclude<Next, { kind: "offer" }>;

/** The one planner's answer for the home screen, exactly what the child would be invited to. */
async function whatNext(
  db: Db,
  parentId: string,
  childId: string,
  o: { allowDraftContent: boolean; now: Date },
): Promise<Planned> {
  try {
    const p = plan(await plannerFacts(db, parentId, childId, o), "home");
    // The parent's own switch: the home then offers no topic (planner/home.ts).
    if (!(await missionsOn(db, childId))) return { kind: "off" };
    if (!p.primary) return { kind: "none", situation: p.situation };
    const { purpose, topicId, skillId, testDay } = p.primary;
    return { kind: "offer", purpose, topicId, skillId, testDay };
  } catch (error) {
    console.error("parent progress: no next step to show", error);
    return { kind: "unavailable" };
  }
}

/** Only a real request asks something of the parent; everything else is optional. */
export function youCan(
  boxes: readonly { title: string; box: JourneyBoxProps }[],
  toCheck: number,
  subjects: readonly ParentSubject[],
): YouCan {
  const asked = boxes.find(({ box }) => (box.update ? box.update.request : box.view.parentAsked));
  if (asked) return { kind: "asked", title: asked.title };
  if (toCheck > 0) return { kind: "check_answers", count: toCheck };
  const needs = subjects.flatMap((s) => s.items).find((x) => x.group === "needs");
  if (needs) return { kind: "try_together", title: needs.title };
  // OQ327: where a journey may not say "nothing to do", neither may this page.
  if (boxes.some(({ box }) => !showsNothingToDo(box))) return { kind: "chat" };
  return { kind: "nothing" };
}
