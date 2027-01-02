/**
 * After a check-up with no step to teach yet, the child's main button starts practice in that same
 * topic, where "Show me how" teaches (second walk of 26 December 2026: the home led only from one
 * check-up to the next). Not a new suggestion of the planner and never evidence of its own: the same
 * ordinary round as the topic page's own button, but only when the Brain neither rests the topic nor
 * holds everything in it today (the challenges' own rests). Nothing here says how the check-up went.
 */
import "@/practice/fair-draw";
import { z } from "zod";
import type { Db } from "@/db/client";
import { challengeRests } from "@/learning/planner/practice-rests";
import { hasPracticeQuestions, startPractice } from "./session";

type Learner = Parameters<typeof startPractice>[1] & Parameters<typeof challengeRests>[1];
type Opts = { allowDraftContent: boolean; now?: Date };

/** What may be practised on this topic today, or null when nothing may be offered. */
async function practiceNow(db: Db, learner: Learner, topicId: string, opts: Opts) {
  const { resting, heldObjectives } = await challengeRests(db, learner, { topicId }, opts);
  if (resting.has(topicId)) return null;
  const { allowDraftContent } = opts;
  return (await hasPracticeQuestions(db, learner, topicId, allowDraftContent, heldObjectives))
    ? { heldObjectives }
    : null;
}

/** May practice in this topic be offered at the end of its check-up? */
export const canPractiseNow = async (db: Db, learner: Learner, topicId: string, opts: Opts) =>
  (await practiceNow(db, learner, topicId, opts)) !== null;

/**
 * Start it: only after THIS child's own finished check-up, and the rests are asked again. Null when
 * there is nothing to start now (then the topic's own page is the place to go).
 */
export async function practiseAfterCheckup(
  db: Db,
  learner: Learner,
  sessionId: string,
  opts: Opts,
): Promise<{ topicId: string; sessionId: string | null } | null> {
  if (!z.uuid().safeParse(sessionId).success) return null;
  const done = await db.practiceSession.findFirst({
    where: {
      id: sessionId,
      learnerProfileId: learner.id,
      kind: "checkup",
      completedAt: { not: null },
    },
    select: { topicId: true },
  });
  if (!done?.topicId) return null;
  const { topicId } = done;
  const now = await practiceNow(db, learner, topicId, opts);
  return {
    topicId,
    sessionId: now && (await startPractice(db, learner, topicId, { ...opts, ...now })),
  };
}
