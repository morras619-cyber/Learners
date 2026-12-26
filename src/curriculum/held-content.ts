/**
 * Learning content that no child may be given (founder decision #114, 26 December 2026): questions
 * and lessons with a known or suspected mistake. Containment is in code only: the content files and
 * the database are not changed, and answers children already gave stay.
 *
 * Two sources, one list:
 *  - data/approval/hold-list.json, the founder's approval hold list. A corrected item stays held
 *    there until a reviewer has looked at the correction ("fixed-awaiting-recheck").
 *  - ALSO_HELD below: found later. To hold one more question, add its id, a reason and a source.
 *
 * An item comes back only after a teacher's review: take it off the list then, never before.
 */
import type { Db } from "@/db/client";
import { leaveOut } from "@/db/leave-out";
import { takeOut, type TakenOut } from "@/practice/open-work";
import { holdList } from "./approval";

export type HeldItem = {
  kind: "question" | "skill_lesson";
  /** The question's authored id, or "SKILL/explanation" for a lesson (both languages). */
  key: string;
  reason: string;
  source: string;
};

const DAYS_AND_MONTHS =
  "Afrikaans writes days and months with a capital letter (Maandag, Desember), and other questions in the bank say so too. A language teacher must confirm the correction.";

export const ALSO_HELD: readonly HeldItem[] = [
  {
    kind: "question",
    key: "AFRHL-G4-T1-04-03-Q3",
    reason: `Marks "maandag" with a small letter as right and says so in its explanation. ${DAYS_AND_MONTHS}`,
    source: "data/questions/afrhl/grade4.json; found in review, 26 December 2026 (issue #114)",
  },
  {
    kind: "question",
    key: "AFRHL-G7-T2-04-04-Q4",
    reason: `Marks "maandag" and "desember" with a small letter as right and says so in its explanation. ${DAYS_AND_MONTHS}`,
    source: "data/questions/afrhl/grade7.json; found in review, 26 December 2026 (issue #114)",
  },
];

const fromApproval = holdList().holds;

/** Every question no child may be asked, by its authored id (a held correction's new id too). */
export const HELD_QUESTIONS: ReadonlySet<string> = new Set([
  ...fromApproval
    .filter((h) => h.kind === "question")
    .flatMap((h) => [h.key, ...(h.replacedBy ? [h.replacedBy] : [])]),
  ...ALSO_HELD.filter((h) => h.kind === "question").map((h) => h.key),
]);

/** Every lesson no child may be shown: the check-up skill's code and which explanation. */
export const HELD_LESSONS: readonly { skill: string; explanation: number }[] = [
  ...fromApproval,
  ...ALSO_HELD,
]
  .filter((h) => h.kind === "skill_lesson")
  .map((h) => {
    const [skill, explanation] = h.key.split("/");
    return { skill, explanation: Number(explanation) };
  });

/** The database without held content: nothing that looks for a question or a lesson finds it. */
export const withoutHeld = (db: Db): Db =>
  leaveOut(db, { questionKeys: [...HELD_QUESTIONS], lessons: HELD_LESSONS });

/**
 * The held questions' ids in this database. Asked through their objectives, because a view made by
 * withoutHeld() never finds the questions themselves.
 */
async function heldIds(db: Db) {
  const questions = { authoredKey: { in: [...HELD_QUESTIONS] } };
  const rows = await db.objective.findMany({
    where: { questions: { some: questions } },
    select: { questions: { where: questions, select: { id: true } } },
  });
  return new Set(rows.flatMap((o) => o.questions.map((q) => q.id)));
}

/**
 * A round or test this child began before a question was held: that question is taken out before
 * anything is shown or marked (practice/open-work.ts says what stays).
 */
export async function takeOutHeld(
  db: Db,
  learnerId: string,
  work: "session" | "test",
  id: string,
  now?: Date,
): Promise<TakenOut> {
  const held = await heldIds(db);
  if (held.size === 0) return "nothing";
  return takeOut(db, learnerId, work, id, (i) => !!i.questionId && held.has(i.questionId), now);
}
