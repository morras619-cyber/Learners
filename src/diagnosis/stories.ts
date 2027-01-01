/**
 * Skills whose word problems are read apart (founder, FD-0126). A child who compares decimals well
 * may still find them hard in a story, and a child who cannot compare must not read as "the stories
 * are the hurdle". So the skill is judged by the questions without a story, and the stories are a
 * conclusion of their own: a hurdle, or not known. Never why, and never "can use it in a story".
 *
 * No rule or number of its own: both are evidence.ts, asked about different answers. Pure.
 */
import {
  skillEvidence,
  wordProblemFinding,
  type EvidenceAttempt,
  type WordProblemFinding,
} from "./evidence";

/** Another skill joins by its code here. Never a fraction skill (stories.test.ts). */
export const READ_APART: readonly string[] = ["DEC6-COMPARE"];

/** Is this a story whose mark says nothing about the skill itself? */
export const storyApart = (a: { skillCode: string | null | undefined; category: string | null }) =>
  a.category === "application" && !!a.skillCode && READ_APART.includes(a.skillCode);

export const withoutStories = <A extends Pick<EvidenceAttempt, "skillCode" | "category">>(
  attempts: readonly A[],
): A[] => attempts.filter((a) => !storyApart(a));

/** Right answers a stored score counted that say nothing about the skill (for a Prisma query). */
export const RIGHT_STORIES = {
  isCorrect: true,
  category: "application" as const,
  skill: { code: { in: [...READ_APART] } },
};

/** `apart`: the skills on the list that go well, but are harder in a story. Absent: not known. */
export type StoryReading = WordProblemFinding & { apart?: string[] };

/** The word problems of one topic, from the child's own answers. */
export function storyReading(attempts: readonly EvidenceAttempt[]): StoryReading {
  const apart = READ_APART.filter((code) => {
    const mine = attempts.filter((a) => a.skillCode === code);
    return (
      wordProblemFinding(mine).flagged && skillEvidence(withoutStories(mine)).state === "strong"
    );
  });
  return {
    ...wordProblemFinding(attempts.filter((a) => !READ_APART.includes(a.skillCode))),
    ...(apart.length > 0 && { apart }),
  };
}
