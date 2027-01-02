/**
 * A-PLN-1, the unified recommendation planner (#38, FD-0064; LE2 sections 5-6, LE3-AC01 to AC03,
 * LE5-AC03). SHADOW ONLY: nothing here is shown to a child or parent, and no screen calls it yet.
 *
 * The planner is not a second Brain. It decides nothing about evidence, mastery, mix-ups,
 * thresholds or teaching steps. What it adds is the part #38 asks for across topics and surfaces:
 *
 *   0. no coupling to one Brain version: the planner reads only `BrainAdvice` (below). The v4.3
 *      tutor is translated into it by brain-v43.ts; a later, approved, research-informed Brain
 *      (adaptive diagnosis, intervention and strategy choice, independent, retention and transfer
 *      checks) plugs in the same way, so its improvements reach every surface through this one
 *      planner, with no duplicate intelligence and no separate recommendation engine;
 *   1. safety and eligibility filtering FIRST (LE2 section 5): blocked, unapproved, unavailable
 *      and ineligible activities are removed, with a recorded reason, before anything is ranked;
 *   2. the FD-0064 rules the founder approved: the classroom topic leads, open work is offered but
 *      never forced, retention checks are kept but several never block classroom learning, no
 *      ahead/behind labels, holidays have no required invitation;
 *   3. one answer for every surface (home invitation, subject choice, welcome, Today's Mission).
 *
 * Where the order between two eligible activities is NOT decided (LE2 section 5: "do not freeze a
 * universal priority order without CAR1 and educational evidence review"; the #51 policy), the
 * planner does not invent one. It keeps the Brain's order and records a `pending` decision.
 */

/** Where a recommendation is used. Each surface has its own purpose but shares this planner. */
export type Surface =
  /** The home screen's one optional invitation (LE2). */
  | "home"
  /** The child chose a subject (LE3): the planner answers within that subject only. */
  | "subject"
  /** The welcome's first questions. */
  | "welcome"
  /** Today's Mission (shadow comparison only). */
  | "mission";

/** What a recommended activity is: the existing activities. A future Brain that adds a kind of
 * activity adds it here, with the screen that runs it; the planner's rules do not change. */
export type ActivityKind =
  "checkup" | "journey" | "step" | "practice" | "test_preparation" | "explore";

/**
 * The educational purpose of an activity, in the Brain's own words. This is the contract between
 * the ONE Educational Brain and the planner, independent of any Brain version. The planner never
 * reads evidence, scores or thresholds; it acts only on the purpose the Brain gives. Some purposes
 * (transfer_check, a named teaching strategy) are not produced by v4.3: they exist so an approved
 * future Brain can use them without a second recommendation engine. They carry no new rule.
 */
export type Purpose =
  /** Continue valid open work (a check-up begun, a journey sitting). */
  | "resume"
  /** Find out more: a first look, more evidence, a look back at earlier skills. */
  | "diagnose"
  /** Teach for a difficulty the Brain's evidence supports (any intervention or strategy). */
  | "teach"
  /** A check the child does alone, after teaching. A PURPOSE only, never evidence: whether its
   * answers count is decided by the Brain (independence.ts), not by this label. */
  | "independent_check"
  /** A memory (retention) check that the Brain says is due. */
  | "retention_check"
  /** A check in a new setting (transfer). Not produced by v4.3. */
  | "transfer_check"
  /** Practice that is never evidence. */
  | "practice"
  /** Preparation for a recorded test (from the calendar, not the Brain). */
  | "test_preparation"
  /** Neutral exploration when evidence is thin (LE2: no unsupported inference). */
  | "explore";

/**
 * Optional capabilities a later, approved Brain may report (founder approval, 24 December 2026,
 * ChatGPT recommendation on #38). Every field is optional: ABSENT means "the Brain did not say",
 * never "allowed", "zero" or "certain". The v4.3 adapter fills only what v4.3 can establish. None
 * of these carries a threshold, a referral criterion or a ranking weight: they are the Brain's
 * own conclusions, which the planner carries, honours or records, and never computes.
 */

/** How sure the Brain is about the evidence behind this advice ("we don't know yet"). */
export type EvidenceState = "sufficient" | "insufficient" | "uncertain";

/**
 * A priority the Brain sets, with its scope and reason. A LOWER rank comes first (0 before 1); it
 * must be a finite number. Ranks compare only within the same scope (one topic, one subject, or
 * across all). Absent is "no priority given", not zero. Only on activities.
 */
export type BrainPriority = { rank: number; scope: "topic" | "subject" | "all"; reason: string };

/** A versioned teaching intervention from the Brain's approved library. A method restriction
 * matches the intervention by id, so it covers every version of it (the safe reading). */
export type InterventionRef = { id: string; version: string };

/**
 * Whether the Brain allows this activity now. "unknown" is never read as allowed: the planner
 * withholds the activity and offers eligible alternatives. Absent: the Brain offered it itself.
 */
export type Eligibility = "allowed" | "restricted" | "unknown";

/**
 * Where the advice came from: the approved rule it applies and the kind of evidence behind it.
 * Never raw answers, scores or internal record ids (privacy; LE2: no sensitive evidence shown).
 * Used so that every shadow difference can be traced to an approved rule.
 */
export type Provenance = {
  rule: string;
  basis?: "independent" | "supported" | "schedule" | "choice" | "none";
};

/** Fields any later Brain may add to its advice; the planner carries them unchanged. */
type BrainQualifiers = {
  evidence?: EvidenceState;
  provenance?: Provenance;
};

/** One piece of advice from the Brain for one topic. */
export type BrainAdvice = {
  topicId: string;
  subjectCode: string;
  /** False when the topic is a draft (only gathered where drafts are allowed). */
  approved: boolean;
  /** Which Brain gave it (for example "v4.3"), for the audit and the shadow comparison. */
  brain: string;
} & BrainQualifiers &
  (
    | {
        /** An activity the Brain recommends. */
        advice: "activity";
        kind: ActivityKind;
        purpose: Purpose;
        skillId?: string;
        /** The Brain's own teaching strategy or explanation, passed through untouched. */
        strategy?: string;
        /** Open work that must not be restarted or interrupted. */
        open?: boolean;
        /** What the screen needs to launch it, in the Brain's own shape. Never read by the planner,
         * only carried to the candidate, so a later Brain needs no planner change. */
        detail?: unknown;
        /** The intervention this teaching uses, versioned (a later Brain). */
        intervention?: InterventionRef;
        /** The Brain's own eligibility statement (see Eligibility). */
        eligibility?: Eligibility;
        /** The Brain's own priority (see BrainPriority). */
        priority?: BrainPriority;
      }
    | {
        /**
         * The Brain holds this topic (no skillId) or one skill. The planner may not get round a hold,
         * and a hold beats EVERY activity in its scope, the Brain's own included: a topic hold
         * blocks everything on the topic, a skill hold that skill only. A recorded test never
         * bypasses a hold: calendar practice for a test on a held topic or skill is withheld
         * (founder approval, 24 December 2026). Only an activity outside the held scope (for
         * example a test practice the Brain offers on the topic while one skill rests) goes on.
         *
         * v4.3's grown-up pause is such a skill hold. v4.3 itself still offers practice and a
         * second open journey on a resting skill: that is a confirmed #51 release blocker ("the
         * skill rests 14 days, whatever the journey type"), so the planner keeps the approved
         * rest and the shadow records the difference. A memory check the Brain says is due stays
         * voluntarily available during any rest (open question 323, approved 24 December 2026).
         *
         * "method_restricted" (a later Brain, #51 revised policy, not active): one teaching method
         * failed, so only that method (strategy or intervention) is blocked, not the whole skill.
         */
        advice: "hold";
        why: "resting" | "stopped" | "unavailable" | "method_restricted";
        skillId?: string;
        strategy?: string;
        intervention?: InterventionRef;
      }
    | {
        /**
         * A QUALIFIED recommendation that a parent or teacher gives support (a later Brain). It is
         * for adults only: never a child-facing action, never the invitation. Distinct from an
         * informational parent update. The Brain decides when; the planner adds no criterion.
         */
        advice: "human_support";
        who: "parent" | "teacher" | "parent_or_teacher";
        reason: string;
        skillId?: string;
      }
    /** Information for the parent only (no action asked of them, nothing shown to the child). */
    | { advice: "parent_update"; reason: string; skillId?: string }
    /** The Brain cannot tell yet (too little evidence): recorded, never turned into a conclusion. */
    | { advice: "insufficient_evidence"; skillId?: string }
    /** Nothing is due in this topic today (not a safeguard): blocks nothing. */
    | { advice: "nothing_due" }
    /** Nothing is needed: everything here is going well (celebrate and stop). */
    | { advice: "done" }
    /** The Brain does not lead this topic (v4.3 leads only some topics). */
    | { advice: "not_led"; hasPractice: boolean }
  );

/** One activity the planner could recommend. */
export type Candidate = {
  kind: ActivityKind;
  purpose: Purpose;
  subjectCode: string;
  topicId: string;
  skillId?: string;
  strategy?: string;
  /** Launch details from the Brain, carried untouched (see BrainAdvice). */
  detail?: unknown;
  /** The child's class topic in its subject (FD-0064: it leads). */
  classTopic: boolean;
  /** Where it came from: "brain:<version>", "calendar" or "class_topic". */
  source: string;
  /** True when the content behind it is approved (false: draft, only where drafts are allowed). */
  approved: boolean;
  /** Open work: never restarted, never interrupted, never forced. */
  inProgress?: boolean;
  /** Recorded test day for test_preparation ("YYYY-MM-DD"). */
  testDay?: string;
  /** The child's own recorded test it prepares for: two on one day may ask other parts (#176). */
  eventId?: string;
  /** A later Brain's qualifiers, carried unchanged (see BrainQualifiers). */
  intervention?: InterventionRef;
  evidence?: EvidenceState;
  priority?: BrainPriority;
  provenance?: Provenance;
};

/** Why a candidate was removed before ranking. Every removal is recorded (auditable). */
export type Exclusion =
  /** Draft content where drafts are not allowed. */
  | "not_approved"
  /** Not one of the child's subjects (grade, Home Language / FAL, Grade 7 art forms). */
  | "not_eligible"
  /** The activity or its engine is not available (no content, switched off). */
  | "unavailable"
  /** The Brain rests the skill (for example after a grown-up was asked to help). */
  | "resting"
  /** A stopping safeguard holds. */
  | "stopped"
  /** The Brain blocks this teaching method only (a later Brain). */
  | "method_restricted"
  /** The Brain says this activity is not allowed now. */
  | "restricted"
  /** The Brain does not know whether it is allowed: withheld, never assumed allowed. */
  | "eligibility_unknown"
  /** It would restart or replace open work on the same topic (LE2: no automatic restart). */
  | "would_interrupt"
  /** The same activity was already offered: no duplicate launch. */
  | "duplicate";

export type DayKind =
  | "instructional"
  | "weekend"
  | "public_holiday"
  | "special_school_holiday"
  | "administrative"
  | "school_holiday"
  | "unknown";

const HOLIDAYS: ReadonlySet<DayKind> = new Set([
  "school_holiday",
  "public_holiday",
  "special_school_holiday",
]);
/** School and public holidays. An ordinary weekend or an administration day is not one. */
export const isHoliday = (kind: DayKind) => HOLIDAYS.has(kind);

/** The facts the planner needs. Gathered read-only by facts.ts; pure functions use only these. */
export type PlannerFacts = {
  /** "YYYY-MM-DD" in South Africa. */
  today: string;
  /**
   * The verified school calendar's day kind. The school calendar stays inactive on the candidate
   * (src/curriculum/cra-inactive.test.ts), so the database adapter gives "unknown" (src/lib/day-kind.ts) and
   * the planner records the holiday rule as pending activation; tests pass other kinds directly.
   */
  dayKind: DayKind;
  allowDraftContent: boolean;
  /** The child's subjects (codes) after grade, HL/FAL and art-form eligibility. */
  subjects: string[];
  /** Subject code -> the topic marked "What I'm doing in class now" (any term of the grade). */
  classTopics: Record<string, string>;
  /** The Brain's advice, in the Brain's own order. */
  brain: BrainAdvice[];
  /** Recorded upcoming tests and exams with a confirmed topic, soonest first. */
  assessments: {
    topicId: string;
    subjectCode: string;
    day: string;
    approved: boolean;
    eventId?: string;
  }[];
  /** True when the child has answered nothing yet. */
  noEvidenceYet: boolean;
};

/** A decision the planner may not take yet, recorded instead of invented. */
export type Pending =
  /** The school-holiday rule exists here but the school calendar is not switched on yet. */
  | "holiday_calendar_inactive"
  /** LE2 section 5 / LE5: no approved order between a recorded test and other learning. */
  | "assessment_vs_other_order"
  /** FD-0064 behaviour 4: the next topic in sequence after a topic is done is not built yet. */
  | "next_topic_after_completion"
  /** No approved order between classroom topics of different subjects. */
  | "between_class_topics_order"
  /** #51 revision 6.3 (not approved): what happens while and after the Brain rests a skill.
   * Practice for a test stays withheld on a held topic (approved, 24 December 2026). */
  | "b51_policy"
  /** A recorded test on a topic the Brain offers no activity for in the planner (v4.3 does not
   * lead it; only its holds there are read): practice is offered as today, recorded for review. */
  | "test_topic_not_led"
  /** The Brain gave priorities that cannot be compared (different scopes, or only some ranked):
   * its own list order is kept. */
  | "brain_priority_not_comparable";

/** The home-screen situation (LE2 section 6). */
export type Situation =
  | "first_login"
  | "valid_resume"
  | "difficulty"
  | "retention_due"
  | "upcoming_assessment"
  | "brain_next"
  | "completed"
  | "nothing_due"
  | "safeguard_rest"
  | "holiday"
  | "unavailable";

export const PLAN_VERSION = "pln-1" as const;

/** Why the primary was chosen: always an approved rule, so shadow differences are traceable. */
export type ChosenBy =
  /** FD-0064: open work is not interrupted (offered, never forced). */
  | "open_work"
  /** FD-0064: the class topic leads. */
  | "class_topic"
  /** The Brain's own priority (a later Brain, comparable ranks only). */
  | "brain_priority"
  /** The Brain's own order. */
  | "brain_order";

/** Something for adults only (never shown to the child, never the invitation). */
export type ForAdults = {
  kind: "qualified_support" | "information";
  who?: "parent" | "teacher" | "parent_or_teacher";
  reason: string;
  topicId: string;
  subjectCode: string;
  skillId?: string;
  brain: string;
  /** The rule and evidence kind behind it, so it can be traced (never raw evidence). */
  provenance?: Provenance;
  evidence?: EvidenceState;
};

export type Plan = {
  /** Bump when the selection rules change (LE2: auditable selection version). */
  version: typeof PLAN_VERSION;
  surface: Surface;
  situation: Situation;
  /** The one invitation, or null: holiday, everything done, or nothing eligible available. */
  primary: Candidate | null;
  /** Other eligible, voluntary choices. A child is never forced to take the primary. */
  alternatives: Candidate[];
  /** Everything removed before ranking, with its reason. */
  excluded: { candidate: Candidate; why: Exclusion }[];
  /** Decisions the planner did not take because they are not approved yet. */
  pending: Pending[];
  /** Whether a test card shows. Never an empty or invented one. */
  showsTestCard: boolean;
  /** The approved rule that chose the primary (null when there is none). */
  chosenBy: ChosenBy | null;
  /**
   * Where an approved context rule (open work, class topic) was put before an activity the Brain
   * itself ranked higher. Recorded explicitly, never a silent override of the Brain.
   */
  conflicts: { rule: "open_work" | "class_topic"; over: Candidate }[];
  /** Adult-only recommendations and information from the Brain. */
  forAdults: ForAdults[];
  /** Topics or skills where the Brain says it does not know yet. */
  uncertain: { topicId: string; skillId?: string }[];
};
