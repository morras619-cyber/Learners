/**
 * How each answer on some skills may be used as evidence, by attempt id, for the parent's page:
 * the Brain's one rule (`classifyAnswers`), never a second one. Each skill is read with its OWN
 * topic's lessons and activities: with another topic's, an answer given straight after a lesson
 * would look like the child's own. Read-only, and only this child's answers.
 * Apart from fractions-brain.ts, because the curriculum import loads that file.
 */
import type { Db } from "@/db/client";
import { classifyAnswers, type AnswerUse } from "./brain";
import { loadTopicHistory, skillHistory } from "./fractions-brain";

export async function answerUsesOf(
  db: Db,
  learnerId: string,
  topicOfSkill: ReadonlyMap<string, string>,
): Promise<Map<string, AnswerUse>> {
  const uses = new Map<string, AnswerUse>();
  for (const topic of new Set(topicOfSkill.values())) {
    const t = await loadTopicHistory(db, learnerId, topic);
    for (const [skillId, topicId] of topicOfSkill) {
      if (topicId !== topic) continue;
      const { history, familiar, attemptIds } = skillHistory(t, skillId);
      classifyAnswers(history, familiar).forEach((u, i) => uses.set(attemptIds[i], u));
    }
  }
  return uses;
}
