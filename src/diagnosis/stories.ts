/**
 * Skills whose word problems are read apart (founder, FD-0126). A child who compares decimals well
 * may still find them hard in a story, and a child who cannot compare must not read as "the stories
 * are the hurdle". So the skill is judged by the questions without a story, and the stories are a
 * conclusion of their own: a hurdle, or not known. Never why, and never "can use it in a story".
 *
 * No rule or number of its own: both are evidence.ts, asked about different answers. Pure.
 */
import {
  RULES,
  skillEvidence,
  wordProblemFinding,
  type EvidenceAttempt,
  type WordProblemFinding,
} from "./evidence";

/** Another skill joins by its code here. Never a fraction skill (stories.test.ts). */
export const READ_APART: readonly string[] = ["DEC6-COMPARE"];

/**
 * Questions of those skills that only read a number (which digit, how many hundredths). A child who
 * compares nothing gets them right, so they never take the place of a story that waits.
 */
export const ONLY_READS: readonly string[] = ["dec-hundredths", "dec-digit-place"];

/** Is this a story whose mark says nothing about the skill itself? */
export const storyApart = (a: { skillCode: string | null | undefined; category: string | null }) =>
  a.category === "application" && !!a.skillCode && READ_APART.includes(a.skillCode);

export const withoutStories = <A extends Pick<EvidenceAttempt, "skillCode" | "category">>(
  attempts: readonly A[],
): A[] => attempts.filter((a) => !storyApart(a));

/**
 * Do the stories of this skill wait? A check-up opens without them until the skill itself goes well,
 * or what it is judged by would come in more slowly, and so would the teaching (FD-0126). They wait
 * again as soon as the newest answer without a story is not right: a child who slips is asked about
 * the skill first, so that "goes well" is not said for longer than it is true. The price: meanwhile
 * a check-up says nothing about stories. Teaching still asks one.
 * `own`: the child's own work on a skill of the list, oldest first.
 */
export function storiesWait(own: readonly EvidenceAttempt[]) {
  const plain = withoutStories(own);
  return skillEvidence(plain).state !== "strong" || !plain.at(-1)?.correct;
}

/** Right answers a stored score counted that say nothing about the skill (for a Prisma query). */
export const RIGHT_STORIES = {
  isCorrect: true,
  category: "application" as const,
  skill: { code: { in: [...READ_APART] } },
};

/** `apart`: the skills on the list that go well, but are harder in a story. Absent: not known. */
export type StoryReading = WordProblemFinding & {
  apart?: string[];
  /** Skills that go well, with no story answered yet, or one wrong where the rule cannot say yet. */
  notYet?: string[];
};

/** The word problems of one topic, from the child's own answers. */
export function storyReading(attempts: readonly EvidenceAttempt[]): StoryReading {
  const r = RULES.wordProblems;
  const apart: string[] = [];
  const notYet: string[] = [];
  for (const code of READ_APART) {
    const mine = attempts.filter((a) => a.skillCode === code);
    if (skillEvidence(withoutStories(mine)).state !== "strong") continue;
    const { flagged, application: app } = wordProblemFinding(mine);
    // Enough stories, and not under the rule's own line: then it does say that they are no hurdle.
    const noHurdle =
      app.answers >= r.answers && app.days >= r.days && app.right / app.answers >= r.below;
    if (flagged) apart.push(code);
    else if (app.answers === 0 || (app.right < app.answers && !noHurdle)) notYet.push(code);
  }
  return {
    ...wordProblemFinding(attempts.filter((a) => !READ_APART.includes(a.skillCode))),
    ...(apart.length > 0 && { apart }),
    ...(notYet.length > 0 && { notYet }),
  };
}
