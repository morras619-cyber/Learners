/**
 * The one evidence reader (child.ts) takes it that a wrong answer in everyday practice was explained
 * at once, so what follows on the same work is "after teaching". In a round that carries the server's
 * mark "explained after the last answer" (practice/explained-at-end.ts) that did not happen. This
 * reads the mark beside that reader, and only takes back the explaining that was never given.
 *
 * child.ts itself is part of the seeded content's fingerprint; when that moves next, this belongs in
 * it, as one condition on the line "A wrong answer in a round is always explained".
 */
import type { EvidenceAnswer } from "./child";
import { isOwn } from "./classes";

type Read = Pick<
  EvidenceAnswer,
  "session" | "index" | "objectiveId" | "correct" | "how" | "unaided"
>;

/** `marked`: the rounds with the server's mark. Nothing in any other round changes. */
export function asNothingExplained<T extends Read>(
  answers: readonly T[],
  marked: ReadonlySet<string>,
): T[] {
  return answers.map((a) => {
    if (!marked.has(a.session) || a.how !== "after_teaching" || !a.unaided) return a;
    const before = answers
      .filter(
        (b) => b.session === a.session && b.index < a.index && b.objectiveId === a.objectiveId,
      )
      .sort((x, y) => x.index - y.index);
    // The first one on this work says whether there was teaching before the round. Real help inside
    // it stays help.
    return before[0] && isOwn(before[0].how) && before.every((b) => b.unaided)
      ? { ...a, how: before[0].how }
      : a;
  });
}
