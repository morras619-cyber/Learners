/**
 * Founder decision #95: a topic's check-up without the skills that rest or were stopped today
 * (learning/planner/resting-skills.ts), by every door of the website and the phone. The check-up
 * itself is unchanged (checkup.ts): it simply does not find those skills. Everything the child
 * already answered stays, and nothing says a skill was left out because of the child.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { leaveOut } from "@/db/leave-out";
import { restingSkills } from "@/learning/planner/resting-skills";
import { checkupFocus } from "@/learning/tutor";
import { takeOut } from "@/practice/open-work";
import { checkupStatus, startCheckup, topicContent, type StartResult } from "./checkup";

type Learner = Parameters<typeof checkupFocus>[1] & Parameters<typeof restingSkills>[1];
type Opts = { allowDraftContent: boolean; now?: Date };

/** Start (or carry on with) today's check-up, without what rests. */
export async function startCheckupToday(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: Opts,
): Promise<StartResult> {
  if (!z.uuid().safeParse(topicId).success) return { ok: false, reason: "not_available" };
  const rests = await restingSkills(db, learner, [topicId], opts);
  if (rests.size) {
    const { unfinishedId } = await checkupStatus(db, learner.id, topicId, opts.now);
    if (unfinishedId) await takeOutResting(db, learner.id, unfinishedId, rests, opts.now);
  }
  // P0.1: today's check-up looks back at earlier skills when the tutor would (same function).
  const focus = await checkupFocus(db, learner, topicId, opts);
  return startCheckup(leaveOut(db, { skillIds: [...rests] }), learner, topicId, { ...opts, focus });
}

const takeOutResting = (
  db: Db,
  learnerId: string,
  sessionId: string,
  rests: ReadonlySet<string>,
  now?: Date,
) => takeOut(db, learnerId, "session", sessionId, (i) => !!i.skillId && rests.has(i.skillId), now);

/** What a topic page says about its check-up: is something resting, and is anything left to ask? */
export async function checkupRests(db: Db, learner: Learner, topicId: string, opts: Opts) {
  const rests = await restingSkills(db, learner, [topicId], opts);
  if (rests.size === 0) return { resting: false, left: true };
  const left = leaveOut(db, { skillIds: [...rests] });
  return {
    resting: true,
    left: !!(await topicContent(left, learner, topicId, opts.allowDraftContent)),
  };
}

/**
 * A check-up (or a step's questions) the child opens or answers now. `db` finds no resting skill,
 * so no follow-up asks one either. `waits`: this work is not for today, back to that topic.
 * `ended`: the question on the screen was about a resting skill, so nothing is marked.
 */
export async function openCheckupToday(
  db: Db,
  learner: Learner,
  sessionId: string,
  opts: Opts,
): Promise<{ db: Db; waits: string | null; ended: boolean }> {
  const same = { db, waits: null, ended: false };
  if (!z.uuid().safeParse(sessionId).success) return same;
  const s = await db.practiceSession.findFirst({
    where: {
      id: sessionId,
      learnerProfileId: learner.id,
      kind: { in: ["checkup", "guided", "independent", "retest"] },
      completedAt: null,
    },
    select: { topicId: true, skillId: true },
  });
  if (!s) return same;
  const rests = await restingSkills(db, learner, [s.topicId], opts);
  if (rests.size === 0) return same;
  // Practice or a re-check of the resting skill itself: kept for when the rest is over.
  if (s.skillId && rests.has(s.skillId)) return { ...same, waits: s.topicId };
  const taken = await takeOutResting(db, learner.id, sessionId, rests, opts.now);
  const gone =
    taken === "ended" &&
    !(await db.practiceSession.findUnique({ where: { id: sessionId }, select: { id: true } }));
  return {
    db: leaveOut(db, { skillIds: [...rests] }),
    waits: gone ? s.topicId : null,
    ended: taken === "ended",
  };
}
