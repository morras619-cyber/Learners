/**
 * What a practice round was about (LE1.06, LE2.13), for its end screen: the topics of the
 * questions this child answered in it, in the order they came. Read-only, and nothing about how
 * well: the score and the learning evidence are said elsewhere, by their own rules.
 */
import { topicTitles, type Options } from "@/curriculum/browse";
import type { Db } from "@/db/client";

export async function topicsWorkedOn(
  db: Db,
  learnerId: string,
  sessionId: string,
  opts: Options,
): Promise<{ id: string; title: string }[]> {
  const rows = await db.attempt.findMany({
    where: { practiceSessionId: sessionId, learnerProfileId: learnerId },
    orderBy: { questionIndex: "asc" },
    select: { objective: { select: { topicId: true } } },
  });
  const ids = [...new Set(rows.map((r) => r.objective.topicId))];
  const titles = await topicTitles(db, ids, opts);
  return ids.flatMap((id) => {
    const title = titles.get(id);
    return title ? [{ id, title }] : [];
  });
}
