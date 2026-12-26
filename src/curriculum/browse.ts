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
import { toLanguage, type Language } from "@/i18n/languages";
import { artFormsNotTaken } from "./art-forms";
import { visibleStatuses } from "./status";

export type Options = {
  gradeNumber: number;
  allowDraftContent: boolean;
  /**
   * The child's learning language. Official names in that language are shown where they
   * exist and their status is visible; otherwise the English is shown.
   */
  language?: Language;
  /**
   * The child's Home Language subject (the other language is their First Additional
   * Language). Given: the other two language subjects are hidden. Not given: all are shown.
   */
  homeLanguage?: Language;
  /** Grade 7: the two Creative Arts subjects the child takes. Empty or not given: all four. */
  artForms?: readonly string[];
};

/** A logged-in child's browsing options. */
export const learnerOptions = (
  learner: { gradeNumber: number; language: string; homeLanguage: string; artForms: string[] },
  allowDraftContent: boolean,
): Options => ({
  gradeNumber: learner.gradeNumber,
  allowDraftContent,
  language: toLanguage(learner.language),
  homeLanguage: toLanguage(learner.homeLanguage),
  artForms: learner.artForms,
});

/** The language subjects a child with this Home Language does not take. */
export const NOT_TAKEN: Record<Language, string[]> = {
  en: ["ENGFAL", "AFRHL"],
  af: ["AFRFAL", "ENGHL"],
};

/** Topics a learner may see. */
export const topicFilter = ({
  gradeNumber,
  allowDraftContent,
  homeLanguage,
  artForms,
}: Options) => {
  const notTaken = [
    ...(homeLanguage ? NOT_TAKEN[homeLanguage] : []),
    ...artFormsNotTaken(artForms),
  ];
  return {
    curriculumVersion: { isActive: true },
    grade: { number: gradeNumber },
    kind: "topic" as const,
    status: { in: visibleStatuses(allowDraftContent) },
    ...(notTaken.length > 0 ? { subject: { code: { notIn: notTaken } } } : {}),
  };
};

/** Which official names to look up: none for English (the curriculum itself is English). */
const nameLanguage = (opts: Options) =>
  opts.language && opts.language !== "en" ? opts.language : "none";

/** Subjects whose plan is itself written in Afrikaans (all others are in English). */
const AFRIKAANS_SUBJECTS = new Set(["AFRHL", "AFRFAL"]);
export const writtenIn = (subjectCode: string) =>
  AFRIKAANS_SUBJECTS.has(subjectCode) ? "af" : "en";

/** Taught in English on purpose: there is no Afrikaans wording to wait for. */
const ENGLISH_SUBJECTS = new Set(["ENGHL", "ENGFAL"]);

/** Prisma filter for a topic's/objective's name in the child's language, if visible. */
const namesIn = (opts: Options) => ({
  where: { language: nameLanguage(opts), status: { in: visibleStatuses(opts.allowDraftContent) } },
});

/**
 * LE8.25: the names of topics and subjects in the parent's language, for parent pages that read
 * them with other data. Empty in English; a name missing here keeps its English. Nothing is
 * translated: only the names already loaded with the curriculum, and draft names only where
 * drafts may be shown.
 */
export async function namesForParent(
  db: Db,
  topicIds: string[],
  opts: { language?: string; allowDraftContent: boolean },
) {
  const topics = new Map<string, string>();
  const subjects = new Map<string, string>();
  if (!opts.language || opts.language === "en") return { topics, subjects };
  const [topicNames, subjectNames] = await Promise.all([
    db.topic.findMany({
      where: { id: { in: [...new Set(topicIds)] } },
      select: {
        id: true,
        names: {
          where: {
            language: opts.language,
            status: { in: visibleStatuses(opts.allowDraftContent) },
          },
          select: { title: true },
        },
      },
    }),
    db.subject.findMany({
      select: {
        code: true,
        names: { where: { language: opts.language }, select: { name: true } },
      },
    }),
  ]);
  for (const t of topicNames) if (t.names[0]) topics.set(t.id, t.names[0].title);
  for (const s of subjectNames) if (s.names[0]) subjects.set(s.code, s.names[0].name);
  return { topics, subjects };
}

/** Subjects that have at least one visible topic for this grade. */
export async function subjectsForGrade(db: Db, opts: Options) {
  const language = nameLanguage(opts);
  const rows = await db.subject.findMany({
    where: { topics: { some: topicFilter(opts) } },
    select: {
      id: true,
      code: true,
      name: true,
      names: { where: { language }, select: { name: true } },
    },
    orderBy: { name: "asc" },
  });
  const subjects = rows.map(({ names, ...s }) => ({ ...s, name: names[0]?.name ?? s.name }));
  const unapproved = visibleStatuses(opts.allowDraftContent).filter((s) => s !== "approved");
  const anyDraft =
    subjects.length > 0 &&
    unapproved.length > 0 &&
    (await db.topic.count({ where: { ...topicFilter(opts), status: { in: unapproved } } })) > 0;
  return { subjects, showsDraft: anyDraft };
}

/** The names of these topics as this learner sees them. A topic they may not see is left out. */
export async function topicTitles(db: Db, topicIds: readonly string[], opts: Options) {
  const rows = await db.topic.findMany({
    where: { ...topicFilter(opts), id: { in: [...topicIds] } },
    select: { id: true, title: true, names: { ...namesIn(opts), select: { title: true } } },
  });
  return new Map(rows.map((t) => [t.id, t.names[0]?.title ?? t.title]));
}

/** Visible topics of one subject for this grade, grouped by term. */
export async function topicsForSubject(db: Db, subjectCode: string, opts: Options) {
  const language = nameLanguage(opts);
  const row = await db.subject.findUnique({
    where: { code: subjectCode },
    select: {
      id: true,
      code: true,
      name: true,
      names: { where: { language }, select: { name: true } },
    },
  });
  if (!row) return null;
  const subject = { id: row.id, code: row.code, name: row.names[0]?.name ?? row.name };
  const topics = await db.topic.findMany({
    where: { ...topicFilter(opts), subjectId: subject.id },
    select: {
      id: true,
      title: true,
      weeks: true,
      status: true,
      term: { select: { number: true } },
      names: { ...namesIn(opts), select: { title: true, status: true } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  if (topics.length === 0) return null;
  const terms = new Map<number, { id: string; title: string; weeks: string }[]>();
  for (const t of topics) {
    const item = { id: t.id, title: t.names[0]?.title ?? t.title, weeks: t.weeks };
    terms.set(t.term.number, [...(terms.get(t.term.number) ?? []), item]);
  }
  return {
    subject,
    terms: [...terms.entries()].map(([number, items]) => ({ number, topics: items })),
    showsDraft: topics.some(
      (t) => t.status !== "approved" || t.names.some((n) => n.status !== "approved"),
    ),
  };
}

/** One topic with its visible objectives, if it is visible to this grade. */
export async function topicForLearner(db: Db, topicId: string, opts: Options) {
  if (!z.uuid().safeParse(topicId).success) return null;
  const statuses = visibleStatuses(opts.allowDraftContent);
  const language = nameLanguage(opts);
  const topic = await db.topic.findFirst({
    where: { id: topicId, ...topicFilter(opts) },
    select: {
      id: true,
      title: true,
      status: true,
      names: { ...namesIn(opts), select: { title: true, status: true } },
      subject: {
        select: { code: true, name: true, names: { where: { language }, select: { name: true } } },
      },
      term: { select: { number: true } },
      objectives: {
        where: { status: { in: statuses } },
        select: {
          id: true,
          concept: true,
          text: true,
          status: true,
          names: { ...namesIn(opts), select: { concept: true, text: true, status: true } },
        },
        orderBy: { sortOrder: "asc" },
      },
    },
  });
  if (!topic) return null;
  const title = topic.names[0];
  const objectives = topic.objectives.map((o) => {
    const name = o.names[0];
    return {
      id: o.id,
      concept: name?.concept ?? o.concept,
      text: name?.text ?? o.text,
      status: o.status,
      /** Shown in English because there is no official wording in the child's language yet. */
      english: language !== "none" && !name && writtenIn(topic.subject.code) === "en",
      /** The text is the Afrikaans plan's own wording (for the page's lang attribute). */
      afrikaans: name ? language === "af" : writtenIn(topic.subject.code) === "af",
      nameStatus: name?.status,
    };
  });
  return {
    id: topic.id,
    title: title?.title ?? topic.title,
    status: topic.status,
    subject: { code: topic.subject.code, name: topic.subject.names[0]?.name ?? topic.subject.name },
    term: topic.term,
    objectives,
    /** Some wording is in English only because the official Afrikaans is still missing. */
    awaitsWording: objectives.some((o) => o.english) && !ENGLISH_SUBJECTS.has(topic.subject.code),
    showsDraft:
      topic.status !== "approved" ||
      (title !== undefined && title.status !== "approved") ||
      objectives.some(
        (o) =>
          o.status !== "approved" || (o.nameStatus !== undefined && o.nameStatus !== "approved"),
      ),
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

/**
 * "In class now": the topic the child (or their parent) marked for each subject, if it is
 * still visible to the child. Ordered like the child's subject list.
 */
export async function classTopicsForLearner(db: Db, learnerId: string, opts: Options) {
  const language = nameLanguage(opts);
  const rows = await db.classTopic.findMany({
    where: { learnerProfileId: learnerId, topic: topicFilter(opts) },
    select: {
      topic: {
        select: {
          id: true,
          title: true,
          status: true,
          names: { ...namesIn(opts), select: { title: true, status: true } },
          subject: {
            select: {
              code: true,
              name: true,
              names: { where: { language }, select: { name: true } },
            },
          },
        },
      },
    },
  });
  return rows
    .map(({ topic: t }) => ({
      topicId: t.id,
      title: t.names[0]?.title ?? t.title,
      subjectCode: t.subject.code,
      subjectName: t.subject.names[0]?.name ?? t.subject.name,
      /** Not yet teacher-approved (the screen shows the prototype banner). */
      draft:
        t.status !== "approved" || (t.names[0] !== undefined && t.names[0].status !== "approved"),
    }))
    .sort((a, b) => a.subjectName.localeCompare(b.subjectName));
}
