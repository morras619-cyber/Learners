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
  /** "v4.3-b51-transfer" and the test-only joined line (question 357): the check with unfamiliar questions. */
  transfer?: ReteachRules["transfer"];
  /** "v4.3-b51-kind" and the test-only joined line (question 452; PROPOSED): one kind of question wrong again and again. */
  repeatedKind?: RepeatedKindRules;
  /** "v4.3-b51-joined" only (questions 334 and 339; approved for the new Brain, issue #91): "can
   * do it alone" looks at every check answer since the current block began, and only right
   * answers show a second day or a second kind of question. No number. */
  wholeDay?: true;
  /** "v4.3-b51-sooner" only (issue #168): practice that stays unsuccessful after a missed memory
   * check is followed by teaching, not by more of the same practice. No number. */
  soonerHelp?: true;
};

/** The numbers of the repeated-kind rule (b51/repeated-kind.ts). */
export type RepeatedKindRules = {
  /** A kind missed on this many different days is asked again before "can do it alone". */
  missedDays: number;
  /** How many new questions of that kind, alone, must be right since it was last missed. */
  askAgain: number;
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

/**
 * PROPOSED NUMBERS, NOT APPROVED (question 452): for the founder and a teacher to judge. They are
 * used only by "v4.3-b51-kind", which nothing uses unless B51_REPEATED_KIND is switched on.
 */
export const PROPOSED_REPEATED_KIND: RepeatedKindRules = { missedDays: 2, askAgain: 1 };

/**
 * Question 452 (prepared and tested switched off; founder, 26 December 2026): the slice's rules
 * plus the repeated-kind rule, and nothing else. Its own label, so every other journey replays
 * exactly as before. New journeys use it only with B51_SLICE1 and B51_REPEATED_KIND on (both off by
 * default, both refused in production). Without the transfer check: the two were not tested together.
 */
export const ENGINE_RULES_V43_B51_KIND: EngineRulesB51 = {
  ...ENGINE_RULES_V43_B51,
  version: "v4.3-b51-kind",
  repeatedKind: PROPOSED_REPEATED_KIND,
};

/** The one consolidated line's label (its rules: joined.ts). */
export const JOINED_VERSION = "v4.3-b51-joined";

/** Every rules version built on the slice that a stored journey can have (a stored journey keeps
 * the one it started with). rules.test.ts holds this list to the packs' own. */
export const B51_VERSIONS: readonly string[] = [
  ENGINE_RULES_V43_B51.version,
  ENGINE_RULES_V43_B51_TRANSFER.version,
  ENGINE_RULES_V43_B51_KIND.version,
  JOINED_VERSION,
];

/** The transfer check of a rules version (v4.4 and later, or the slice's next step), or null. */
export const transferOf = (R: EngineRules): ReteachRules["transfer"] | null =>
  R.reteach?.transfer ?? (R as Partial<EngineRulesB51>).transfer ?? null;

/** The slice's flags of a rules version ("v4.3-b51"), or null for every other version. */
export const b51Of = (R: EngineRules): B51Rules | null =>
  (R as Partial<EngineRulesB51>).b51 ?? null;

/** Whether "can do it alone" reads the whole decision day (questions 334, 339). */
export const wholeDayOf = (R: EngineRules): boolean =>
  (R as Partial<EngineRulesB51>).wholeDay === true;

/** Whether practice that stays unsuccessful after a missed memory check leads to teaching (#168). */
export const soonerHelpOf = (R: EngineRules): boolean =>
  (R as Partial<EngineRulesB51>).soonerHelp === true;

/** The repeated-kind rule of a rules version, or null if it has none. */
export const repeatedKindOf = (R: EngineRules): RepeatedKindRules | null =>
  (R as Partial<EngineRulesB51>).repeatedKind ?? null;
