/**
 * A round that helps in another way (help-round.ts) begins with the second way of its lesson: the
 * child has seen the first way before. The first way is then the other button. Only reads.
 */
import type { Db } from "@/db/client";

/** Is this child at the first question of such a round? */
export async function beginsWithSecondWay(db: Db, learnerId: string, sessionId: string) {
  const s = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: "practice" },
    select: { plan: true, _count: { select: { attempts: true } } },
  });
  return s?._count.attempts === 0 && !!(s.plan as { secondWay?: boolean }).secondWay;
}

/** The second way first, where there is one. */
export function secondWayFirst<S, L extends { steps: S[]; another?: S[] }>(lesson: L): L {
  if (!lesson.another?.length) return lesson;
  return { ...lesson, steps: lesson.another, another: lesson.steps };
}
