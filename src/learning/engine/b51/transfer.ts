/**
 * "v4.3-b51-transfer" (question 357): which of a journey's transfer kinds this child has already
 * met by this visit, in any sitting at all (another journey, a check-up, practice). Such a kind is not new, so
 * it can never be evidence that the child can use the idea in a new situation. Written with the
 * visit by the server (types.ts VisitFacts), so replay always rebuilds the same. The limit: a
 * child who stops part-way through the check and meets the kind elsewhere before finishing that
 * same sitting is not noticed (no new visit is written; open question 357).
 */
import type { Prisma } from "@/generated/prisma/client";
import type { VisitFacts } from "../types";

export async function metFormsOnVisit(
  db: Pick<Prisma.TransactionClient, "attempt">,
  learnerProfileId: string,
  transferForms: readonly string[],
): Promise<Pick<VisitFacts, "metForms">> {
  if (!transferForms.length) return {};
  const met = await db.attempt.findMany({
    where: { learnerProfileId, diagnosticItem: { generatorKey: { in: [...transferForms] } } },
    select: { diagnosticItem: { select: { generatorKey: true } } },
    distinct: ["diagnosticItemId"],
  });
  const forms = [...new Set(met.flatMap((a) => a.diagnosticItem?.generatorKey ?? []))].sort();
  return forms.length ? { metForms: forms } : {};
}

/** The same sittings without their transfer questions: that check asks a new kind of question
 * after "can do it alone" and its result changes no other decision (question 357). */
export const withoutTransfer = <
  A extends { questionIndex: number },
  S extends { plan: { items?: readonly { purpose?: string }[] }; attempts: A[] },
>(
  sittings: readonly S[],
): S[] =>
  sittings.map((s) => ({
    ...s,
    attempts: s.attempts.filter((a) => s.plan.items?.[a.questionIndex]?.purpose !== "transfer"),
  }));
