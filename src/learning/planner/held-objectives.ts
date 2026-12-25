/**
 * Question 363 (founder, 25 December 2026, FD-0087) and question 373 (FD-0088): what a practice
 * test or a challenge must not ask today, finer than a resting topic (test-holds.ts). While the
 * improved Brain ("v4.3-b51", B51_SLICE1)
 *   - teaches an earlier idea first, so a skill that builds on it waits, or
 *   - has stopped a skill (the child stopped for today; or a practice had nothing right, which
 *     only a right answer alone in teaching lifts, never the next morning),
 * the objectives of THAT skill are left out. Everything else in the topic stays open. It only
 * reads what the Brain already says (journeyCards, practiceStopped, waitingForEarlier): no new rule
 * or number, and nothing at all with the switches off. A card alone is not enough (review of
 * d422aa5): it says "practice stopped" only while it waits, and names the earlier idea only from
 * the next day, once today's sitting is done.
 */
import type { Db } from "@/db/client";
import { getConfig } from "@/lib/config";
import { waitingForEarlier } from "../engine/b51/earlier-first";
import { guarded } from "../engine/b51/guard";
import { practiceStopped } from "../engine/b51/practice-stop";
import { journeyCards } from "../engine/sitting";

export async function heldObjectives(
  db: Db,
  learner: Parameters<typeof journeyCards>[1],
  topicIds: readonly string[],
  now = new Date(),
): Promise<ReadonlySet<string>> {
  const { intelligentHome, b51Slice1 } = getConfig();
  if (!intelligentHome || !b51Slice1 || topicIds.length === 0) return new Set();
  const led = await db.topic.findMany({
    where: { id: { in: [...new Set(topicIds)] }, diagnosticSkills: { some: {} } },
    select: { id: true, diagnosticSkills: { select: { id: true, code: true } } },
  });
  const mine = led.flatMap((t) => t.diagnosticSkills).filter((s) => guarded(s.code));
  if (mine.length === 0) return new Set();
  const skills = new Set<string>([
    ...(await practiceStopped(
      db,
      learner.id,
      mine.map((s) => s.id),
      now,
    )),
    ...(await waitingForEarlier(db, learner.id, mine, now)).keys(),
  ]);
  for (const t of led)
    for (const c of await journeyCards(db, learner, t.id, now))
      if (c.pause === "earlier-first" || c.stopped) skills.add(c.skillId);
  if (skills.size === 0) return new Set();
  const rows = await db.diagnosticSkillObjective.findMany({
    where: { skillId: { in: [...skills] } },
    select: { objectiveId: true },
  });
  return new Set(rows.map((r) => r.objectiveId));
}

/**
 * Would carrying on with this unfinished test or challenge ask a held skill? Then it is not
 * offered to carry on with for now; nothing is deleted, and it is back when the hold is over.
 */
export const stillAsksHeld = (
  plan: unknown,
  answered: number,
  held: ReadonlySet<string>,
): boolean => {
  const items = (plan as { items?: { objectiveId?: string }[] } | null)?.items ?? [];
  return items.slice(answered).some((i) => !!i.objectiveId && held.has(i.objectiveId));
};
