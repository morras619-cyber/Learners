/**
 * "The same mix-up came back": ONE rule, for the parent's topic page (dashboard/parent-parts.ts), the
 * evening help note (exams/help-tonight.ts) and the planner (learning/planner/difficulty.ts). The
 * child's own work on new questions, among the latest answers (RECENT_WINDOW), at least MIX_UP_MIN
 * times, in WEAK.minSessions different rounds. Every number is an existing one; nothing is stored.
 *
 * The planner first relabels some right answers as "after teaching" (on a part where nothing went
 * wrong, or in a round that opened with a lesson), so its latest ten can be other answers than the
 * page's and the note's: open question 617.
 */
import type { Db } from "@/db/client";
import { RECENT_WINDOW, WEAK } from "@/practice/mastery";
import type { EvidenceAnswer } from "./child";
import { isOwn } from "./classes";

/** A mix-up is mentioned only after the child made it this many times. */
export const MIX_UP_MIN = 2;

/** `answers`: one topic's practice answers with a usable mark, oldest first. */
export function mixUpsThatCameBack(
  answers: readonly EvidenceAnswer[],
  codeOf: (a: EvidenceAnswer) => string | null | undefined,
): { code: string; answers: EvidenceAnswer[] }[] {
  const wrong = answers
    .filter((a) => isOwn(a.how))
    .slice(-RECENT_WINDOW)
    // Not where the question, or only the mix-up it named, was wrong (corrections.ts).
    .filter((a) => !a.correct && !a.mixUpOut);
  return [...Map.groupBy(wrong, codeOf)].flatMap(([code, same]) =>
    code &&
    same.length >= MIX_UP_MIN &&
    new Set(same.map((a) => a.session)).size >= WEAK.minSessions
      ? [{ code, answers: same }]
      : [],
  );
}

type Said = { en: string; af: string };

/**
 * Per topic, the words of each mix-up that came back: the question bank's own, and nothing where it
 * has none. The page and the note both ask here, so that they can never tell a parent two things.
 * Call after the family check.
 */
export async function mixUpsSaid(
  db: Db,
  childId: string,
  evidence: readonly EvidenceAnswer[],
  topicIds: readonly string[],
  language: keyof Said,
): Promise<Map<string, { text: string; times: number }[]>> {
  const practised = evidence.filter((a) => a.kind === "practice" && a.correct !== null);
  const named = new Map(
    (
      await db.attempt.findMany({
        where: {
          learnerProfileId: childId,
          isCorrect: false,
          misconceptionCode: { not: null },
          practiceSession: { kind: "practice" },
          objective: { topicId: { in: [...topicIds] } },
        },
        select: { id: true, misconceptionCode: true, questionId: true },
      })
    ).map((a) => [a.id, a]),
  );
  const found = topicIds.map((topicId) => ({
    topicId,
    back: mixUpsThatCameBack(
      practised.filter((a) => a.topicId === topicId),
      (a) => named.get(a.id)?.misconceptionCode,
    ).map((m) => ({ ...m, questionId: named.get(m.answers[0].id)!.questionId })),
  }));
  const asked = found.flatMap((f) => f.back.flatMap((m) => m.questionId ?? []));
  const contents = new Map(
    asked.length === 0
      ? []
      : (
          await db.question.findMany({
            where: { id: { in: asked } },
            select: { id: true, content: true },
          })
        ).map((q) => [q.id, q.content as { mixUpText?: Record<string, Said> } | null]),
  );
  return new Map(
    found.map(({ topicId, back }) => [
      topicId,
      back.flatMap(({ code, answers, questionId }) => {
        const text = questionId && contents.get(questionId)?.mixUpText?.[code]?.[language];
        return text ? [{ text, times: answers.length }] : [];
      }),
    ]),
  );
}
