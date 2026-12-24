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
  type ChosenBy,
  type Exclusion,
  type ForAdults,
  type Pending,
  type Plan,
  type PlannerFacts,
  type Situation,
  type Surface,
} from "./types";

type Excluded = Plan["excluded"][number];

/** What the Brain holds: a topic, a skill, or one teaching method on a skill. */
export type Held = {
  topicId: string;
  skillId?: string;
  why: Exclusion;
  strategy?: string;
  interventionId?: string;
};

/** School holidays: no required invitation (LE1.07, LE5 section 8). Weekends are not holidays. */
const HOLIDAY_KINDS = new Set(["school_holiday", "public_holiday", "special_school_holiday"]);

/**
 * Step 1: Brain advice as a candidate. A hold or a missing activity becomes an exclusion with its
 * reason, so nothing disappears without a record.
 */
export function fromAdvice(
  a: BrainAdvice,
  classTopics: Record<string, string>,
): {
  candidate?: Candidate;
  excluded?: Excluded;
  held?: Held;
  completed?: boolean;
  nothingDue?: boolean;
  forAdults?: ForAdults;
  uncertain?: { topicId: string; skillId?: string };
} {
  const base = {
    subjectCode: a.subjectCode,
    topicId: a.topicId,
    approved: a.approved,
    classTopic: classTopics[a.subjectCode] === a.topicId,
    source: `brain:${a.brain}`,
    // A later Brain's qualifiers, carried unchanged; the planner computes none of them.
    ...(a.evidence ? { evidence: a.evidence } : {}),
    ...(a.advice === "activity" && a.priority && Number.isFinite(a.priority.rank)
      ? { priority: a.priority }
      : {}),
    ...(a.provenance ? { provenance: a.provenance } : {}),
  };
  const skill = "skillId" in a && a.skillId ? { skillId: a.skillId } : {};
  const unsure =
    a.evidence === "insufficient" || a.evidence === "uncertain"
      ? { uncertain: { topicId: a.topicId, ...skill } }
      : {};
  switch (a.advice) {
    case "activity": {
      const candidate: Candidate = {
        ...base,
        kind: a.kind,
        purpose: a.purpose,
        ...skill,
        ...(a.strategy ? { strategy: a.strategy } : {}),
        ...(a.open ? { inProgress: true } : {}),
        ...(a.detail !== undefined ? { detail: a.detail } : {}),
        ...(a.intervention ? { intervention: a.intervention } : {}),
      };
      // "unknown" is never read as allowed: withheld, and the alternatives stay.
      if (a.eligibility === "restricted")
        return { excluded: { candidate, why: "restricted" }, ...unsure };
      if (a.eligibility === "unknown")
        return { excluded: { candidate, why: "eligibility_unknown" }, ...unsure };
      return { candidate, ...unsure };
    }
    case "hold": {
      const candidate: Candidate = {
        ...base,
        kind: "journey",
        purpose: "teach",
        ...skill,
        ...(a.strategy ? { strategy: a.strategy } : {}),
        ...(a.intervention ? { intervention: a.intervention } : {}),
      };
      return {
        excluded: { candidate, why: a.why },
        held: {
          topicId: a.topicId,
          ...skill,
          why: a.why,
          ...(a.strategy ? { strategy: a.strategy } : {}),
          ...(a.intervention ? { interventionId: a.intervention.id } : {}),
        },
        ...unsure,
      };
    }
    case "human_support":
    case "parent_update":
      return {
        forAdults: {
          kind: a.advice === "human_support" ? "qualified_support" : "information",
          ...(a.advice === "human_support" ? { who: a.who } : {}),
          reason: a.reason,
          topicId: a.topicId,
          subjectCode: a.subjectCode,
          ...skill,
          brain: a.brain,
          ...(a.provenance ? { provenance: a.provenance } : {}),
          ...(a.evidence ? { evidence: a.evidence } : {}),
        },
        ...unsure,
      };
    case "insufficient_evidence":
      return { uncertain: { topicId: a.topicId, ...skill } };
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

/**
 * Whether a hold blocks a candidate. A topic hold blocks everything on the topic; a skill hold that
 * skill only; a method restriction that method only (a later Brain). A recorded test never bypasses
 * a hold: practice for a test on a held topic is withheld whatever was held, because the test
 * covers the whole topic and the Brain has not said it is allowed (founder approval, 24 Dec 2026).
 */
function blocks(h: Held, c: Candidate): boolean {
  if (h.topicId !== c.topicId) return false;
  if (c.source === "calendar") return true;
  if (h.skillId !== undefined && h.skillId !== c.skillId) return false;
  // Open question 323 (approved, 24 December 2026): a memory check the Brain says is due stays
  // voluntarily available during any rest. It is offered like everything else, never pushed.
  if (h.why === "resting" && c.purpose === "retention_check") return false;
  if (h.why !== "method_restricted") return true;
  // A method restriction naming no method blocks the skill (the safe reading).
  if (h.strategy === undefined && h.interventionId === undefined) return true;
  return (
    (h.strategy !== undefined && h.strategy === c.strategy) ||
    (h.interventionId !== undefined && h.interventionId === c.intervention?.id)
  );
}

/**
 * The Brain's own priorities, used only where they compare: every Brain candidate ranked, in one
 * scope (one topic, one subject, or all). Otherwise the Brain's list order stands and, when some
 * priorities were given, that is recorded. Candidates from the calendar or the class topic keep
 * their places. No weight or threshold is added here.
 */
function brainOrder(eligible: Candidate[]): {
  ordered: Candidate[];
  byPriority: boolean;
  notComparable: boolean;
} {
  const fromBrain = eligible.filter((c) => c.source.startsWith("brain:"));
  const ranked = fromBrain.filter((c) => c.priority);
  if (ranked.length === 0) return { ordered: eligible, byPriority: false, notComparable: false };
  const scopes = new Set(ranked.map((c) => c.priority!.scope));
  const scope = [...scopes][0];
  const same =
    scope === "all" ||
    (scope === "subject" && new Set(ranked.map((c) => c.subjectCode)).size === 1) ||
    (scope === "topic" && new Set(ranked.map((c) => c.topicId)).size === 1);
  if (ranked.length !== fromBrain.length || scopes.size !== 1 || !same)
    return { ordered: eligible, byPriority: false, notComparable: true };
  const sorted = [...fromBrain].sort((x, y) => x.priority!.rank - y.priority!.rank);
  let i = 0;
  const ordered = eligible.map((c) => (c.source.startsWith("brain:") ? sorted[i++] : c));
  return { ordered, byPriority: true, notComparable: false };
}

/** Same activity: kind, topic, skill AND method, so two genuinely different ways both stay. */
const key = (c: Candidate) =>
  `${c.kind}|${c.topicId}|${c.skillId ?? ""}|${c.strategy ?? ""}|${c.intervention?.id ?? ""}`;

/**
 * Step 2: safety and eligibility, first and in a fixed order. Each candidate is removed for the
 * FIRST reason that applies, and the reason is recorded. `held` are topic/skill pairs the Brain
 * holds: nothing else may be offered on them (a blocked path cannot be bypassed).
 */
export function filterCandidates(
  candidates: Candidate[],
  facts: Pick<PlannerFacts, "subjects" | "allowDraftContent">,
  held: Held[] = [],
): { eligible: Candidate[]; excluded: Excluded[] } {
  const subjects = new Set(facts.subjects);
  const open = candidates.filter((c) => c.inProgress);
  const seen = new Set<string>();
  const eligible: Candidate[] = [];
  const excluded: Excluded[] = [];
  for (const c of candidates) {
    const hold = held.find((h) => blocks(h, c));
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
function choose(input: Candidate[]) {
  const pending: Pending[] = [];
  const { ordered: eligible, byPriority, notComparable } = brainOrder(input);
  if (notComparable) pending.push("brain_priority_not_comparable");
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
  const chosenBy: ChosenBy | null = !primary
    ? null
    : primary === open
      ? "open_work"
      : primary === classOnes[0]
        ? "class_topic"
        : byPriority
          ? "brain_priority"
          : "brain_order";
  // An approved context rule put before what the Brain itself ranked first: recorded, not silent.
  // Compared only with the Brain's own first choice by comparable priority (never another item).
  const top = byPriority ? eligible.find((c) => c.source.startsWith("brain:")) : undefined;
  const conflicts: Plan["conflicts"] =
    primary &&
    top &&
    top !== primary &&
    top.priority &&
    (chosenBy === "open_work" || chosenBy === "class_topic")
      ? [{ rule: chosenBy, over: top }]
      : [];
  const rest = eligible.filter((c) => c !== primary);
  // Class topics first, then the Brain's order: voluntary choices, never a queue to clear.
  const alternatives = [...rest.filter((c) => c.classTopic), ...rest.filter((c) => !c.classTopic)];
  return { primary, alternatives, pending, chosenBy, conflicts };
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
    if (excluded.some((e) => ["resting", "stopped", "method_restricted"].includes(e.why)))
      return "safeguard_rest";
    if (completed) return "completed";
    if (nothingDue) return "nothing_due";
    return "unavailable";
  }
  if (facts.noEvidenceYet) return "first_login";
  return SITUATION[primary.purpose] ?? "brain_next";
}

/** The plan for one surface. `subjectCode` scopes the "subject" surface to the child's choice. */
export function plan(facts: PlannerFacts, surface: Surface, subjectCode?: string): Plan {
  if (surface === "subject" && !subjectCode)
    throw new Error('plan(): the "subject" surface needs the chosen subject');
  const inScope = (code: string) => surface !== "subject" || code === subjectCode;
  const candidates: Candidate[] = [];
  const excluded: Excluded[] = [];
  const held: Held[] = [];
  const forAdults: ForAdults[] = [];
  const uncertain: Plan["uncertain"] = [];
  let completed = false;
  let nothingDue = false;
  for (const a of facts.brain) {
    if (!inScope(a.subjectCode)) continue;
    const r = fromAdvice(a, facts.classTopics);
    if (r.candidate) candidates.push(r.candidate);
    if (r.excluded) excluded.push(r.excluded);
    if (r.held) held.push(r.held);
    if (r.forAdults) forAdults.push(r.forAdults);
    if (r.uncertain) uncertain.push(r.uncertain);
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
  if (excluded.some((e) => e.why === "resting" || e.why === "method_restricted"))
    pending.push("b51_policy");
  if (
    facts.assessments.some(
      (a) => inScope(a.subjectCode) && !facts.brain.some((b) => b.topicId === a.topicId),
    )
  )
    pending.push("test_topic_not_led");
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
    chosenBy: holiday ? null : chosen.chosenBy,
    conflicts: holiday ? [] : chosen.conflicts,
    forAdults,
    uncertain,
  };
}
