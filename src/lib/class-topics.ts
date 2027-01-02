/**
 * "What I'm doing in class now". Classes often run ahead of or behind the teaching plan, so
 * nothing is tied to the calendar: the child (or their parent) marks the topic the class is
 * really busy with, one per subject, and it is shown first. It is never used to judge the
 * child. A topic can only be marked if the child may see it (own grade, own subjects).
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import {
  learnerOptions,
  subjectsForGrade,
  topicFilter,
  topicsForSubject,
  type Options,
} from "@/curriculum/browse";
import { getChild } from "./learners";

/** Mark a topic as "in class now" (replacing the subject's earlier one). False if not visible. */
export async function setClassTopic(db: Db, learnerId: string, topicId: string, opts: Options) {
  if (!z.uuid().safeParse(topicId).success) return false;
  const topic = await db.topic.findFirst({
    where: { id: topicId, ...topicFilter(opts) },
    select: { id: true, subjectId: true },
  });
  if (!topic) return false;
  await db.classTopic.upsert({
    where: {
      learnerProfileId_subjectId: { learnerProfileId: learnerId, subjectId: topic.subjectId },
    },
    create: { learnerProfileId: learnerId, subjectId: topic.subjectId, topicId: topic.id },
    update: { topicId: topic.id },
  });
  return true;
}

/** Unmark a topic (only if it is the one marked). */
export async function clearClassTopic(db: Db, learnerId: string, topicId: string) {
  if (!z.uuid().safeParse(topicId).success) return;
  await db.classTopic.deleteMany({ where: { learnerProfileId: learnerId, topicId } });
}

/** The marked topic's ID per subject code. */
export async function classTopicIds(db: Db, learnerId: string) {
  const rows = await db.classTopic.findMany({
    where: { learnerProfileId: learnerId },
    select: { topicId: true, subject: { select: { code: true } } },
  });
  return new Map(rows.map((r) => [r.subject.code, r.topicId]));
}

// ─── For a parent (always scoped to the parent's own children) ───

/** Parent view: the child's subjects in English, each with its topics and the marked one. */
export async function classTopicChoices(
  db: Db,
  parentId: string,
  childId: string,
  allowDraftContent: boolean,
  /** The parent's language, not the child's. */
  language: "en" | "af" = "en",
) {
  const child = await getChild(db, parentId, childId);
  const opts = { ...learnerOptions(child, allowDraftContent), language };
  const marked = await classTopicIds(db, child.id);
  const { subjects } = await subjectsForGrade(db, opts);
  const out = [];
  let showsDraft = false;
  for (const s of subjects) {
    const data = await topicsForSubject(db, s.code, opts);
    if (!data) continue;
    showsDraft ||= data.showsDraft;
    out.push({ code: s.code, name: s.name, terms: data.terms, marked: marked.get(s.code) });
  }
  return { child, subjects: out, showsDraft };
}

/** subject code -> topic ID, or "" for none. */
export const ClassTopicChoicesSchema = z.record(
  z.string().max(20),
  z.union([z.uuid(), z.literal("")]),
);

/**
 * Save the parent's choices. Only the child's own visible subjects and topics are accepted;
 * returns false (and changes nothing) if any choice is not one of them.
 */
export async function saveClassTopicChoices(
  db: Db,
  parentId: string,
  childId: string,
  choices: Record<string, string>,
  allowDraftContent: boolean,
) {
  const parsed = ClassTopicChoicesSchema.safeParse(choices);
  if (!parsed.success) return false;
  const { child, subjects } = await classTopicChoices(db, parentId, childId, allowDraftContent);
  const allowed = new Map(
    subjects.map((s) => [s.code, new Set(s.terms.flatMap((t) => t.topics.map((x) => x.id)))]),
  );
  for (const [code, topicId] of Object.entries(parsed.data)) {
    if (!allowed.has(code) || (topicId !== "" && !allowed.get(code)!.has(topicId))) return false;
  }
  const opts = learnerOptions(child, allowDraftContent);
  for (const [code, topicId] of Object.entries(parsed.data)) {
    if (topicId === "") {
      await db.classTopic.deleteMany({
        where: { learnerProfileId: child.id, subject: { code } },
      });
    } else {
      await setClassTopic(db, child.id, topicId, opts);
    }
  }
  return true;
}
