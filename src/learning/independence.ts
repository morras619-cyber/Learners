/**
 * ONE RULE: was an answer the child's own, unaided work ("independent"), or did they have
 * support ("supported")? Stage 49, founder decisions 2, 6 and 9.
 *
 * Every part of the app asks this function, never its own copy of the rule: everyday practice,
 * fractions practice, help tries, challenges, tests (and, from Stage 49b, the Learning Brain).
 *
 * - Only INDEPENDENT answers can show that a child "can do it alone", "remembers it" or "can
 *   use it". Supported answers are kept in the learning history (they show the child is
 *   learning) but never count towards those levels.
 * - This decides the ACADEMIC record only. Participation rewards (round XP, stars, missions)
 *   never depend on it: asking for help never costs a child a reward (src/practice/xp.ts, spec
 *   section 4.10). Academic achievement rewards (the weak-topic "improved" XP) follow the
 *   academic record, so only independent answers can earn them (founder decision 1, 18 Dec 2026).
 */

/** What support the child had before or during an answer. */
export type Support =
  /** Opened the question's hint before answering. */
  | "hint"
  /** Watched "Show me how" (a worked example of a similar question) before answering. */
  | "example"
  /** A try after help: the same question again ("again") or the twin after an explanation. */
  | "after_help"
  /** Tapped "Show me the answer". */
  | "shown"
  /** The activity itself gives help as you go (fractions "practise with hints"). */
  | "supported_activity"
  /** The child had already seen this exact question or its answer (worked out from Stage 49b). */
  | "familiar"
  /** An answer given after this idea was taught in the same session (Stage 49b-2). */
  | "after_teaching"
  /** Something the child SAID ("How did you work it out?"): a clue, never evidence (49b-2). */
  | "said";

export type AnswerFacts = {
  /** The first try at this question, or a try after help (help_tries). */
  attempt: "first" | "after_help";
  gaveUp?: boolean;
  hintBefore?: boolean;
  exampleBefore?: boolean;
  supportedActivity?: boolean;
  familiar?: boolean;
  afterTeaching?: boolean;
  /** A reason the child chose, not an answer: never independent, whatever else holds. */
  said?: boolean;
};

export type Independence = { independent: boolean; support: Support[] };

export function independence(f: AnswerFacts): Independence {
  const support: Support[] = [];
  if (f.attempt === "after_help") support.push("after_help");
  if (f.gaveUp) support.push("shown");
  if (f.hintBefore) support.push("hint");
  if (f.exampleBefore) support.push("example");
  if (f.supportedActivity) support.push("supported_activity");
  if (f.familiar) support.push("familiar");
  if (f.afterTeaching) support.push("after_teaching");
  if (f.said) support.push("said");
  return { independent: support.length === 0, support };
}

/**
 * The same rule as a database filter, for first answers (attempts) that are the child's own
 * work: no hint (Smart Teaching Board steps are stored as a hint) and no "Show me how" example.
 * Tries after help live in help_tries and are never attempts. Founder decision 1 (18 December
 * 2026): only these answers count towards mastery, "needs practice", "improved" and levels.
 */
export const independentAnswer = { hintShown: false, exampleShown: false } as const;
