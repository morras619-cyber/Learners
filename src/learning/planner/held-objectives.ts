/**
 * Question 363 (founder, 25 December 2026, FD-0087) and question 373 (FD-0088): what a practice
 * test or a challenge must not ask today, finer than a resting topic (test-holds.ts). While the
 * improved Brain ("v4.3-b51", B51_SLICE1)
 *   - teaches an earlier idea first, so a skill that builds on it waits, or
 *   - has stopped a skill for the day (the child stopped, or the practice stop holds),
 * the objectives of THAT skill are left out. Everything else in the topic stays open. It only
 * reads what the Brain already says on its own cards (journeyCards): no new rule or number, and
 * nothing at all with the switches off.
 */
import type { Db } from "@/db/client";
import { getConfig } from "@/lib/config";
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
    select: { id: true },
  });
  const skills = new Set<string>();
  for (const t of led)
    for (const c of await journeyCards(db, learner, t.id, now))
      if (c.pause === "earlier-first" || c.stopped || c.practiceStopped) skills.add(c.skillId);
  if (skills.size === 0) return new Set();
  const rows = await db.diagnosticSkillObjective.findMany({
    where: { skillId: { in: [...skills] } },
    select: { objectiveId: true },
  });
  return new Set(rows.map((r) => r.objectiveId));
}
