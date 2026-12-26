/**
 * Facts for My Progress about what the child DID in the last seven days (second walk of 26 December
 * 2026: after three full rounds the page said only "We don't know yet"). It reads stored rows and
 * concludes nothing: which topics were practised, that the child tried again after a mistake, that
 * a lesson was opened. Right or wrong is never read here, so no line can say how it went.
 */
import { namesForParent } from "@/curriculum/browse";
import type { Db } from "@/db/client";
import { whatIDidFor } from "@/i18n/what-i-did";
import { addDays, saDayStart, todayInSA } from "@/lib/calendar";

const DAYS = 7;
/** At most this many lines, and this many topic names in one line. */
const LINES = 3;
const NAMES = 3;

export async function whatIDid(
  db: Db,
  child: { id: string; language: string },
  topicName: (title: string) => string,
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<{ title: string; lines: string[] } | null> {
  const now = opts.now ?? new Date();
  const since = { gte: saDayStart(addDays(todayInSA(now), 1 - DAYS)) };
  const mine = { learnerProfileId: child.id };
  const [topics, tries, lesson, checkup] = await Promise.all([
    db.topic.findMany({
      where: {
        objectives: {
          some: {
            attempts: {
              some: {
                ...mine,
                answeredAt: since,
                practiceSession: { kind: { in: ["practice", "guided", "independent", "journey"] } },
              },
            },
          },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: { id: true, title: true },
    }),
    // A question tried once more or a new one after help; "Show me the answer" is not a try.
    db.helpTry.count({ where: { ...mine, answeredAt: since, gaveUp: false } }),
    lessonsOpened(db, child.id, since),
    db.practiceSession.count({ where: { ...mine, kind: "checkup", completedAt: since } }),
  ]);
  const w = whatIDidFor(child.language);
  // The topic's official name in the child's own language, as on every other page (third walk).
  const own = await namesForParent(
    db,
    topics.map((t) => t.id),
    { language: child.language, allowDraftContent: opts.allowDraftContent },
  );
  const names = [...new Set(topics.map((t) => topicName(own.topics.get(t.id) ?? t.title)))];
  const lines = [
    names.length > NAMES
      ? w.practisedMany(names.length)
      : names.length > 0
        ? w.practised(names)
        : null,
    tries > 0 ? w.triedAgain : null,
    lesson > 0 ? w.showMeHow : null,
    checkup > 0 ? w.checkup : null,
  ].filter((x) => x !== null);
  return lines.length > 0 ? { title: w.title, lines: lines.slice(0, LINES) } : null;
}

/**
 * On how many practice questions the child opened "Show me how", before or after the first answer.
 * Only questions with an answer are stored, so this is never more than what happened.
 */
export const lessonsOpened = (db: Db, learnerId: string, when: { gte?: Date; lt?: Date }) =>
  db.attempt.count({
    where: {
      learnerProfileId: learnerId,
      answeredAt: when,
      practiceSession: { kind: "practice" },
      OR: [{ exampleShown: true }, { helpTries: { some: { help: "example" } } }],
    },
  });
