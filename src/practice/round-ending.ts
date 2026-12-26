/**
 * How a practice round may end (founder decision #86), one rule for the website and the phone:
 *
 *  - "choose": the round went well and nothing it was about rests. Carrying on and stopping are
 *    equally easy: two buttons that look the same.
 *  - "stop": fewer than half were right (the end already says "Good try!" there, learning/went.ts),
 *    or a skill or topic of the round was stopped today or rests. "Stop for now" comes first.
 *
 * It only reads what the Brain already holds; it adds no rule, and never looks at speed.
 */
import type { Db } from "@/db/client";
import { restingTopics } from "@/exams/resting";
import { heldObjectives } from "@/learning/planner/held-objectives";
import { underHalf } from "@/learning/went";

type Learner = Parameters<typeof restingTopics>[1] & Parameters<typeof heldObjectives>[1];

export async function roundEnding(
  db: Db,
  learner: Learner,
  round: { correctCount: number; total: number; topicIds: string[] },
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<"choose" | "stop"> {
  if (underHalf(round.correctCount, round.total)) return "stop";
  if ((await heldObjectives(db, learner, round.topicIds, opts.now)).size > 0) return "stop";
  if ((await restingTopics(db, learner, round.topicIds, opts)).size > 0) return "stop";
  return "choose";
}
