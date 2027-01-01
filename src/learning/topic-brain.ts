/**
 * The Learning Brain for any registered topic (#6, UEI2): the register (brain-scope.ts) says whether
 * and about what it may speak, and the one Brain reader answers. No rule or number of its own, and
 * null for everything that is not registered. The caller has checked whose child this is; every
 * query of the reader is scoped to that child.
 */
import type { Db } from "@/db/client";
import type { Learner } from "@/diagnosis/checkup";
import { brainScope, type SupportedScope } from "./brain-scope";
import { fractionsBrain, type FractionsBrain } from "./fractions-brain";

export type TopicBrain = FractionsBrain & { scope: SupportedScope };

export async function topicBrain(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: { allowDraftContent: boolean; now?: Date; before?: Date },
): Promise<TopicBrain | null> {
  const scope = await brainScope(db, learner.gradeNumber, topicId);
  if (scope.state !== "supported") return null;
  // The reader keeps the name it got when fractions were its only topic.
  const brain = await fractionsBrain(db, learner, topicId, { ...opts, scope });
  return brain && { ...brain, scope };
}
