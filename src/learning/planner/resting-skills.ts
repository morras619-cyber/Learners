/**
 * Founder decision #95 (26 December 2026, questions 378 and 446): the check-up skills this child is
 * not asked about today, one by one, for topic check-ups and the "Where are we?" check:
 *  - resting after a grown-up was asked to help (tutor.ts, RULES.rounds.pauseDays);
 *  - stopped by the child for today, or practice stopped after nothing went right (B51_SLICE1).
 * A skill that only waits for an earlier idea is still asked: that is how the idea is found.
 *
 * READ-ONLY. It asks the Brain what already rests: no new rule, number or length of rest. Nothing
 * rests with the intelligent homepage switch off. Every other skill stays open.
 */
import type { Db } from "@/db/client";
import { getConfig } from "@/lib/config";
import { guarded } from "../engine/b51/guard";
import { practiceStopped } from "../engine/b51/practice-stop";
import { journeyCards } from "../engine/sitting";
import { tutorStepInTopic } from "../tutor";

type Learner = Parameters<typeof tutorStepInTopic>[1] & Parameters<typeof journeyCards>[1];
type Opts = { allowDraftContent: boolean; now?: Date };

export async function restingSkills(
  db: Db,
  learner: Learner,
  topicIds: readonly string[],
  opts: Opts,
): Promise<ReadonlySet<string>> {
  const { intelligentHome, b51Slice1 } = getConfig();
  if (!intelligentHome || topicIds.length === 0) return new Set();
  // Every rest comes from a teaching journey of this child: without one there is nothing to ask.
  const taught = await db.skillJourney.findMany({
    where: { learnerProfileId: learner.id, skill: { topicId: { in: [...topicIds] } } },
    select: { skill: { select: { id: true, code: true, topicId: true } } },
  });
  if (taught.length === 0) return new Set();
  const now = opts.now ?? new Date();
  const out = new Set<string>();
  for (const topicId of new Set(taught.map((t) => t.skill.topicId))) {
    const pausedOut: string[] = [];
    await tutorStepInTopic(db, learner, topicId, { ...opts, now, pausedOut });
    for (const id of pausedOut) out.add(id);
    if (!b51Slice1) continue;
    const mine = taught.map((t) => t.skill).filter((s) => s.topicId === topicId && guarded(s.code));
    const ids = mine.map((s) => s.id);
    for (const id of await practiceStopped(db, learner.id, ids, now)) out.add(id);
    for (const c of await journeyCards(db, learner, topicId, now))
      if (c.stopped) out.add(c.skillId);
  }
  return out;
}

/** The objectives of those skills, for a check that asks ordinary questions. */
export async function restingObjectives(
  db: Db,
  learner: Learner,
  topicIds: readonly string[],
  opts: Opts,
): Promise<ReadonlySet<string>> {
  const skills = await restingSkills(db, learner, topicIds, opts);
  if (skills.size === 0) return new Set();
  const rows = await db.diagnosticSkillObjective.findMany({
    where: { skillId: { in: [...skills] } },
    select: { objectiveId: true },
  });
  return new Set(rows.map((r) => r.objectiveId));
}
