/**
 * #67 gap 13: which topics the Brain rests today, for the rounds that mix or test topics (quick,
 * memory and mastery challenges). The same reading as test-holds.ts (a resting skill or a held
 * whole topic), so a rest means the same everywhere. Only topics with check-up skills can rest,
 * so only those are asked about. READ-ONLY; no rule, threshold or time window is added.
 */
import { z } from "zod";
import { learnerOptions, topicFilter } from "@/curriculum/browse";
import type { Db } from "@/db/client";
import { tutorStepInTopic } from "../tutor";
import { heldTopics } from "./test-holds";

type Learner = Parameters<typeof tutorStepInTopic>[1] & Parameters<typeof learnerOptions>[0];

/** The resting topics among one subject's topics, or for one topic, that this child may see. */
export async function restingTopics(
  db: Db,
  learner: Learner,
  on: { subjectCode: string } | { topicId: string },
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<ReadonlySet<string>> {
  if ("topicId" in on && !z.uuid().safeParse(on.topicId).success) return new Set();
  const topics = await db.topic.findMany({
    where: {
      AND: [
        topicFilter(learnerOptions(learner, opts.allowDraftContent)),
        "topicId" in on ? { id: on.topicId } : { subject: { code: on.subjectCode } },
        { diagnosticSkills: { some: {} } },
      ],
    },
    select: { id: true },
  });
  return heldTopics(
    topics.map((t) => t.id),
    (topicId, pausedOut) => tutorStepInTopic(db, learner, topicId, { ...opts, pausedOut }),
  );
}
