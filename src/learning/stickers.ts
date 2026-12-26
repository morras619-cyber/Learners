/**
 * The "Never gave up" sticker (Stage 49b, founder, 8 December 2026): rewards PERSISTENCE, not
 * mistakes.
 *
 * Earned for (one reason each, at most once per skill):
 *  - kept_going:        passing "show what you learnt" after an earlier try at it was not yet;
 *  - came_back:         coming back on a later day to a skill that had been hard, and finishing;
 *  - finished_hard_one: finishing a challenge with no hints ("practise on my own" or "show what
 *                       you learnt") on a skill that was hard at the time, with real effort.
 *
 * Never for: opening a hint, a wrong answer, or trying the same question again. Nothing here
 * counts hints, wrong answers or retries; "hard" comes from the Learning Brain (a pattern over
 * days and kinds of question, never one answer) or an unpassed "show what you learnt".
 *
 * A REWARD, kept apart from the academic record (spec 4.10): cosmetic only, no XP, never read
 * by the Brain or the parent report, never lost, never compared with other children. At most
 * one sticker per session and one a day.
 */
import type { Db } from "@/db/client";
import { RULES, saDay } from "@/diagnosis/evidence";
import type { Learner } from "@/diagnosis/checkup";
import type { Pattern } from "./brain";
import { fractionsBrain } from "./fractions-brain";

export type StickerReason = "kept_going" | "came_back" | "finished_hard_one";

export type FinishedSession = {
  kind: "guided" | "independent" | "retest";
  startedAt: Date;
  completedAt: Date;
  questions: number;
  right: number;
  /** First tries that were real answers (not "I'm not sure yet"). */
  realTries: number;
  /** Questions where the child tapped "Show me the answer". */
  answersShown: number;
};

/** Real effort: most questions were really tried, not skipped or shown. */
export function realEffort(s: FinishedSession): boolean {
  return s.realTries * 2 >= s.questions && s.answersShown * 2 <= s.questions;
}

/**
 * Which sticker, if any, the session just finished earns. `earlier`: this skill's earlier
 * finished sessions; `patternBefore`: what the Brain saw on this skill before the session;
 * `already`: reasons already earned on this skill; `earnedToday`: a sticker was earned today.
 */
export function stickerFor(input: {
  session: FinishedSession;
  earlier: readonly FinishedSession[];
  patternBefore: Pattern;
  /** The child's last activity on this skill before the session (any kind), if any. */
  lastActiveBefore: Date | null;
  already: readonly StickerReason[];
  earnedToday: boolean;
}): StickerReason | null {
  const { session: s, earlier } = input;
  if (input.earnedToday || !realEffort(s)) return null;
  const passed = (x: FinishedSession) => x.right >= RULES.recheck.passRight;
  const notYet = earlier.filter((x) => x.kind === "retest" && !passed(x));
  const hardBefore = input.patternBefore === "pattern" || notYet.length > 0;
  // The day the skill was last hard (an unpassed re-check), or before this session.
  const lastHard = notYet.length
    ? notYet.reduce((m, x) => (x.completedAt > m ? x.completedAt : m), notYet[0].completedAt)
    : null;

  const candidates: StickerReason[] = [];
  if (s.kind === "retest" && passed(s) && notYet.length > 0) candidates.push("kept_going");
  // Came back: nothing on this skill earlier the same day (a real return, not a quick retry).
  const cameBackLater =
    hardBefore &&
    input.lastActiveBefore !== null &&
    saDay(input.lastActiveBefore) < saDay(s.startedAt) &&
    (!lastHard || saDay(lastHard) < saDay(s.startedAt));
  if (cameBackLater) candidates.push("came_back");
  if (hardBefore && s.kind !== "guided") candidates.push("finished_hard_one");
  return candidates.find((c) => !input.already.includes(c)) ?? null;
}

/**
 * Called when a fractions skill session has just finished: works out and stores the sticker,
 * if one is earned. Returns it (or null). Safe to call twice: the database keeps one per
 * session and one per reason and skill.
 */
export async function awardSticker(
  db: Db,
  learner: Learner,
  sessionId: string,
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<StickerReason | null> {
  const now = opts.now ?? new Date();
  const s = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learner.id, completedAt: { not: null } },
    select: { id: true, kind: true, skillId: true, topicId: true, startedAt: true },
  });
  if (!s || !s.skillId || !["guided", "independent", "retest"].includes(s.kind)) return null;
  const skillId = s.skillId;

  const finished = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learner.id,
      skillId,
      kind: { in: ["guided", "independent", "retest"] },
      completedAt: { not: null },
    },
    select: {
      id: true,
      kind: true,
      startedAt: true,
      completedAt: true,
      questionCount: true,
      correctCount: true,
      attempts: { select: { notSure: true, helpTries: { select: { gaveUp: true } } } },
    },
  });
  const asFinished = (x: (typeof finished)[number]): FinishedSession => ({
    kind: x.kind as FinishedSession["kind"],
    startedAt: x.startedAt,
    completedAt: x.completedAt!,
    questions: x.questionCount,
    right: x.correctCount,
    realTries: x.attempts.filter((a) => !a.notSure).length,
    answersShown: x.attempts.filter((a) => a.helpTries.some((t) => t.gaveUp)).length,
  });
  const me = finished.find((x) => x.id === s.id)!;
  const earlier = finished.filter((x) => x.id !== s.id && x.startedAt < s.startedAt);

  const [already, today, before] = await Promise.all([
    db.sticker.findMany({
      where: { learnerProfileId: learner.id, skillId },
      select: { reason: true },
    }),
    db.sticker.findMany({
      where: {
        learnerProfileId: learner.id,
        earnedAt: { gte: new Date(now.getTime() - 26 * 3600_000) },
      },
      select: { earnedAt: true },
    }),
    fractionsBrain(db, learner, s.topicId, { ...opts, now: s.startedAt, before: s.startedAt }),
  ]);
  const brainBefore = before?.skills.find((x) => x.skillId === skillId);
  const reason = stickerFor({
    session: asFinished(me),
    earlier: earlier.map(asFinished),
    patternBefore: brainBefore?.understanding.pattern ?? "none",
    lastActiveBefore: brainBefore?.activity.lastActive ?? null,
    already: already.map((a) => a.reason),
    earnedToday: today.some((t) => saDay(t.earnedAt) === saDay(now)),
  });
  if (!reason) return null;
  const made = await db.sticker.createMany({
    data: [
      { learnerProfileId: learner.id, skillId, practiceSessionId: s.id, reason, earnedAt: now },
    ],
    skipDuplicates: true,
  });
  return made.count === 1 ? reason : null;
}

/** How many "Never gave up" stickers a child has (child screens only). */
export async function stickerCount(db: Db, learnerId: string): Promise<number> {
  return db.sticker.count({ where: { learnerProfileId: learnerId } });
}
