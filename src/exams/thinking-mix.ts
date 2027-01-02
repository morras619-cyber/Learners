/** The draft thinking levels of the questions of one practice exam, for the parent (LE4.07). */
import type { Db } from "@/db/client";
import { readBlueprints } from "./blueprints";
import { thinkingLevel, thinkingMix } from "./thinking-levels";

export async function draftThinkingMix(
  db: Db,
  blueprintId: string | null,
  asked: readonly { questionId: string; marks: number }[],
) {
  const blueprint = readBlueprints().blueprints.find((b) => b.id === blueprintId) ?? null;
  if (!blueprint?.cognitiveLevels) return null;
  const rows = await db.question.findMany({
    where: { id: { in: [...new Set(asked.map((a) => a.questionId))] } },
    select: { id: true, type: true, templateKey: true, content: true },
  });
  const levels = new Map(rows.map((q) => [q.id, thinkingLevel(q, blueprint)]));
  return thinkingMix(
    asked.map((a) => ({ marks: a.marks, level: levels.get(a.questionId) ?? null })),
    blueprint,
  );
}
