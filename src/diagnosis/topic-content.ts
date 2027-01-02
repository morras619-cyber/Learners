/**
 * The check-up content of a topic: its skills and questions, as far as this child may see them.
 * On its own, so that the check-up, the report and the Learning Brain all read it from here and
 * none of them has to import another for it.
 */
import { z } from "zod";
import { topicFilter } from "@/curriculum/browse";
import { visibleStatuses } from "@/curriculum/status";
import type { Db } from "@/db/client";
import { toLanguage } from "@/i18n/languages";
import { isAnyGeneratorKey } from "./registry";
import { isServed } from "./retired-forms";

/** Answers from these sessions count as evidence (see evidence.ts). */
export const EVIDENCE_KINDS = ["checkup", "independent", "retest"] as const;

export type Learner = {
  id: string;
  gradeNumber: number;
  language?: string;
  homeLanguage?: string;
  artForms?: string[];
};

/** The check-up content of a topic this child may see; null if there is none. */
export async function topicContent(db: Db, learner: Learner, topicId: string, allowDraft: boolean) {
  if (!z.uuid().safeParse(topicId).success) return null;
  const statuses = visibleStatuses(allowDraft);
  const topic = await db.topic.findFirst({
    where: {
      id: topicId,
      ...topicFilter({
        gradeNumber: learner.gradeNumber,
        allowDraftContent: allowDraft,
        homeLanguage: learner.homeLanguage ? toLanguage(learner.homeLanguage) : undefined,
        artForms: learner.artForms,
      }),
    },
    select: { id: true, status: true },
  });
  if (!topic) return null;
  const skills = await db.diagnosticSkill.findMany({
    where: { topicId, status: { in: statuses } },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      code: true,
      kind: true,
      status: true,
      name: true,
      childName: true,
      childNameAf: true,
      earlier: { select: { earlierSkillId: true } },
      items: {
        where: { status: { in: statuses }, objective: { status: { in: statuses } } },
        // A fixed order, so the same seed always picks the same questions (an unordered list
        // follows where rows happen to sit in the database, which changes when one is updated).
        orderBy: [{ category: "asc" }, { generatorKey: "asc" }],
        select: {
          id: true,
          category: true,
          generatorKey: true,
          params: true,
          use: true,
          objectiveId: true,
          status: true,
          objective: { select: { status: true } },
        },
      },
    },
  });
  const usable = skills
    // Retired and moved forms (see retired-forms.ts) are never served.
    .map((s) => ({
      ...s,
      items: s.items.filter((i) => isAnyGeneratorKey(i.generatorKey) && isServed(i)),
    }))
    .filter((s) => s.items.length > 0);
  if (!usable.some((s) => s.kind === "target")) return null;
  const showsDraft =
    topic.status !== "approved" ||
    usable.some(
      (s) =>
        s.status !== "approved" ||
        s.items.some((i) => i.status !== "approved" || i.objective.status !== "approved"),
    );
  return { topicId: topic.id, skills: usable, showsDraft };
}
export type Content = NonNullable<Awaited<ReturnType<typeof topicContent>>>;
export type SkillRow = Content["skills"][number];
export type ItemRow = SkillRow["items"][number];

/** Topics of the child's grade that have check-ups (visible content only). */
export async function checkupTopicIds(db: Db, learner: Learner, allowDraftContent: boolean) {
  const statuses = visibleStatuses(allowDraftContent);
  const topics = await db.topic.findMany({
    where: {
      ...topicFilter({
        gradeNumber: learner.gradeNumber,
        allowDraftContent,
        homeLanguage: learner.homeLanguage ? toLanguage(learner.homeLanguage) : undefined,
        artForms: learner.artForms,
      }),
      diagnosticSkills: { some: { kind: "target", status: { in: statuses } } },
    },
    orderBy: { sortOrder: "asc" },
    select: { id: true },
  });
  return topics.map((t) => t.id);
}
