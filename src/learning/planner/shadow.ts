/**
 * Shadow comparison (A-PLN-1, #38). Runs the planner beside today's recommenders and reports
 * where they agree and differ. It changes nothing: it writes no row, starts no activity and is
 * called by no screen. Today's behaviour stays authoritative until a separate, approved switch.
 *
 * Compared: the phone's tutor button (tutorNextStep) and the first step of Today's Mission: the
 * stored mission for the day when the child already has one (read only), otherwise the one the
 * existing pure mission maker would build (todaysMission itself is not called: it stores it).
 * Every disagreement carries its reason, so it can be traced to an approved rule or a recorded
 * defect, never relabelled after the fact.
 */
import type { Db } from "@/db/client";
import { getChild } from "@/lib/learners";
import { dayToDate, todayInSA } from "@/lib/calendar";
import { missionFacts, type StoredStep } from "@/missions/mission";
import { makeMission } from "@/missions/plan";
import { tutorNextStep } from "../tutor";
import { plannerFacts, type FactsOpts } from "./facts";
import { plan } from "./plan";
import type { PlanResult, Reason } from "./plan";
import type { Exclusion } from "./types";

export type ShadowReport = {
  plans: Record<"home" | "welcome" | "mission", PlanResult>;
  /** Today's tutor button: its kind and topic, or null for no button. */
  tutor: { kind: string; topicId: string } | null;
  /** Today's Mission's first step: its kind and topic, or null for an empty mission. */
  mission: { kind: string; topicId: string } | null;
  /** True when the planner's home invitation is on the same topic as today's tutor button. */
  agreesWithTutor: boolean;
  /** True when the planner's mission invitation is on the same topic as the mission's first step. */
  agreesWithMission: boolean;
  /** The same, comparing the kind of activity too (only with the tutor: mission steps name
   * their kinds differently, such as keep_strong or remember). */
  sameKindAsTutor: boolean;
  /** Where the mission came from: the stored row the child sees, or a fresh build. */
  missionSource: "stored" | "built" | "none";
  /**
   * Why the home invitation differs from the tutor button (null when they agree): the planner's
   * approved rule, and the reason the tutor's own step was left out, when it was.
   */
  differenceFromTutor: { chosenBy: Reason | null; tutorStepExcluded: Exclusion | null } | null;
  /** Determinism check: one plan for every surface. True by construction until screens are
   * wired; FD-0064 behaviour 8 is proved only by per-screen comparisons. */
  surfacesAgree: boolean;
};

/** The stored mission step the child sees next: the first one not yet done. */
type OpenStep = { kind: string; topic: { id: string }; doneBy: string | null };

export function firstOpenStep(steps: OpenStep[]): { kind: string; topicId: string } | null {
  const s = steps.find((x) => x.doneBy === null);
  return s ? { kind: s.kind, topicId: s.topic.id } : null;
}

/** Why a plan's invitation differs from another recommender's (null when on the same topic). */
export function differenceFrom(p: PlanResult, other: { topicId: string } | null) {
  if (sameTopic(p, other)) return null;
  const excluded = other
    ? p.excluded.find(
        (e) => e.candidate.topicId === other.topicId && e.candidate.source.startsWith("brain:"),
      )
    : undefined;
  return { chosenBy: p.chosenBy, tutorStepExcluded: excluded?.why ?? null };
}

const sameTopic = (p: PlanResult, other: { topicId: string } | null) =>
  (p.primary?.topicId ?? null) === (other?.topicId ?? null);

export async function shadowCompare(
  db: Db,
  parentId: string,
  childId: string,
  opts: FactsOpts,
): Promise<ShadowReport> {
  const now = opts.now ?? new Date();
  const child = await getChild(db, parentId, childId);
  const facts = await plannerFacts(db, parentId, childId, { ...opts, now });
  const plans = {
    home: plan(facts, "home"),
    welcome: plan(facts, "welcome"),
    mission: plan(facts, "mission"),
  };
  const step = await tutorNextStep(db, child, { ...opts, now });
  const tutor =
    step.kind === "none" || step.kind === "rest"
      ? null
      : { kind: step.kind, topicId: step.topicId };
  const stored = await db.dailyMission.findUnique({
    where: {
      learnerProfileId_day: { learnerProfileId: child.id, day: dayToDate(todayInSA(now)) },
    },
    select: { steps: true },
  });
  const built = stored
    ? null
    : makeMission(await missionFacts(db, child, { ...opts, now })).steps[0];
  const mission = stored
    ? firstOpenStep(stored.steps as unknown as StoredStep[])
    : built
      ? { kind: built.kind, topicId: built.topic.id }
      : null;
  const agreesWithTutor = sameTopic(plans.home, tutor);
  const key = (p: PlanResult) => (p.primary ? `${p.primary.kind}|${p.primary.topicId}` : "none");
  return {
    plans,
    tutor,
    mission,
    agreesWithTutor,
    agreesWithMission: sameTopic(plans.mission, mission),
    sameKindAsTutor:
      agreesWithTutor && (plans.home.primary?.kind ?? null) === (tutor?.kind ?? null),
    missionSource: stored ? "stored" : built ? "built" : "none",
    differenceFromTutor: differenceFrom(plans.home, tutor),
    surfacesAgree: new Set(Object.values(plans).map(key)).size === 1,
  };
}
