/**
 * The two corrected engine-standard checks (open question 316, ChatGPT review of 24 December
 * 2026, #51 comment 8031223811; founder approval of open questions 323 and 324, 24 December
 * 2026). Pure functions over the stored record, so each rule has its own control cases
 * (corrected-checks.test.ts) and the standard (standard.ts) runs them on every scenario.
 *
 * They replace two assertions that were stricter than the approved rules:
 *
 * - FD-0067 3b: "no FR6-ADDSUB journey may claim 'can do it alone'". A journey for one mix-up
 *   may claim it from its own target-skill evidence (open question 324), so the check now
 *   tests that claim against the approved `verify` standard instead of forbidding it. It never
 *   lets the claim become a whole-skill or parent claim.
 * - Memory timing: "every milestone gets a check on day 7 and day 21". The approved rule gives
 *   the second check only after a passed first one, and a failed check starts a new episode at
 *   the next "can do it alone" (policy.ts `remembers`, rules.ts `retention`).
 *
 * No rule here is new: every number comes from ENGINE_RULES (rules.ts), unchanged.
 */
import { ENGINE_RULES } from "@/learning/engine/rules";
import { journeyFocusWords } from "@/learning/engine/parent-words";

// -------------------------------------------------------------------------------------------
// FD-0067 3b: a mix-up journey's "can do it alone" claim
// -------------------------------------------------------------------------------------------

/** One stored first try, as the claim check needs it. */
export type ClaimAnswer = {
  id: string;
  /** Calendar day of the answer (day 1 = the run's first day). */
  day: number;
  /** When it was given (orders answers within a day). */
  at: number;
  skill: string | null;
  correct: boolean;
  /** The mix-up the answer showed (wrong answers only). */
  mixUp: string | null;
  /** A hint, an example or planned help came before it. */
  helped: boolean;
  /** The journey plan's purpose for the question ("check" in a verify block). */
  purpose: string | null;
  /** The question's form (its generator). */
  form: string | null;
  /** The question's kind; "application" is a story question. */
  category: string | null;
  /** The mix-ups this exact question could show. */
  couldShow: readonly string[];
  /** The exact question (generator and numbers). */
  item: string;
};

export type ClaimDecision = {
  kind: string;
  /** Calendar day of the decision. */
  day: number;
  independentOnly: boolean;
  /** Each evidence index resolved to its stored answer; null when the link is missing. */
  evidence: readonly (ClaimAnswer | null)[];
};

export type ClaimJourney = {
  skill: string;
  basis: string;
  mixUp: string | null;
  decisions: readonly ClaimDecision[];
};

/** "Can do it alone" (the verify standard's decision). */
export const CONFIRMED = "independent_confirmed";

/**
 * The problems with every "can do it alone" claim of one journey on the target skill, judged by
 * the approved verify standard (rules.ts `verify`; policy.ts's check blocks):
 *
 * - the journey is for one named mix-up (basis "misconception"), so the claim is
 *   misconception-specific, never a whole-skill one, and the parent's focus words name that
 *   mix-up (`journeyFocusWords`), never the skill as a whole;
 * - the decision is independent-only, and every evidence index links to a stored answer;
 * - every linked answer is on the target skill, right, unhelped, from a verify block ("check");
 * - the block is at least `verify.firstBlock` distinct items, over at least `verify.minDays`
 *   days and `verify.minForms` forms, with a story (application) question right;
 * - it is discriminating: no evidence answer shows the mix-up, and at least one evidence
 *   question could have shown it (a right answer to a question that cannot show the mix-up is
 *   no evidence about it; the absence of a mix-up code alone is never proof of clearance);
 * - nothing contradicts it in time: no unhelped answer on the target skill shows the mix-up
 *   between the first evidence answer and the decision.
 */
export function claimProblems(
  j: ClaimJourney,
  targetAnswers: readonly ClaimAnswer[],
  skillName: string,
  verify = ENGINE_RULES.verify,
): string[] {
  const problems: string[] = [];
  for (const d of j.decisions.filter((x) => x.kind === CONFIRMED)) {
    const where = `${j.skill} (${j.mixUp ?? "no mix-up"}) day ${d.day}`;
    if (j.basis !== "misconception" || j.mixUp === null) {
      problems.push(`${where}: a claim without a named mix-up is a whole-skill claim`);
      continue;
    }
    if (journeyFocusWords("misconception", skillName, j.mixUp) !== j.mixUp)
      problems.push(`${where}: the parent's focus words do not name the mix-up`);
    if (!d.independentOnly) problems.push(`${where}: not independent-only`);
    if (d.evidence.some((a) => a === null)) problems.push(`${where}: an evidence link is missing`);
    const ev = d.evidence.filter((a): a is ClaimAnswer => a !== null);
    for (const a of ev) {
      if (a.skill !== j.skill) problems.push(`${where}: evidence on ${a.skill}, not ${j.skill}`);
      if (!a.correct) problems.push(`${where}: a wrong answer as evidence`);
      if (a.helped) problems.push(`${where}: a helped answer as evidence`);
      if (a.purpose !== "check") problems.push(`${where}: a ${a.purpose} answer as evidence`);
      if (a.mixUp === j.mixUp) problems.push(`${where}: evidence shows the mix-up`);
    }
    const items = new Set(ev.map((a) => a.item));
    if (items.size !== ev.length) problems.push(`${where}: a repeated item in the evidence`);
    if (items.size < verify.firstBlock)
      problems.push(`${where}: ${items.size} fresh items, fewer than ${verify.firstBlock}`);
    const days = new Set(ev.map((a) => a.day)).size;
    if (days < verify.minDays)
      problems.push(`${where}: ${days} day(s), fewer than ${verify.minDays}`);
    const forms = new Set(ev.map((a) => a.form)).size;
    if (forms < verify.minForms)
      problems.push(`${where}: ${forms} form(s), fewer than ${verify.minForms}`);
    if (!ev.some((a) => a.category === "application" && a.correct))
      problems.push(`${where}: no story question right`);
    if (!ev.some((a) => a.couldShow.includes(j.mixUp!)))
      problems.push(`${where}: no evidence question could show the mix-up (not discriminating)`);
    if (ev.length) {
      const from = Math.min(...ev.map((a) => a.at));
      const against = targetAnswers.filter(
        (a) =>
          a.skill === j.skill && !a.helped && a.mixUp === j.mixUp && a.at >= from && a.day <= d.day,
      );
      if (against.length)
        problems.push(
          `${where}: the mix-up was shown alone during the evidence (day ${against[0].day})`,
        );
    }
  }
  return problems;
}

/**
 * The whole-skill and parent side of a misconception-specific claim (open question 324): while
 * an unhelped target-skill answer still shows a DIFFERENT mix-up after the claim, the skill's
 * own level never reaches "can do it alone" or "remembers it".
 */
export function wholeSkillProblems(
  claims: readonly { mixUp: string; day: number }[],
  targetAnswers: readonly ClaimAnswer[],
  levels: readonly string[],
): string[] {
  const competing = claims.some((c) =>
    targetAnswers.some(
      (a) => !a.helped && a.mixUp !== null && a.mixUp !== c.mixUp && a.day >= c.day,
    ),
  );
  if (!competing) return [];
  const high = levels.filter((v) => v === "can_do_alone" || v === "remembers_it");
  return high.length
    ? [`the skill's level rose to ${high[0]} while another mix-up is still shown alone`]
    : [];
}

// -------------------------------------------------------------------------------------------
// Memory checks: the approved schedule, episode by episode
// -------------------------------------------------------------------------------------------

/** One sitting of one journey, in order. */
export type MemorySitting = { day: number; laterCheck: boolean; scene: boolean };
/** One stored decision of the same journey, in order (kinds as stored, with underscores). */
export type MemoryDecision = { kind: string; day: number };

const ON_TIME = ["remembered", "alone_while_practising", "forgotten", "not_shown_while_practising"];
const LATE = ["late_check_passed", "late_check_failed"];
const PASSED = ["remembered", "alone_while_practising", "late_check_passed"];
const MISSED = "insufficient_recent_evidence";
const CHECK_KINDS = [...ON_TIME, ...LATE, MISSED];

/** What the memory check found: its problems, and how much of the schedule it saw. */
export type MemoryResult = {
  problems: string[];
  /** Checks examined (on time or catch-up). */
  checks: number;
  /** Second checks examined. */
  seconds: number;
  /** Episodes that ended in a failed check (no second check may follow). */
  failed: number;
};

type CheckEnd =
  | { state: "passed" | "failed"; day: number; late: boolean }
  /** The record ends before the check is decided (the run ended or the child stayed away). */
  | { state: "open" }
  /** A new "can do it alone" came while the check was still due. */
  | { state: "stale"; day: number }
  /** A problem stopped the walk (already reported). */
  | { state: "stop" };

/**
 * The approved memory-check schedule (rules.ts `retention` and `laterCheck`; policy.ts
 * `memoryCheck`, `checkVisit` and `remembers`), followed through one journey's record:
 *
 * - each "can do it alone" (a milestone M) starts an episode; no check before the first one;
 * - the first check falls at the journey's first sitting on or after M + 7 (`afterDays`); a
 *   sitting before that is practice, never a check, and never moves the date;
 * - it is on time up to M + 7 + 7 (`firstWindowDays`). Later, it is first recorded as
 *   "insufficient recent evidence", then decided as a catch-up (late_check_*), never as memory;
 * - follow-up questions come at the journey's next sitting on a later day, within
 *   `followUpWithinDays`. Later than that is "insufficient recent evidence" and a catch-up;
 * - only a PASSED first check is followed by a second, at the first sitting on or after
 *   max(M + 21, first + 7), or first + 14 after a catch-up (`secondAfterDays`, `minGapDays`,
 *   `afterCatchUpDays`), on time up to M + 21 + 14 (`secondWindowDays`);
 * - after a failed check, or after the second check, no further check until a new milestone,
 *   which starts its own schedule; a new milestone while a check is still due is a stale
 *   schedule;
 * - every memory-check sitting and every check decision belongs to exactly one due check;
 * - a memory-check sitting never shows a scene.
 *
 * Attendance is the journey's own sittings: a child who stays away is checked at the first
 * sitting back (a catch-up if the window has passed), and a check still due when the record
 * ends is not a problem.
 */
export function memoryProblems(
  sittings: readonly MemorySitting[],
  decisions: readonly MemoryDecision[],
  rules: {
    retention: typeof ENGINE_RULES.retention;
    laterCheck: typeof ENGINE_RULES.laterCheck;
  } = ENGINE_RULES,
): MemoryResult {
  const P = rules.retention;
  const L = rules.laterCheck;
  const out: MemoryResult = { problems: [], checks: 0, seconds: 0, failed: 0 };
  const bad = (s: string) => out.problems.push(s);
  for (const s of sittings)
    if (s.laterCheck && s.scene) bad(`day ${s.day}: a scene in a memory check`);

  const milestones = decisions.filter((d) => d.kind === CONFIRMED).map((d) => d.day);
  const checks = decisions.filter((d) => CHECK_KINDS.includes(d.kind));
  const used = new Set<number>();
  const consumed = new Set<number>();
  let k = 0;

  const oneCheck = (label: string, due: number, windowEnd: number, until: number): CheckEnd => {
    const s = sittings.find((x) => x.day >= due);
    if (!s) return { state: "open" };
    if (s.day >= until) return { state: "stale", day: until };
    if (!s.laterCheck) {
      bad(`${label}: due day ${due}, but the sitting on day ${s.day} is not a memory check`);
      return { state: "stop" };
    }
    out.checks++;
    used.add(s.day);
    let late = false;
    let day = s.day;
    for (;;) {
      const d = checks[k];
      if (!d) return { state: "open" };
      if (d.day < day) {
        bad(`${label}: ${d.kind} on day ${d.day}, before the check's sitting on day ${day}`);
        return { state: "stop" };
      }
      if (d.day !== day) {
        // The follow-up questions: the journey's next sitting on a later day.
        const f = sittings.find((x) => x.day > day);
        if (!f || f.day !== d.day) {
          bad(`${label}: ${d.kind} on day ${d.day}, not at the follow-up sitting (day ${f?.day})`);
          return { state: "stop" };
        }
        if (!f.laterCheck) bad(`${label}: the follow-up sitting on day ${f.day} is not a check`);
        const tooLate = f.day - day > P.followUpWithinDays;
        if (tooLate !== (d.kind === MISSED))
          bad(
            tooLate
              ? `${label}: follow-up on day ${f.day}, after ${P.followUpWithinDays} days, without "insufficient recent evidence"`
              : `${label}: "insufficient recent evidence" on day ${f.day}, though the follow-up was in time`,
          );
        used.add(f.day);
        day = f.day;
      } else if (d.kind === MISSED && !(day === s.day && s.day > windowEnd && !late))
        bad(`${label}: "insufficient recent evidence" on day ${d.day} without a missed window`);
      consumed.add(k);
      k++;
      if (d.kind === MISSED) {
        late = true;
        continue;
      }
      if (s.day > windowEnd && !late)
        bad(
          `${label}: taken on day ${s.day}, after the window (day ${windowEnd}), with no "insufficient recent evidence"`,
        );
      if (!(late ? LATE : ON_TIME).includes(d.kind))
        bad(
          late
            ? `${label}: ${d.kind} on day ${d.day}: a catch-up is never memory`
            : `${label}: ${d.kind} on day ${d.day}: on time, so not a catch-up`,
        );
      return { state: PASSED.includes(d.kind) ? "passed" : "failed", day: d.day, late };
    }
  };

  for (const [n, M] of milestones.entries()) {
    const next = milestones[n + 1] ?? Infinity;
    while (k < checks.length && checks[k].day < M) k++; // left unconsumed: reported below
    const label = `episode from day ${M}`;
    const firstDue = M + L.afterDays;
    let end = oneCheck(`${label}, first check`, firstDue, firstDue + P.firstWindowDays, next);
    if (end.state === "passed") {
      const secondDue = Math.max(
        M + P.secondAfterDays,
        end.day + (end.late ? P.afterCatchUpDays : P.minGapDays),
      );
      const windowEnd = M + P.secondAfterDays + P.secondWindowDays;
      const second = oneCheck(`${label}, second check`, secondDue, windowEnd, next);
      if (second.state === "passed" || second.state === "failed") out.seconds++;
      if (second.state !== "passed") end = second;
      else end = { state: "passed", day: second.day, late: second.late };
    }
    if (end.state === "failed") out.failed++;
    if (end.state === "stale" || (end.state === "open" && next !== Infinity))
      bad(`${label}: a new "can do it alone" on day ${next} while a memory check was still due`);
  }

  // Every memory-check sitting and check decision belongs to a due check.
  for (const s of sittings)
    if (s.laterCheck && !used.has(s.day)) {
      const M = milestones.filter((m) => m < s.day).at(-1);
      bad(
        M === undefined
          ? `day ${s.day}: a memory check before any "can do it alone"`
          : s.day < M + L.afterDays
            ? `day ${s.day}: a memory check before it was due (day ${M + L.afterDays})`
            : `day ${s.day}: a memory check with none due`,
      );
    }
  for (const [i, d] of checks.entries())
    if (!consumed.has(i)) bad(`day ${d.day}: ${d.kind} with no check due`);
  return out;
}
