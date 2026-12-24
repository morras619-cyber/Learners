/**
 * The January grade question (A-CAL-2, CAL-10; founder decision 24 December 2026): in the new
 * school year, Wraggies asks the parent, once per child, which grade the child is in now.
 *
 * A grade never changes by itself. Only the parent's answer changes it, and only from the grade
 * the question was asked about (so a repeated or late answer changes nothing twice). The answer,
 * and "ask me later", are kept as audit-log rows (the year, the grade before and after, the choice:
 * ids and numbers only), which is also how we know the question was answered this year. No new
 * table: nothing here is stored about the child beyond the grade the parent already sets.
 *
 * Learning records stay where they are: answers belong to objectives, and objectives to their own
 * grade, so a child's Grade 5 work stays Grade 5 work after they move to Grade 6.
 *
 * Grade 7 is the last grade Wraggies covers. A Grade 7 child is never moved on or deleted: the
 * parent can keep them in Grade 7 (for revision, or because they are repeating it), or say they
 * have finished primary school, which only records the answer and points to the download and
 * delete pages.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { audit } from "@/lib/audit";
import { todayInSA } from "@/lib/calendar";
import { artFormsToStore, ChildNotFoundError, getChild } from "@/lib/learners";

/** The last grade Wraggies covers. */
export const LAST_GRADE = 7;

/**
 * When the question is asked: the first three months of the school year, South African time
 * (open question for the founder: the window; see docs/specs/grade-year.md). After that the parent
 * can still change the grade at any time on the child's edit page.
 */
export const ASK_MONTHS = [1, 2, 3] as const;

/** "Ask me later" hides the question for this many days (still only within ASK_MONTHS). */
export const LATER_DAYS = 7;

const DAY_MS = 86_400_000;

/** The school year (calendar year) and month in South Africa now. */
export function schoolYearNow(now = new Date()) {
  const [year, month] = todayInSA(now).split("-").map(Number);
  return { year, month, asking: (ASK_MONTHS as readonly number[]).includes(month) };
}

/** Midnight on 1 January of the school year, South African time (UTC+2, no daylight saving). */
const yearStart = (year: number) => new Date(Date.UTC(year - 1, 11, 31, 22));

/**
 * The child's data-processing consent is in force (not withdrawn). A child whose consent was
 * withdrawn is never asked, and an answer for them is refused (open question 322, founder
 * approval 24 December 2026; the same rule as `loginableChild` in family-device.ts).
 */
const consentInForce = (parentId: string) => ({
  consentRecords: {
    some: { type: "child_data_processing" as const, withdrawnAt: null, userId: parentId },
  },
});

export type GradeYearQuestion = {
  childId: string;
  nickname: string;
  year: number;
  /** The grade on record, which the parent is asked about. */
  gradeNumber: number;
  /** The usual next grade, or null for Grade 7 (the last grade Wraggies covers). */
  nextGrade: number | null;
};

type Row = { targetId: string | null; action: string; metadata: unknown };
const yearOf = (r: Row) => (r.metadata as { year?: unknown } | null)?.year;

/**
 * The children this parent should be asked about now. Only their own children; none outside the
 * asking months; never a child added this school year (the parent chose that grade already);
 * never a child whose consent was withdrawn; never twice in a year; not for LATER_DAYS after
 * "ask me later".
 */
export async function gradeYearQuestions(
  db: Db,
  parentId: string,
  now = new Date(),
): Promise<GradeYearQuestion[]> {
  const { year, asking } = schoolYearNow(now);
  if (!asking) return [];
  const children = await db.learnerProfile.findMany({
    where: {
      guardianLinks: { some: { userId: parentId } },
      createdAt: { lt: yearStart(year) },
      ...consentInForce(parentId),
    },
    select: { id: true, nickname: true, gradeNumber: true },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
  if (children.length === 0) return [];
  const rows: Row[] = await db.auditLog.findMany({
    where: {
      targetType: "learner",
      targetId: { in: children.map((c) => c.id) },
      action: { in: ["learner.grade_year_answered", "learner.grade_year_later"] },
    },
    select: { targetId: true, action: true, metadata: true },
  });
  const thisYear = rows.filter((r) => yearOf(r) === year);
  return children
    .filter((c) => {
      const mine = thisYear.filter((r) => r.targetId === c.id);
      if (mine.some((r) => r.action === "learner.grade_year_answered")) return false;
      return !mine.some(
        (r) =>
          r.action === "learner.grade_year_later" &&
          now.getTime() < Date.parse(String((r.metadata as { until?: unknown }).until)),
      );
    })
    .map((c) => ({
      childId: c.id,
      nickname: c.nickname,
      year,
      gradeNumber: c.gradeNumber,
      nextGrade: c.gradeNumber < LAST_GRADE ? c.gradeNumber + 1 : null,
    }));
}

/** The parent's answer, as the form sends it. */
export const GradeYearAnswerSchema = z.discriminatedUnion("choice", [
  /** Moved up one grade (not offered for Grade 7). */
  z.object({
    choice: z.literal("next"),
    year: z.coerce.number().int(),
    from: z.coerce
      .number()
      .int()
      .min(1)
      .max(LAST_GRADE - 1),
  }),
  /** Stays in the same grade. */
  z.object({
    choice: z.literal("same"),
    year: z.coerce.number().int(),
    from: z.coerce.number().int().min(1).max(LAST_GRADE),
  }),
  /** Another grade the parent chooses (for example a grade skipped or repeated). */
  z.object({
    choice: z.literal("other"),
    year: z.coerce.number().int(),
    from: z.coerce.number().int().min(1).max(LAST_GRADE),
    grade: z.coerce.number().int().min(1).max(LAST_GRADE),
  }),
  /** Grade 7 only: finished primary school. Records the answer; the grade and data stay. */
  z.object({
    choice: z.literal("finished"),
    year: z.coerce.number().int(),
    from: z.coerce.number().int().min(LAST_GRADE).max(LAST_GRADE),
  }),
]);
export type GradeYearAnswer = z.input<typeof GradeYearAnswerSchema>;

export class GradeYearClosedError extends Error {
  constructor() {
    super("The grade question is not open for that school year.");
  }
}

export type GradeYearResult =
  | { status: "saved"; from: number; to: number }
  /** Already answered this year, or the grade has changed since the question was shown. */
  | { status: "unchanged"; gradeNumber: number };

/** Serialise answers for one child, so a double tap cannot apply twice. */
async function lockChild(tx: Db, childId: string) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${"grade-year:" + childId}))`;
}

/**
 * Apply the parent's answer. Only their own child (another family's child is "not found"); only
 * for this school year while the question is open; never for a child whose consent was
 * withdrawn; at most once a year; and only from the grade
 * the question was asked about, so a retried or stale answer changes nothing.
 */
export async function answerGradeYear(
  db: Db,
  parentId: string,
  childId: string,
  input: GradeYearAnswer,
  now = new Date(),
): Promise<GradeYearResult> {
  const answer = GradeYearAnswerSchema.parse(input);
  const { year, asking } = schoolYearNow(now);
  if (!asking || answer.year !== year) throw new GradeYearClosedError();
  return db.$transaction(async (t) => {
    const tx = t as unknown as Db;
    const child = await getChild(tx, parentId, childId);
    await lockChild(tx, child.id);
    const answered = await tx.auditLog.findMany({
      where: {
        targetType: "learner",
        targetId: child.id,
        action: "learner.grade_year_answered",
      },
      select: { metadata: true },
    });
    const fresh = await tx.learnerProfile.findUniqueOrThrow({
      where: { id: child.id },
      select: { gradeNumber: true, artForms: true, createdAt: true },
    });
    // A child added this school year is not asked (the parent has just chosen the grade).
    if (fresh.createdAt >= yearStart(year)) throw new GradeYearClosedError();
    // Nor is a child whose consent was withdrawn: the answer is refused on the server too.
    const consented = await tx.learnerProfile.count({
      where: { id: child.id, ...consentInForce(parentId) },
    });
    if (consented === 0) throw new GradeYearClosedError();
    if (
      answered.some((r) => (r.metadata as { year?: unknown } | null)?.year === year) ||
      fresh.gradeNumber !== answer.from
    )
      return { status: "unchanged", gradeNumber: fresh.gradeNumber } as const;
    const to =
      answer.choice === "next"
        ? answer.from + 1
        : answer.choice === "other"
          ? answer.grade
          : answer.from;
    if (to !== answer.from) {
      const moved = await tx.learnerProfile.updateMany({
        where: { id: child.id, gradeNumber: answer.from },
        data: { gradeNumber: to, artForms: artFormsToStore(to, undefined, fresh.artForms) },
      });
      if (moved.count !== 1)
        return { status: "unchanged", gradeNumber: fresh.gradeNumber } as const;
    }
    await audit(tx, {
      action: "learner.grade_year_answered",
      actorType: "parent",
      actorUserId: parentId,
      targetType: "learner",
      targetId: child.id,
      // The school year only (privacy review, 24 December 2026): which grade, and whether the
      // child stays in a grade, is not kept here; the child's profile holds the grade itself.
      metadata: { year },
    });
    return { status: "saved", from: answer.from, to } as const;
  });
}

/** "Ask me later": hides the question for LATER_DAYS. Changes nothing else. */
export async function gradeYearLater(db: Db, parentId: string, childId: string, now = new Date()) {
  const { year, asking } = schoolYearNow(now);
  if (!asking) throw new GradeYearClosedError();
  const child = await getChild(db, parentId, childId);
  // Nothing to do if this child is not being asked now (already answered, added this year, or
  // "ask me later" still in force), so repeated taps write nothing more.
  const asked = await gradeYearQuestions(db, parentId, now);
  if (!asked.some((q) => q.childId === child.id)) return;
  await audit(db, {
    action: "learner.grade_year_later",
    actorType: "parent",
    actorUserId: parentId,
    targetType: "learner",
    targetId: child.id,
    metadata: { year, until: new Date(now.getTime() + LATER_DAYS * DAY_MS).toISOString() },
  });
}

export { ChildNotFoundError };
