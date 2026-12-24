/**
 * The planner's pure core (A-PLN-1). No database, no clock, no randomness, and no knowledge of any
 * one Brain version: it reads only BrainAdvice. The same facts always give the same plan, so web
 * and phone agree (LE2-AC05) and the shadow comparison is exact.
 *
 * Order of work, as LE2 section 5 requires:
 *   1. turn each piece of Brain advice into a candidate (or a recorded exclusion);
 *   2. filter for safety and eligibility BEFORE any ranking;
 *   3. only then choose, using approved rules only (FD-0064), and record anything undecided.
 */
import {
  PLAN_VERSION,
  type BrainAdvice,
  type Candidate,
  type Exclusion,
  type Pending,
  type Plan,
  type PlannerFacts,
  type Situation,
  type Surface,
} from "./types";

type Excluded = Plan["excluded"][number];

/** School holidays: no required invitation (LE1.07, LE5 section 8). Weekends are not holidays. */
const HOLIDAY_KINDS = new Set(["school_holiday", "public_holiday", "special_school_holiday"]);

/**
 * Step 1: Brain advice as a candidate. A hold or a missing activity becomes an exclusion with its
 * reason, so nothing disappears without a record.
 */
export function fromAdvice(
  a: BrainAdvice,
  classTopics: Record<string, string>,
): { candidate?: Candidate; excluded?: Excluded; completed?: boolean; nothingDue?: boolean } {
  const base = {
    subjectCode: a.subjectCode,
    topicId: a.topicId,
    approved: a.approved,
    classTopic: classTopics[a.subjectCode] === a.topicId,
    source: `brain:${a.brain}`,
  };
  switch (a.advice) {
    case "activity":
      return {
        candidate: {
          ...base,
          kind: a.kind,
          purpose: a.purpose,
          ...(a.skillId ? { skillId: a.skillId } : {}),
          ...(a.strategy ? { strategy: a.strategy } : {}),
          ...(a.open ? { inProgress: true } : {}),
          ...(a.detail !== undefined ? { detail: a.detail } : {}),
        },
      };
    case "hold":
      return {
        excluded: {
          candidate: {
            ...base,
            kind: "journey",
            purpose: "teach",
            ...(a.skillId ? { skillId: a.skillId } : {}),
          },
          why: a.why,
        },
      };
    case "done":
      return { completed: true };
    case "nothing_due":
      return { nothingDue: true };
    case "not_led": {
      // The Brain does not lead this topic. The class topic still leads, with ordinary practice
      // (as the welcome already does), when practice questions exist.
      if (!base.classTopic) return {};
      const c: Candidate = {
        ...base,
        kind: "practice",
        purpose: "practice",
        source: "class_topic",
      };
      return a.hasPractice ? { candidate: c } : { excluded: { candidate: c, why: "unavailable" } };
    }
  }
}

const key = (c: Candidate) => `${c.kind}|${c.topicId}|${c.skillId ?? ""}`;

/**
 * Step 2: safety and eligibility, first and in a fixed order. Each candidate is removed for the
 * FIRST reason that applies, and the reason is recorded. `held` are topic/skill pairs the Brain
 * holds: nothing else may be offered on them (a blocked path cannot be bypassed).
 */
export function filterCandidates(
  candidates: Candidate[],
  facts: Pick<PlannerFacts, "subjects" | "allowDraftContent">,
  held: { topicId: string; skillId?: string; why: Exclusion }[] = [],
): { eligible: Candidate[]; excluded: Excluded[] } {
  const subjects = new Set(facts.subjects);
  const open = candidates.filter((c) => c.inProgress);
  const seen = new Set<string>();
  const eligible: Candidate[] = [];
  const excluded: Excluded[] = [];
  for (const c of candidates) {
    const hold = held.find(
      (h) =>
        h.topicId === c.topicId &&
        // A topic hold blocks everything on the topic; a skill hold blocks that skill only.
        (h.skillId === undefined || h.skillId === c.skillId),
    );
    let why: Exclusion | null = null;
    if (!subjects.has(c.subjectCode)) why = "not_eligible";
    else if (!c.approved && !facts.allowDraftContent) why = "not_approved";
    else if (hold) why = hold.why;
    else if (
      // A new start on the same topic as open work would replace it: no automatic restart.
      !c.inProgress &&
      (c.kind === "checkup" || c.kind === "journey") &&
      open.some(
        (o) =>
          o.topicId === c.topicId &&
          (o.skillId === undefined || c.skillId === undefined || o.skillId === c.skillId),
      )
    )
      why = "would_interrupt";
    else if (seen.has(key(c))) why = "duplicate";
    if (why) excluded.push({ candidate: c, why });
    else {
      seen.add(key(c));
      eligible.push(c);
    }
  }
  return { eligible, excluded };
}

/**
 * Step 3: the choice, using only what the founder approved in FD-0064:
 *  - open work is not interrupted: it is the invitation, but never forced (the class topic and
 *    everything else stay as direct choices);
 *  - otherwise the class topic leads, even from another term;
 *  - retention checks and difficulties are kept as choices, and never block classroom learning;
 *  - with no class topic, the Brain's own order stands, retention checks included (no new
 *    universal order is frozen).
 * Two undecided orders are recorded, not invented.
 */
function choose(eligible: Candidate[]) {
  const pending: Pending[] = [];
  const open = eligible.find((c) => c.inProgress);
  const classOnes = eligible.filter((c) => c.classTopic);
  if (new Set(classOnes.map((c) => c.subjectCode)).size > 1)
    pending.push("between_class_topics_order");
  const tests = eligible.filter((c) => c.purpose === "test_preparation");
  // Whenever a recorded test competes with any other learning, the order is not decided.
  if (tests.length > 0 && eligible.some((c) => c.purpose !== "test_preparation"))
    pending.push("assessment_vs_other_order");
  // Retention checks keep their place in the Brain's order; only a class topic goes before them.
  const primary = open ?? classOnes[0] ?? eligible[0] ?? null;
  const rest = eligible.filter((c) => c !== primary);
  // Class topics first, then the Brain's order: voluntary choices, never a queue to clear.
  const alternatives = [...rest.filter((c) => c.classTopic), ...rest.filter((c) => !c.classTopic)];
  return { primary, alternatives, pending };
}

const SITUATION: Partial<Record<Candidate["purpose"], Situation>> = {
  resume: "valid_resume",
  teach: "difficulty",
  retention_check: "retention_due",
  test_preparation: "upcoming_assessment",
};

function situationOf(
  primary: Candidate | null,
  facts: PlannerFacts,
  excluded: Excluded[],
  completed: boolean,
  nothingDue: boolean,
  holiday: boolean,
): Situation {
  if (holiday) return "holiday";
  if (!primary) {
    if (excluded.some((e) => e.why === "resting" || e.why === "stopped")) return "safeguard_rest";
    if (completed) return "completed";
    if (nothingDue) return "nothing_due";
    return "unavailable";
  }
  if (facts.noEvidenceYet) return "first_login";
  return SITUATION[primary.purpose] ?? "brain_next";
}

/** The plan for one surface. `subjectCode` scopes the "subject" surface to the child's choice. */
export function plan(facts: PlannerFacts, surface: Surface, subjectCode?: string): Plan {
  const inScope = (code: string) => surface !== "subject" || code === subjectCode;
  const candidates: Candidate[] = [];
  const excluded: Excluded[] = [];
  const held: { topicId: string; skillId?: string; why: Exclusion }[] = [];
  let completed = false;
  let nothingDue = false;
  for (const a of facts.brain) {
    if (!inScope(a.subjectCode)) continue;
    const r = fromAdvice(a, facts.classTopics);
    if (r.candidate) candidates.push(r.candidate);
    if (r.excluded) {
      excluded.push(r.excluded);
      if (a.advice === "hold")
        held.push({
          topicId: a.topicId,
          skillId: r.excluded.candidate.skillId,
          why: r.excluded.why,
        });
    }
    completed ||= r.completed === true;
    nothingDue ||= r.nothingDue === true;
  }
  for (const a of facts.assessments) {
    if (!inScope(a.subjectCode)) continue;
    candidates.push({
      kind: "test_preparation",
      purpose: "test_preparation",
      subjectCode: a.subjectCode,
      topicId: a.topicId,
      classTopic: facts.classTopics[a.subjectCode] === a.topicId,
      source: "calendar",
      approved: a.approved,
      testDay: a.day,
    });
  }
  const filtered = filterCandidates(candidates, facts, held);
  excluded.push(...filtered.excluded);

  const pending: Pending[] = [];
  if (excluded.some((e) => e.why === "resting")) pending.push("b51_policy");
  if (facts.dayKind === "unknown") pending.push("holiday_calendar_inactive");
  if (completed) pending.push("next_topic_after_completion");
  // No required invitation on a school holiday; every eligible choice stays open (voluntary).
  const holiday = HOLIDAY_KINDS.has(facts.dayKind) && surface !== "subject";

  const chosen = choose(filtered.eligible);
  pending.push(...chosen.pending);
  const primary = holiday ? null : chosen.primary;
  return {
    version: PLAN_VERSION,
    surface,
    situation: situationOf(primary, facts, excluded, completed, nothingDue, holiday),
    primary,
    alternatives: holiday ? filtered.eligible : chosen.alternatives,
    excluded,
    pending: [...new Set(pending)],
    showsTestCard: filtered.eligible.some((c) => c.purpose === "test_preparation"),
  };
}
