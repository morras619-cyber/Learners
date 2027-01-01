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
  isHoliday,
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

/** One topic of the recommended sequence. */
export type SequenceTopic = {
  topicId: string;
  approved: boolean;
  /** It has practice questions this child may do. */
  hasPractice: boolean;
  term: number;
};

/**
 * What FD-0064 behaviour 4 needs besides the other facts. All optional: absent means no next topic
 * is known, and none is invented. (Here and not in types.ts, because the curriculum import's
 * fingerprint covers types.ts and brain-v43.ts, and this must not cause a new import.)
 */
export type SequenceFacts = {
  /**
   * For each subject with a topic the Brain calls done: the child's topics in the recommended
   * sequence (term, then the teaching plan's order), only those they may see.
   */
  sequences?: Record<string, SequenceTopic[]>;
  /** The calendar's term now: a default recommendation, never a restriction (FD-0064). */
  termNow?: number;
};

/**
 * The ways of helping that are not simply the same round again (FD-0098, #146), in the order they
 * are offered: the lesson first, then its second way first, then a smaller step. The Brain's own
 * check-up of the topic, where there is one, comes before the smaller step (`nextHelp`).
 */
export const HELP_WAYS = ["lesson", "second_way", "smaller"] as const;
export type HelpWay = (typeof HELP_WAYS)[number];

/** A topic the child finds hard, from evidence the app already has (difficulty.ts). */
export type Difficulty = {
  topicId: string;
  subjectCode: string;
  approved: boolean;
  /**
   * True: the existing cautious rule says so (several answers over at least two sessions). False:
   * only the last round was hard. That is one sitting, so it says nothing about the child: the
   * topic's next round simply starts with the lesson.
   */
  persistent: boolean;
  /** What can be offered in this topic now, and which did not lead to right answers alone yet. */
  ways: readonly HelpWay[];
  failed: readonly HelpWay[];
  /** Of those, the ones the child really saw and whose own answers after it went wrong. */
  shown?: readonly HelpWay[];
  /** The last help went well: now an ordinary round, without the lesson first, to see it alone. */
  alone?: boolean;
  /** Then that round asks this kind of question, which the help was about (skill-check.ts). */
  skill?: SkillStep;
  /** A help round begun today and not finished. */
  open?: boolean;
  /** Since that help a check-up here did not go well either: another one never leads as help. */
  checked?: boolean;
  /** A memory check comes here within a week and needs a break first: no general round leads. */
  quiet?: boolean;
};

/** A topic with a part that was not right in a practice test and not looked at since (test-check.ts). */
export type TestCheck = { topicId: string; subjectCode: string; approved: boolean };

/**
 * The shared skill step (skill-check.ts): a few new questions of one kind that a lesson was about,
 * alone or, later, after a real break. It only names what to ask; it says nothing about the child.
 */
export type SkillStep = {
  /** The kind of question (practice/lesson-first.ts, `kindOf`). */
  kind: string;
  step: "alone" | "later";
  /** Begun today and not finished. */
  open?: true;
};
export type SkillCheck = { topicId: string; subjectCode: string; approved: boolean } & SkillStep;

/** The kind of question an offer asks about, where it is the shared skill step. */
export const skillOf = (c: Pick<Candidate, "detail"> | null | undefined): SkillStep | null =>
  (c?.detail as { skill?: SkillStep } | undefined)?.skill ?? null;

const skillOffer = ({ kind, step, open }: SkillStep) => ({
  purpose: step === "later" ? ("retention_check" as const) : ("independent_check" as const),
  ...(open && { inProgress: true }),
  detail: { skill: { kind, step } },
});

/** Practice after a topic's first check-up, before the next one (#143, first-check.ts). */
export type FirstCheckFacts = {
  /** Topics whose first check-up is the Brain's step now. */
  firstLooks?: string[];
  /** Topics where the Brain needs another look, and the child practised since the last one. */
  closerLooks?: string[];
  /** The child finished a topic's first check-up today: no other one leads today. */
  firstLookToday?: boolean;
  /** The topic checked last, for the first time, and not practised since. */
  justChecked?: { topicId: string; subjectCode: string; approved: boolean };
};

export type HelpFacts = FirstCheckFacts & {
  /** A few new questions may be offered here (#176, E3). Never a statement about the child. */
  testChecks?: TestCheck[];
  /** The one that waited longest first. Never said to be late, and no trace when not taken. */
  skillChecks?: SkillCheck[];
  /**
   * What was just seen alone and waits for its later questions (skill-check.ts): an ordinary round
   * that the APP invites to leaves these parts out, so the app does not itself start the wait again.
   * `left`: there is something else to practise on the topic; `noneFor`: not for these tests, which
   * ask only parts that wait. The child's own choice, help, the
   * Brain's steps and a test very soon never look at it.
   */
  quietParts?: { topicId: string; objectives: string[]; left: boolean; noneFor?: string[] }[];
  /** Longest without help first, so several hard topics take turns. */
  difficulties?: Difficulty[];
  /** Topics where the child had a help or teaching sitting today: enough of them for one day. */
  helpedToday?: string[];
  /** Topics where the child finished a round or a check-up today. */
  workedToday?: string[];
  /** The child finished a check-up today, in any topic. */
  checkedToday?: boolean;
  /** Topics of a recorded test in the study plan's own last days (facts.ts), soonest first. */
  testedSoon?: string[];
  /** Subjects with older work to look back at (the memory challenge), and its oldest topic. */
  lookBack?: { subjectCode: string; topicId: string; approved: boolean }[];
};
type Facts = PlannerFacts & SequenceFacts & HelpFacts;

/** Why the invitation was chosen: the frozen reasons of types.ts and those of FD-0098. */
export type Reason =
  | ChosenBy
  | "test_very_soon"
  | "difficulty"
  | "hard_round"
  | "test_check"
  | "skill_check"
  | "just_checked"
  | "look_back";
export type PlanResult = Omit<Plan, "chosenBy"> & { chosenBy: Reason | null };

/**
 * Why adults are told: the topic was really shown in both ways, and did not go well alone yet. (The
 * smaller step repeats the first lesson with easier numbers, so it is not counted as another way.)
 */
export const WAYS_TRIED = "help_ways_tried";
/** Or: the app has no (other) way of helping here. Then it never claims to have tried several. */
export const NO_WAY_LEFT = "help_no_way_left";

/** Offers this planner adds itself. Every hold on their topic stops them. */
const OWN_SOURCES = [
  "calendar",
  "difficulty",
  "test_check",
  "skill_check",
  "just_checked",
  "look_back",
];

/** What the Brain holds: a topic, a skill, or one teaching method on a skill. */
export type Held = {
  topicId: string;
  skillId?: string;
  why: Exclusion;
  strategy?: string;
  interventionId?: string;
};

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
 * The same careful reading holds for help on a hard topic and for looking back at older work.
 */
function blocks(h: Held, c: Candidate): boolean {
  if (h.topicId !== c.topicId) return false;
  if (OWN_SOURCES.includes(c.source)) return true;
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
 * FD-0064 behaviour 4: once the Brain itself says a topic is done, the next topic of the same
 * subject in the recommended sequence, or null. Only the Brain's "done" counts, never a finished
 * lesson or a score.
 *  - The parent's class topic decides the pace: nothing comes next while it is not done.
 *  - With no class topic, it starts from the first done topic in the sequence, never from the one
 *    checked last. An earlier topic that is not done does not stop this, unless it has a step
 *    today: that step leads, and the next topic waits, so a due check-up does not move it on.
 *  - A topic that is done, held, or without practice is passed over.
 *  - It adds nothing past a topic that has its own step (which is offered already), or where the
 *    Brain only has nothing due today: that topic is not done yet.
 * `eligible` is what passed the safety filter.
 */
export function nextTopic(
  facts: Facts,
  subjectCode: string,
  eligible: readonly Candidate[],
): { topic: SequenceTopic; from: SequenceTopic } | null {
  const said = (id: string) => facts.brain.filter((a) => a.topicId === id);
  const done = (t: SequenceTopic) => said(t.topicId).some((a) => a.advice === "done");
  const held = (t: SequenceTopic) => said(t.topicId).some((a) => a.advice === "hold");
  const hasStep = (t: SequenceTopic) => eligible.some((c) => c.topicId === t.topicId);
  const underWay = (t: SequenceTopic) =>
    !done(t) && (hasStep(t) || (!held(t) && said(t.topicId).some((a) => a.advice !== "not_led")));
  const sequence = facts.sequences?.[subjectCode] ?? [];
  const inClass = facts.classTopics[subjectCode];
  const at = sequence.findIndex((t) => (inClass ? t.topicId === inClass : done(t)));
  const from = sequence[at];
  if (!from || !done(from)) return null;
  if (!inClass && sequence.slice(0, at).some(hasStep)) return null;
  for (const topic of sequence.slice(at + 1)) {
    if (underWay(topic)) return null;
    if (!done(topic) && !held(topic) && topic.hasPractice) return { topic, from };
  }
  return null;
}

/** The next way to help here: never one that did not help yet. Null: a grown-up can help now. */
export function nextHelp(d: Difficulty, hasCheckup: boolean): HelpWay | "alone" | "checkup" | null {
  if (d.alone) return "alone";
  const left = (w: HelpWay) => d.ways.includes(w) && !d.failed.includes(w);
  if (left("lesson")) return "lesson";
  if (left("second_way")) return "second_way";
  if (hasCheckup && !d.checked) return "checkup";
  return left("smaller") ? "smaller" : null;
}

/** The parts an ordinary round the app invites to leaves out now; none before a test very soon. */
export const quietOn = (facts: Facts, topicId: string) =>
  facts.testedSoon?.includes(topicId)
    ? undefined
    : facts.quietParts?.find((q) => q.topicId === topicId);

/** An ordinary invitation that leaves parts out (home.ts, `quietHere`, asks which at the tap). */
export const isQuiet = (c: Pick<Candidate, "detail"> | null | undefined) =>
  !!(c?.detail as { quiet?: true } | undefined)?.quiet;

/** A topic's first check-up, as a new start. */
const isFirstLook = (c: Candidate, facts: Facts) =>
  c.purpose === "diagnose" && !c.inProgress && !!facts.firstLooks?.includes(c.topicId);

/** An ordinary round on a topic: the same thing again, with nothing changed in the teaching. */
const ordinaryRound = (c: Candidate) =>
  ["class_topic", "calendar", "next_topic"].includes(c.source) && !c.inProgress;

/**
 * FD-0098 (#146): for each hard topic the one offer that changes the teaching, in place of an
 * ordinary round on it. The Brain's own step in the topic is that offer where it has one (teaching,
 * practice with hints, a memory check); a topic it holds, or where it says there is nothing more
 * today, gets nothing. When every way was tried, adults are told and the child gets no other round
 * on it here. Its own choice of topic is never touched.
 */
function helpFor(
  facts: Facts,
  inScope: (code: string) => boolean,
  input: Candidate[],
  /** First check-ups kept for another day (#143): the next help there may still be one of them. */
  later: Candidate[],
) {
  const helped = new Set(facts.helpedToday ?? []);
  let eligible = input;
  const persistent: Candidate[] = [];
  const gentle: Candidate[] = [];
  // Check-ups that already did not help: still there to choose, behind everything else.
  const again: Candidate[] = [];
  const excluded: Excluded[] = [];
  const forAdults: ForAdults[] = [];
  const drop = (topicId: string, why: Exclusion) => {
    const out = eligible.filter((c) => c.topicId === topicId && ordinaryRound(c));
    excluded.push(...out.map((candidate) => ({ candidate, why })));
    eligible = eligible.filter((c) => !out.includes(c));
  };
  for (const d of facts.difficulties ?? []) {
    if (!inScope(d.subjectCode)) continue;
    const said = facts.brain.filter((a) => a.topicId === d.topicId);
    if (said.some((a) => a.advice === "nothing_due" || (a.advice === "hold" && !a.skillId)))
      continue;
    // The Brain's own checks went well: a flag from practice alone does not outrank them.
    const sure = d.persistent && !said.some((a) => a.advice === "done");
    const mine = eligible.filter((c) => c.topicId === d.topicId && c.source.startsWith("brain:"));
    const step = mine.find((c) => c.purpose !== "diagnose");
    const checkup = mine.find((c) => c.purpose === "diagnose");
    // The Brain's next look leads to teaching on what is really hard. Practice now comes before it
    // (#143), so a round that was hard must not put it off again: it goes before another general
    // explanation. Once those are used up, the order of `nextHelp` holds.
    const usual = nextHelp(d, !!checkup);
    const look =
      !!checkup &&
      !d.open &&
      (usual === "lesson" || usual === "second_way") &&
      !!facts.closerLooks?.includes(d.topicId);
    const next = step ? null : look ? "checkup" : usual;
    // The week before a memory check (#106): only the general round waits. The Brain's own step or
    // look, what adults are told, a round already begun, and work for a test very soon do not.
    const waits =
      !!d.quiet &&
      !d.open &&
      !!next &&
      next !== "checkup" &&
      !facts.testedSoon?.includes(d.topicId);
    const way = waits ? null : next;
    if (d.checked && !look && checkup && !checkup.inProgress) again.push(checkup);
    const comes = !d.checked && later.some((c) => c.topicId === d.topicId);
    // Said also on the day of the last way itself, so the end of that round can say it.
    if (sure && !step && !next && !d.open && !comes)
      forAdults.push({
        kind: "qualified_support",
        who: "parent_or_teacher",
        reason:
          d.shown?.includes("lesson") && d.shown.includes("second_way") ? WAYS_TRIED : NO_WAY_LEFT,
        topicId: d.topicId,
        subjectCode: d.subjectCode,
        brain: "practice",
      });
    if (helped.has(d.topicId) && !d.open) {
      drop(d.topicId, "unavailable");
      continue;
    }
    let offer = step ?? (way === "checkup" ? checkup : undefined);
    if (!offer && way) {
      offer = {
        kind: "practice",
        purpose: d.open ? "resume" : way === "alone" ? "practice" : "teach",
        subjectCode: d.subjectCode,
        topicId: d.topicId,
        classTopic: facts.classTopics[d.subjectCode] === d.topicId,
        source: "difficulty",
        approved: d.approved,
        detail: way === "alone" ? { alone: true } : { way },
        ...(d.open ? { inProgress: true } : {}),
        ...(way === "alone" && d.skill && skillOffer(d.skill)),
      };
      if (skillOf(offer)) offer.detail = { alone: true, skill: skillOf(offer) };
      eligible = [...eligible, offer];
    }
    if (offer) {
      drop(d.topicId, "duplicate");
      (sure ? persistent : gentle).push(offer);
    } else if (waits || (sure && !comes)) drop(d.topicId, "unavailable");
  }
  return { eligible, persistent, gentle, again, excluded, forAdults };
}

/**
 * The shared skill step on a topic that gets no help now: in place of an ordinary round there. Help,
 * the Brain's own step, or a topic that had its help for today comes instead of it.
 */
function skillChecksFor(facts: Facts, inScope: (code: string) => boolean): Candidate[] {
  return notHelped(facts, facts.skillChecks ?? [], inScope).map((t) => ({
    kind: "practice",
    subjectCode: t.subjectCode,
    topicId: t.topicId,
    classTopic: facts.classTopics[t.subjectCode] === t.topicId,
    source: "skill_check",
    approved: t.approved,
    ...skillOffer(t),
  }));
}

/** Of these topics, the ones where neither the Brain nor help on what is hard has a step. */
function notHelped<T extends TestCheck>(
  facts: Facts,
  topics: readonly T[],
  inScope: (code: string) => boolean,
): T[] {
  const leads = new Set(
    facts.brain.filter((a) => !["not_led", "done"].includes(a.advice)).map((a) => a.topicId),
  );
  return topics.filter(
    (t) =>
      inScope(t.subjectCode) &&
      !leads.has(t.topicId) &&
      !facts.difficulties?.some((d) => d.topicId === t.topicId) &&
      !facts.helpedToday?.includes(t.topicId),
  );
}

/**
 * After a practice test (#176, E3): a few new questions on the part that was not right, in place of
 * an ordinary round on the topic. The Brain's own step, or help the topic already gets, comes
 * instead of it; where the Brain has nothing more for today, or a part is held, there is none.
 */
function testChecksFor(facts: Facts, inScope: (code: string) => boolean): Candidate[] {
  return notHelped(facts, facts.testChecks ?? [], inScope).map((t) => ({
    kind: "practice",
    purpose: "independent_check",
    subjectCode: t.subjectCode,
    topicId: t.topicId,
    classTopic: facts.classTopics[t.subjectCode] === t.topicId,
    source: "test_check",
    approved: t.approved,
  }));
}

/**
 * After a topic's first check-up (#143): one ordinary round there. Help the topic already gets, or
 * the fresh check after a practice test, comes instead of it.
 */
function afterFirstCheck(facts: Facts, inScope: (code: string) => boolean): Candidate[] {
  const t = facts.justChecked;
  if (!t || !inScope(t.subjectCode)) return [];
  if (facts.difficulties?.some((d) => d.topicId === t.topicId)) return [];
  if (facts.helpedToday?.includes(t.topicId)) return [];
  return [
    {
      kind: "practice",
      purpose: "practice",
      ...t,
      classTopic: facts.classTopics[t.subjectCode] === t.topicId,
      source: "just_checked",
    },
  ];
}

/**
 * Step 3: the choice. The documented order (FD-0064, FD-0098; open questions 531 to 535):
 *  0. rests, stops and other holds were already taken out: they always win;
 *  1. open work is not interrupted: it is the invitation, but never forced;
 *  2. a recorded test today or tomorrow (the study plan's own last days, REHEARSAL_DAYS_BEFORE);
 *  3. a persistent difficulty, unless the child had a help or teaching sitting today;
 *  4. the class topic, even from another term (FD-0064: several memory checks never block it);
 *  5. a memory check the Brain says is due, then a few questions of a kind that was taught
 *     (skill-check.ts), then a topic whose last round was hard, then a few new questions on what was
 *     not right in a practice test;
 *  6. the Brain's own order for the rest, first check-ups included. A round in the topic just
 *     checked for the first time goes before the next check-up, also before a first check-up in
 *     the class topic, and one first check-up a day is enough (#143);
 *  7. the next topic after a finished one, and looking back at older work.
 * After a round on a class topic today: the class topic of another subject, then step 5, then
 * looking back, and only then a second round on it. Looking back also goes before a second
 * check-up on one day.
 * What the child was helped with today comes after all of this, and so does another check-up in a hard
 * topic where one already did not go well since the last help (open question 568). Comparable priorities of a later
 * Brain are never reordered. Undecided orders are recorded, not invented.
 */
function choose(
  input: Candidate[],
  facts: Facts,
  help: { persistent: Candidate[]; gentle: Candidate[]; again: Candidate[] },
) {
  const pending: Pending[] = [];
  const { ordered, byPriority, notComparable } = brainOrder(input);
  if (notComparable) pending.push("brain_priority_not_comparable");
  const helped = new Set(facts.helpedToday ?? []);
  // Comparable priorities of a later Brain are left as they are.
  const checkedAgain = (c: Candidate) => !byPriority && help.again.includes(c);
  const tired = (c: Candidate) => (helped.has(c.topicId) && !c.inProgress) || checkedAgain(c);
  const lead = helped.size > 0 ? [] : help.persistent;
  // Other hard topics wait for another day, behind everything else.
  const waits = (c: Candidate) =>
    helped.size > 0 && c.source === "difficulty" && !c.inProgress && !c.classTopic;
  const isGentle = (c: Candidate) =>
    help.gentle.includes(c) && ["difficulty", "test_check", "skill_check"].includes(c.source);
  const isLookBack = (c: Candidate) => c.source === "look_back";
  const isAfterCheck = (c: Candidate) => c.source === "just_checked";
  const toPractise = !byPriority && input.some(isAfterCheck);
  const waitsForIt = (c: Candidate) =>
    toPractise &&
    (isFirstLook(c, facts) ||
      (c.purpose === "diagnose" && !c.inProgress && c.topicId === facts.justChecked?.topicId));

  // 5 and 6: the Brain's order, with what is due and what was hard before a first check-up.
  const plain = ordered.filter((c) => !isLookBack(c) && !isGentle(c) && !isAfterCheck(c));
  const dueFirst = (c: Candidate) =>
    !byPriority && c.purpose === "retention_check" && c.source.startsWith("brain:");
  const firstLook = plain.findIndex((c) => c.purpose === "diagnose" && !c.inProgress);
  const at = firstLook < 0 ? plain.length : firstLook;
  const usual = [
    ...plain.slice(0, at),
    ...plain.slice(at).filter(dueFirst),
    ...help.gentle.filter(isGentle),
    ...ordered.filter(isAfterCheck),
    ...plain.slice(at).filter((c) => !dueFirst(c)),
  ];
  const usable = [
    ...usual.filter((c) => !tired(c) && !waits(c)),
    ...usual.filter((c) => !tired(c) && waits(c)),
    ...usual.filter(tired),
  ];

  const open = usable.find((c) => c.inProgress);
  const soon = (facts.testedSoon ?? []).flatMap((id) =>
    usable.filter(
      (c) =>
        c.topicId === id &&
        !tired(c) &&
        (c.purpose === "test_preparation" ||
          help.persistent.includes(c) ||
          help.gentle.includes(c)),
    ),
  );
  // The round after a first check-up keeps its own place, below: a due memory check or teaching
  // goes before it, also when it is on the class topic.
  const classOnes = usable.filter(
    (c) => c.classTopic && !tired(c) && !isAfterCheck(c) && !waitsForIt(c),
  );
  if (new Set(classOnes.map((c) => c.subjectCode)).size > 1)
    pending.push("between_class_topics_order");
  const tests = usable.filter((c) => c.purpose === "test_preparation");
  // Whenever a recorded test competes with any other learning, the order is not decided.
  if (tests.length > 0 && usable.some((c) => c.purpose !== "test_preparation"))
    pending.push("assessment_vs_other_order");

  // 7: looking back goes last, but before the same class round or another check-up again today.
  const lookBack = ordered.filter(isLookBack);
  const again = (c: Candidate) =>
    (c.classTopic && ordinaryRound(c) && !!facts.workedToday?.includes(c.topicId)) ||
    (c.purpose === "diagnose" && !c.inProgress && !!facts.checkedToday);
  const worked = (c: Candidate) => !!facts.workedToday?.includes(c.topicId);
  const classNow =
    classOnes.find((c) => !again(c) && !worked(c)) ?? classOnes.find((c) => !again(c));
  const step5 = usable.find((c) => !tired(c) && (dueFirst(c) || isGentle(c) || isAfterCheck(c)));
  const first =
    open ??
    soon[0] ??
    lead[0] ??
    classNow ??
    (classOnes.length > 0 ? (step5 ?? lookBack[0] ?? classOnes[0]) : usable[0]);
  const instead =
    first &&
    !isLookBack(first) &&
    first !== soon[0] &&
    first !== lead[0] &&
    (again(first) || tired(first));
  const primary = (instead ? lookBack[0] : undefined) ?? first ?? lookBack[0] ?? null;

  const chosenBy: Reason | null = !primary
    ? null
    : primary === open
      ? "open_work"
      : isLookBack(primary)
        ? "look_back"
        : primary === soon[0]
          ? "test_very_soon"
          : primary === lead[0]
            ? "difficulty"
            : classOnes.includes(primary)
              ? "class_topic"
              : isGentle(primary)
                ? primary.source === "test_check" || primary.source === "skill_check"
                  ? primary.source
                  : "hard_round"
                : isAfterCheck(primary)
                  ? "just_checked"
                  : byPriority
                    ? "brain_priority"
                    : "brain_order";
  // An approved context rule put before what the Brain itself ranked first: recorded, not silent.
  // Compared only with the Brain's own first choice by comparable priority (never another item).
  const top = byPriority ? usable.find((c) => c.source.startsWith("brain:")) : undefined;
  const conflicts: Plan["conflicts"] =
    primary &&
    top &&
    top !== primary &&
    top.priority &&
    (chosenBy === "open_work" || chosenBy === "class_topic")
      ? [{ rule: chosenBy, over: top }]
      : [];
  const rest = [...usable, ...lookBack].filter((c) => c !== primary);
  // Class topics first, then the order above: voluntary choices, never a queue to clear.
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
export function plan(facts: Facts, surface: Surface, subjectCode?: string): PlanResult {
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
      ...(a.eventId && { eventId: a.eventId }),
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
  // No required invitation on a school holiday (LE1.07, LE5 section 8); every eligible choice stays open (voluntary).
  const holiday = isHoliday(facts.dayKind) && surface !== "subject";

  // FD-0064 behaviour 4: one next topic for each subject with a finished topic.
  let eligible = [...filtered.eligible];
  for (const code of facts.subjects.filter(inScope)) {
    const found = nextTopic(facts, code, filtered.eligible);
    if (!found) continue;
    // The calendar's term is the default recommendation; learning ahead is the child's own choice
    // (here: having chosen the subject), so this step is not added on the home. The Brain's own
    // steps are not touched by it.
    if (found.topic.term > Math.max(facts.termNow ?? 0, found.from.term) && surface !== "subject") {
      // The one part still undecided: whether the home itself may lead into a later term.
      pending.push("next_topic_after_completion");
      continue;
    }
    const { topicId, approved } = found.topic;
    const safe = filterCandidates(
      [
        {
          kind: "practice",
          purpose: "practice",
          subjectCode: code,
          topicId,
          classTopic: false,
          source: "next_topic",
          approved,
        },
      ],
      facts,
      held,
    );
    eligible.push(...safe.eligible);
    excluded.push(...safe.excluded);
  }

  // The shared skill step: what waits for its later questions is not practised by invitation.
  const waiting = (c: Candidate) =>
    ordinaryRound(c) && !c.detail ? quietOn(facts, c.topicId) : undefined;
  const nothingElse = eligible.filter((c) => {
    const q = waiting(c);
    return !!q && (!q.left || (!!c.eventId && !!q.noneFor?.includes(c.eventId)));
  });
  excluded.push(...nothingElse.map((candidate) => ({ candidate, why: "unavailable" as const })));
  eligible = eligible
    .filter((c) => !nothingElse.includes(c))
    .map((c) => (waiting(c) ? { ...c, detail: { quiet: true } } : c));

  // FD-0098: help on what is hard, and older work to look back at.
  // One first check-up a day (#143): another one is for another day (its page stays open).
  const another = eligible.filter((c) => !!facts.firstLookToday && isFirstLook(c, facts));
  excluded.push(...another.map((candidate) => ({ candidate, why: "unavailable" as const })));
  const now = eligible.filter((c) => !another.includes(c));
  const help = helpFor(facts, inScope, now, another);
  excluded.push(...help.excluded);
  forAdults.push(...help.forAdults);
  const looking = (facts.lookBack ?? [])
    .filter((x) => inScope(x.subjectCode))
    .map((x): Candidate => ({
      kind: "practice",
      purpose: "explore",
      subjectCode: x.subjectCode,
      topicId: x.topicId,
      classTopic: false,
      source: "look_back",
      approved: x.approved,
    }));
  // The offers made here pass the same safety filter as everything else.
  const own = (c: Candidate) => c.source === "difficulty";
  const skills = skillChecksFor(facts, inScope);
  const checks = [
    ...skills,
    ...testChecksFor(facts, inScope).filter((c) => !skills.some((k) => k.topicId === c.topicId)),
  ];
  const after = checks.some((c) => c.topicId === facts.justChecked?.topicId)
    ? []
    : afterFirstCheck(facts, inScope);
  const safe = filterCandidates(
    [...help.eligible.filter(own), ...checks, ...after, ...looking],
    facts,
    held,
  );
  excluded.push(...safe.excluded);
  // The fresh check stands in the place of the same topic's ordinary round.
  const checked = new Set(
    safe.eligible.flatMap((c) =>
      ["test_check", "skill_check"].includes(c.source) ? [c.topicId] : [],
    ),
  );
  const others = help.eligible.filter((c) => !own(c));
  const replaced = others.filter((c) => checked.has(c.topicId) && ordinaryRound(c));
  excluded.push(...replaced.map((candidate) => ({ candidate, why: "duplicate" as const })));
  const all = [...others.filter((c) => !replaced.includes(c)), ...safe.eligible];
  const kept = (cs: Candidate[]) => cs.filter((c) => all.includes(c));
  const chosen = choose(all, facts, {
    persistent: kept(help.persistent),
    gentle: kept([...skills, ...help.gentle, ...checks.filter((c) => !skills.includes(c))]),
    again: kept(help.again),
  });
  pending.push(...chosen.pending);
  const primary = holiday ? null : chosen.primary;
  return {
    version: PLAN_VERSION,
    surface,
    // One hard round is not a difficulty: only the offer changes, never what is said.
    situation:
      primary && chosen.chosenBy === "hard_round" && !facts.noEvidenceYet
        ? "brain_next"
        : situationOf(primary, facts, excluded, completed, nothingDue, holiday),
    primary,
    alternatives: holiday ? eligible : chosen.alternatives,
    excluded,
    pending: [...new Set(pending)],
    showsTestCard: eligible.some((c) => c.purpose === "test_preparation"),
    chosenBy: holiday ? null : chosen.chosenBy,
    conflicts: holiday ? [] : chosen.conflicts,
    forAdults,
    uncertain,
  };
}
