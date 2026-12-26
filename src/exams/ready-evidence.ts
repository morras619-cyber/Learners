/**
 * The evidence "Ready for the test?" and the study plan read (question 361).
 *
 * Only the child's own answers to questions new to them (own-work.ts) change what was approved for
 * Stage 47, and FD-0079 keeps that as it is until the founder decides. So the stricter counting
 * applies only with INTELLIGENT_HOME; without it both functions give what Stage 47 always read.
 */
import type { Db } from "@/db/client";
import { getConfig } from "@/lib/config";
import { ownProgress, repeatedInTests, type OwnProgress } from "./own-work";

/** Progress per objective in these topics. */
export async function progressForReady(
  db: Db,
  learnerId: string,
  topicIds: string[],
): Promise<OwnProgress[]> {
  if (getConfig().intelligentHome) return ownProgress(db, learnerId, topicIds);
  const rows = await db.mastery.findMany({
    where: { learnerProfileId: learnerId, objective: { topicId: { in: topicIds } } },
    select: {
      level: true,
      needsPractice: true,
      sessionsCount: true,
      lastPractisedAt: true,
      objective: { select: { topicId: true } },
    },
  });
  return rows.map((r) => ({
    topicId: r.objective.topicId,
    level: r.level,
    needsPractice: r.needsPractice,
    sessions: r.sessionsCount,
    lastPractisedAt: r.lastPractisedAt,
  }));
}

/** Per practice test, the positions of answers that do not count towards "Ready". */
export async function notCountedInTests(db: Db, learnerId: string, testIds: string[]) {
  if (getConfig().intelligentHome) return repeatedInTests(db, learnerId, testIds);
  return new Map<string, Set<number>>(testIds.map((id) => [id, new Set()]));
}
