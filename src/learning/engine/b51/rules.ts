/**
 * A-B51-3: the rules version "v4.3-b51", the first Grade 6 fractions slice of issue #51
 * (revision 6.3; founder decisions D1-D6, FD-0076; open questions 325-330, FD-0078; spec 0.9.11
 * and 0.9.12). NOT APPROVED FOR REAL LEARNERS: new journeys use it only when config's
 * `b51Slice1` is on (off by default everywhere, refused in production until A-B51-5).
 *
 * Why a new version label and not a flag inside v4.3: a journey always replays with the rules it
 * started with (store.ts rulesOf, pack.ts ruleVersions). A flag inside v4.3 would change how
 * every existing v4.3 journey replays. A new label leaves that replay exactly as it is. (While the
 * switch is on, a request on a skill still closes its other open journeys, v4.3 ones too: D3.)
 *
 * Every v4.3 value is kept, unchanged (ENGINE_RULES in ../rules.ts, which this file never edits).
 * `b51` holds FLAGS ONLY: which approved behaviours of the slice are on. It holds no number: no
 * new threshold, count or window (FD-0070 point 5). Where a behaviour needs a number it uses an
 * existing one (RULES.some, RULES.change, RULES.verify, ENGINE_RULES.progress), named where used.
 */
import { ENGINE_RULES, ENGINE_RULES_V44, type EngineRules, type ReteachRules } from "../rules";

/** The approved behaviours of the first slice (spec 0.9.6), as switches. No numbers. */
export type B51Rules = {
  /** G1a: the versioned register of approved strategies (b51/strategies.ts). */
  strategyRegister: true;
  /** G6, D1: a strategy that failed for this child and target is not used again while the
   * difficulty is open. Key: child + skill + focus + strategy, never a journey id. */
  failedStrategyProtection: true;
  /** D2, D6: review checkpoints (start, day 12, window end, question 107), never deadlines. */
  reviewCheckpoints: true;
  /** D3: no whole-skill 14-day lock; failed-strategy protection and no stale resume instead. */
  noWholeSkillRest: true;
  /** G8, OQ328/OQ329: only participation (an answer on the objective, or a choice a scene asked
   * for) can establish delivery. Exposure (a lesson read, navigation, time) never does. */
  participationOnly: true;
  /** G7: the child's voluntary stop, with no side effects. */
  voluntaryStop: true;
  /** G5: the parent update (delivered apart from intended; no default "nothing to do"). */
  parentUpdate: true;
};

export type EngineRulesB51 = EngineRules & {
  b51: B51Rules;
  /** "v4.3-b51-transfer" only (question 357): the check with unfamiliar questions. */
  transfer?: ReteachRules["transfer"];
};

export const B51_SLICE1_RULES: B51Rules = {
  strategyRegister: true,
  failedStrategyProtection: true,
  reviewCheckpoints: true,
  noWholeSkillRest: true,
  participationOnly: true,
  voluntaryStop: true,
  parentUpdate: true,
};

/** v4.3 exactly, with the slice's flags and its own version label. */
export const ENGINE_RULES_V43_B51: EngineRulesB51 = {
  ...ENGINE_RULES,
  version: "v4.3-b51",
  b51: B51_SLICE1_RULES,
};

/**
 * The next step after the slice (founder, 25 December 2026, FD-0086; question 357): the same rules
 * plus the approved transfer check (decision 270), with v4.4's own numbers and nothing else of
 * v4.4. Its own label, so every journey of the reviewed slice replays exactly as before. New
 * journeys use it only with B51_SLICE1 and B51_TRANSFER on (both off by default, both refused in
 * production).
 */
export const ENGINE_RULES_V43_B51_TRANSFER: EngineRulesB51 = {
  ...ENGINE_RULES_V43_B51,
  version: "v4.3-b51-transfer",
  transfer: ENGINE_RULES_V44.reteach!.transfer,
};

/** Every rules version built on the slice (a stored journey keeps the one it started with). */
export const B51_VERSIONS: readonly string[] = [
  ENGINE_RULES_V43_B51.version,
  ENGINE_RULES_V43_B51_TRANSFER.version,
];

/** The transfer check of a rules version (v4.4 and later, or the slice's next step), or null. */
export const transferOf = (R: EngineRules): ReteachRules["transfer"] | null =>
  R.reteach?.transfer ?? (R as Partial<EngineRulesB51>).transfer ?? null;

/** The slice's flags of a rules version ("v4.3-b51"), or null for every other version. */
export const b51Of = (R: EngineRules): B51Rules | null =>
  (R as Partial<EngineRulesB51>).b51 ?? null;
