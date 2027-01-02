import type { Db } from "@/db/client";

/** The page after a start follows at once; this only has to outlast a slow server. */
export const JUST_STARTED_MS = 10_000;

/**
 * Did this child start this round a moment ago, with nothing answered yet? Then nobody can have
 * opened its first hint before (src/components/kids/hint-note.ts). Otherwise it is carried on.
 */
export async function justStarted(
  db: Db,
  learnerId: string,
  sessionId: string,
  now = new Date(),
): Promise<boolean> {
  const n = await db.practiceSession.count({
    where: {
      id: sessionId,
      learnerProfileId: learnerId,
      startedAt: { gte: new Date(now.getTime() - JUST_STARTED_MS) },
      attempts: { none: {} },
    },
  });
  return n === 1;
}
