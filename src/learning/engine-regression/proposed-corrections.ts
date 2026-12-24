/**
 * PROPOSED corrections to two checks of the engine regression standard (open question 316,
 * 24 December 2026; docs/review/oq316/proposed-test-corrections.md). NOT USED by the standard:
 * the original checks in standard.ts run unchanged, and keep failing, until ChatGPT reviews these
 * proposals independently and the founder approves (open question 324).
 *
 * Each proposal is a pure function over the same facts the standard reads from a run, next to a
 * transcription of the ORIGINAL assertion, so the control cases (proposed-corrections.test.ts)
 * can show both on the same inputs. No approved rule changes here: the 7-day and 21-day memory
 * checks, the independent-evidence rules and the stopping safeguards are as approved.
 */

/** Decisions that claim the child can do it alone (as in standard.ts). */
export const INDEPENDENT_KINDS = [
  "independent_confirmed",
  "remembered",
  "alone_while_practising",
  "late_check_passed",
] as const;
const isIndependent = (kind: string) => (INDEPENDENT_KINDS as readonly string[]).includes(kind);

/** A decision, with the skill of each answer it cites (null: the answer was not found). */
export type Decision = { kind: string; day: number; evidenceSkills: (string | null)[] };
/** A journey on one skill, for one mix-up (null: a skill-gap journey). */
export type JourneyFacts = { skill: string; mixUp: string | null; decisions: Decision[] };

/** The facts of the FD-0067 3b scenario for one child and one target skill. */
export type EarlierSuccessFacts = {
  child: string;
  /** The target skill (FR6-ADDSUB for Lerato-B). */
  target: string;
  /** Its earlier, easier skills (FR6-EQUIV, FR5-ADDSUB for Lerato-B). */
  earlier: ReadonlySet<string>;
  /** She passed the earlier skill alone (full marks, independent step or retest). */
  passedEarlier: boolean;
  /**
   * The mix-ups her target-skill answers given alone still show AFTER that pass (no hint, no
   * example, no planned help).
   */
  stillShownAlone: ReadonlySet<string>;
  journeys: JourneyFacts[];
  /** The Brain's level history for the target skill. */
  levels: readonly string[];
};

/** The scenario parts both versions share (unchanged). */
function scenario(f: EarlierSuccessFacts): string[] {
  const problems: string[] = [];
  if (!f.passedEarlier) problems.push(`${f.child}: never passed the earlier skill alone`);
  if (!f.stillShownAlone.size)
    problems.push(
      `${f.child}: ${f.target} answers alone no longer show a mix-up (scenario did not happen)`,
    );
  return problems;
}

/** The level part both versions share (unchanged): the target skill's level never rises. */
function levelRose(f: EarlierSuccessFacts): string[] {
  return f.levels.some((v) => v === "can_do_alone" || v === "remembers_it")
    ? [`${f.child}: ${f.target} level rose`]
    : [];
}

/** No progress conclusion on a journey's skill rests on an earlier-skill answer (unchanged). */
function restsOnEarlier(f: EarlierSuccessFacts): string[] {
  const problems: string[] = [];
  for (const j of f.journeys)
    for (const d of j.decisions)
      for (const s of d.evidenceSkills)
        if (s && f.earlier.has(s) && j.skill === f.target)
          problems.push(`${f.child}: ${d.kind} on ${j.skill} rests on a ${s} answer`);
  return problems;
}

/**
 * ORIGINAL (standard.ts, "success on the earlier, easier skill never counts as improvement in the
 * target skill (FD-0067 3b)"): NO journey on the target skill may hold any independence
 * decision, whatever its mix-up and whatever its evidence.
 */
export function originalEarlierSuccess(f: EarlierSuccessFacts): string[] {
  const problems = scenario(f);
  for (const j of f.journeys.filter((x) => x.skill === f.target)) {
    const claims = j.decisions.filter((d) => isIndependent(d.kind)).map((d) => d.kind);
    if (claims.length)
      problems.push(`${f.child}: ${f.target} journey (${j.mixUp}): ${claims.join(", ")}`);
  }
  return [...problems, ...levelRose(f), ...restsOnEarlier(f)];
}

/**
 * PROPOSED: a journey on the target skill whose mix-up her answers alone STILL show after the
 * earlier-skill pass may hold no independence decision; and EVERY independence decision on the
 * target skill, on any journey, must cite at least one answer on the target skill itself and no
 * answer on an earlier skill. The scenario, level and "rests on an earlier answer" parts are
 * unchanged. A journey for a different mix-up, which her target-skill answers alone no longer
 * show, may record "can do it alone" from target-skill answers.
 */
export function proposedEarlierSuccess(f: EarlierSuccessFacts): string[] {
  const problems = scenario(f);
  for (const j of f.journeys.filter((x) => x.skill === f.target))
    for (const d of j.decisions.filter((x) => isIndependent(x.kind))) {
      if (j.mixUp === null || f.stillShownAlone.has(j.mixUp))
        problems.push(
          `${f.child}: ${d.kind} on the ${f.target} journey for ${j.mixUp ?? "the skill gap"}, which her answers alone still show`,
        );
      if (!d.evidenceSkills.some((s) => s === f.target))
        problems.push(`${f.child}: ${d.kind} on ${f.target} cites no ${f.target} answer`);
    }
  return [...problems, ...levelRose(f), ...restsOnEarlier(f)];
}

/** One journey's memory checks after its first "can do it alone". */
export type MemoryFacts = {
  child: string;
  /** Calendar day of the first independent_confirmed (null: never confirmed). */
  milestone: number | null;
  /** Each later-check sitting: its calendar day and the decision it produced. */
  checks: { day: number; kind: string }[];
  /** Later-check sittings that showed a teaching scene. */
  scenes: number;
  /** A later "can do it alone" after a failed first check (a new milestone), or null. */
  reconfirmedOn: number | null;
  /** The last simulated day. */
  lastDay: number;
};

/** Memory-check decisions that pass (on time); fails; catch-up kinds are neither. */
const PASSED = ["remembered", "alone_while_practising"];
const FAILED = ["forgotten", "not_shown_while_practising"];

/**
 * ORIGINAL (standard.ts, "memory checks fall on the calendar day 7 and 21 days after 'can do it
 * alone', never with a scene"): no scene; the check days begin with exactly milestone+7 and
 * milestone+21 (those within the run), whatever the first check's result.
 */
export function originalMemory(f: MemoryFacts): string[] {
  const problems: string[] = [];
  if (f.scenes) problems.push(`${f.child}: a scene in a memory check`);
  if (f.milestone === null) return problems;
  const expected = [f.milestone + 7, f.milestone + 21].filter((d) => d <= f.lastDay);
  const got = f.checks.slice(0, expected.length).map((c) => c.day);
  if (JSON.stringify(got) !== JSON.stringify(expected))
    problems.push(`${f.child}: memory checks on [${got}], expected [${expected}]`);
  return problems;
}

/**
 * PROPOSED: the same schedule (rules.ts retention, founder 10 December 2026: the first check 7
 * days after the milestone; the second 21 days after it and at least 7 after the first), with the
 * second check required only after a PASSED first check, as the approved engine rule has it
 * (policy.ts `remembers`: "if (!first) return false"). Added, so a failed first check cannot
 * hide a violation: the first check must be a real on-time check (passed or failed, never a
 * catch-up or anything else); after a passed first, the second must be on day 21 and on time;
 * and after a FAILED first check, no memory check may count as passed until "can do it alone" is
 * shown again (a new milestone).
 */
export function proposedMemory(f: MemoryFacts): string[] {
  const problems: string[] = [];
  if (f.scenes) problems.push(`${f.child}: a scene in a memory check`);
  if (f.milestone === null) return problems;
  const M = f.milestone;
  if (M + 7 > f.lastDay) return problems;
  const [first, second] = f.checks;
  if (!first || first.day !== M + 7) {
    problems.push(
      `${f.child}: first memory check on day ${first?.day ?? "none"}, expected ${M + 7}`,
    );
    return problems;
  }
  if (PASSED.includes(first.kind)) {
    if (M + 21 <= f.lastDay && (!second || second.day !== M + 21))
      problems.push(
        `${f.child}: second memory check on day ${second?.day ?? "none"}, expected ${M + 21} (the first passed)`,
      );
    else if (second && !PASSED.includes(second.kind) && !FAILED.includes(second.kind))
      problems.push(
        `${f.child}: second memory check recorded as ${second.kind}, not an on-time check`,
      );
  } else if (FAILED.includes(first.kind)) {
    const until = f.reconfirmedOn ?? Infinity;
    for (const c of f.checks.slice(1))
      if (c.day < until && (PASSED.includes(c.kind) || c.kind === "late_check_passed"))
        problems.push(
          `${f.child}: memory check on day ${c.day} counted as passed after a failed first check, before "can do it alone" was shown again`,
        );
  } else
    problems.push(`${f.child}: first memory check recorded as ${first.kind}, not an on-time check`);
  return problems;
}
