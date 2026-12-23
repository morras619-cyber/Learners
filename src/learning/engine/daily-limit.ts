/**
 * v4.5: a child's daily question limit (same-day-rules.ts `dailyQuestions`, for teacher review).
 * Counts every question the child answered today (South African day) in check-ups and journey
 * sittings, extra practice included; help tries are not questions. Only where v4.5 is on.
 */
import type { Db } from "@/db/client";
import { getConfig } from "@/lib/config";
import { saDayStart, todayInSA } from "@/lib/calendar";
import { bandOf, SAME_DAY_V45 } from "./same-day-rules";

/** Questions left today, or null when no daily limit applies (v4.5 off). */
export async function questionsLeftToday(
  db: Pick<Db, "attempt" | "learnerProfile">,
  learnerId: string,
  now = new Date(),
): Promise<number | null> {
  if (!getConfig().reteachV44 || !getConfig().teachingV45) return null; // v4.5 needs v4.4 (FD-0067 c)
  const who = await db.learnerProfile.findUnique({
    where: { id: learnerId },
    select: { gradeNumber: true },
  });
  const cap = SAME_DAY_V45.dailyQuestions[bandOf(who?.gradeNumber ?? 4)];
  const start = saDayStart(todayInSA(now));
  const used = await db.attempt.count({
    where: {
      learnerProfileId: learnerId,
      answeredAt: { gte: start, lt: new Date(start.getTime() + 86_400_000) },
      practiceSession: { kind: { in: ["checkup", "journey"] } },
    },
  });
  return Math.max(0, cap - used);
}

/** Whether a new journey sitting may start: it could ask up to `sittingMax` questions. */
export async function sittingFitsToday(
  db: Pick<Db, "attempt" | "learnerProfile">,
  learnerId: string,
  now = new Date(),
) {
  const left = await questionsLeftToday(db, learnerId, now);
  return left === null || left >= SAME_DAY_V45.sittingMax;
}
