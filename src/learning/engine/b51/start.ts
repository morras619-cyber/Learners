/**
 * A-B51-3 step 4 (G6; FD-0076 D1; spec 0.9.1 rule 1, 0.9.4 point 1): the start of a "v4.3-b51"
 * journey. The child's own history on the skill (b51/history.ts, scoped by the child's id)
 * decides which strategies failed for this target; b51/choose.ts picks the lead from what is
 * left; b51/review.ts records the start review. Reads only: the store writes the review.
 *
 * A journey teaches with explanations A and B (the lessons the start check already requires,
 * FD-0067 a and b). "Another way" is early help inside a journey (sitting.ts), never a journey of
 * its own, so a journey starts only when A or B is left: with both failed for this target it is
 * "not available" (AC6: no journey, no card, no teaching session), whatever else exists.
 *
 * The check-up's own start rules (a likely mix-up from fresh evidence) are unchanged and run
 * first; nothing here starts a journey they refuse. `observed.earlier` alone never removes a
 * journey: the earlier lesson is recorded as a limitation (b51/choose.ts).
 */
import type { Db } from "@/db/client";
import type { StoreOnlyEvent } from "../store";
import { chooseNext, type Cause } from "./choose";
import { currentChain, failedStrategies, windowUsedIn } from "./delivery";
import { contentFor, targetHistory } from "./history";
import { reviewCheckpoint } from "./review";
import { EXPLANATION_A, EXPLANATION_B, availableStrategies } from "./strategies";

/** The fixed codes a start review may record as honest limitations (review N10). */
export const START_LIMITATION = {
  /** The gap may start earlier; the earlier-skill lesson is not in v4.3-b51. */
  earlierLesson: "earlier-lesson-not-available",
  /** Part of the child's history on the skill could not be read (never a pass). */
  historyNotObservable: "history-not-observable",
} as const;

export type StartReview =
  { ok: true; event: Extract<StoreOnlyEvent, { type: "review" }> } | { ok: false; why: string };

export async function b51StartReview(
  db: Db,
  learnerId: string,
  skillId: string,
  focus: string,
  observed: { earlier: string | null; earlierSkill: string | null },
): Promise<StartReview> {
  const history = await targetHistory(db, learnerId, skillId);
  const target = { skill: history.skillCode, focus };
  const failed = failedStrategies(learnerId, history.episodes)
    .filter((f) => f.skill === target.skill && f.focus === focus)
    .map((f) => f.strategy);
  const facts = await contentFor(db, learnerId, skillId, focus);
  // The journey's own lessons only (see the file comment).
  const lessons = facts
    ? availableStrategies(facts).filter((s) => s === EXPLANATION_A || s === EXPLANATION_B)
    : [];
  const causes: Cause[] =
    observed.earlier === "starts_earlier"
      ? [{ kind: "starts-earlier", earlierSkill: observed.earlierSkill }]
      : [];
  // The lead is the first explanation not failed, in the engine's own order (v4.3's A, then B):
  // a strategy delivered before and not failed is not passed over at the start.
  const choice = chooseNext({ causes, failed, delivered: [], available: lessons });
  if (!("strategy" in choice))
    return {
      ok: false,
      why: `No appropriate approved teaching remains for ${target.skill} (${focus}): ${choice.reasons.join("; ") || "not available"}.`,
    };
  const review = reviewCheckpoint({
    point: "start",
    humanNeed: false,
    remaining: true,
    chosen: choice.strategy,
    improving: false,
    sufficient: true,
  });
  return {
    ok: true,
    event: {
      type: "review",
      point: "start",
      outcome: review.outcome,
      chosen: choice.strategy,
      // Only strategies that FAILED for this target are excluded at the start.
      excluded: choice.excluded.filter((s) => failed.includes(s)),
      // Review N10: fixed codes only (docs/data-inventory.md), never dynamic text such as an
      // error message.
      limitations: [
        ...(choice.limitations.length ? [START_LIMITATION.earlierLesson] : []),
        ...(history.notObservable.length ? [START_LIMITATION.historyNotObservable] : []),
      ],
      reasons: [...choice.reasons, ...review.reasons].slice(0, 20).map((x) => x.slice(0, 300)),
      // D6: the window counts on from the current unresolved chain's first cycle.
      windowUsed: Math.min(1_000, windowUsedIn(currentChain(history.episodes, target))),
    },
  };
}
