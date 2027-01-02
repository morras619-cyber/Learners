/**
 * A-B51-3, gap G1a: the register of approved teaching strategies for the first Grade 6
 * fractions slice (spec 0.9.1; FD-0076 D1; FD-0078 OQ326). Pure: no database, no config.
 *
 * An intervention is identified by its approved substantive STRATEGY and that strategy's VERSION
 * ("explanation-A@1"), per target (skill + focus). Never by a scene id, a picture, a diagnosis
 * label, a journey id or a rules version: a new picture or a new journey with the same strategy
 * is the same intervention. A different intervention exists only where this register lists one.
 *
 * Slice 1 lists only the approved Grade 6 fractions content that exists today, each version 1:
 *   - explanation A: the skill's lesson, way 1 (lessonFor explanation 1), also when the
 *     engine's lesson is taught as the scene for the journey's mix-up;
 *   - explanation B: the skill's lesson, way 2 (lessonFor explanation 2);
 *   - "another way": the early-help scene. ONE strategy per target, whatever scene carries it
 *     (OQ326: the strategy, not the scene id);
 *   - the earlier-skill lesson (the v4.4 step back): in the register, but NOT AVAILABLE in
 *     "v4.3-b51", which has no step back. It is never invented.
 * Everything else is "not available".
 *
 * The check-up's own lesson (explanation 1 or 2, the same lessonFor content and lesson page) is
 * counted as journey explanation A or B (OQ326: read from the code, not teacher-verified).
 *
 * The identities agree with the A-B51-2 checks (src/learning/engine-regression/
 * b51-slice1-checks.ts), which are kept separate as an independent oracle
 * (strategies.agreement.test.ts).
 */

/** A strategy identity: `<id>@<version>`. */
export type Strategy = string;

export const STRATEGY_VERSION = 1;
export const EXPLANATION_A: Strategy = `explanation-A@${STRATEGY_VERSION}`;
export const EXPLANATION_B: Strategy = `explanation-B@${STRATEGY_VERSION}`;
export const ANOTHER_WAY: Strategy = `another-way@${STRATEGY_VERSION}`;
/** The earlier skill's lesson (the v4.4 step back), explanation 1 or 2 of that skill. */
export const earlierLesson = (skill: string, explanation: number): Strategy =>
  `earlier-lesson:${skill}:${explanation}@${STRATEGY_VERSION}`;

export type StrategyKind = "explanation-A" | "explanation-B" | "another-way" | "earlier-lesson";

export type RegisterEntry = {
  kind: StrategyKind;
  version: number;
  /** Plain words, for reports and the founder (never shown to a child or parent). */
  label: string;
  /** Whether "v4.3-b51" can deliver it at all (content approval is checked apart). */
  inSlice: boolean;
};

/** The slice-1 register (G1a), in the order the engine teaches them. */
export const REGISTER: readonly RegisterEntry[] = [
  { kind: "explanation-A", version: 1, label: "The skill's lesson, way 1", inSlice: true },
  { kind: "explanation-B", version: 1, label: "The skill's lesson, way 2", inSlice: true },
  {
    kind: "another-way",
    version: 1,
    label: "Another way: an early-help teaching scene (one per target)",
    inSlice: true,
  },
  {
    kind: "earlier-lesson",
    version: 1,
    label: "The earlier skill's lesson (a step back; not in v4.3-b51)",
    inSlice: false,
  },
];

/** The kind of a strategy identity, or null if the register does not list it. */
export function kindOf(s: Strategy): StrategyKind | null {
  if (s === EXPLANATION_A) return "explanation-A";
  if (s === EXPLANATION_B) return "explanation-B";
  if (s === ANOTHER_WAY) return "another-way";
  if (/^earlier-lesson:[^:@]+:[12]@1$/.test(s)) return "earlier-lesson";
  return null;
}

/** The strategy of the engine's lesson request (explanation A or B). */
export const strategyOfMethod = (method: "A" | "B"): Strategy =>
  method === "A" ? EXPLANATION_A : EXPLANATION_B;

/**
 * The strategy of a journey sitting's lesson, as the sitting's plan stores it: a v4.4 step back
 * is the earlier skill's lesson; otherwise explanation A or B.
 */
export function strategyOfLesson(
  lesson: { method: "A" | "B"; explanation: 1 | 2; stepBack?: true },
  stepBackSkill: string | null,
): Strategy {
  if (lesson.stepBack) return earlierLesson(stepBackSkill ?? "?", lesson.explanation);
  return strategyOfMethod(lesson.method);
}

/** The engine's step-back request (`n` 1 or 2) as a strategy (v4.4 only; not in the slice). */
export const strategyOfStepBack = (stepBackSkill: string | null, n: number): Strategy =>
  earlierLesson(stepBackSkill ?? "?", n >= 2 ? 2 : 1);

/**
 * OQ326: the check-up's own lesson (lessonFor explanation 1 or 2) is the same approved content
 * as journey explanation A or B, so it is the same strategy. Read from the code, for teacher
 * review: if the equivalence is ever not established, the identity is uncertain and must never
 * bypass protection (callers treat a failed A as blocking check-up explanation 1).
 */
export const strategyOfCheckupLesson = (explanation: 1 | 2): Strategy =>
  explanation === 1 ? EXPLANATION_A : EXPLANATION_B;

/**
 * The strategy a teaching scene carries: a "lesson" scene is explanation A taught as the scene
 * for the journey's mix-up; an "another-way" scene is the "another way" strategy, whatever scene
 * id it is.
 */
export const strategyOfScene = (why: "lesson" | "another-way"): Strategy =>
  why === "lesson" ? EXPLANATION_A : ANOTHER_WAY;

/**
 * What approved content exists for this child and target, as the server reads it (b51/history.ts
 * availableFor: lessonFor's approval filter, and scenes.ts's released scenes).
 */
export type ContentFacts = {
  /** lessonFor(…, 1) returns explanation 1. */
  lesson1: boolean;
  /** lessonFor(…, 2) returns explanation 2. */
  lesson2: boolean;
  /** scenes.ts offers a released "another way" scene for the skill and focus. */
  anotherScene: boolean;
};

/** Why a strategy is not available (logged; never a pass, never invented content). */
export type NotAvailableReason =
  "lesson-not-approved" | "scene-not-released" | "not-in-slice" | "not-in-register";

/** Each register strategy for a target, available or with the reason it is not. */
export function availability(
  facts: ContentFacts,
  earlierSkill: string | null,
): { strategy: Strategy; available: boolean; reason: NotAvailableReason | null }[] {
  const row = (strategy: Strategy, ok: boolean, reason: NotAvailableReason) => ({
    strategy,
    available: ok,
    reason: ok ? null : reason,
  });
  return [
    row(EXPLANATION_A, facts.lesson1, "lesson-not-approved"),
    row(EXPLANATION_B, facts.lesson2, "lesson-not-approved"),
    row(ANOTHER_WAY, facts.anotherScene, "scene-not-released"),
    // Not in "v4.3-b51" (no step back), whatever content exists.
    ...(earlierSkill ? [row(earlierLesson(earlierSkill, 1), false, "not-in-slice")] : []),
  ];
}

/** The strategies "v4.3-b51" may deliver for a target, in register order. */
export const availableStrategies = (facts: ContentFacts): Strategy[] =>
  availability(facts, null)
    .filter((a) => a.available)
    .map((a) => a.strategy);
