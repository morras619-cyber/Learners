/**
 * THE LEARNING LOOP RULES (Stage 24): what happens after each step.
 *
 *   check-up -> learn it -> practise with help -> practise on my own
 *            -> show what you learnt (from the next day) -> a re-check about a week later
 *
 * Plain functions with no database, so each rule can be tested and reviewed on its own. All
 * numbers live in RULES (evidence.ts). Nothing here knows about any subject: skills, lessons
 * and question forms are content. The rules are FIRST GUESSES for a teacher to review
 * (docs/specs/stage-24-rules.md explains them with example children).
 */
import { RULES, saDay, type EarlierVerdict, type SkillEvidence } from "./evidence";

// ---------------------------------------------------------------------------------------
// Days

const DAY_MS = 24 * 3600_000;

/** Whole South African calendar days from `from` to `to` (0 = the same day). */
export function daysBetween(from: Date, to: Date): number {
  const a = Date.parse(saDay(from));
  const b = Date.parse(saDay(to));
  return Math.round((b - a) / DAY_MS);
}

// ---------------------------------------------------------------------------------------
// Which skills to work on (spec section 3)

export type PlanCandidate = {
  code: string;
  kind: "target" | "earlier";
  state: SkillEvidence["state"];
  /** Skills of the same topic to learn first ("learn after"), from the content file. */
  learnAfter: readonly string[];
};

/**
 * At most `max` skills, in the content file's order (which is the learning order):
 *  - only target skills that need help or are still being learnt;
 *  - "needs help" before "still learning";
 *  - a skill waits while a skill it should be learnt after is itself being worked on, or is
 *    paused, so the foundations come first.
 * Skills with not enough evidence are not chosen: the check-up asks more about them first.
 */
export function chooseSkills<T extends PlanCandidate>(
  skills: readonly T[],
  max: number,
  paused: ReadonlySet<string> = new Set(),
): T[] {
  const needsWork = (s: PlanCandidate) => s.state === "needs_help" || s.state === "still_learning";
  const byCode = new Map(skills.map((s) => [s.code, s]));
  const waiting = (s: PlanCandidate) =>
    s.learnAfter.some((c) => {
      const first = byCode.get(c);
      return !!first && (needsWork(first) || paused.has(c));
    });
  const rank = (s: PlanCandidate) => (s.state === "needs_help" ? 0 : 1);
  return skills
    .map((s, order) => ({ s, order }))
    .filter(({ s }) => s.kind === "target" && needsWork(s) && !paused.has(s.code) && !waiting(s))
    .sort((a, b) => rank(a.s) - rank(b.s) || a.order - b.order)
    .slice(0, max)
    .map(({ s }) => s);
}

// ---------------------------------------------------------------------------------------
// After "show what you learnt" (spec 6.3)

export type RecheckOutcome =
  /** Learnt for now; the re-check a week later is booked. */
  | "learnt_for_now"
  /** Nearly: one more "practise on my own", then another re-check. */
  | "practise_once_more"
  /** Not yet: a new round (see nextRound for which kind). */
  | "new_round";

export function recheckOutcome(right: number): RecheckOutcome {
  const r = RULES.recheck;
  if (right >= r.passRight) return "learnt_for_now";
  if (right >= r.onceMoreRight) return "practise_once_more";
  return "new_round";
}

export type NextRound =
  /** Start again with the second explanation ("Learn it another way"). */
  | "another_way"
  /** The earlier-grade skill looks like the gap: work on that first. */
  | "go_back_a_step"
  /** Stop offering rounds for a while and tell the parent a teacher could help. */
  | "pause_and_tell_parent";

/**
 * Called when a round ends in "new_round". `roundsWithoutProgress` counts this round too
 * (1 the first time). Going back a step needs evidence that the earlier skill is the gap.
 */
export function nextRound(input: {
  roundsWithoutProgress: number;
  state: SkillEvidence["state"];
  earlier: EarlierVerdict;
}): NextRound {
  const r = RULES.rounds;
  if (input.roundsWithoutProgress >= r.pauseAfter) return "pause_and_tell_parent";
  if (
    input.roundsWithoutProgress >= r.goBackAfter &&
    input.state === "needs_help" &&
    input.earlier === "starts_earlier"
  ) {
    return "go_back_a_step";
  }
  return "another_way";
}

/** A paused skill is offered again from this day on. */
export function pausedUntil(pausedAt: Date): Date {
  return new Date(pausedAt.getTime() + RULES.rounds.pauseDays * DAY_MS);
}

export function isPaused(pausedAt: Date | null, now: Date): boolean {
  return !!pausedAt && now < pausedUntil(pausedAt);
}

// ---------------------------------------------------------------------------------------
// The re-check about a week later (spec 6.4)

/** Due from this many days after the skill was learnt for now (6 or more; aim for 7). */
export function retentionDue(learntAt: Date, now: Date): boolean {
  return daysBetween(learntAt, now) >= RULES.retention.earliestDays;
}

export type RetentionOutcome = "learnt" | "fell_back";

export function retentionOutcome(right: number): RetentionOutcome {
  return right >= RULES.retention.passRight ? "learnt" : "fell_back";
}

// ---------------------------------------------------------------------------------------
// The word a parent sees for a skill (spec 5 and 6.2)

export type SkillWord =
  "not_checked" | "not_enough_evidence" | "needs_help" | "still_developing" | "strong" | "learnt";

/**
 * `retention` is the result of the most recent re-check a week later, if there was one.
 * "Learnt" needs both: strong now, and right again a week after it was learnt. A failed
 * week-later re-check means "still developing" whatever the recent score says.
 */
export function skillWord(
  evidence: Pick<SkillEvidence, "answers" | "state">,
  retention: RetentionOutcome | null,
): SkillWord {
  if (evidence.answers === 0) return "not_checked";
  switch (evidence.state) {
    case "not_enough_evidence":
      return "not_enough_evidence";
    case "needs_help":
      return "needs_help";
    case "still_learning":
      return "still_developing";
    case "strong":
      if (retention === "fell_back") return "still_developing";
      return retention === "learnt" ? "learnt" : "strong";
  }
}

// ---------------------------------------------------------------------------------------
// Before and after practice, for parents (spec 6.5)

export type Count = { answers: number; right: number };
export type Change = {
  before: Count;
  after: Count;
  word: "improved" | "no_clear_change" | "went_back";
};

/**
 * Only with enough answers on BOTH sides (and the "after" answers on 2+ days), otherwise
 * null and the parent sees words only. Says what changed after practice, never why.
 */
export function changeAfterPractice(before: Count, after: Count & { days: number }): Change | null {
  const r = RULES.change;
  if (before.answers < r.before || after.answers < r.after || after.days < r.afterDays) {
    return null;
  }
  const diff = after.right / after.answers - before.right / before.answers;
  const word =
    diff >= r.improvedBy ? "improved" : diff <= -r.improvedBy ? "went_back" : "no_clear_change";
  return {
    before,
    after: { answers: after.answers, right: after.right },
    word,
  };
}

// ---------------------------------------------------------------------------------------
// Fresh question forms for a re-check (spec 6.7)

/**
 * The question forms to use for a re-check, best first: forms not practised in the last few
 * days come first (in the order given), then the rest, the longest-ago practised first.
 * At most `wanted` forms (fewer if there are fewer forms: each can be asked with new numbers).
 * `reused` is true when there were not enough fresh forms (the record says so).
 */
export function freshForms(
  forms: readonly string[],
  practised: readonly { form: string; at: Date }[],
  now: Date,
  wanted: number,
): { forms: string[]; reused: boolean } {
  const last = lastPractised(practised);
  const recentSet = recentForms(practised, now);
  const recent = (f: string) => recentSet.has(f);
  const fresh = forms.filter((f) => !recent(f));
  const stale = forms
    .filter(recent)
    .sort((a, b) => last.get(a)!.getTime() - last.get(b)!.getTime());
  const chosen = [...fresh, ...stale].slice(0, wanted);
  return { forms: chosen, reused: chosen.some(recent) };
}

function lastPractised(practised: readonly { form: string; at: Date }[]) {
  const last = new Map<string, Date>();
  for (const p of practised) {
    const seen = last.get(p.form);
    if (!seen || p.at > seen) last.set(p.form, p.at);
  }
  return last;
}

/** The question forms practised too recently to use in a re-check (spec 6.7). */
export function recentForms(
  practised: readonly { form: string; at: Date }[],
  now: Date,
): Set<string> {
  const out = new Set<string>();
  for (const [form, at] of lastPractised(practised)) {
    if (daysBetween(at, now) < RULES.fresh.avoidDays) out.add(form);
  }
  return out;
}

// ---------------------------------------------------------------------------------------
// Where one skill is in the loop (Stage 24d): put the rules above together

export type LoopSession = {
  kind: "lesson" | "guided" | "independent" | "retest";
  completedAt: Date;
  /** Right answers (re-checks only). */
  right?: number;
};

export type SkillLoop =
  /** Working through a round of steps from `start`. */
  | {
      phase: "learning";
      /** Why this round: the first one; "nearly" (3 of 5); a new round after not yet; or the
       * re-check a week later showed it slipped. */
      why: "first" | "once_more" | "another_way" | "fell_back";
      start: Date;
      /** Practise on my own and a re-check only (no lesson, no hints). */
      short: boolean;
      /** Which explanation the lesson step shows (2 = "Learn it another way"). */
      explanation: 1 | 2;
      roundsWithoutProgress: number;
    }
  /** Passed "show what you learnt"; the re-check a week later is to come or went well. */
  | { phase: "learnt"; since: Date }
  /** The earlier-grade skill comes first (from `start`, until it is learnt). */
  | { phase: "go_back"; start: Date; roundsWithoutProgress: number }
  /** No more rounds for a while; the parent is told a teacher could help. */
  | { phase: "paused"; since: Date; until: Date; roundsWithoutProgress: number };

/**
 * One skill's place in the loop, from its finished sessions (any order) and, if the re-check a
 * week later went badly, when that was. Spec 6.3 and 6.4.
 */
export function skillLoop(input: {
  sessions: readonly LoopSession[];
  state: SkillEvidence["state"];
  earlier: EarlierVerdict;
  /** When the re-check a week later showed the skill slipped (null if not). */
  fellBackAt: Date | null;
  now: Date;
}): SkillLoop {
  const retests = input.sessions
    .filter((s) => s.kind === "retest")
    .sort((a, b) => a.completedAt.getTime() - b.completedAt.getTime());
  const last = retests[retests.length - 1];
  const learning = (
    why: Extract<SkillLoop, { phase: "learning" }>["why"],
    start: Date,
    roundsWithoutProgress = 0,
  ): SkillLoop => ({
    phase: "learning",
    why,
    start,
    short: why === "once_more" || why === "fell_back",
    explanation: why === "another_way" ? 2 : 1,
    roundsWithoutProgress,
  });
  if (!last) return learning("first", new Date(0));

  const outcome = recheckOutcome(last.right ?? 0);
  if (outcome === "learnt_for_now") {
    if (input.fellBackAt && input.fellBackAt > last.completedAt) {
      return learning("fell_back", input.fellBackAt);
    }
    return { phase: "learnt", since: last.completedAt };
  }
  if (outcome === "practise_once_more") return learning("once_more", last.completedAt);

  // Not yet: count the rounds since the skill was last learnt that ended this way.
  let rounds = 0;
  for (let i = retests.length - 1; i >= 0; i--) {
    const o = recheckOutcome(retests[i].right ?? 0);
    if (o === "learnt_for_now") break;
    if (o === "new_round") rounds++;
  }
  const next = nextRound({
    roundsWithoutProgress: rounds,
    state: input.state,
    earlier: input.earlier,
  });
  if (next === "pause_and_tell_parent" && isPaused(last.completedAt, input.now)) {
    return {
      phase: "paused",
      since: last.completedAt,
      until: pausedUntil(last.completedAt),
      roundsWithoutProgress: rounds,
    };
  }
  if (next === "go_back_a_step") {
    return { phase: "go_back", start: last.completedAt, roundsWithoutProgress: rounds };
  }
  return learning("another_way", last.completedAt, rounds);
}
