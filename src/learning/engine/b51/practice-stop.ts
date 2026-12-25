/**
 * The stop after an unproductive practice (spec B2 and B3; founder: FD-0067 3b, FD-0071.6,
 * FD-0074 and 25 December 2026), for the skills guarded by B51_SLICE1 only.
 *
 * After a practice sitting with nothing right on a skill, more practice on that skill waits
 * until the child gets a question on THAT SKILL right alone (ownWork: src/learning/independence.ts)
 * in a completed teaching sitting. These never lift it:
 *   - a right answer with a hint, an example or planned help, or straight after teaching;
 *   - a right answer on any other skill, an easier earlier one included;
 *   - time, or how many other sittings came after (nothing is read "newest first, up to 40").
 * And it comes back (founder, 25 December 2026: "respect the stopping safeguard after an
 * unproductive sitting"): once a child has had such a practice, a later completed teaching sitting
 * with nothing right on the skill, not even with help, stops practice again until the next right
 * answer alone. Two journeys on one skill showed why: a right answer in the first lifted the stop
 * just before the second went with nothing right, and practice followed straight after it.
 *
 * Teaching itself is never held back by this: it is how the child gets out of the stop.
 * Whether a check-up or re-test on the skill may lift it too is question 10 of the specification
 * (not decided): until then it does not, so the stop is never weaker than the approved rule.
 * Reads only, always scoped by the child's own id.
 */
import type { Db } from "@/db/client";
import { ownWork, type SittingPlan } from "../own-work";

export async function practiceStopped(
  db: Pick<Db, "practiceSession">,
  learnerId: string,
  skillIds: readonly string[],
  now: Date,
): Promise<Set<string>> {
  if (!skillIds.length) return new Set();
  // Most children never have one: look for a finished practice with nothing right first, and read
  // the whole history only for those skills.
  const empty = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      kind: "journey",
      skillId: { in: [...skillIds] },
      startedAt: { lte: now },
      completedAt: { not: null },
      plan: { path: ["extra"], equals: true },
      // Something was wrong in it; whether nothing was right is read below.
      attempts: { some: { isCorrect: false } },
    },
    select: { skillId: true },
    distinct: ["skillId"],
  });
  const maybe = empty.flatMap((s) => s.skillId ?? []);
  if (!maybe.length) return new Set();
  const sittings = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      kind: "journey",
      skillId: { in: maybe },
      startedAt: { lte: now },
      completedAt: { not: null },
    },
    select: {
      skillId: true,
      completedAt: true,
      plan: true,
      attempts: {
        select: {
          skillId: true,
          isCorrect: true,
          questionIndex: true,
          hintShown: true,
          shown: true,
          answeredAt: true,
        },
      },
    },
  });
  const out = new Set<string>();
  for (const skillId of new Set(maybe)) {
    /** When the first practice with nothing right on the skill ended: no stop before it. */
    let firstStop = Infinity;
    /** When each finished sitting (practice or teaching) with nothing right on the skill ended. */
    const nothingRight: number[] = [];
    /** The latest answer on the skill that was right and the child's own, in a teaching sitting. */
    let aloneAt = -Infinity;
    for (const s of sittings) {
      const plan = (s.plan ?? {}) as SittingPlan;
      const own = s.attempts.filter((a) => a.skillId === skillId);
      // The transfer check asks a new kind of question after "can do it alone": no teaching, and
      // its result changes no other decision, so it never brings the stop back.
      const taught = own.filter((a) => plan.items?.[a.questionIndex]?.purpose !== "transfer");
      if (s.skillId === skillId && taught.length && !taught.some((a) => a.isCorrect)) {
        const ended = s.completedAt!.getTime();
        nothingRight.push(ended);
        if (plan.extra) firstStop = Math.min(firstStop, ended);
      }
      if (!plan.extra) {
        for (const a of own)
          if (a.isCorrect && ownWork(plan, a)) aloneAt = Math.max(aloneAt, a.answeredAt.getTime());
      }
    }
    if (firstStop === Infinity) continue;
    const stoppedAt = Math.max(...nothingRight.filter((t) => t >= firstStop));
    if (aloneAt <= stoppedAt) out.add(skillId);
  }
  return out;
}
