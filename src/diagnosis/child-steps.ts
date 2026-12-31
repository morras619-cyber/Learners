/**
 * What a child can do next on a topic, from the one plan (report.ts) and the teaching journeys
 * (sitting.ts), exactly as the topic page lists it. The end of a check-up reads the same answer, so
 * it never promises a step that is not there. Decides nothing itself; read-only.
 */
import type { Db } from "@/db/client";
import { guardPlans } from "@/learning/engine/b51/guard";
import { journeyCards } from "@/learning/engine/sitting";
import type { Learner } from "./checkup";
import { stepsWaitToday, withoutHeldLesson } from "./held-steps";
import { topicDiagnosis, type StepKind } from "./report";

/** A step that opens now. */
export type StepNow =
  { kind: "journey"; skillId: string } | { kind: "step"; skillId: string; step: StepKind };

export async function childSteps(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: { allowDraftContent: boolean },
) {
  const d = await topicDiagnosis(db, learner, topicId, opts);
  if (!d) return null;
  // I3: skills the shared teaching engine teaches this child show one journey card instead of
  // the four steps. Empty when the TEACHING_ENGINE switch is off: everything stays as it was.
  const cards = await journeyCards(db, learner, topicId);
  const inJourney = new Set(cards.map((c) => c.skillId));
  // A-B51-3 (review B2; off unless B51_SLICE1): never a lesson step for a failed explanation.
  // #114: nor one that is held back; practice stands in its place (held-steps.ts).
  const plans = await withoutHeldLesson(
    db,
    learner.id,
    await guardPlans(
      db,
      learner.id,
      d.plans.filter((p) => !inJourney.has(p.skillId)),
    ),
  );
  const card = cards.find((c) => c.state !== "wait" && c.state !== "finished");
  // At the daily limit a planned step can be read but not opened (#99).
  const stepsWait = await stepsWaitToday(db, learner.id);
  const [planned] = stepsWait
    ? []
    : plans.flatMap((p) =>
        p.steps
          .filter((s) => s.status === "next")
          .map((s) => ({ kind: "step" as const, skillId: p.skillId, step: s.kind })),
      );
  const now: StepNow | null = card ? { kind: "journey", skillId: card.skillId } : (planned ?? null);
  return { d, cards, plans, now, stepsWait };
}
