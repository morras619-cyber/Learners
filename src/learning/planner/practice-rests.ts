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
import { heldObjectives } from "./held-objectives";
import { heldTopics } from "./test-holds";

type Learner = Parameters<typeof tutorStepInTopic>[1] & Parameters<typeof learnerOptions>[0];

/**
 * What a challenge leaves out on these topics today, for the website and the phone alike: the
 * resting topics, and the objectives held while an earlier idea is taught or a skill is stopped
 * (held-objectives.ts, question 363).
 */
export async function challengeRests(
  db: Db,
  learner: Learner,
  on: { subjectCode: string } | { topicId: string },
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<{ resting: ReadonlySet<string>; heldObjectives: ReadonlySet<string> }> {
  if ("topicId" in on && !z.uuid().safeParse(on.topicId).success)
    return { resting: new Set(), heldObjectives: new Set() };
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
  const ids = topics.map((t) => t.id);
  return {
    resting: await heldTopics(ids, (topicId, pausedOut) =>
      tutorStepInTopic(db, learner, topicId, { ...opts, pausedOut }),
    ),
    heldObjectives: await heldObjectives(db, learner, ids, opts.now),
  };
}
