/**
 * "v4.3-b51-transfer" (question 357): which of a journey's transfer kinds this child has already
 * met, in any sitting at all (another journey, a check-up, practice). Such a kind is not new, so
 * it can never be evidence that the child can use the idea in a new situation. Written with the
 * visit by the server (types.ts VisitFacts), so replay always rebuilds the same.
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
