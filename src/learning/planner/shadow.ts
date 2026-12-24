/**
 * Shadow comparison (A-PLN-1, #38). Runs the planner beside today's recommenders and reports
 * where they agree and differ. It changes nothing: it writes no row, starts no activity and is
 * called by no screen. Today's behaviour stays authoritative until a separate, approved switch.
 *
 * Compared: the home tutor button (tutorNextStep) and the first step of Today's Mission, built
 * with the existing pure mission maker from its read-only facts (todaysMission itself is not
 * called, because it stores the day's mission).
 */
import type { Db } from "@/db/client";
import { getChild } from "@/lib/learners";
import { missionFacts } from "@/missions/mission";
import { makeMission } from "@/missions/plan";
import { tutorNextStep } from "../tutor";
import { plannerFacts, type FactsOpts } from "./facts";
import { plan } from "./plan";
import type { Plan } from "./types";

export type ShadowReport = {
  plans: Record<"home" | "welcome" | "mission", Plan>;
  /** Today's tutor button: its kind and topic, or null for no button. */
  tutor: { kind: string; topicId: string } | null;
  /** Today's Mission's first step: its kind and topic, or null for an empty mission. */
  mission: { kind: string; topicId: string } | null;
  /** True when the planner's home invitation is on the same topic as today's tutor button. */
  agreesWithTutor: boolean;
  /** True when the planner's mission invitation is on the same topic as the mission's first step. */
  agreesWithMission: boolean;
  /** True when the planner gives the same invitation on every surface (FD-0064 behaviour 8). */
  surfacesAgree: boolean;
};

const sameTopic = (p: Plan, other: { topicId: string } | null) =>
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
  const first = makeMission(await missionFacts(db, child, { ...opts, now })).steps[0];
  const mission = first ? { kind: first.kind, topicId: first.topic.id } : null;
  const key = (p: Plan) => (p.primary ? `${p.primary.kind}|${p.primary.topicId}` : "none");
  return {
    plans,
    tutor,
    mission,
    agreesWithTutor: sameTopic(plans.home, tutor),
    agreesWithMission: sameTopic(plans.mission, mission),
    surfacesAgree: new Set(Object.values(plans).map(key)).size === 1,
  };
}
