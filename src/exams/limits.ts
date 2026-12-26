/** The approved sizes of a practice test, in one place (Stages 31d, 46 and 47). */

/** The most questions in one practice test (LE4: unchanged until separately approved). */
export const TEST_LENGTH = 20;
/**
 * Stage 47: the short "Where are we?" check when a test is added: tap questions and sums only
 * (no written answers, no clock, no score shown to the child), shared evenly over the topics.
 */
export const CHECK_LENGTH = { foundation: 6, other: 10 } as const;
/** At most this many answers in one test wait for the parent to check (Stage 46). */
export const MAX_PARENT_CHECKS = 8;
