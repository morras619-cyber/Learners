/**
 * XP: a small, friendly reward. Only ever GIVEN, never taken away (no streaks to lose, nothing
 * to buy). A daily cap stops it encouraging very long sessions.
 */
import type { Prisma } from "@/generated/prisma/client";

export const XP_SESSION_COMPLETED = 10;
/** Stage 34: a quick challenge is 5 questions, half a round. */
export const XP_QUICK_CHALLENGE = 5;
export const XP_WEAK_TOPIC_IMPROVED = 5;
export const XP_DAILY_CAP = 50;

/** Start of "today" in South Africa (SAST is UTC+2 all year; no daylight saving). */
export function startOfSaDay(now: Date): Date {
  const offset = 2 * 3600_000;
  const day = 24 * 3600_000;
  return new Date(Math.floor((now.getTime() + offset) / day) * day - offset);
}

export const XP_MISSION_BONUS = 10;

type Award = {
  reason:
    "session_completed" | "weak_topic_improved" | "mission_completed" | "game_order" | "game_bonus";
  amount: number;
};

/** Give XP up to today's cap. Returns what was actually given. */
export async function awardXp(
  tx: Prisma.TransactionClient,
  learnerProfileId: string,
  /**
   * The practice session, or `{ practiceTestId }` for a practice test (Stage 31d), or
   * `{ dailyMissionId }` for a daily mission's bonus (Stage 32), or `{ gameSessionId, gameSlot }`
   * for a Pizza Shop star (founder, 18 December 2026).
   */
  source:
    | string
    | { practiceTestId: string }
    | { dailyMissionId: string }
    /** A Pizza Shop star: unique per game and slot, so a repeat never gives it twice. */
    | { gameSessionId: string; gameSlot: string },
  awards: Award[],
  now: Date,
) {
  const today = await tx.xpLedger.aggregate({
    where: { learnerProfileId, createdAt: { gte: startOfSaDay(now) } },
    _sum: { amount: true },
  });
  let remaining = Math.max(0, XP_DAILY_CAP - (today._sum.amount ?? 0));
  let earned = 0;
  let wanted = 0;
  for (const a of awards) {
    wanted += a.amount;
    const amount = Math.min(a.amount, remaining);
    if (amount <= 0) continue;
    await tx.xpLedger.create({
      data: {
        learnerProfileId,
        ...(typeof source === "string" ? { practiceSessionId: source } : source),
        amount,
        reason: a.reason,
        createdAt: now,
      },
    });
    remaining -= amount;
    earned += amount;
  }
  return { earned, reachedDailyCap: earned < wanted };
}
