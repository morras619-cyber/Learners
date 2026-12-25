/**
 * A-B51-3 step 5 (G6 on every route; spec 0.9.1 rule 4, 0.9.4 point 1; FD-0078 OQ326, OQ328):
 * the routes outside a journey never offer a strategy that failed for this child.
 *
 * Only with B51_SLICE1 on, and only for skills whose subject pack has the slice's rules (today
 * Grade 6 fractions). Otherwise every function here says "not guarded" and the route behaves
 * exactly as before.
 *
 * The check-up's own lesson (lessonFor explanation 1 or 2) is the same approved content as
 * journey explanation A or B (OQ326, read from the code). A lesson is for a skill, not for one
 * mix-up, so it is held back when that explanation failed for ANY target on the skill whose
 * difficulty is still open (F12, for teacher review). An offer is a route defect even if the
 * child never reads it (OQ328), so the guard runs before anything is shown.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { getConfig } from "@/lib/config";
import { packFor } from "@/learning/packs";
import { failedOnSkill } from "./history";
import { ANOTHER_WAY, strategyOfCheckupLesson } from "./strategies";

/** Whether the slice's guards apply to this skill (switch on, and its pack has the slice). */
export const guarded = (skillCode: string): boolean =>
  getConfig().b51Slice1 && !!packFor(skillCode)?.b51Rules;

/**
 * The check-up lesson explanations this child may be offered on a skill: null when the guard
 * does not apply (every explanation, as before).
 */
export async function allowedExplanations(
  db: Db,
  learnerId: string,
  skillId: string,
): Promise<Set<1 | 2> | null> {
  // Switch off: no query at all, so every route behaves exactly as before (review B1).
  if (!getConfig().b51Slice1) return null;
  // Not an id: not guarded here; the route's own lookup (lessonFor) rejects it as before.
  if (!z.uuid().safeParse(skillId).success) return null;
  const skill = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: { code: true },
  });
  if (!skill || !guarded(skill.code)) return null;
  const failed = new Set(
    (await failedOnSkill(db, learnerId, skillId)).failed.map((f) => f.strategy),
  );
  return new Set(([1, 2] as const).filter((e) => !failed.has(strategyOfCheckupLesson(e))));
}

/**
 * The explanation to offer for a requested one: the request itself if allowed, else the other
 * explanation if that is allowed, else null ("not available"). Not guarded: the request.
 */
export async function lessonWay(
  db: Db,
  learnerId: string,
  skillId: string,
  way: 1 | 2,
): Promise<1 | 2 | null> {
  const allowed = await allowedExplanations(db, learnerId, skillId);
  if (!allowed) return way;
  if (allowed.has(way)) return way;
  const other = way === 1 ? 2 : 1;
  return allowed.has(other) ? other : null;
}

/** Whether a lesson actually about to be shown (lessonFor's own fallback included) is allowed. */
export async function lessonAllowed(
  db: Db,
  learnerId: string,
  skillId: string,
  explanation: number,
): Promise<boolean> {
  const allowed = await allowedExplanations(db, learnerId, skillId);
  return !allowed || allowed.has(explanation === 2 ? 2 : 1);
}

/** Whether "another way" failed for this journey's target (early help skips it then). */
export async function anotherWayFailed(
  db: Db,
  learnerId: string,
  row: { skillId: string; mixUp: string | null; focus?: string },
): Promise<boolean> {
  const { failed } = await failedOnSkill(db, learnerId, row.skillId);
  const focus = row.focus ?? row.mixUp ?? "skill-gap";
  return failed.some((f) => f.focus === focus && f.strategy === ANOTHER_WAY);
}

/**
 * Review item B2 (OQ328: an offer is a route defect even if nothing is delivered): the child's
 * planned steps for a topic, as the web panel (CheckupPanel.tsx) AND the phone's topic steps
 * (mobile-checkups.ts childTopicSteps) show them, with the lesson step guarded. One function for
 * both, so the two can never differ:
 *   - the requested explanation failed and the other has not: the step is labelled and opens as
 *     the other explanation;
 *   - both failed: the lesson step is dropped (nothing to click);
 *   - switch off, or a skill outside the slice: the plans exactly as given, with no query.
 */
export async function guardPlans<
  P extends { skillId: string; explanation: 1 | 2; steps: readonly { kind: string }[] },
>(db: Db, learnerId: string, plans: readonly P[]): Promise<P[]> {
  if (!getConfig().b51Slice1) return [...plans];
  const out: P[] = [];
  for (const p of plans) {
    if (!p.steps.some((s) => s.kind === "lesson")) {
      out.push(p);
      continue;
    }
    const way = await lessonWay(db, learnerId, p.skillId, p.explanation);
    if (way === p.explanation) out.push(p);
    else if (way === null) out.push({ ...p, steps: p.steps.filter((s) => s.kind !== "lesson") });
    else out.push({ ...p, explanation: way });
  }
  return out;
}
