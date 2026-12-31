/**
 * The Exam Centre (LE4.12, EXP-18, #67 Q6-a): getting ready for a test without a calendar event.
 * It only gathers what exists: the child's recorded tests, their own practice tests, and the
 * topics that already have questions. It makes no question, pattern, mark or recommendation.
 *
 * One Brain (planner decision 1, #38): a topic the Brain holds is not offered for a test, and the
 * start checks that again on the server. The child is given no reason.
 */
import "@/practice/fair-draw";
import type { Db } from "@/db/client";
import { learnerOptions, subjectsForGrade, topicsForSubject } from "@/curriculum/browse";
import { heldObjectives } from "@/learning/planner/held-objectives";
import { testPracticeHeld } from "@/learning/planner/test-holds";
import { TOPIC_KINDS, childCalendar, addDays, todayInSA } from "@/lib/calendar";
import { topicsWithPracticeQuestions } from "@/practice/session";
import { WRITTEN_MIN_GRADE } from "@/questions/written";
import {
  canPracticeTest,
  childPracticeTests,
  startChosenTest,
  startPracticeTest,
  testScope,
} from "./practice-test";
import { examBlueprint, examChoices, startExam } from "./practice-exam";
import { restingTopics } from "./resting";
import { checkOfferToday } from "./where-are-we";

type Learner = Parameters<typeof startPracticeTest>[1];
type Opts = { allowDraftContent: boolean; now?: Date };

/** How far ahead recorded tests are listed: four weeks (the child's calendar shows eight). */
export const COMING_DAYS = 28;

/**
 * Marked practice tests begin in Grade 4, for a test they choose and for one on the calendar
 * (#105): younger children practise the topics and get the short check without marks.
 */
export const canChooseTest = (learner: { gradeNumber: number }) =>
  learner.gradeNumber >= WRITTEN_MIN_GRADE;

/**
 * A recorded test in Grades 1 to 3 is never a card without a button (#105): with no short check to
 * offer now, the way to Learn stands there.
 */
export const wayToLearn = (
  learner: { gradeNumber: number },
  offer: { canTest: boolean; check: unknown },
) => !canChooseTest(learner) && !offer.canTest && !offer.check;

/** The front page: recorded tests, tests to carry on with, every subject, finished tests. */
export async function examCentre(db: Db, learner: Learner, opts: Opts) {
  const today = todayInSA(opts.now);
  const [calendar, mine, { subjects, showsDraft }] = await Promise.all([
    childCalendar(db, learner.id, today, addDays(today, COMING_DAYS)),
    childPracticeTests(db, learner.id, opts.now),
    subjectsForGrade(db, learnerOptions(learner, opts.allowDraftContent)),
  ]);
  const recorded = calendar.filter((e) => TOPIC_KINDS.includes(e.kind) && !e.done);
  const resting = await restingTopics(
    db,
    learner,
    [
      ...recorded.flatMap((e) => e.topics.map((t) => t.id)),
      ...mine.carryOn.flatMap((t) => t.topicIds),
    ],
    opts,
  );
  // Nor one that would still ask a skill the Brain waits with or stopped (question 363).
  const waiting = await heldObjectives(
    db,
    learner,
    mine.carryOn.flatMap((t) => t.topicIds),
    opts.now,
  );
  /** Grades 1 to 3: the short check while it is offered, else the way to Learn. */
  const young = async (eventId: string) => {
    const check = canChooseTest(learner) ? null : await checkOfferToday(db, learner, eventId, opts);
    return { check, toLearn: wayToLearn(learner, { canTest: false, check }) };
  };
  const coming = [];
  for (const e of recorded)
    coming.push({
      id: e.id,
      title: e.title,
      day: e.day,
      subjectCode: e.subject?.code ?? null,
      ...(await young(e.id)),
      canTest:
        canChooseTest(learner) &&
        !e.topics.some((t) => resting.has(t.id)) &&
        (await canPracticeTest(db, learner, e.id, opts.allowDraftContent, opts.now)),
    });
  return {
    today,
    coming,
    carryOn: mine.carryOn.filter(
      (t) =>
        canChooseTest(learner) &&
        // A practice exam of the child's grade now, not of last year's.
        (t.examTerm === null ||
          t.blueprintId === examBlueprint(t.subjectCode, learner.gradeNumber, t.examTerm)?.id) &&
        !t.topicIds.some((id) => resting.has(id)) &&
        !t.leftObjectiveIds.some((id) => waiting.has(id)),
    ),
    done: mine.done,
    subjects,
    showsDraft,
  };
}

/** One subject's topics that can be in a practice test now, by term. Null: not their subject. */
export async function examTopics(db: Db, learner: Learner, subjectCode: string, opts: Opts) {
  const data = await topicsForSubject(
    db,
    subjectCode,
    learnerOptions(learner, opts.allowDraftContent),
  );
  if (!data) return null;
  const ids = data.terms.flatMap((t) => t.topics.map((x) => x.id));
  const askable = await topicsWithPracticeQuestions(
    db,
    learner,
    ids,
    opts.allowDraftContent,
    await heldObjectives(db, learner, ids, opts.now),
  );
  const resting = await restingTopics(db, learner, [...askable], opts);
  return {
    subject: data.subject,
    showsDraft: data.showsDraft,
    /** LE4.02: the practice exams of this subject (none unless drafts may be shown). */
    exams: examChoices(learner, data.subject.code, opts),
    terms: data.terms
      .map((t) => ({
        ...t,
        topics: t.topics.filter((x) => askable.has(x.id) && !resting.has(x.id)),
      }))
      .filter((t) => t.topics.length > 0),
  };
}

export type StartResult = { ok: true; testId: string } | { ok: false; reason: "held" | "nothing" };

/** Start a test on the child's own choice of topics, every rule checked again. */
export async function startChosen(
  db: Db,
  learner: Learner,
  input: { subjectCode: string; topicIds: string[] },
  opts: Opts,
  parts?: Parameters<typeof startChosenTest>[4],
): Promise<StartResult> {
  if (!canChooseTest(learner)) return { ok: false, reason: "nothing" };
  if (await testPracticeHeld(db, learner, input.topicIds, opts))
    return { ok: false, reason: "held" };
  const testId = await startChosenTest(db, learner, input, opts, parts);
  return testId ? { ok: true, testId } : { ok: false, reason: "nothing" };
}

/** Another test on the same topics (or another practice exam of the same kind) as the child's own. */
export async function startAnother(
  db: Db,
  learner: Learner,
  testId: string,
  opts: Opts,
): Promise<(StartResult & { subjectCode: string }) | null> {
  const scope = await testScope(db, learner.id, testId);
  if (!scope) return null;
  if (scope.examTerm !== null) {
    const id = await startExam(db, learner, scope.subjectCode, scope.examTerm, opts);
    const { subjectCode } = scope;
    return id
      ? { ok: true, testId: id, subjectCode }
      : { ok: false, reason: "nothing", subjectCode };
  }
  return {
    ...(await startChosen(db, learner, scope, opts, scope.parts)),
    subjectCode: scope.subjectCode,
  };
}
