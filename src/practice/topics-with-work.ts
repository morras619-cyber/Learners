/**
 * Which topics give a child something to do in the app: a practice question or a check-up they may
 * see. The same two questions the topic page asks itself (hasPracticeQuestions, topicContent),
 * answered for a whole list in one query, so a page never offers a topic that opens with "no
 * practice questions" (night review, 26 December 2026: 99 of 367 topic tiles did).
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { visibleStatuses } from "@/curriculum/status";
import { practiceQuestionWhere } from "./session";

type Learner = Parameters<typeof practiceQuestionWhere>[0];

export async function topicsWithWork(
  db: Db,
  learner: Learner,
  topicIds: readonly string[],
  allowDraft: boolean,
): Promise<Set<string>> {
  const ids = topicIds.filter((id) => z.uuid().safeParse(id).success);
  if (ids.length === 0) return new Set();
  // The one rule for "may be practised", read from the topic's side: its own topic part keeps the
  // child's grade, subjects, status and curriculum version.
  const { objective, ...question } = practiceQuestionWhere(learner, ids, allowDraft);
  const status = { in: visibleStatuses(allowDraft) };
  const rows = await db.topic.findMany({
    where: {
      ...objective.topic,
      OR: [
        { objectives: { some: { status: objective.status, questions: { some: question } } } },
        {
          diagnosticSkills: {
            some: {
              kind: "target",
              status,
              items: { some: { status, objective: { status } } },
            },
          },
        },
      ],
    },
    select: { id: true },
  });
  return new Set(rows.map((t) => t.id));
}

type Term<T> = { number: number; topics: T[] };

/**
 * How a subject's page is laid out, for the website and the phone (LE2.14). Only topics with
 * something to do are choices; the rest of the class plan is named in one closed list. The open
 * term is the one with the class topic, else the invited one, else the first. The class topic
 * keeps its own card, unless the invitation already opens that topic.
 */
export function subjectLayout<T extends { id: string }>(
  all: readonly Term<T>[],
  work: ReadonlySet<string>,
  classTopicId?: string | null,
  invited: { topicId?: string; opensTopic?: boolean } = {},
) {
  const terms = all
    .map((term) => ({ ...term, topics: term.topics.filter((t) => work.has(t.id)) }))
    .filter((term) => term.topics.length > 0);
  const termOf = (id?: string | null) =>
    terms.find((term) => term.topics.some((t) => t.id === id))?.number;
  const card =
    !!classTopicId &&
    termOf(classTopicId) !== undefined &&
    !(invited.opensTopic && invited.topicId === classTopicId);
  return {
    terms,
    classOnly: all.flatMap((term) => term.topics).filter((t) => !work.has(t.id)),
    openTerm: termOf(classTopicId) ?? termOf(invited.topicId) ?? terms[0]?.number ?? null,
    classCard: card ? classTopicId : null,
  };
}
