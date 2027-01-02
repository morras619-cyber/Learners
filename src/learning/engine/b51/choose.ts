/**
 * A-B51-3, gap G1: the next-intervention choice for the first Grade 6 fractions slice (spec
 * 0.9.1 rules 1-3, 0.9.2 point 4, 0.9.6; FD-0076 D1; FD-0078). Pure: no database, no config.
 *
 * Input: the recorded causes, the strategies that failed for this child and target (b51/
 * delivery.ts, key child + skill + focus + strategy), the strategies delivered in the target's
 * current chain, and the register strategies available with this content (b51/strategies.ts).
 * Output: one strategy, "not available" with the reason, or "gather evidence".
 *
 * Causes come only from existing rules. No new threshold, count or number:
 *   - repeated method: the same strategy was already repeated without progress (the engine's own
 *     record), so it is not given again now;
 *   - insufficient evidence: below RULES.some (5 answers, 2 days, 2 kinds; diagnosis/evidence.ts);
 *   - the gap starts earlier: the check-up's earlierVerdict (stored as `observed.earlier`); the
 *     earlier-skill lesson is in the register but not in "v4.3-b51", so it is recorded as an
 *     honest limitation ("not available"). It never removes an otherwise available journey:
 *     the approved v4.3 behaviour (A, then B) stands until an approved replacement exists
 *     (execution boundary; Q12: no skill-gap capability claimed without approved content), and
 *     the check-up's go-back route is unchanged
 *     (spec 0.9.7 B1: logged, no teaching recorded, no credit);
 *   - helped, not alone: right answers only with support, by src/learning/independence.ts
 *     (called, never changed);
 *   - no approved teaching: nothing in the register is available with this content.
 * G3 (language and representation hypotheses) is held: no cause or strategy here produces one.
 * "Not all methods need to be tried": the choice is from the cause and the evidence, never a count.
 */
import { RULES } from "@/diagnosis/evidence";
import { independence, type AnswerFacts } from "@/learning/independence";
import { REGISTER, kindOf, type Strategy } from "./strategies";

export type Cause =
  | { kind: "repeated-method"; strategy: Strategy }
  | { kind: "insufficient-evidence" }
  | { kind: "starts-earlier"; earlierSkill: string | null }
  | { kind: "helped-not-alone" }
  | { kind: "no-approved-teaching" };

/** Whether evidence meets RULES.some (sufficiency, never mastery: spec 0.9.7 B5 Q3). */
export const sufficient = (e: { answers: number; days: number; categories: number }): boolean =>
  e.answers >= RULES.some.answers &&
  e.days >= RULES.some.days &&
  e.categories >= RULES.some.categories;

/**
 * Right answers came only with support (independence.ts): at least one right answer, and none of
 * them the child's own unaided work. Supported success is never independent evidence (D4).
 */
export function helpedNotAlone(answers: readonly (AnswerFacts & { correct: boolean })[]): boolean {
  const right = answers.filter((a) => a.correct);
  return right.length > 0 && right.every((a) => !independence(a).independent);
}

export type CauseFacts = {
  /** The target's evidence counts (skillEvidence), or null when there is none. */
  evidence: { answers: number; days: number; categories: number } | null;
  /** The check-up's earlierVerdict on the target (`observed.earlier`), if any. */
  earlier: "starts_earlier" | "earlier_fine" | "unknown" | null;
  earlierSkill: string | null;
  /** The child's recent answers on the target, with their support facts. */
  answers: readonly (AnswerFacts & { correct: boolean })[];
  /** A strategy the engine's own record shows was repeated without progress, if any. */
  repeated: Strategy | null;
};

/** The causes the existing rules record for a target. */
export function causesOf(f: CauseFacts, available: readonly Strategy[]): Cause[] {
  const out: Cause[] = [];
  if (f.earlier === "starts_earlier")
    out.push({ kind: "starts-earlier", earlierSkill: f.earlierSkill });
  if (!f.evidence || !sufficient(f.evidence)) out.push({ kind: "insufficient-evidence" });
  if (helpedNotAlone(f.answers)) out.push({ kind: "helped-not-alone" });
  if (f.repeated) out.push({ kind: "repeated-method", strategy: f.repeated });
  if (!available.length) out.push({ kind: "no-approved-teaching" });
  return out;
}

export type NotAvailable =
  /** No register strategy has approved content for this child and target. */
  | "no-approved-teaching"
  /** Every available strategy failed for this target, or was just repeated without progress. */
  | "no-appropriate-strategy-remains";

/** An honest limitation recorded with any choice (never a reason to withhold one). */
export const EARLIER_LESSON_NOT_AVAILABLE = "earlier-skill lesson: not available in v4.3-b51";

type Picked =
  | { strategy: Strategy; excluded: Strategy[]; reasons: string[] }
  | { notAvailable: NotAvailable; excluded: Strategy[]; reasons: string[] }
  | { gather: true; reasons: string[] };

export type Choice = Picked & { limitations: string[] };

const ORDER = REGISTER.map((r) => r.kind);
const IN_SLICE = new Set(REGISTER.filter((r) => r.inSlice).map((r) => r.kind));
const inSlice = (s: Strategy) => {
  const k = kindOf(s);
  return k !== null && IN_SLICE.has(k);
};
const rank = (s: Strategy) => {
  const k = kindOf(s);
  return k ? ORDER.indexOf(k) : ORDER.length;
};

/**
 * The next intervention for a target. Precedence:
 *   1. the gap starts earlier: the earlier lesson is recorded as a limitation (not available in
 *      the slice), and the choice below goes on exactly as without it;
 *   2. insufficient evidence, or helped but not alone: gather (an independent reassessment);
 *      never a new strategy and never a request from thin or supported evidence;
 *   3. otherwise the first available strategy in register order that has not failed for this
 *      target and was not just repeated without progress, preferring one not yet delivered in
 *      the current chain; none: "not available".
 */
export function chooseNext(input: {
  causes: readonly Cause[];
  failed: readonly Strategy[];
  delivered: readonly Strategy[];
  available: readonly Strategy[];
}): Choice {
  const has = <K extends Cause["kind"]>(k: K) =>
    input.causes.find((c): c is Extract<Cause, { kind: K }> => c.kind === k);
  const earlier = has("starts-earlier");
  const limitations = earlier
    ? [`${EARLIER_LESSON_NOT_AVAILABLE}${earlier.earlierSkill ? ` (${earlier.earlierSkill})` : ""}`]
    : [];
  const choice = (c: Picked): Choice => ({ ...c, limitations });
  return choice(pickNext(input, has));
}

function pickNext(
  input: Parameters<typeof chooseNext>[0],
  has: <K extends Cause["kind"]>(k: K) => Extract<Cause, { kind: K }> | undefined,
): Picked {
  if (has("insufficient-evidence"))
    return {
      gather: true,
      reasons: ["the evidence does not yet meet RULES.some: we don't know yet"],
    };
  if (has("helped-not-alone"))
    return {
      gather: true,
      reasons: ["right answers came only with help: a check alone is needed before any change"],
    };
  // Only in-slice register strategies are ever chosen (never an invented one, never a G3
  // hypothesis, never the earlier lesson, which "v4.3-b51" does not have).
  const available = [...new Set(input.available.filter(inSlice))].sort((a, b) => rank(a) - rank(b));
  if (has("no-approved-teaching") || !available.length)
    return {
      notAvailable: "no-approved-teaching",
      excluded: [],
      reasons: ["no approved teaching is available for this target"],
    };
  const repeated = input.causes.flatMap((c) => (c.kind === "repeated-method" ? [c.strategy] : []));
  const excluded = available.filter((s) => input.failed.includes(s) || repeated.includes(s));
  const left = available.filter((s) => !excluded.includes(s));
  const fresh = left.find((s) => !input.delivered.includes(s));
  const pick = fresh ?? left[0];
  const why = (s: Strategy) =>
    input.failed.includes(s) ? `${s} failed for this target` : `${s} was repeated without progress`;
  if (!pick)
    return {
      notAvailable: "no-appropriate-strategy-remains",
      excluded,
      reasons: excluded.map(why),
    };
  return {
    strategy: pick,
    excluded,
    reasons: [
      ...excluded.map(why),
      fresh ? `${pick} not yet delivered for this target` : `${pick} delivered before, not failed`,
    ],
  };
}
