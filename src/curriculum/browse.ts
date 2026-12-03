/**
 * Curriculum as learners see it: only the ACTIVE curriculum version, only their own grade,
 * only teachable topics (not assessment/revision rows), and only content whose status is
 * visible (approved; plus draft/in review when ALLOW_DRAFT_CONTENT is on).
 *
 * Every result says whether it includes non-approved content, so the page can show the
 * "Prototype - content not yet teacher-reviewed" banner.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { visibleStatuses } from "./status";

export type Options = { gradeNumber: number; allowDraftContent: boolean };

/** Topics a learner may see. */
export const topicFilter = ({ gradeNumber, allowDraftContent }: Options) => ({
  curriculumVersion: { isActive: true },
  grade: { number: gradeNumber },
  kind: "topic" as const,
  status: { in: visibleStatuses(allowDraftContent) },
});

/** Subjects that have at least one visible topic for this grade. */
export async function subjectsForGrade(db: Db, opts: Options) {
  const subjects = await db.subject.findMany({
    where: { topics: { some: topicFilter(opts) } },
    select: { id: true, code: true, name: true },
    orderBy: { name: "asc" },
  });
  const unapproved = visibleStatuses(opts.allowDraftContent).filter((s) => s !== "approved");
  const anyDraft =
    subjects.length > 0 &&
    unapproved.length > 0 &&
    (await db.topic.count({ where: { ...topicFilter(opts), status: { in: unapproved } } })) > 0;
  return { subjects, showsDraft: anyDraft };
}

/** Visible topics of one subject for this grade, grouped by term. */
export async function topicsForSubject(db: Db, subjectCode: string, opts: Options) {
  const subject = await db.subject.findUnique({
    where: { code: subjectCode },
    select: { id: true, code: true, name: true },
  });
  if (!subject) return null;
  const topics = await db.topic.findMany({
    where: { ...topicFilter(opts), subjectId: subject.id },
    select: { id: true, title: true, status: true, term: { select: { number: true } } },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  if (topics.length === 0) return null;
  const terms = new Map<number, { id: string; title: string }[]>();
  for (const t of topics) {
    terms.set(t.term.number, [...(terms.get(t.term.number) ?? []), { id: t.id, title: t.title }]);
  }
  return {
    subject,
    terms: [...terms.entries()].map(([number, items]) => ({ number, topics: items })),
    showsDraft: topics.some((t) => t.status !== "approved"),
  };
}

/** One topic with its visible objectives, if it is visible to this grade. */
export async function topicForLearner(db: Db, topicId: string, opts: Options) {
  if (!z.uuid().safeParse(topicId).success) return null;
  const statuses = visibleStatuses(opts.allowDraftContent);
  const topic = await db.topic.findFirst({
    where: { id: topicId, ...topicFilter(opts) },
    select: {
      id: true,
      title: true,
      status: true,
      subject: { select: { code: true, name: true } },
      term: { select: { number: true } },
      objectives: {
        where: { status: { in: statuses } },
        select: { id: true, concept: true, text: true, status: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });
  if (!topic) return null;
  return {
    ...topic,
    showsDraft:
      topic.status !== "approved" || topic.objectives.some((o) => o.status !== "approved"),
  };
}

// ─── Admin views (everything, any status) ───

export async function adminOverview(db: Db) {
  const versions = await db.curriculumVersion.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      isActive: true,
      flags: {
        select: { id: true, area: true, issue: true, whereToLook: true, decision: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  const topics = await db.topic.findMany({
    select: {
      id: true,
      code: true,
      title: true,
      kind: true,
      status: true,
      curriculumVersionId: true,
      grade: { select: { number: true } },
      subject: { select: { name: true } },
      term: { select: { number: true } },
      objectives: { select: { status: true } },
    },
    orderBy: [{ grade: { number: "asc" } }, { term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  const [topicCounts, objectiveCounts, questionCounts] = await Promise.all([
    db.topic.groupBy({ by: ["status"], _count: true }),
    db.objective.groupBy({ by: ["status"], _count: true }),
    db.question.groupBy({ by: ["status"], _count: true }),
  ]);
  return {
    versions,
    topics,
    counts: {
      topics: Object.fromEntries(topicCounts.map((c) => [c.status, c._count])),
      objectives: Object.fromEntries(objectiveCounts.map((c) => [c.status, c._count])),
      questions: Object.fromEntries(questionCounts.map((c) => [c.status, c._count])),
    },
  };
}

export async function adminTopic(db: Db, topicId: string) {
  if (!z.uuid().safeParse(topicId).success) return null;
  return db.topic.findUnique({
    where: { id: topicId },
    include: {
      curriculumVersion: { select: { name: true, isActive: true } },
      subject: { select: { name: true } },
      grade: { select: { number: true } },
      term: { select: { number: true } },
      sourceDocument: { select: { title: true, versionLabel: true } },
      references: { include: { sourceDocument: { select: { title: true } } } },
      priorKnowledge: { orderBy: { sortOrder: "asc" } },
      reviewedBy: { select: { email: true } },
      objectives: {
        orderBy: { sortOrder: "asc" },
        include: {
          reviewedBy: { select: { email: true } },
          questions: {
            orderBy: { createdAt: "asc" },
            include: { reviewedBy: { select: { email: true } } },
          },
        },
      },
    },
  });
}
