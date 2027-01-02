/** The topics (of those given) the Brain holds for this child today: never asked in a test. */
import type { Db } from "@/db/client";
import { heldTopics } from "@/learning/planner/test-holds";
import { tutorStepInTopic } from "@/learning/tutor";

export const restingTopics = (
  db: Db,
  learner: Parameters<typeof tutorStepInTopic>[1],
  topicIds: string[],
  opts: { allowDraftContent: boolean; now?: Date },
) =>
  heldTopics(topicIds, (topicId, pausedOut) =>
    tutorStepInTopic(db, learner, topicId, { ...opts, pausedOut }),
  );
