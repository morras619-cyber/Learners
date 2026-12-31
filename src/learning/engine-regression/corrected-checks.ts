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
 * OQ316 closeout (ChatGPT review of commit 95ecfb5, #51 comment 8041233068): the claim check
 * now reads the stored decision day and answer times (ties reported as ambiguous), the verify
 * episode, freshness against every earlier exposure and known forms only; the parent side is read
 * from the real parent projection (`parentClaimProblems`); the memory check follows sittings by
 * record id, never takes a decision stored after the next milestone, reports a due check that a
 * finished later sitting bypassed, and counts its on-time witnesses apart.
 *
 * No rule here is new: every number comes from ENGINE_RULES (rules.ts), unchanged.
 */
import { ENGINE_RULES } from "@/learning/engine/rules";
import { compareIn, orderOf, type Chronology } from "./chronology";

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
  /** The child said "I'm not sure" (stored `notSure`: not right, no mix-up code). */
  notSure: boolean;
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
  /** The sitting it was given in, and its place there (orders answers of one sitting). */
  sitting?: string | null;
  questionIndex?: number | null;
};

export type ClaimDecision = {
  kind: string;
  /**
   * Calendar day of the decision: its stored `decidedOn`, a day with no time of day. Within that
   * day the record orders it only against its own evidence (a decision never comes before an
   * answer it rests on), so any other answer later that day is an ambiguous tie, never assumed
   * to fall on one side (OQ316 closeout, ChatGPT #51 comment 8041233068, item 1).
   */
  day: number;
  independentOnly: boolean;
  /** Each evidence index resolved to its stored answer; null when the link is missing. */
  evidence: readonly (ClaimAnswer | null)[];
};

export type ClaimJourney = {
  skill: string;
  basis: string;
  mixUp: string | null;
  /** Every stored decision of the journey, in stored order (`seq`). */
  decisions: readonly ClaimDecision[];
  /**
   * Every answer the journey asked, in its stored order (its "ask" events, the order decision
   * evidence indexes into); null where the link to the stored answer is missing. The verify
   * blocks are runs of its "check" answers. Absent: the stored order is unknown, so a claim
   * resting on a wrong answer cannot be placed in a block (FD-0081: never assumed).
   */
  asked?: readonly (ClaimAnswer | null)[];
  /**
   * OQ333 (FD-0082): each stored decision's moment, from a replay of the journey checked against
   * its stored decisions (chronology.ts `decisionMoments`). The engine standard always gives it.
   * Not ok: the journey is legacy-ambiguous, reported as a finding (never a pass), and the day
   * window below is used for the rest. Absent (control cases written before OQ333 only): the
   * day window, whose same-day ties are findings too.
   */
  chronology?: Chronology;
};

/** "Can do it alone" (the verify standard's decision). */
export const CONFIRMED = "independent_confirmed";

/** Stored order of two answers: by `at`, then id, so the same record always sorts the same. */
const byTime = (a: ClaimAnswer, b: ClaimAnswer) => a.at - b.at || (a.id < b.id ? -1 : 1);

/**
 * The problems with every "can do it alone" claim of one journey on the target skill, judged by
 * the approved verify standard (rules.ts `verify`; policy.ts's check blocks; sitting-rules.ts
 * `chooseWithReuse`: a check question is never a repeat):
 *
 * - the journey is for one named mix-up (basis "misconception"), so the claim is
 *   misconception-specific, never a whole-skill one (the parent side is `parentClaimProblems`);
 * - the decision is independent-only, and every evidence index links to a stored answer;
 * - every linked answer is on the target skill, unhelped, from a verify block ("check"), and right,
 *   except on the one approved slip-then-clean path (`slipThenCleanProblems`, FD-0081), where the
 *   wrong answer stays wrong and earns no credit;
 * - the evidence is prior: with the journey's chronology (OQ333), every evidence answer is below
 *   the decision's answers-seen mark (at or beyond it: future evidence); without it, no answer
 *   from a later day than the decision;
 * - it is the current verify episode's own: with the chronology, answered after the journey's
 *   previous decision; without it, after every answer that decision rests on and on or after its
 *   day; and never an answer an earlier decision already used;
 * - it is fresh: no evidence question was met before, anywhere in the child's record
 *   (`exposures`), and none repeats within the block;
 * - the block is at least `verify.firstBlock` fresh items, over at least `verify.minDays`
 *   days and `verify.minForms` known forms (a missing form never counts as a form), with a story
 *   (application) question right;
 * - it is discriminating: no evidence answer shows the mix-up, and at least one evidence
 *   question answered right could have shown it (a right answer to a question that cannot show the mix-up is
 *   no evidence about it; the absence of a mix-up code alone is never proof of clearance);
 * - nothing contradicts it before the decision: no unhelped answer on the target skill shows the
 *   mix-up from the first evidence answer up to the decision. With the chronology (OQ333), each
 *   such answer is placed by `orderOf`: before the decision blocks the claim (also an answer
 *   after the last evidence answer that the verify block never examined, open question 334);
 *   after it is not retroactive (the whole-skill and parent checks still read it); no order (a
 *   tie) is an explicit ambiguous finding, never a pass. Without the chronology: an answer on the
 *   decision day after the last evidence answer is reported as an ambiguous tie, and a later
 *   day's recurrence is not retroactive.
 */
export function claimProblems(
  j: ClaimJourney,
  targetAnswers: readonly ClaimAnswer[],
  /** Every answer the child gave, on any skill: what a fresh question must not repeat. */
  exposures: readonly ClaimAnswer[],
  verify = ENGINE_RULES.verify,
): string[] {
  const problems: string[] = [];
  for (const [i, d] of j.decisions.entries()) {
    if (d.kind !== CONFIRMED) continue;
    const where = `${j.skill} (${j.mixUp ?? "no mix-up"}) day ${d.day}`;
    if (j.basis !== "misconception" || j.mixUp === null) {
      problems.push(`${where}: a claim without a named mix-up is a whole-skill claim`);
      continue;
    }
    // OQ333: the decision's moment, or why the journey is legacy-ambiguous.
    const order = j.chronology;
    const legacy = !order
      ? null
      : !order.ok
        ? order.why
        : order.moments.length !== j.decisions.length
          ? `${order.moments.length} moment(s) for ${j.decisions.length} stored decision(s)`
          : order.moments.some((x, k) => x.kind !== j.decisions[k].kind)
            ? "a moment's kind differs from its stored decision's"
            : null;
    if (legacy)
      problems.push(
        `${where}: the journey's order is legacy-ambiguous (${legacy}): no stored order against the decision, never a pass`,
      );
    const moments = order?.ok && !legacy ? order.moments : null;
    const m = moments?.[i] ?? null;
    if (!d.independentOnly) problems.push(`${where}: not independent-only`);
    if (d.evidence.some((a) => a === null)) problems.push(`${where}: an evidence link is missing`);
    const ev = d.evidence.filter((a): a is ClaimAnswer => a !== null).sort(byTime);
    for (const a of ev) {
      if (a.skill !== j.skill) problems.push(`${where}: evidence on ${a.skill}, not ${j.skill}`);
      if (a.helped) problems.push(`${where}: a helped answer as evidence`);
      if (a.purpose !== "check") problems.push(`${where}: a ${a.purpose} answer as evidence`);
      if (a.mixUp === j.mixUp) problems.push(`${where}: evidence shows the mix-up`);
      if (m) {
        const k = m.journey.get(a.id)?.answer;
        if (k === undefined)
          problems.push(
            `${where}: an evidence answer is not one of the journey's answers (order unknown)`,
          );
        else if (k >= m.answersSeen)
          problems.push(
            `${where}: evidence answer ${k} at or beyond the answers-seen mark (${m.answersSeen}), after the decision (future evidence)`,
          );
      } else if (a.day > d.day)
        problems.push(`${where}: evidence from day ${a.day}, after the decision (future evidence)`);
    }

    // The current verify episode: after the journey's previous decision, and never reused.
    const prev = j.decisions[i - 1];
    if (prev) {
      const prevEv = prev.evidence.filter((a): a is ClaimAnswer => a !== null);
      const prevLast = prevEv.length ? Math.max(...prevEv.map((a) => a.at)) : -Infinity;
      const pm = moments?.[i - 1] ?? null;
      for (const a of ev)
        if (pm ? orderOf(a, pm) !== "after" : a.day < prev.day || a.at <= prevLast)
          problems.push(
            `${where}: evidence from day ${a.day}, before the previous decision (${prev.kind}, day ${prev.day}): not this verify episode's`,
          );
    }
    const usedBefore = new Set(
      j.decisions.slice(0, i).flatMap((x) => x.evidence.flatMap((a) => (a ? [a.id] : []))),
    );
    if (ev.some((a) => usedBefore.has(a.id)))
      problems.push(`${where}: evidence an earlier decision already used`);

    // A wrong answer: only the approved slip-then-clean path (FD-0081), never by count alone.
    if (ev.some((a) => !a.correct))
      for (const why of slipThenCleanProblems(j, ev, usedBefore, verify))
        problems.push(
          `${where}: a wrong answer as evidence, not the approved slip-then-clean path: ${why}`,
        );

    // Fresh: never met before anywhere in the child's record, and no repeat within the block.
    const items = new Set(ev.map((a) => a.item));
    if (items.size !== ev.length) problems.push(`${where}: a repeated item in the evidence`);
    const stale = new Set<string>();
    for (const a of ev) {
      const met = exposures.filter((x) => x.id !== a.id && x.item === a.item && x.at <= a.at);
      if (met.some((x) => x.at < a.at)) {
        stale.add(a.item);
        problems.push(
          `${where}: evidence item seen before (day ${met[0].day}), not fresh: ${a.item}`,
        );
      } else if (met.length) {
        stale.add(a.item);
        problems.push(`${where}: evidence item met at the same moment (ambiguous): ${a.item}`);
      }
    }
    const fresh = [...items].filter((x) => !stale.has(x)).length;
    if (fresh < verify.firstBlock)
      problems.push(`${where}: ${fresh} fresh items, fewer than ${verify.firstBlock}`);
    const days = new Set(ev.map((a) => a.day)).size;
    if (days < verify.minDays)
      problems.push(`${where}: ${days} day(s), fewer than ${verify.minDays}`);
    if (ev.some((a) => a.form === null))
      problems.push(`${where}: an evidence answer has no stored form (never a second form)`);
    const forms = new Set(ev.flatMap((a) => (a.form === null ? [] : [a.form]))).size;
    if (forms < verify.minForms)
      problems.push(`${where}: ${forms} form(s), fewer than ${verify.minForms}`);
    if (!ev.some((a) => a.category === "application" && a.correct))
      problems.push(`${where}: no story question right`);
    // Only a right answer is evidence about the mix-up: a wrong one never earns credit.
    if (!ev.some((a) => a.correct && a.couldShow.includes(j.mixUp!)))
      problems.push(`${where}: no evidence question could show the mix-up (not discriminating)`);

    // Nothing contradicts it before the decision (OQ333: placed by the decision's moment).
    if (ev.length && m) {
      const inOrder = [...ev].sort((x, y) => compareIn(x, y, m) || byTime(x, y));
      const first = inOrder[0];
      const last = inOrder.at(-1)!;
      for (const a of targetAnswers) {
        if (a.skill !== j.skill || a.helped || a.mixUp !== j.mixUp) continue;
        if (compareIn(a, first, m) < 0) continue; // before the evidence began
        const o = orderOf(a, m);
        if (o === "after") continue; // a recurrence after the claim: not retroactive
        if (o === "ambiguous")
          problems.push(
            `${where}: the mix-up was shown alone on day ${a.day} with no stored order against the decision (ambiguous tie)`,
          );
        else if (compareIn(a, last, m) <= 0)
          problems.push(
            `${where}: the mix-up was shown alone during the evidence, before the decision (day ${a.day})`,
          );
        else
          problems.push(
            `${where}: the mix-up was shown alone after the last evidence answer, before the decision (day ${a.day}): outside the evidence, never examined`,
          );
      }
    } else if (ev.length) {
      // No chronology: the day window (an answer later that day: an ambiguous tie).
      const from = ev[0].at;
      const last = ev.at(-1)!.at;
      for (const a of targetAnswers) {
        if (a.skill !== j.skill || a.helped || a.mixUp !== j.mixUp || a.at < from) continue;
        if (a.day < d.day || a.at <= last)
          problems.push(
            `${where}: the mix-up was shown alone during the evidence, before the decision (day ${a.day})`,
          );
        else if (a.day === d.day)
          problems.push(
            `${where}: the mix-up was shown alone on the decision day after the last evidence answer: no stored order against the decision (ambiguous tie)`,
          );
        // A later day: a recurrence after the claim, not retroactive (no problem here).
      }
    }
  }
  return problems;
}

/**
 * FD-0081 (open question 332): why a claim's evidence holding a wrong answer is NOT the one
 * approved route for it, the slip-then-clean extension of policy.ts `teachDaily` (v4.3, lines
 * 626 and 705-747; numbers from rules.ts `verify`, line 51). [] when it is that route.
 *
 * The policy: a block is a run of consecutive check answers, `need` long (first `firstBlock`,
 * lines 626, 715; then `growBy` more after each failed block, which restarts the block after the
 * last check answer, lines 743-746). A block with exactly one wrong answer,
 * no answer showing the journey's mix-up and the wrong answer not "not sure" is extended by
 * `extendBy` (lines 740-741); the extended block (`need + extendBy`, the same start, line 717) is
 * verified when its first `need` answers hold exactly that one wrong answer and every extension
 * answer is right (lines 724-727), no answer shows the mix-up and the spread holds (lines 719-723,
 * 728). Its evidence is that whole extended block (line 735), the wrong answer included. A failed
 * extension is never extended again (line 740: `extending === 0`).
 *
 * What the record shows, and what it is read from (never assumed):
 * - the block's order: the journey's own stored question order (`asked`), never answer times;
 *   no stored order, an evidence answer outside it, or a missing link inside the block is
 *   reported as unknown provenance;
 * - one block: the evidence is a run of the journey's check answers with none skipped (a
 *   skipped wrong answer would be a second wrong answer in the block);
 * - its size: `need + extendBy`, with `need` an approved block size (`firstBlock` plus whole
 *   `growBy` steps); anything else is not this path (an incomplete extension included);
 * - exactly one wrong answer, within the first `need`, unhelped, not "not sure", and no answer
 *   in the block showing the mix-up;
 * - a grown block (`need` above `firstBlock`): the episode (after every answer an earlier
 *   decision used) holds at least the check answers of the failed blocks before it. This is a
 *   necessary condition only: where the policy's teaching stretch began is not stored, so a
 *   grown block cut one answer short can look like a first block (a known limit).
 *
 * Days, forms and the story question are judged over the whole block, as the policy does (lines
 * 720-723; `claimProblems`); the discriminating check counts right answers only.
 *
 * No intent is read into the wrong answer: "slip" is the policy's name for the route, not a
 * claim about why the child got it wrong.
 */
function slipThenCleanProblems(
  j: ClaimJourney,
  ev: readonly ClaimAnswer[],
  usedBefore: ReadonlySet<string>,
  verify: typeof ENGINE_RULES.verify,
): string[] {
  if (!j.asked) return ["the journey's stored question order is missing (provenance unknown)"];
  const asked = j.asked;
  const pos = new Map<string, number>();
  for (const [k, a] of asked.entries()) if (a) pos.set(a.id, k);
  const at = ev.map((a) => pos.get(a.id));
  if (at.some((k) => k === undefined))
    return ["an evidence answer is not one of the journey's asked answers (provenance unknown)"];
  const isCheck = (a: ClaimAnswer | null) => a !== null && a.purpose === "check";
  if (ev.some((a) => !isCheck(a)))
    return ["an evidence answer is not one of the journey's check answers (provenance unknown)"];
  const first = Math.min(...(at as number[]));
  const last = Math.max(...(at as number[]));
  const span = asked.slice(first, last + 1);
  if (span.some((a) => a === null))
    return ["a missing answer link inside the block (provenance unknown)"];
  const ids = new Set(ev.map((a) => a.id));
  const skipped = span.filter((a) => isCheck(a) && !ids.has(a!.id)).length;
  if (skipped)
    return [
      `the evidence skips ${skipped} of the journey's check answer(s) inside it (not one block)`,
    ];
  const blk = [...ev].sort((a, b) => pos.get(a.id)! - pos.get(b.id)!);
  const need = blk.length - verify.extendBy;
  if (need < verify.firstBlock || (need - verify.firstBlock) % verify.growBy !== 0)
    return [
      `${blk.length} answers is not a block of ${verify.firstBlock} (or one grown by ${verify.growBy} after each failed block) plus an extension of ${verify.extendBy}`,
    ];
  const problems: string[] = [];
  const wrong = blk.filter((a) => !a.correct);
  if (wrong.length !== 1)
    problems.push(`${wrong.length} wrong answers in the block: an extension follows exactly one`);
  if (blk.slice(need).some((a) => !a.correct))
    problems.push(
      `a wrong answer in the extension (answers ${need + 1} to ${blk.length}): every extension answer must be right`,
    );
  if (blk.some((a) => a.mixUp === j.mixUp))
    problems.push("the block shows the mix-up: no extension");
  if (blk.slice(0, need).some((a) => !a.correct && a.notSure))
    problems.push('the wrong answer was "not sure": no extension');
  if (wrong.some((a) => a.helped)) problems.push("the wrong answer was helped: no extension");
  if (need > verify.firstBlock) {
    let before = 0;
    for (let s = verify.firstBlock; s < need; s += verify.growBy) before += s;
    const start =
      Math.max(
        -1,
        ...[...asked.entries()].flatMap(([k, a]) => (a && usedBefore.has(a.id) ? [k] : [])),
      ) + 1;
    const found = asked.slice(start, first).filter(isCheck).length;
    if (found < before)
      problems.push(
        `a grown block of ${need} needs ${before} earlier check answers in this episode, found ${found} (provenance unknown)`,
      );
  }
  return problems;
}

/**
 * The whole-skill side of a misconception-specific claim (open question 324): while an unhelped
 * target-skill answer still shows a DIFFERENT mix-up on or after the claim day, the skill's own
 * level never reaches "can do it alone" or "remembers it".
 *
 * Its limits (ChatGPT #51 comment 8041233068, item 2): the levels are undated, so any high level
 * in the history counts, and only competing answers on or after the claim day are read. It is
 * the guard for the record it is given (the standard gives it Lerato-B's), not a proof for every
 * child, and it reads no parent view: `parentClaimProblems` does.
 */
export function wholeSkillProblems(
  claims: readonly { mixUp: string; day: number }[],
  targetAnswers: readonly ClaimAnswer[],
  levels: readonly string[],
  o: RecurrenceOption = {},
): string[] {
  const high = levels.filter((v) => v === "can_do_alone" || v === "remembers_it");
  if (!high.length) return [];
  if (claims.some((c) => shownAloneSince(c.mixUp, c.day, targetAnswers).length))
    return [`the skill's level rose to ${high[0]} while another mix-up is still shown alone`];
  // The latest time it was shown alone settles an older sign (b51/came-back.ts, the same rule).
  const latest = (mixUp: string) =>
    Math.max(...claims.filter((c) => c.mixUp === mixUp).map((c) => c.day));
  return claims.some((c) => shownAloneSince(c.mixUp, latest(c.mixUp), targetAnswers, o).length)
    ? [`the skill's level is ${high[0]} while the claimed mix-up showed alone again`]
    : [];
}

/**
 * Question 341 (issue #91: for the new Brain only). `claimedToo`: the claimed mix-up shown alone
 * again AFTER the claim's day counts like another one. Not given: as released, for every version
 * before the joined line (v4.3's behaviour stays pinned in chronology.test.ts). With it, `claims`
 * holds every day the mix-up's skill was shown alone, later checks passed included.
 */
export type RecurrenceOption = { claimedToo?: boolean };

/** The mix-ups shown alone since a claim, each once: other ones from its day on; the claimed one,
 * with `claimedToo`, only on a later day (its own day is the chronology check's). */
export const shownAloneSince = (
  claimed: string | null,
  day: number,
  answers: readonly Pick<ClaimAnswer, "helped" | "mixUp" | "day">[],
  o: RecurrenceOption = {},
): string[] => [
  ...new Set(
    answers.flatMap((a) =>
      !a.helped &&
      a.mixUp !== null &&
      (a.mixUp !== claimed ? a.day >= day : !!o.claimedToo && a.day > day)
        ? [a.mixUp]
        : [],
    ),
  ),
];

/** One journey of the real parent projection (mobile-parent-insights.ts `journeys`), as read. */
export type ParentClaimJourney = {
  basis: string;
  mixUp: string | null;
  /** The projection's focus words (`journeyFocusWords` on the stored mix-up's parent words). */
  mixUpText: string;
  view: { status: string; next: string; timeline: readonly { text: string }[] };
};

/** The target skill as the real parent projection shows it, at the end of the record. */
export type ParentClaimView = {
  /** The projection's journeys on the target skill. */
  journeys: readonly ParentClaimJourney[];
  /** The Learning Brain's level for the target skill in the same projection (null: none). */
  level: string | null;
  /** Each mix-up's stored parent words and content status (the Misconception record). */
  words: ReadonlyMap<string, { parentText: string; status: string }>;
};

/** What `decisionWords` says to the parent for "can do it alone" (parent-words.ts). */
const ALONE_WORDS = /did this without help/;
/** Words a parent view never uses for a skill (parent-words.ts rules; FD-0067 point 8). */
const OVERCLAIM = /\bmaster(ed|s|y)?\b|\bindependent(ly)?\b/i;

/**
 * The parent side of a misconception-specific claim (open question 324; ChatGPT #51 comment
 * 8041233068, item 2), read from the REAL parent projection (parentLearningInsights: the stored
 * journeys, `journeyFocusWords` with the mix-up's stored parent words, `journeyForParent`, and the
 * Learning Brain level), never from the claim's own inputs:
 *
 * - the claim reaches the parent (its journey's timeline carries the "did this without help"
 *   words), so the witness is not vacuous;
 * - that journey names the specific difficulty in approved words: exactly the mix-up's stored
 *   parent words, with an approved content status, never the raw code, never empty and never
 *   the whole-skill "exact cause is not known yet" wording;
 * - while another mix-up is still shown alone (`stillShown`), nothing describes the whole skill
 *   as done alone: the skill's level is not "can do it alone" or "remembers it", no journey for
 *   the whole skill (skill gap) or for a mix-up still shown carries the "without help" claim;
 * - no line calls the skill mastered or independent;
 * - with no stored claim (`claimed` null: Lerato-B in some selection seeds), no journey carries
 *   the "without help" words at all, so the witness still reads the real view in every scenario.
 */
export function parentClaimProblems(
  p: ParentClaimView,
  /** The mix-up of the stored claim; null: the record holds no claim on the skill. */
  claimed: string | null,
  stillShown: readonly string[],
  /** Question 341 (joined line): what the parent's update says about it coming back, if anything. */
  o: RecurrenceOption & { back?: string | null } = {},
): string[] {
  const problems: string[] = [];
  const texts = (j: ParentClaimJourney) => [
    j.view.status,
    j.view.next,
    ...j.view.timeline.map((t) => t.text),
  ];
  for (const j of p.journeys)
    for (const t of [j.mixUpText, ...texts(j)])
      if (OVERCLAIM.test(t)) problems.push(`the parent reads an overclaim: "${t}"`);
  if (claimed === null) {
    // No stored claim: the parent never reads one, and the skill's level does not rise.
    for (const j of p.journeys)
      if (texts(j).some((t) => ALONE_WORDS.test(t)))
        problems.push(
          `the parent reads "without help" for ${j.mixUp ?? "the whole skill"} with no stored claim`,
        );
    if (stillShown.length && (p.level === "can_do_alone" || p.level === "remembers_it"))
      problems.push(
        `the parent reads the skill's level ${p.level} while ${stillShown.join(", ")} is still shown alone`,
      );
    return problems;
  }
  const mine = p.journeys.filter(
    (j) =>
      j.basis === "misconception" &&
      j.mixUp === claimed &&
      texts(j).some((t) => ALONE_WORDS.test(t)),
  );
  if (!mine.length) problems.push(`the parent view shows no "can do it alone" for ${claimed}`);
  const w = p.words.get(claimed);
  for (const j of mine) {
    if (!w) problems.push(`${claimed}: no stored parent words for the mix-up`);
    else {
      if (w.status !== "approved")
        problems.push(`${claimed}: the mix-up's parent words are ${w.status}, not approved`);
      if (j.mixUpText !== w.parentText)
        problems.push(`${claimed}: the parent reads "${j.mixUpText}", not the mix-up's words`);
    }
    if (j.mixUpText.trim() === "" || j.mixUpText === claimed)
      problems.push(`${claimed}: the parent reads the raw code, not words`);
    if (/exact cause is not known yet/.test(j.mixUpText))
      problems.push(`${claimed}: the parent reads whole-skill words, not the difficulty`);
  }
  if (o.claimedToo && stillShown.includes(claimed)) {
    if (p.level === "can_do_alone" || p.level === "remembers_it")
      problems.push(`the parent reads the skill's level ${p.level} after ${claimed} showed again`);
    if (!o.back) problems.push(`${claimed} showed alone again and the parent is not told`);
  }
  const competing = stillShown.filter((c) => c !== claimed);
  if (competing.length) {
    if (p.level === "can_do_alone" || p.level === "remembers_it")
      problems.push(
        `the parent reads the skill's level ${p.level} while ${competing.join(", ")} is still shown alone`,
      );
    for (const j of p.journeys) {
      const whole = j.basis !== "misconception" || j.mixUp === null;
      if ((whole || competing.includes(j.mixUp!)) && texts(j).some((t) => ALONE_WORDS.test(t)))
        problems.push(
          `the parent reads "without help" for ${whole ? "the whole skill" : j.mixUp} while ${competing.join(", ")} is still shown alone`,
        );
    }
  }
  return problems;
}

// -------------------------------------------------------------------------------------------
// Memory checks: the approved schedule, episode by episode
// -------------------------------------------------------------------------------------------

/** One sitting of one journey, in stored order (started, then id). */
export type MemorySitting = {
  /** The sitting's own record id: two sittings on one day are two sittings. */
  id: string;
  day: number;
  laterCheck: boolean;
  scene: boolean;
  /** The sitting was finished (an unfinished one may still be under way, or abandoned). */
  completed: boolean;
};
/** One stored decision of the same journey, in stored order (`seq`; kinds with underscores). */
export type MemoryDecision = {
  kind: string;
  day: number;
  /** The sittings its evidence answers were given in (none for "insufficient recent evidence"). */
  sittings: readonly string[];
};

const ON_TIME = ["remembered", "alone_while_practising", "forgotten", "not_shown_while_practising"];
const LATE = ["late_check_passed", "late_check_failed"];
const PASSED = ["remembered", "alone_while_practising", "late_check_passed"];
const MISSED = "insufficient_recent_evidence";
const CHECK_KINDS = [...ON_TIME, ...LATE, MISSED];

/** What the memory check found: its problems, and how much of the schedule it saw. */
export type MemoryResult = {
  problems: string[];
  /** Checks examined (on time or catch-up, decided or still open). */
  checks: number;
  /** Second checks decided (on time or catch-up). */
  seconds: number;
  /** First checks decided ON TIME (memory, not a catch-up): the on-time witness. */
  onTimeFirsts: number;
  /** Second checks decided ON TIME: the on-time witness. */
  onTimeSeconds: number;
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
 * `memoryCheck`, `checkVisit` and `remembers`), followed through one journey's record, sitting
 * by sitting (record ids, in order) and decision by decision (stored order):
 *
 * - each "can do it alone" (a milestone M) starts an episode; no check before the first one;
 * - the first check falls at the journey's first sitting on or after M + 7 (`afterDays`); a
 *   sitting before that is practice, never a check, and never moves the date;
 * - it is on time up to M + 7 + 7 (`firstWindowDays`). Later, it is first recorded as
 *   "insufficient recent evidence", then decided as a catch-up (late_check_*) in the same
 *   sitting, never as memory;
 * - follow-up questions come at the journey's next sitting on a later day, within
 *   `followUpWithinDays`. Later than that is "insufficient recent evidence" and a catch-up;
 * - only a PASSED first check is followed by a second, at the first sitting on or after
 *   max(M + 21, first + 7), or first + 14 after a catch-up (`secondAfterDays`, `minGapDays`,
 *   `afterCatchUpDays`), on time up to M + 21 + 14 (`secondWindowDays`);
 * - after a failed check, or after the second check, no further check until a new milestone,
 *   which starts its own schedule; a new milestone while a check is still due is a stale
 *   schedule, and an episode never takes a decision stored after the next milestone;
 * - every memory-check sitting and every check decision belongs to exactly one due check: its
 *   own sitting, its follow-up sitting, or a sitting its decision's evidence was answered in
 *   (a check continued later the same day). Any other memory-check sitting, even on the same
 *   day, is an extra check;
 * - a check decision rests only on answers from its check's own sittings;
 * - a memory-check sitting never shows a scene.
 *
 * Attendance is the journey's own sittings: a child who stays away is checked at the first
 * sitting back (a catch-up if the window has passed). A check still undecided when the record
 * ends, or followed only by unfinished sittings, is not a problem; one followed by a FINISHED
 * later sitting with no decision was bypassed. No outcome is ever made up: an undecided check
 * counts as neither passed nor failed.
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
  const out: MemoryResult = {
    problems: [],
    checks: 0,
    seconds: 0,
    onTimeFirsts: 0,
    onTimeSeconds: 0,
    failed: 0,
  };
  const bad = (s: string) => out.problems.push(s);
  for (const s of sittings)
    if (s.laterCheck && s.scene) bad(`day ${s.day}: a scene in a memory check`);

  /** Milestones and check decisions, with their place in the stored order. */
  const milestones = [...decisions.entries()].filter(([, d]) => d.kind === CONFIRMED);
  const checks = [...decisions.entries()].filter(([, d]) => CHECK_KINDS.includes(d.kind));
  const used = new Set<string>();
  const consumed = new Set<number>();
  let k = 0;

  const oneCheck = (
    label: string,
    due: number,
    windowEnd: number,
    until: number,
    untilSeq: number,
  ): CheckEnd => {
    const si = sittings.findIndex((x) => x.day >= due);
    const s = sittings[si];
    if (!s) return { state: "open" };
    if (s.day >= until) return { state: "stale", day: until };
    if (!s.laterCheck) {
      bad(`${label}: due day ${due}, but the sitting on day ${s.day} is not a memory check`);
      return { state: "stop" };
    }
    out.checks++;
    used.add(s.id);
    let late = false;
    /** The check's current sitting (its own, then the follow-up). */
    let at = si;
    for (;;) {
      const day = sittings[at].day;
      const next = checks[k];
      if (!next || next[0] > untilSeq) {
        // Undecided. Valid while the record ends here (or only unfinished sittings follow);
        // a finished sitting on a LATER day means the due check was silently bypassed. A
        // same-day sitting in between is practice while the follow-up is pending (policy.ts
        // `memoryCheck`), never a bypass.
        const after = sittings
          .slice(at + 1)
          .find((x) => x.completed && !used.has(x.id) && x.day > sittings[at].day);
        if (!after) return next ? { state: "stale", day: until } : { state: "open" };
        bad(
          `${label}: undecided at the sitting on day ${day}, yet a later sitting (day ${after.day}) was finished: the due check was bypassed`,
        );
        return { state: "stop" };
      }
      const d = next[1];
      if (d.day < day) {
        bad(`${label}: ${d.kind} on day ${d.day}, before the check's sitting on day ${day}`);
        return { state: "stop" };
      }
      if (d.day !== day) {
        // The follow-up questions: the journey's next sitting on a later day.
        const fi = sittings.findIndex((x, i) => i > at && x.day > day);
        const f = sittings[fi];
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
        used.add(f.id);
        at = fi;
      } else if (d.kind === MISSED && !(at === si && s.day > windowEnd && !late))
        bad(`${label}: "insufficient recent evidence" on day ${d.day} without a missed window`);
      // Its evidence comes from this check's own sittings: its sitting, its follow-up, or a
      // memory-check sitting later on one of those days (the same check, continued).
      const own = new Set([s.day, sittings[at].day]);
      // A check decision always rests on answers: none resolved means a broken link, and the
      // sitting check below would be vacuous.
      if (d.kind !== MISSED && !d.sittings.length)
        bad(
          `${label}: ${d.kind} on day ${d.day} rests on no resolved sitting (an evidence link is missing)`,
        );
      for (const id of d.sittings) {
        const i = sittings.findIndex((x) => x.id === id);
        const x = sittings[i];
        if (!x || i < si || !x.laterCheck || !own.has(x.day))
          bad(
            `${label}: ${d.kind} on day ${d.day} rests on answers from another sitting${x ? ` (day ${x.day})` : ""}`,
          );
        else used.add(id);
      }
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

  for (const [n, [seq, m]] of milestones.entries()) {
    const M = m.day;
    const following = milestones[n + 1];
    const next = following?.[1].day ?? Infinity;
    const nextSeq = following?.[0] ?? Infinity;
    while (k < checks.length && checks[k][0] < seq) k++; // left unconsumed: reported below
    const label = `episode from day ${M}`;
    const firstDue = M + L.afterDays;
    let end = oneCheck(
      `${label}, first check`,
      firstDue,
      firstDue + P.firstWindowDays,
      next,
      nextSeq,
    );
    if ((end.state === "passed" || end.state === "failed") && !end.late) out.onTimeFirsts++;
    if (end.state === "passed") {
      const secondDue = Math.max(
        M + P.secondAfterDays,
        end.day + (end.late ? P.afterCatchUpDays : P.minGapDays),
      );
      const windowEnd = M + P.secondAfterDays + P.secondWindowDays;
      const second = oneCheck(`${label}, second check`, secondDue, windowEnd, next, nextSeq);
      if (second.state === "passed" || second.state === "failed") {
        out.seconds++;
        if (!second.late) out.onTimeSeconds++;
      }
      if (second.state !== "passed") end = second;
      else end = { state: "passed", day: second.day, late: second.late };
    }
    if (end.state === "failed") out.failed++;
    if (end.state === "stale" || (end.state === "open" && next !== Infinity))
      bad(`${label}: a new "can do it alone" on day ${next} while a memory check was still due`);
  }

  // Every memory-check sitting and check decision belongs to a due check.
  for (const s of sittings)
    if (s.laterCheck && !used.has(s.id)) {
      const M = milestones
        .map(([, m]) => m.day)
        .filter((m) => m < s.day)
        .at(-1);
      bad(
        M === undefined
          ? `day ${s.day}: a memory check before any "can do it alone"`
          : s.day < M + L.afterDays
            ? `day ${s.day}: a memory check before it was due (day ${M + L.afterDays})`
            : `day ${s.day}: a memory check with none due`,
      );
    }
  for (const [i, [, d]] of checks.entries())
    if (!consumed.has(i)) bad(`day ${d.day}: ${d.kind} with no check due`);
  return out;
}
