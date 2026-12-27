/**
 * WHICH OLD ANSWERS MAY NOT BE USED ANY MORE (#117, WP01; founder decision, 26 December 2026).
 * When a question turns out to be wrong, the child's answer and mark stay exactly as they were
 * given, in reports, totals and the export. Only what we CONCLUDE today leaves them out:
 *  - "marking": the answer key, an option, the format or the objective was wrong. Right or wrong
 *    says nothing about the child, and neither does the mix-up the question named.
 *  - "label": only the mix-up a wrong option was taken to show was wrong. The mark still counts.
 *  - "wording": only words changed. Everything still counts.
 *
 * This list is only ever added to. The hold list (held-content.ts) says what may not be ASKED now,
 * and an item comes off it after a review; its old answers must not then count again by themselves.
 * So every held question is written here too, and stays (corrections.test.ts checks both).
 * Code only: no stored row, table or mark is changed.
 */
import type { Db } from "@/db/client";
import { HELD_QUESTIONS } from "@/curriculum/held-content";

export type CorrectionKind = "marking" | "label" | "wording";
export type Correction = {
  /** The question's authored id, or "SKILL/form" for a check-up question made by the app. */
  key: string;
  kind: CorrectionKind;
  /**
   * Only for an id that was reviewed and is asked again: answers from this moment on count. Older
   * ones never do. A corrected question gets a new id instead, so its entry has none.
   */
  validFrom?: string;
};
const all = (kind: CorrectionKind, ...keys: string[]): Correction[] =>
  keys.map((key) => ({ key, kind }));

export const CORRECTIONS: readonly Correction[] = [
  // Replaced by a corrected question (each question file's "superseded" list says by what and why).
  ...all(
    "marking",
    "LS-G1-T2-04-04-Q3",
    "LS-G1-T4-03-04-Q3",
    "LS-G1-T2-04-04-Q5",
    "LS-G2-T1-04-02-Q1",
    "LS-G2-T1-04-02-Q2",
    "LS-G2-T1-04-02-Q7",
    "LS-G3-T3-01-05-Q3",
    "NST-G5-T4-03-04-Q1",
    "NST-G5-T4-03-04-Q4",
    // Its file says "label", but its Afrikaans words also asked another question ("Waarom draai die
    // Aarde?" with the answer to "Waar draai die Aarde om?"). An English answer is lost with it.
    "NST-G5-T4-01-03-Q2",
  ),
  ...all(
    "label",
    "NST-G5-T4-01-01-Q2",
    "NST-G6-T2-03-02-Q2",
    "NST-G6-T4-03-01-Q1",
    "NST-G6-T4-03-02-Q2",
    "NST-G6-T4-04-02-Q3",
  ),
  // Held for a known or suspected mistake in what is marked right (held-content.ts).
  ...all(
    "marking",
    "AFRFAL-G7-T1-02-01-Q6",
    "AFRFAL-G7-T3-02-01-Q7",
    "AFRFAL-G7-T3-02-02-Q8",
    "AFRHL-G4-T1-04-03-Q3",
    "AFRHL-G7-T2-04-04-Q4",
  ),
  // Check-up questions that asked Grade 7 work of a Grade 6 child (data/approval/hold-list.json).
  ...all(
    "marking",
    "FR6-EQUIV/simplify",
    "FR6-MIXED/mixed-to-improper",
    "FR6-MIXED/improper-to-mixed",
  ),
];

const BY_KEY = new Map(CORRECTIONS.map((c) => [c.key, c]));

/** Does the correction in the list still cover an answer given at this moment? */
export const covers = (c: Correction | undefined, at: Date) =>
  !!c && !(c.validFrom && at >= new Date(c.validFrom));

type Key = string | null | undefined;
/** May the mark of this answer say anything about the child? */
export const markCounts = (key: Key, at: Date) => {
  if (!key) return true;
  const c = BY_KEY.get(key);
  return !HELD_QUESTIONS.has(key) && !(c?.kind === "marking" && covers(c, at));
};
/** May the mix-up this answer was taken to show still be used? Never where the mark may not. */
export const mixUpCounts = (key: Key, at: Date) => {
  const c = key ? BY_KEY.get(key) : undefined;
  return markCounts(key, at) && !(c?.kind === "label" && covers(c, at));
};

/** The authored ids of these questions, for rows that keep only the question's own id. */
export async function keysOf(db: Db, questionIds: readonly (string | null)[]) {
  const ids = [...new Set(questionIds.filter((x): x is string => !!x))];
  const rows =
    ids.length === 0
      ? []
      : await db.question.findMany({
          where: { id: { in: ids } },
          select: { id: true, authoredKey: true },
        });
  return new Map(rows.map((q) => [q.id, q.authoredKey]));
}

/** Per practice test, the positions of answers whose mark, or named mix-up, may not be used. */
export async function correctedInTests(db: Db, learnerId: string, testIds: readonly string[]) {
  const answers = await db.practiceTestAnswer.findMany({
    where: { practiceTestId: { in: [...testIds] }, practiceTest: { learnerProfileId: learnerId } },
    select: { practiceTestId: true, questionIndex: true, questionId: true, answeredAt: true },
  });
  const keys = await keysOf(
    db,
    answers.map((a) => a.questionId),
  );
  const out = new Map(
    testIds.map((id) => [id, { mark: new Set<number>(), mixUp: new Set<number>() }]),
  );
  for (const a of answers) {
    const [key, test] = [keys.get(a.questionId), out.get(a.practiceTestId)!];
    if (!markCounts(key, a.answeredAt)) test.mark.add(a.questionIndex);
    if (!mixUpCounts(key, a.answeredAt)) test.mixUp.add(a.questionIndex);
  }
  return out;
}
