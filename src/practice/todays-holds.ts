/**
 * Founder decision #98 (26 December 2026, question 403, option B): a child's own practice round
 * leaves out a skill they stopped for today, by every door: "Start" on the topic page, "Practise
 * again", puzzles, a round opened again, and the same on the phone. The rest of the topic, and
 * every other topic, stays open.
 *
 * No new rule: what is held is what challenges and practice tests already leave out
 * (planner/held-objectives.ts), and nothing is held with the switches off.
 */
import "./fair-draw";
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { takeOutHeld } from "@/curriculum/held-content";
import { leaveOut } from "@/db/leave-out";
import { heldObjectives, stillAsksHeld } from "@/learning/planner/held-objectives";
import { startPuzzles, topicOffers } from "./activities";
import { hasPracticeQuestions, startPractice } from "./session";

type Learner = Parameters<typeof startPuzzles>[1] & Parameters<typeof heldObjectives>[1];
type Opts = Parameters<typeof startPractice>[3];

const heldOn = async (db: Db, learner: Learner, topicId: string, now?: Date) =>
  z.uuid().safeParse(topicId).success
    ? heldObjectives(db, learner, [topicId], now)
    : new Set<string>();

/**
 * An ordinary round without what is held today. `heldObjectives`: more to leave out, for a round the
 * app invites to (planner/home.ts, `quietHere`). Null: nothing to practise here now.
 */
export async function startOwnPractice(db: Db, learner: Learner, topicId: string, opts: Opts) {
  const held = await heldOn(db, learner, topicId, opts.now);
  return startPractice(db, learner, topicId, {
    ...opts,
    heldObjectives: new Set([...held, ...(opts.heldObjectives ?? [])]),
  });
}

/** Inside the plan (as `fromGame` is): the app invited to this round, and it leaves parts out. */
export const isInvited = (plan: unknown) => !!(plan as { invited?: true } | null)?.invited;

/** Inside the plan: the check after a practice test, begun by an invitation while parts wait. */
export const isTestCheck = (plan: unknown) => !!(plan as { testCheck?: true } | null)?.testCheck;

/** Says in the plan of this child's round what it is, so the same request finds it again. */
export async function markRound(
  db: Db,
  learnerId: string,
  id: string,
  mark: { invited: true } | { testCheck: true },
) {
  const where = { id, learnerProfileId: learnerId };
  const { plan } = await db.practiceSession.findFirstOrThrow({ where, select: { plan: true } });
  const marked = { ...(plan as Prisma.JsonObject), ...mark };
  await db.practiceSession.updateMany({ where, data: { plan: marked } });
}

/** The round the app itself invites to, without the parts that wait (planner/home.ts, `quietHere`). */
export async function startInvited(
  db: Db,
  learner: Learner,
  topicId: string,
  waiting: ReadonlySet<string>,
  opts: Omit<Opts, "heldObjectives">,
) {
  const id = await startOwnPractice(db, learner, topicId, { ...opts, heldObjectives: waiting });
  if (id && waiting.size > 0) await markRound(db, learner.id, id, { invited: true });
  return id;
}

/** The puzzles without what is held today. */
export async function startOwnPuzzles(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: Parameters<typeof startPuzzles>[3],
) {
  const held = await heldOn(db, learner, topicId, opts.now);
  return startPuzzles(leaveOut(db, { objectiveIds: [...held] }), learner, topicId, opts);
}

/**
 * What a topic page may offer now. `resting`: there are questions, but all of them belong to what
 * is held today, so the page says kindly that this one is resting.
 */
export async function ownPracticeToday(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<{ practice: boolean; resting: boolean; puzzles: boolean }> {
  const held = await heldOn(db, learner, topicId, opts.now);
  const any = await hasPracticeQuestions(db, learner, topicId, opts.allowDraftContent);
  const practice =
    any &&
    (!held.size ||
      (await hasPracticeQuestions(db, learner, topicId, opts.allowDraftContent, held)));
  const left = leaveOut(db, { objectiveIds: [...held] });
  const puzzles = (await topicOffers(left, learner, topicId, opts)).puzzle;
  return { practice, resting: any && !practice, puzzles };
}

/**
 * Does this child's own unfinished round still ask something held today? Then it waits: gives the
 * topic to go back to, else null. Nothing is deleted; the round is open again when the hold ends.
 * A question no child may be asked any more (#114) is taken out of it first.
 */
export async function waitsToday(
  db: Db,
  learner: Learner,
  sessionId: string,
  now?: Date,
): Promise<string | null> {
  if (!z.uuid().safeParse(sessionId).success) return null;
  const mine = { id: sessionId, learnerProfileId: learner.id, kind: "practice" as const };
  const topic = await db.practiceSession.findFirst({ where: mine, select: { topicId: true } });
  if (!topic) return null;
  await takeOutHeld(db, learner.id, "session", sessionId, now);
  const s = await db.practiceSession.findFirst({
    where: mine,
    select: {
      topicId: true,
      completedAt: true,
      plan: true,
      _count: { select: { attempts: true } },
    },
  });
  // Nothing was answered and nothing may be asked: it was taken away, back to its topic.
  if (!s) return topic.topicId;
  if (s.completedAt) return null;
  const plan = s.plan as { topicIds?: string[]; pending?: { index: number } } | null;
  const held = await heldObjectives(db, learner, plan?.topicIds ?? [s.topicId], now);
  // A question with its help still open is not finished either.
  const from = plan?.pending?.index ?? s._count.attempts;
  return stillAsksHeld(s.plan, from, held) ? s.topicId : null;
}
