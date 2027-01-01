/**
 * One child's check-up answers on a topic, read once for everyone: the report (report.ts) and the
 * check-up that chooses its next questions (checkup.ts).
 */
import type { Db } from "@/db/client";
import { usable } from "@/evidence/corrections";
import type { AnswerUse } from "@/learning/brain";
import { answerUses } from "@/learning/fractions-brain";
import { questionCouldShow } from "./could-show";
import type { EvidenceAttempt } from "./evidence";
import { questionTraits } from "./question-traits";
import { EVIDENCE_KINDS } from "./topic-content";

/**
 * The check-up answers of one child and topic, each with how it may be used as evidence. The
 * classification is the Learning Brain's own (classifyAnswers, through answerUses), so this
 * report and the learning page read the same answers the same way (founder, 20 December 2026):
 * skill strength reads the child's own answers only; mix-ups also read WRONG answers given
 * straight after teaching, never right ones.
 *
 * An answer whose mark may not be used (#117, corrections.ts) is left out; where only the mix-up it
 * named was wrong, the mark stays and the answer speaks for or against no mix-up. A journey start
 * reads this too. Not covered: the stored score of "show what you learnt" (open question 574).
 */
export async function answersOnTopic(db: Db, learnerId: string, topicId: string, since?: Date) {
  const [rows, uses] = await Promise.all([
    db.attempt.findMany({
      where: {
        learnerProfileId: learnerId,
        skill: { topicId },
        ...(since ? { answeredAt: { gt: since } } : {}),
        practiceSession: { kind: { in: [...EVIDENCE_KINDS] } },
        // Answers owned by a teaching journey are that journey's evidence only (decision 2).
        skillJourneyId: null,
      },
      orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
      select: {
        isCorrect: true,
        notSure: true,
        misconceptionCode: true,
        category: true,
        laterRecheck: true,
        answeredAt: true,
        diagnosticItemId: true,
        skill: { select: { id: true, code: true } },
        diagnosticItem: { select: { generatorKey: true } },
        practiceSession: { select: { kind: true } },
        id: true,
        practiceSessionId: true,
        questionIndex: true,
        questionId: true,
        question: { select: { authoredKey: true } },
        shown: true,
      },
    }),
    answerUses(db, learnerId, topicId),
  ]);
  // The questions exactly as made (each session's plan), so each answer counts only for the
  // mix-ups its own question could show (could-show.ts).
  const plans = new Map(
    (
      await db.practiceSession.findMany({
        where: {
          learnerProfileId: learnerId,
          id: { in: [...new Set(rows.map((r) => r.practiceSessionId))] },
        },
        select: { id: true, plan: true },
      })
    ).map((s) => [s.id, s.plan]),
  );

  return rows.flatMap((r) => {
    const may = usable(r, r.question, r.skill!.code);
    if (!may.mark) return [];
    const key = r.diagnosticItem?.generatorKey ?? "";
    return {
      skillId: r.skill!.id,
      kind: r.practiceSession.kind,
      session: r.practiceSessionId,
      laterRecheck: r.laterRecheck,
      id: r.id,
      // An answer the Brain did not classify (no category) is never counted as her own work.
      use: uses.get(r.id) ?? ("supported" as AnswerUse),
      attempt: {
        skillCode: r.skill!.code,
        itemId: r.diagnosticItemId ?? "",
        category: r.category!,
        correct: r.isCorrect,
        notSure: r.notSure,
        misconception: may.mixUp ? r.misconceptionCode : null,
        couldShow: may.mixUp
          ? questionCouldShow(
              plans.get(r.practiceSessionId),
              r.questionIndex,
              key,
              (r.shown as { correctAnswer?: unknown } | null)?.correctAnswer,
            )
          : [],
        multipleChoice: questionTraits(key).multipleChoice,
        at: r.answeredAt,
      } satisfies EvidenceAttempt,
    };
  });
}

/** The child's own work on one skill, out of these answers: what its state is judged from. */
export const independentOn = (
  rows: Awaited<ReturnType<typeof answersOnTopic>>,
  skillCode: string,
): EvidenceAttempt[] =>
  rows
    .filter((r) => r.use === "independent" && r.attempt.skillCode === skillCode)
    .map((r) => r.attempt);
