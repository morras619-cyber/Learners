/**
 * A practice test, said only from answers that have really been checked (audit WMI3, item B1).
 *
 * A written answer that still waits for the parent is neither wrong nor "answered": it is named
 * as waiting, its marks are left out of "got" and of "out of", and "What to work on next" needs
 * at least two checked answers on the topic. No mark and no threshold is changed here: these
 * functions read the stored report (practice-test.ts, part of the content version) and put the
 * waiting answers apart. Every page and the phone use these, never the report below them.
 */
import "@/practice/fair-draw";
import type { Db } from "@/db/client";
import type { Language } from "@/i18n/languages";
import { answerState, tallyOf } from "./answer-state";
import {
  type Plan,
  practiceTestReport,
  practiceTestsForParent,
  readPlan,
  testResult,
} from "./practice-test";
import { isRealSlip, testsLanguageItself } from "./slip-note";

/**
 * This many checked answers on a topic before anything is suggested. The number is the one of
 * Stage 31d; what is new is that they must be checked. Not yet confirmed: open question 70.
 */
export const MIN_CHECKED = 2;

/** What its questions are written in: a language subject's own language, else the child's. */
const questionLanguage = (subject: string, child: Language): Language =>
  subject.startsWith("ENG") ? "en" : subject.startsWith("AFR") ? "af" : child;

type Report = NonNullable<Awaited<ReturnType<typeof practiceTestReport>>>;
type Counted = Pick<Report["answers"][number], "topicId" | "marks" | "marksAwarded">;

/** Not checked yet: no mark was given, by the app or by the parent. */
const waits = (a: Pick<Counted, "marksAwarded">) => a.marksAwarded === null;
const sum = (xs: Pick<Counted, "marks">[]) => xs.reduce((s, a) => s + a.marks, 0);

/** The parts of a report that depend on which answers were checked. */
export function onlyChecked<
  T extends { id: string },
  W extends { id: string },
  A extends Counted,
>(r: {
  perTopic: T[];
  workOnNext: W[];
  answers: (A & { index?: number })[];
  corrected?: number[];
}) {
  const of = (id: string) => r.answers.filter((a) => a.topicId === id);
  const checked = (id: string) => of(id).filter((a) => !waits(a)).length;
  const perTopic = r.perTopic.map((t) => ({
    ...t,
    checked: checked(t.id),
    waiting: of(t.id).filter(waits).length,
  }));
  return {
    perTopic,
    workOnNext: r.workOnNext.filter(
      (t) =>
        of(t.id).filter((a) => !waits(a) && !r.corrected?.includes(a.index ?? -1)).length >=
        MIN_CHECKED,
    ),
    /** Too few checked answers to say anything, because answers still wait. */
    notKnownYet: perTopic.filter((t) => t.waiting > 0 && t.checked < MIN_CHECKED),
    marksChecked: sum(r.answers.filter((a) => !waits(a))),
  };
}

/** The sections of a practice exam, each with the number of its answers that still wait. */
function withWaiting<S>(
  { items, paper }: Pick<Plan, "items" | "paper">,
  sections: S[],
  answers: (Counted & { index: number })[],
) {
  return sections.map((s, i) => ({
    ...s,
    waiting: answers.filter((a) => waits(a) && items[a.index].section === paper?.sections[i].key)
      .length,
  }));
}

/** One practice test for its parent (only their own child: practiceTestReport checks that). */
export async function checkedTestReport(...args: Parameters<typeof practiceTestReport>) {
  const r = await practiceTestReport(...args);
  if (!r) return null;
  const c = onlyChecked(r);
  // practiceTestReport has already checked that this is the parent's own child's test.
  const stored = await args[0].practiceTest.findUniqueOrThrow({
    where: { id: r.test.id },
    select: { plan: true, subject: { select: { code: true } } },
  });
  const plan = readPlan(stored.plan);
  const exam = r.exam && {
    ...r.exam,
    sections: withWaiting(plan, r.exam.sections, r.answers),
  };
  const ofLanguage = await testsLanguageItself(
    args[0],
    r.answers.flatMap((a) => (a.nearMiss ? [r.asked[a.index].questionId] : [])),
  );
  return {
    ...r,
    subjectCode: stored.subject.code,
    questionLanguage: questionLanguage(stored.subject.code, plan.language),
    test: { ...r.test, marksChecked: c.marksChecked },
    exam,
    perTopic: c.perTopic,
    workOnNext: c.workOnNext,
    // A practice exam concludes nothing, so it also has nothing "not known yet".
    notKnownYet: r.exam ? [] : c.notKnownYet,
    answers: r.answers.map((a) => ({
      ...a,
      nearMiss:
        a.nearMiss && !ofLanguage.has(r.asked[a.index].questionId) && isRealSlip(a)
          ? a.nearMiss
          : null,
    })),
  };
}

/** A child's practice tests for the parent, with the marks that have been checked so far. */
export async function checkedTestsForParent(...args: Parameters<typeof practiceTestsForParent>) {
  // Throws for another family's child, before anything else is read.
  const { child, tests } = await practiceTestsForParent(...args);
  const waiting = await args[0].practiceTestAnswer.groupBy({
    by: ["practiceTestId"],
    where: { practiceTest: { learnerProfileId: child.id }, marksAwarded: null },
    _sum: { marks: true },
  });
  const marks = new Map(waiting.map((w) => [w.practiceTestId, w._sum.marks ?? 0]));
  const parent = await args[0].practiceTestAnswer.groupBy({
    by: ["practiceTestId"],
    where: { practiceTest: { learnerProfileId: child.id }, markedBy: "parent" },
    _sum: { marks: true },
  });
  const byParent = new Map(parent.map((w) => [w.practiceTestId, w._sum.marks ?? 0]));
  const given = await args[0].practiceTestAnswer.findMany({
    where: { practiceTest: { learnerProfileId: child.id } },
    select: { practiceTestId: true, isCorrect: true, marksAwarded: true },
  });
  const states = (id: string) =>
    given
      .filter((a) => a.practiceTestId === id)
      .map((a) => answerState({ correct: a.isCorrect, marksAwarded: a.marksAwarded }));
  return {
    child,
    tests: tests.map((t) => ({
      ...t,
      marksChecked: t.marksTotal - (marks.get(t.id) ?? 0),
      /** Of those: the marks on answers a parent marked (FD-0124). */
      byParent: byParent.get(t.id) ?? 0,
      /** How many answers were right, wrong, partly right, or still wait. */
      tally: tallyOf(states(t.id), t.total),
    })),
  };
}

/**
 * The child's own result. "Last time you got 3 out of 8" is left out while answers of last time
 * still wait: those marks would be told to the child as lost.
 */
export async function checkedTestResult(db: Db, learnerId: string, testId: string) {
  const r = await testResult(db, learnerId, testId);
  if (!r?.previous) return r;
  const still = await db.practiceTest.count({
    where: {
      learnerProfileId: learnerId,
      subject: { code: r.subjectCode },
      kind: r.kind,
      id: { not: r.id },
      completedAt: { not: null },
      waitingCount: { gt: 0 },
      marksAwarded: r.previous.marksAwarded,
      marksTotal: r.previous.marksTotal,
    },
  });
  return still > 0 ? { ...r, previous: null } : r;
}
