/**
 * LE8 (#67 gap 15): how a child is getting on, for the parent who signed in. Behind
 * INTELLIGENT_HOME (off by default; refused in production).
 *
 * It works out nothing about learning itself. Everything comes from what already decides:
 * - what the child can do alone, is learning, or we cannot tell: the SAME source as the child's
 *   own My Progress (src/practice/child-progress.ts): the Learning Brain for Grade 6 fractions,
 *   the approved progress rules elsewhere;
 * - answers alone and answers with help: the one classification (src/evidence/classes.ts);
 * - how teaching went: the teaching journeys' own words, or teaching-record.ts for a lesson
 *   outside a journey;
 * - what comes next: the one shared planner.
 *
 * Family scope: getChild first; another family's child throws ChildNotFoundError. Read-only.
 */
import "server-only";
import type { Tally as AnswerTally } from "@/exams/answer-state";
import { learningPageData } from "@/app/account/children/[childId]/learning/learning-data";
import type { JourneyBoxProps } from "@/app/account/children/[childId]/learning/JourneyBox";
import { visibleStatuses } from "@/curriculum/status";
import type { Db } from "@/db/client";
import { officialName, parentTopicName } from "@/i18n/topic-names-for-parents";
import { saDay } from "@/diagnosis/evidence";
import { rowOf } from "@/evidence/as-worded";
import {
  countedDifferently,
  evidenceOf,
  howsOf,
  withdrawnIn,
  testAnswerId,
  workedBeforeCheck,
  type EvidenceAnswer,
  type EvidenceReader,
} from "@/evidence/child";
import { isOwn, type EvidenceClass } from "@/evidence/classes";
import { checkedTestsForParent } from "@/exams/checked-answers";
import { answersToCheck, readPlan } from "@/exams/practice-test";
import type { PaperNamed } from "@/i18n/practice-exam";
import { classifyAnswers, type Level } from "@/learning/brain";
import { showsNothingToDo } from "@/learning/engine/parent-box-rules";
import { skillNameAf } from "@/learning/engine/parent-content-af";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import type { FractionsSkillBrain } from "@/learning/fractions-brain";
import { plannerFacts } from "@/learning/planner/facts";
import { plan, WAYS_TRIED, type Reason } from "@/learning/planner/plan";
import type { Purpose, Situation } from "@/learning/planner/types";
import { teachingRecord, type TeachingRecord } from "@/learning/teaching-record";
import { todayInSA } from "@/lib/calendar";
import { getChild } from "@/lib/learners";
import { planFor } from "@/lib/study";
import { logServerError } from "@/lib/server-log";
import { missionsOn } from "@/missions/mission";
import { learningProgress } from "@/practice/child-progress";
import { lessonsOpened } from "@/practice/what-i-did";
import {
  activityOf,
  checkupsDone,
  testAnswers,
  type Activity,
  type CheckupsDone,
} from "./parent-activity";
import { factsFor, mostlyNotRight, type Facts } from "./parent-facts";
import { count, FINISHED_SHOWN, tally, workOf, type DayWork } from "./day-work";
import { itemParts, type ItemParts } from "./parent-parts";
import type { ItemPlan } from "@/i18n/parent/topic-says";

import { tellApart } from "./tell-apart";

export { tally };

/** The four groups. Never a new level: "needs" is "learning" with an existing cautious flag. */
export const GROUPS = ["alone", "learning", "needs", "unknown"] as const;
export type Group = (typeof GROUPS)[number];

/**
 * One answer. `own`: first try, no help, a question new to the child. `again`: another try after
 * help at a question already counted (so it is an answer, but not one more question).
 */
export type Answer = {
  at: Date;
  correct: boolean;
  own: boolean;
  again?: true;
  /** What it can show (src/evidence/classes.ts); `own` is worked out from it. */
  how?: EvidenceClass;
  /** The question had a mistake (src/evidence/corrections.ts): answered, but right or not is unknown. */
  withdrawn?: true;
};
export type Count = { right: number; of: number };
/** `after`: right on another try after help, at a question already counted in `own` or `helped`. */
export type Tally = {
  own: Count;
  helped: Count;
  after: number;
  kinds: Kinds;
  /** Answered, but counted nowhere above: the question had a mistake. Absent: none. */
  leftOut?: number;
};
/** What some of the same questions can show (src/evidence/classes.ts); never more questions. */
export type Kinds = {
  /** Straight after teaching: counted in `helped`. */
  taught: Count;
  /** Alone, after a break with no practice of it in between: counted in `own`. */
  later: Count;
  /** Counted in `helped` because the records cannot tell. */
  unsure: number;
};

export type ParentItem = {
  id: string;
  title: string;
  group: Group;
  answers: Answer[];
  /** The day of a later check that was not all right (the Brain's own check). Never hidden. */
  notYetLater?: string;
  /** Shown alone on this day, but the Brain's level has since gone back to "getting it". */
  slippedSince?: string;
  /** Shown without help; a later check will show whether it stays (#167). Group "learning". */
  waiting?: "later" | "due";
  /** Followed step by step by the Brain (Grade 6 fractions so far): it has a history. */
  steps?: true;
  /** The name in the school plan, where `title` is a friendlier one (small print). */
  official?: string | null;
  /** The topic a single skill belongs to; absent where the item is the topic itself. */
  topicId?: string;
  /** What the one planner has for it. */
  plan?: ItemPlan;
} & Partial<ItemParts>;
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
export type Taught = {
  subject: string;
  title: string;
  record: TeachingRecord<string>;
  /** The record says "improved", but the numbers or the skill as it is now do not bear it out. */
  mixed?: true;
};
/** A teaching journey, in the words the parent already sees on "What Wraggies knows". */
export type Journey = {
  /** The subject's code; "" where the skill's subject is not one of the child's. */
  subject: string;
  title: string;
  open: boolean;
  label: JourneyBoxProps["view"]["label"];
  status: string;
};

/** A finished practice test, practice exam or short check, whether or not the calendar knows it. */
export type FinishedTest = {
  id: string;
  kind: "test" | "exam" | "check";
  subject: string;
  subjectName: string;
  paper: PaperNamed | null;
  /** The calendar test it was made for, if there is one. */
  calendarTitle: string | null;
  at: Date;
  marks: number;
  /** Checked answers only; what still waits for the parent is told apart. */
  of: number;
  waiting: number;
  /** How many answers were right, wrong, partly right, or still wait. */
  tally: AnswerTally;
  /** Of the answers: on questions the child had met before. */
  metBefore: number;
  byParent: number;
  /** What its questions were about, in the parent's language; only for the latest few. */
  topics: string[];
  /** A practice exam: the terms its questions come from. */
  terms: number[];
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
  /** Questions the child had met before this test: not new work. */
  metBefore: number;
  /** Of `of`: the marks on answers a parent marked (FD-0124). */
  byParent: number;
};

/**
 * What was hard and is not what comes next: a topic that needs more teaching, else the one with
 * most questions not right at first. `chosenBy`: the planner's rule that put the other one first.
 * `where`: the child can choose it, or a test's study plan has it; else it is not planned yet.
 */
export type Before = {
  title: string;
  why: "needs" | "notRight";
  chosenBy: Reason | null;
  where?: "choice" | "plan";
};

/** What the one planner would offer next, with the name of what it is about. */
export type Next =
  | {
      kind: "offer";
      purpose: Purpose;
      title: string;
      testDay?: string;
      allAlone?: true;
      before?: Before;
      /** The teacher is asked about this same skill: "a short lesson next" would contradict it. */
      withTeacher?: true;
    }
  | { kind: "none"; situation: Situation; before?: Before }
  | { kind: "off" }
  | { kind: "unavailable" };

/** What the parent can do: a real request first, then an optional idea, else nothing. */
export type YouCan =
  /** `status`: where the teaching stands, in the journey's own words. */
  /** `teacher`: we ask for a chat with the teacher, not for help at home (box.update.request). */
  | { kind: "asked"; title: string; status?: string; teacher?: true }
  | { kind: "check_answers"; count: number }
  /**
   * `needs`: named because it still needs more teaching. `tried`: Wraggies has used every way of
   * helping it has here (planner, FD-0098).
   */
  | { kind: "try_together"; title: string; needs?: true; tried?: true }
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

/** How a teaching sitting's later check ended: still there, or not. */
const KEPT = ["remembered", "late_check_passed"] as const;
const NOT_KEPT = ["forgotten", "late_check_failed", "not_shown_while_practising"] as const;

/** A sitting's good check stands only while the Brain saw no poorer one on that day or later. */
export const stillKept = (
  day: string,
  brain: FractionsSkillBrain["understanding"]["laterCheck"],
): boolean => !brain || brain.passed || brain.day < day;

/**
 * The day to show at "shown alone", beside a teaching sitting's later check. The Brain may count
 * the skill as shown alone only after that check; "alone 18 Dec, still knows it 12 Dec" would make
 * no sense, so then the step stands without a day.
 */
export const aloneBefore = (alone: string | null, keptOn: string | undefined): string | null =>
  alone && keptOn && alone >= keptOn ? null : alone;

/** The level went back from "can do alone": the day it was last reached. Said, never hidden. */
export const slippedSince = (u: FractionsSkillBrain["understanding"]): string | null =>
  u.level === "getting_it" ? aloneSince(u) : null;

/**
 * May a lesson be called "better alone after it"? The record (teaching-record.ts) looks at the
 * first three answers on another day. Here nothing is added to its rule; a claim is only held
 * back: when those answers, or all answers alone since the lesson, are no better than before it,
 * or when the skill needs more teaching now.
 */
export function bornOut(
  r: Pick<TeachingRecord<string>, "taughtAt" | "before" | "anotherDay">,
  answers: readonly Answer[],
  group: Group | undefined,
): boolean {
  const since = count(
    answers.filter((a) => a.own && a.at > r.taughtAt && saDay(a.at) !== saDay(r.taughtAt)),
  );
  const better = (right: number, of: number) => right * r.before.answers > r.before.right * of;
  return (
    group !== "needs" &&
    better(r.anotherDay.right, r.anotherDay.answers) &&
    better(since.right, since.of)
  );
}

/** The day of the "can do alone" step that the present level stands on. */
export const aloneSince = (u: FractionsSkillBrain["understanding"]): string | null =>
  u.history.findLast((h) => h.level === "can_do_alone")?.day ?? null;

/**
 * The Brain's own answers on a skill. Never more often "alone" than the Brain says, and not where
 * the one classification saw teaching of the same work in ordinary practice, which it cannot see.
 */
const answersOf = (s: FractionsSkillBrain, hows: ReadonlyMap<string, EvidenceClass>): Answer[] => [
  ...classifyAnswers(s.input.history, s.input.familiar).map((use, i) => {
    const a = s.input.history.answers[i];
    const how = hows.get(rowOf(a)) ?? "not_known";
    return {
      at: a.at,
      correct: a.correct,
      own: use === "independent" && isOwn(how),
      how,
    };
  }),
  ...s.input.history.helpTries
    .filter((t) => !t.gaveUp)
    .map((t) => ({ at: t.at, correct: t.correct, own: false, again: true as const })),
];

const leftOut = (a: Pick<EvidenceAnswer, "withdrawn">) =>
  a.withdrawn ? { withdrawn: true as const } : {};

/** One stored answer as the page counts it, then any other tries at it after help. */
const asAnswers = (a: EvidenceAnswer) => {
  const about = { skill: a.skillCode, topicId: a.topicId };
  return [
    {
      ...about,
      at: a.at,
      correct: a.correct === true,
      own: isOwn(a.how),
      how: a.how,
      ...leftOut(a),
    },
    ...a.tries.map((t) => ({ ...about, ...t, own: false, again: true as const })),
  ];
};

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

type WithTitle<T> = T & { title: string };
export type NamedFacts = {
  worked: Omit<Facts["worked"], "topics"> & {
    topics: WithTitle<Facts["worked"]["topics"][number]>[];
  };
  stuck: WithTitle<Facts["stuck"][number]>[];
  right: WithTitle<Facts["right"][number]>[];
  lessons: WithTitle<Facts["lessons"][number]>[];
};
export type ParentProgress = {
  language: ParentLanguage;
  child: { id: string; nickname: string; grade: number; avatarKey: string };
  showsDraft: boolean;
  subjects: ParentSubject[];
  improved: Improved[];
  lessons: Taught[];
  journeys: Journey[];
  /** Finished practice tests, oldest first. */
  tests: TestResult[];
  /** Everything finished on the test pages, the latest first, each told as what it is (#176). */
  finished: FinishedTest[];
  next: Next;
  youCan: YouCan;
  /** What was done, in counts; null when no question was answered yet. */
  activity: Activity | null;
  /** The questions of each day, for the bars of a week or month (parent-story.ts). */
  work: DayWork[];
  /** On how many practice questions "Show me how" was opened so far (never whether it helped). */
  helpLessons: number;
  /** Finished check-ups, one entry for each topic, the latest first. */
  checkups: CheckupsDone[];
  /** Every other real request, after the one in `youCan`: none may be hidden behind the first. */
  alsoAsked: YouCan[];
  /** Answers told as "alone" before 27 December 2026 are not any more: the page says why. */
  recounted: boolean;
  /** What was done, topic by topic, while each is "we don't know yet" or "needs more teaching"; else null. */
  facts: NamedFacts | null;
};

export type ParentProgressOpts = {
  language: ParentLanguage;
  allowDraftContent: boolean;
  teachingEngine: boolean;
  now?: Date;
  /** Where another part of the same page reads the evidence too: read once (src/evidence). */
  evidence?: EvidenceReader;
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
  const evidence = await (o.evidence?.(child.id) ?? evidenceOf(db, child.id));
  const hows = howsOf(evidence);
  const withdrawn = withdrawnIn(evidence);
  const [
    progress,
    learning,
    toCheck,
    { planned, tried, planOf },
    tested,
    activity,
    checkups,
    helpLessons,
  ] = await Promise.all([
    learningProgress(db, child, { ...drafts, evidence, now }),
    learningPageData(db, parentId, childId, {
      language: o.language,
      today: todayInSA(now),
      allowDraftContent: o.allowDraftContent,
      teachingEngine: o.teachingEngine,
      now,
      evidence,
    }),
    answersToCheck(db, parentId, childId),
    whatNext(db, parentId, childId, { ...drafts, now }),
    checkedTestsForParent(db, parentId, childId, o.language),
    activityOf(db, child.id, { language: o.language, now }),
    checkupsDone(db, child.id),
    lessonsOpened(db, child.id, {}),
  ]);
  const topicIds = progress.subjects.flatMap((s) => s.topicIds);
  const inBrain = new Set(
    progress.subjects.flatMap((s) => s.items.flatMap((x) => (x.skill ? [x.skill.skillId] : []))),
  );
  const practice = evidence
    .filter((a) => a.kind === "practice" && topicIds.includes(a.topicId))
    .flatMap(asAnswers);
  // The Brain leaves the answers of teaching sittings to the journey's own account, and check-up
  // answers outside its skills to nobody: without them "with help: no answers yet" was said of a
  // child taught for weeks, and "84 of 84 right alone" of one whose check-up went wrong.
  const sittings = evidence
    .filter(
      (a) =>
        a.kind === "journey" ||
        // Left out of the skill's own account (as-worded.ts), so told here that they were answered.
        (a.kind === "skill" && (a.withdrawn || !inBrain.has(a.skillId ?? ""))),
    )
    .flatMap(asAnswers);
  const inTests = await testAnswers(db, child.id);

  // While all we can say is "we don't know yet" or "needs more teaching": also what was done, in
  // counts (parent-facts.ts).
  const littleKnown = progress.subjects.every((s) =>
    s.items.every((x) => x.state === "unknown" || x.needsTeaching),
  );
  const facts = littleKnown
    ? await factsFor(db, parentId, childId, {
        ...drafts,
        now,
        hows,
        withdrawn,
        tests: tested.tests.flatMap((t) =>
          t.completedAt ? [{ id: t.id, at: t.completedAt }] : [],
        ),
      })
    : null;

  // Names in the PARENT's language (the child's own language chooses only what counts).
  const nextTopic = planned.kind === "offer" ? planned.topicId : null;
  const shown = [
    ...new Set([
      ...progress.subjects.flatMap((s) => s.items.map((x) => x.topicId)),
      ...(nextTopic ? [nextTopic] : []),
      ...checkups.map((c) => c.topicId),
      ...(facts ? [facts.worked.topics, facts.stuck, facts.right, facts.lessons].flat() : []).map(
        (x) => x.topicId,
      ),
    ]),
  ];
  const [topics, subjectNames, nextSkill] = await Promise.all([
    db.topic.findMany({
      where: { id: { in: shown } },
      select: {
        id: true,
        title: true,
        status: true,
        weeks: true,
        term: { select: { number: true } },
        subject: {
          select: { name: true, names: { where: { language: "af" }, select: { name: true } } },
        },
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
  // The friendly name the child reads too; the official one stands beside it in small print.
  const reader = { gradeNumber: child.gradeNumber, language: o.language };
  const nameOf = parentTopicName(reader);
  const official = new Map(
    topics.map((t) => [t.id, officialName(reader, (af ? t.names[0]?.title : null) ?? t.title)]),
  );
  // A name that stands in more than one term says which one it is.
  const topicNames = tellApart(
    topics.map((t) => ({
      id: t.id,
      title: nameOf((af ? t.names[0]?.title : null) ?? t.title),
      subject: (af ? t.subject.names[0]?.name : null) ?? t.subject.name,
      term: t.term.number,
      weeks: t.weeks,
    })),
    o.language,
  );
  const topicName = (id: string) => topicNames.get(id) ?? "";
  // What the latest finished tests asked about. Named apart from the topics above: a test never
  // makes a topic of its own on these pages.
  const done = tested.tests
    .flatMap((t) => (t.completedAt ? [{ ...t, completedAt: t.completedAt }] : []))
    .sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());
  const plans = await db.practiceTest.findMany({
    where: {
      learnerProfileId: child.id,
      id: { in: done.slice(0, FINISHED_SHOWN).map((t) => t.id) },
    },
    select: { id: true, plan: true },
  });
  const termsOf = new Map(plans.map((t) => [t.id, readPlan(t.plan).paper?.covers ?? []]));
  const askedAbout = new Map(
    plans.map((t) => [t.id, [...new Set(readPlan(t.plan).items.map((i) => i.topicId))]]),
  );
  const askedTopics = await db.topic.findMany({
    where: { id: { in: [...askedAbout.values()].flat() } },
    select: {
      id: true,
      title: true,
      status: true,
      names: {
        where: { language: "af", status: { in: visibleStatuses(o.allowDraftContent) } },
        select: { title: true, status: true },
      },
    },
  });
  const askedNames = new Map(
    askedTopics.map((t) => [t.id, nameOf((af ? t.names[0]?.title : null) ?? t.title)]),
  );
  const metBefore = (test: string) =>
    evidence.filter((a) => a.kind === "test" && a.session === test && a.how === "supported").length;
  const skillName = (s: { code: string; name: string; childNameAf: string }) =>
    af ? skillNameAf(s.code, s.childNameAf) : s.name;

  const parts = await itemParts(
    db,
    child.id,
    evidence,
    progress.subjects.flatMap((s) =>
      s.items.flatMap((x) =>
        x.whole ? [{ ...x.whole, topicId: x.topicId, alone: x.state === "alone" }] : [],
      ),
    ),
    o.language,
  );
  const subjects = progress.subjects.flatMap((s): ParentSubject[] => {
    const items = s.items.map((x) => ({
      ...(x.whole && parts.get(x.topicId)),
      plan: planOf(x.topicId, x.id === x.topicId ? undefined : x.id),
      id: x.id,
      title: x.skill || x.taught ? skillName((x.skill ?? x.taught)!) : topicName(x.topicId),
      ...(!x.skill && !x.taught && { official: official.get(x.topicId) ?? null }),
      ...(x.id !== x.topicId && { topicId: x.topicId }),
      group: x.needsTeaching ? ("needs" as const) : x.state,
      // Shown alone and remembered in the teaching sittings since: the Brain's flags are older.
      ...(x.skill?.understanding.laterCheck?.passed === false &&
        !x.fromTeaching &&
        !x.waiting && {
          notYetLater: x.skill.understanding.laterCheck.day,
        }),
      ...(x.skill && { steps: true as const }),
      ...(x.waiting && { waiting: x.waiting }),
      ...(x.skill &&
        !x.fromTeaching &&
        !x.waiting &&
        slippedSince(x.skill.understanding) && {
          slippedSince: slippedSince(x.skill.understanding)!,
        }),
      answers: x.skill
        ? [...answersOf(x.skill, hows), ...sittings.filter((a) => a.skill === x.skill?.code)]
        : x.taught
          ? sittings.filter((a) => a.skill === x.taught?.code)
          : practice.filter((p) => p.topicId === x.topicId),
    }));
    items.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group));
    const answers = [
      ...practice.filter((p) => s.topicIds.includes(p.topicId)),
      ...s.items.flatMap((x) => (x.skill ? answersOf(x.skill, hows) : [])),
      ...sittings.filter((a) => s.topicIds.includes(a.topicId)),
    ];
    if (items.length === 0 && answers.length === 0) return [];
    const n = subjectNames.find((x) => x.code === s.code);
    // LE8.06: how much of the plan was practised at all, practice tests too. Never a judgement.
    const done = new Set([
      ...s.items.map((x) => x.topicId),
      ...[...practice, ...sittings, ...inTests].flatMap((a) =>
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

  // The routine check-up also comes when everything in the topic is already shown alone. One skill
  // taught step by step is not the topic: without the topic's own item nothing is said of all of it.
  const inNextTopic = progress.subjects
    .flatMap((s) => s.items)
    .filter((x) => x.topicId === nextTopic);
  const nextAllAlone =
    inNextTopic.some((x) => !x.taught) &&
    inNextTopic.every((x) => x.state === "alone" && !x.needsTeaching);

  // "Needs more teaching" beside another next step asks why (walk review, M5).
  const needing = progress.subjects.flatMap((s) => s.items).filter((x) => x.needsTeaching);
  const isNext = (x: (typeof needing)[number]) =>
    planned.kind === "offer" &&
    (planned.skillId && x.id !== x.topicId
      ? x.id === planned.skillId
      : x.topicId === planned.topicId);
  const other = !needing.some(isNext) ? needing[0] : undefined;
  const hard = facts?.stuck[0];
  const notNext = other
    ? {
        topicId: other.topicId,
        skillId: other.id === other.topicId ? undefined : other.id,
        title: subjects.flatMap((s) => s.items).find((x) => x.id === other.id)?.title ?? "",
        why: "needs" as const,
      }
    : hard && !(planned.kind === "offer" && planned.topicId === hard.topicId)
      ? {
          topicId: hard.topicId,
          skillId: undefined,
          title: topicName(hard.topicId),
          why: "notRight" as const,
        }
      : null;
  const before: Before | undefined =
    notNext &&
    notNext.title !== "" &&
    // Said already, with what does help now ("tried", in youCan).
    !tried.has(notNext.topicId) &&
    (planned.kind === "offer" || planned.kind === "none")
      ? {
          title: notNext.title,
          why: notNext.why,
          chosenBy: planned.kind === "offer" ? planned.chosenBy : null,
          ...(await whereElse(db, child, notNext, planned.others, { ...drafts, now })),
        }
      : undefined;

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
  // The Brain does not read a journey's answers, so it cannot know that the journey's own later
  // checks went well. Without this the overview said "not seen yet" where the details say "still
  // there at the later checks". Not while the skill is being taught again.
  // The latest check decides: a skill remembered once and forgotten since is not "still known".
  const mine = { learnerProfileId: child.id, skillId: { in: skills.map((s) => s.skillId) } };
  const checks = await db.learningDecision.findMany({
    where: { journey: mine, kind: { in: [...KEPT, ...NOT_KEPT] } },
    orderBy: [{ decidedOn: "asc" }, { journey: { episode: "asc" } }, { seq: "asc" }],
    select: {
      kind: true,
      decidedOn: true,
      journey: { select: { skill: { select: { code: true } } } },
    },
  });
  const lastCheck = new Map(checks.map((c) => [c.journey.skill.code, c]));
  const again = new Set(
    (
      await db.skillJourney.findMany({
        where: { ...mine, open: true },
        select: { skill: { select: { code: true } } },
      })
    ).map((j) => j.skill.code),
  );
  const workedBefore = await workedBeforeCheck(
    db,
    evidence,
    skills.map((s) => s.skillId),
  );
  const keptSince = (s: {
    skillId: string;
    code: string;
    understanding: FractionsSkillBrain["understanding"];
  }) => {
    const check = lastCheck.get(s.code);
    if (!check || again.has(s.code) || !KEPT.some((k) => k === check.kind)) return undefined;
    const day = check.decidedOn.toISOString().slice(0, 10);
    return stillKept(day, s.understanding.laterCheck) && !workedBefore(s.skillId, day)
      ? day
      : undefined;
  };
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
          lessonsTaught(s).map((record) => ({
            subject: s.subject,
            title: skillName(s),
            record,
            ...(record.verdict === "improved_after_teaching" &&
              !bornOut(
                record,
                answersOf(s, hows),
                subjects.flatMap((x) => x.items).find((x) => x.id === s.skillId)?.group,
              ) && { mixed: true as const }),
          })),
        )
        .sort((a, b) => b.record.taughtAt.getTime() - a.record.taughtAt.getTime())
    : [];

  const named = <T extends { topicId: string }>(xs: T[]) =>
    xs.map((x) => ({ ...x, title: topicName(x.topicId) })).filter((x) => x.title !== "");
  const notAlone = boxes.filter((b) => !aloneNow.has(b.code));
  const asked = requests(notAlone, toCheck);
  // A request to the parent about this very skill: no lesson on it is announced beside that.
  for (const x of subjects.flatMap((s) => s.items))
    if (asked.some((y) => y.kind === "asked" && y.title === x.title)) x.plan = { kind: "asked" };
  const nextTitle = nextSkill ? skillName(nextSkill) : nextTopic ? topicName(nextTopic) : "";

  return {
    language: o.language,
    child: {
      id: child.id,
      nickname: child.nickname,
      grade: child.gradeNumber,
      avatarKey: child.avatarKey,
    },
    showsDraft:
      progress.showsDraft ||
      lessons.length > 0 ||
      boxes.length > 0 ||
      [...topics, ...askedTopics].some(
        (t) => t.status !== "approved" || (af && t.names[0] && t.names[0].status !== "approved"),
      ) ||
      nextSkill !== null,
    subjects,
    improved: skills
      .flatMap((s) => {
        const u = s.understanding;
        const keptOn = keptSince(s);
        // "Still remembered" needs a break without practice before the check (#106); else only
        // that it was shown alone is said, with that day.
        const noBreak =
          u.level === "remembers_it" &&
          !keptOn &&
          u.laterCheck !== null &&
          workedBefore(s.skillId, u.laterCheck.day);
        const up = improvedOn(u);
        const day = up && noBreak ? (aloneSince(u) ?? up) : up;
        return day
          ? [
              {
                subject: s.subject,
                title: skillName(s),
                day: s.understanding.level === "can_do_alone" && keptOn ? keptOn : day,
                level: keptOn
                  ? ("remembers_it" as const)
                  : noBreak
                    ? ("can_do_alone" as const)
                    : u.level,
                aloneOn: aloneBefore(aloneSince(s.understanding), keptOn),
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
    finished: done.map((t) => ({
      id: t.id,
      kind: t.exam ? ("exam" as const) : t.kind === "full" ? ("test" as const) : t.kind,
      subject: t.subject.code,
      subjectName: t.subject.name,
      paper: t.exam ?? null,
      calendarTitle: t.calendarEvent?.title ?? null,
      at: t.completedAt,
      marks: t.marksAwarded,
      of: t.marksChecked,
      waiting: t.waitingCount,
      tally: t.tally,
      metBefore: metBefore(t.id),
      byParent: t.byParent,
      terms: termsOf.get(t.id) ?? [],
      topics: [...new Set((askedAbout.get(t.id) ?? []).flatMap((x) => askedNames.get(x) ?? []))],
    })),
    // Full tests only: the short "Where are we?" check finds out where to start, it is no result.
    // A practice exam (LE4.02) is not set beside other tests: its paper is another kind of paper.
    tests: tested.tests
      .flatMap((t) =>
        t.completedAt && t.kind === "full" && t.examTerm === null && t.marksTotal > 0
          ? [
              {
                id: t.id,
                subject: t.subject.code,
                subjectName: t.subject.name,
                at: t.completedAt,
                marks: t.marksAwarded,
                of: t.marksChecked,
                waiting: t.waitingCount,
                metBefore: metBefore(t.id),
                byParent: t.byParent,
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
            title: nextTitle,
            ...(planned.testDay && { testDay: planned.testDay }),
            ...(nextAllAlone && { allAlone: true as const }),
            ...(before && { before }),
            ...(teacherAskedAbout(asked, nextTitle) && { withTeacher: true as const }),
          }
        : planned.kind === "none"
          ? { kind: "none", situation: planned.situation, ...(before && { before }) }
          : planned,
    activity,
    work: workOf([
      ...subjects.flatMap((x) => x.answers.map((a) => ({ ...a, subject: x.code }))),
      ...inTests.map(({ testId, index, ...a }) => {
        const id = testAnswerId(testId, index);
        const how = hows.get(id) ?? "not_known";
        return { ...a, own: isOwn(how), how, ...leftOut({ withdrawn: withdrawn.has(id) }) };
      }),
    ]),
    helpLessons,
    recounted: countedDifferently(evidence),
    checkups: checkups.map((c) => ({ ...c, title: topicName(c.topicId) })),
    facts: facts && {
      worked: { ...facts.worked, topics: named(facts.worked.topics) },
      stuck: named(facts.stuck),
      right: named(facts.right),
      lessons: named(facts.lessons),
    },
    // An old request is not repeated once the child can do that skill alone.
    youCan: withFacts(youCan(notAlone, toCheck, subjects, tried), named(facts?.stuck ?? [])),
    alsoAsked: asked.slice(1),
  };
}

/** "You do not need to do anything" is not said beside questions that did not go right yet. */
const withFacts = (you: YouCan, stuck: NamedFacts["stuck"]): YouCan => {
  if (you.kind !== "nothing" || stuck.length === 0) return you;
  const [{ title, notRight, of }] = stuck;
  return mostlyNotRight(of - notRight, of) ? { kind: "chat" } : { kind: "try_together", title };
};

type Planned =
  | {
      kind: "offer";
      purpose: Purpose;
      topicId: string;
      skillId?: string;
      testDay?: string;
      chosenBy: Reason | null;
      others: About[];
    }
  | { kind: "none"; situation: Situation; others: About[] }
  | Exclude<Next, { kind: "offer" | "none" }>;
type About = { topicId: string; skillId?: string };
type PlanOf = (topicId: string, skillId?: string) => ItemPlan;

/**
 * Where the child can meet this topic all the same: among the planner's other choices, or in the
 * study plan for a test (what the test covers: general revision is not "for the test"). Without
 * this "not planned yet" could be untrue. Call after getChild.
 */
export async function whereElse(
  db: Db,
  child: Awaited<ReturnType<typeof getChild>>,
  x: About,
  others: About[],
  o: { allowDraftContent: boolean; now: Date },
): Promise<Pick<Before, "where">> {
  if (others.some((a) => a.topicId === x.topicId && (!x.skillId || a.skillId === x.skillId)))
    return { where: "choice" };
  const study = await planFor(db, child, { ...o, forParent: true });
  return study.plan.some(
    (d) => d.day >= study.today && d.topics.some((t) => t.id === x.topicId && !t.general),
  )
    ? { where: "plan" }
    : {};
}

/** The one planner's answer for the home screen, exactly what the child would be invited to. */
async function whatNext(
  db: Db,
  parentId: string,
  childId: string,
  o: { allowDraftContent: boolean; now: Date },
): Promise<{ planned: Planned; tried: ReadonlySet<string>; planOf: PlanOf }> {
  const none: ReadonlySet<string> = new Set();
  try {
    const facts = await plannerFacts(db, parentId, childId, o);
    const p = plan(facts, "home");
    const tried = new Set(p.forAdults.flatMap((a) => (a.reason === WAYS_TRIED ? [a.topicId] : [])));
    // The parent's own switch: the home then offers no topic (planner/home.ts).
    if (!(await missionsOn(db, childId)))
      return { planned: { kind: "off" }, tried, planOf: () => ({ kind: "off" }) };
    // A hard topic that had its help today waits for tomorrow: "not planned yet" would be untrue.
    // Not where nothing is left to offer: that is told to the adults instead.
    const told = new Set(p.forAdults.map((a) => a.topicId));
    const waiting = (facts.difficulties ?? []).filter(
      (d) => !!facts.helpedToday?.includes(d.topicId) && !told.has(d.topicId),
    );
    const others: About[] = [
      ...p.alternatives.map(({ topicId, skillId }) => ({ topicId, skillId })),
      ...waiting.map(({ topicId }) => ({ topicId })),
    ];
    // The same answer, asked about one topic or skill.
    const planOf: PlanOf = (topicId, skillId) => {
      const about = (c: { topicId: string; skillId?: string }) =>
        c.topicId === topicId && (!skillId || c.skillId === skillId);
      const c = [...(p.primary ? [p.primary] : []), ...p.alternatives].find(about);
      if (!c || (tried.has(topicId) && c !== p.primary))
        return tried.has(topicId)
          ? { kind: "tried" }
          : waiting.some((d) => d.topicId === topicId)
            ? { kind: "later" }
            : { kind: "none" };
      const detail = c.source === "difficulty" ? (c.detail as { alone?: true } | undefined) : null;
      return {
        kind: "offer",
        first: c === p.primary,
        purpose: c.purpose,
        ...(detail && { help: detail.alone ? ("alone" as const) : ("lesson" as const) }),
        ...(c.testDay && { testDay: c.testDay }),
      };
    };
    if (!p.primary)
      return { planned: { kind: "none", situation: p.situation, others }, tried, planOf };
    const { purpose, topicId, skillId, testDay } = p.primary;
    return {
      planned: { kind: "offer", purpose, topicId, skillId, testDay, chosenBy: p.chosenBy, others },
      tried,
      planOf,
    };
  } catch (error) {
    logServerError(error, { event: "parent_progress_next" });
    return {
      planned: { kind: "unavailable" },
      tried: none,
      planOf: () => ({ kind: "unavailable" }),
    };
  }
}

type Boxes = readonly { title: string; box: JourneyBoxProps }[];

/** Every real request, one for each skill, then the answers only the parent can check. */
export function requests(boxes: Boxes, toCheck: number): YouCan[] {
  const asked = boxes.filter(({ box }) => (box.update ? box.update.request : box.view.parentAsked));
  return [
    ...asked
      .filter(
        (b, i) =>
          asked.findIndex(
            (x) => x.title === b.title && !!x.box.update?.request === !!b.box.update?.request,
          ) === i,
      )
      .map(({ title, box }) => ({
        kind: "asked" as const,
        title,
        status: box.view.status,
        ...(box.update?.request && { teacher: true as const }),
      })),
    ...(toCheck > 0 ? [{ kind: "check_answers" as const, count: toCheck }] : []),
  ];
}

/** "Wraggies has done what it can here", so no lesson on this same skill is announced beside it. */
export const teacherAskedAbout = (asked: readonly YouCan[], title: string) =>
  asked.some((x) => x.kind === "asked" && !!x.teacher && x.title === title);

/** Only a real request asks something of the parent; everything else is optional. */
export function youCan(
  boxes: Boxes,
  toCheck: number,
  subjects: readonly ParentSubject[],
  /** Topics where every way of helping in the app was tried (planner). */
  tried: ReadonlySet<string> = new Set(),
): YouCan {
  const [first] = requests(boxes, toCheck);
  if (first) return first;
  const needs = subjects.flatMap((s) => s.items).filter((x) => x.group === "needs");
  // The planner judges the whole topic, so it can be tried before one objective is flagged.
  const stuck = subjects
    .flatMap((s) => s.items)
    .find((x) => x.group !== "alone" && tried.has(x.id));
  if (stuck) return { kind: "try_together", title: stuck.title, tried: true };
  // Never "ask your child to show you" what was mostly not right: then only a chat.
  const together = needs.find((x) => {
    const { right, of } = count(x.answers.filter((a) => !a.again));
    return !mostlyNotRight(right, of);
  });
  if (together) return { kind: "try_together", title: together.title, needs: true };
  if (needs.length > 0) return { kind: "chat" };
  // OQ327: where a journey may not say "nothing to do", neither may this page.
  if (boxes.some(({ box }) => !showsNothingToDo(box))) return { kind: "chat" };
  return { kind: "nothing" };
}
