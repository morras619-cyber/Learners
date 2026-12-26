/**
 * Founder decision 1 (18 December 2026): only the child's own answers count towards mastery,
 * "needs practice", "improved" and levels. This is the one independence rule of
 * src/learning/independence.ts (frozen, so it is not edited) written as a database filter, for
 * first answers (attempts): no hint (Smart Teaching Board steps are stored as a hint) and no
 * "Show me how" example. Tries after help live in help_tries and are never attempts.
 *
 * Participation rewards (round XP, stars, missions) never depend on it: asking for help never
 * costs a child a reward (src/practice/xp.ts). Academic achievement rewards (the weak-topic
 * "improved" XP) follow the academic record, so only independent answers can earn them.
 */
export const independentAnswer = { hintShown: false, exampleShown: false } as const;
