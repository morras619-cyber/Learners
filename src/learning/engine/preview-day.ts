/**
 * "Pretend a day has passed" (temporary test environment only, 22 December 2026). A teaching
 * journey gives one sitting a day, so walking its days would take days. This moves ONE child's
 * learning dates back 24 hours, so the next day's sitting opens now.
 *
 * Everything the engine, the sittings and the check-ups read for "which day is it" moves
 * together, in one transaction, for this child only:
 *   - skill_journeys.startedOn (day 0 of the journey's day numbers: dayOf, store.ts), nextDueOn
 *     (memory checks) and finishedAt; the events and decisions keep their day NUMBERS, which
 *     count from startedOn, so the journey's own history is unchanged;
 *   - practice_sessions.startedAt and completedAt (the "one sitting a day" gate, sitting.ts
 *     today(); the check-up's "done today", checkup.ts checkupStatus);
 *   - attempts and help_tries answeredAt (evidence days, evidence.ts saDay), mastery
 *     lastPractisedAt and stickers earnedAt.
 * Not moved: learning_decisions and xp_ledger, both are append-only (a database trigger refuses
 *     edits). decidedOn is only shown and exported, never a gate, so after a shift the dates shown
 *     next to the engine's conclusions run a day later than the "pretend" days; XP earned "today"
 *     still counts towards today's small daily cap (cosmetic only).
 * Only when getConfig().previewDayShift is on (TEST_ENVIRONMENT=temporary; refused at start in
 * production and on Vercel). Recorded in the audit log (ids only).
 */
import type { Db } from "@/db/client";
import { audit } from "@/lib/audit";
import { getConfig } from "@/lib/config";
import { getChild } from "@/lib/learners";

export class PreviewOffError extends Error {
  constructor() {
    super("Pretend a day has passed is only for the temporary test environment.");
    this.name = "PreviewOffError";
  }
}

/** Whether the control may be shown (never in production builds or settings). */
export const previewDayShiftOn = () => getConfig().previewDayShift;

/**
 * Moves the child's learning dates back one day. The caller has already checked that the
 * signed-in child (requireChild) or the signed-in parent's own child (getChild) is `learnerId`.
 */
export async function pretendDayPassed(
  db: Db,
  learnerId: string,
  actor: { type: "learner" | "parent"; userId?: string | null },
): Promise<void> {
  if (!previewDayShiftOn()) throw new PreviewOffError();
  const id = learnerId;
  await db.$transaction(async (tx) => {
    await tx.$executeRaw`UPDATE app.skill_journeys SET "startedOn" = "startedOn" - 1,
      "nextDueOn" = "nextDueOn" - 1, "finishedAt" = "finishedAt" - interval '1 day'
      WHERE "learnerProfileId" = ${id}::uuid`;
    await tx.$executeRaw`UPDATE app.practice_sessions SET "startedAt" = "startedAt" - interval '1 day',
      "completedAt" = "completedAt" - interval '1 day' WHERE "learnerProfileId" = ${id}::uuid`;
    await tx.$executeRaw`UPDATE app.attempts SET "answeredAt" = "answeredAt" - interval '1 day'
      WHERE "learnerProfileId" = ${id}::uuid`;
    await tx.$executeRaw`UPDATE app.help_tries SET "answeredAt" = "answeredAt" - interval '1 day'
      WHERE "learnerProfileId" = ${id}::uuid`;
    await tx.$executeRaw`UPDATE app.mastery SET "lastPractisedAt" = "lastPractisedAt" - interval '1 day'
      WHERE "learnerProfileId" = ${id}::uuid`;
    await tx.$executeRaw`UPDATE app.stickers SET "earnedAt" = "earnedAt" - interval '1 day'
      WHERE "learnerProfileId" = ${id}::uuid`;
    await audit(tx, {
      action: "learner.preview_day_passed",
      actorType: actor.type,
      actorUserId: actor.userId ?? null,
      targetType: "learner",
      targetId: id,
    });
  });
}

/**
 * The parent's control: only for the signed-in parent's own child (getChild throws
 * ChildNotFoundError for anyone else's, before anything changes).
 */
export async function pretendDayPassedByParent(db: Db, parentId: string, childId: string) {
  if (!previewDayShiftOn()) throw new PreviewOffError();
  const child = await getChild(db, parentId, childId);
  await pretendDayPassed(db, child.id, { type: "parent", userId: parentId });
  return child.id;
}
