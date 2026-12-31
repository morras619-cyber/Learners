/**
 * Which parts of its topics a test covers (founder, 31 December 2026, #176, step 5): the lines of
 * the school plan the parent ticked. A topic without ticked parts is the whole topic, as before.
 *
 * `inside` gives a view of the database (db/leave-out.ts) in which the other parts of those
 * topics are not there, so the existing planning and choosing code asks nothing outside them. It
 * never puts something else in their place: where the ticked parts have no questions, there are
 * none. Always the child's own test: another child's event has no parts here.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { leaveOut } from "@/db/leave-out";

/** The ticked parts of a child's own test: objective ids by topic. Empty: whole topics. */
export async function tickedParts(db: Db, learnerId: string, eventId: string) {
  const out = new Map<string, string[]>();
  if (!z.uuid().safeParse(eventId).success) return out;
  const rows = await db.calendarEventPart.findMany({
    where: { eventId, eventTopic: { event: { learnerProfileId: learnerId } } },
    select: { topicId: true, objectiveId: true },
  });
  for (const r of rows) out.set(r.topicId, [...(out.get(r.topicId) ?? []), r.objectiveId]);
  return out;
}

/** The other parts of the topics these parts belong to. */
export async function outsideParts(db: Db, parts: ReadonlyMap<string, readonly string[]>) {
  if (parts.size === 0) return [];
  const rows = await db.objective.findMany({
    where: { topicId: { in: [...parts.keys()] }, id: { notIn: [...parts.values()].flat() } },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

/** The database with only these parts of their topics in it. */
export const inside = async (db: Db, parts: ReadonlyMap<string, readonly string[]>): Promise<Db> =>
  leaveOut(db, { objectiveIds: await outsideParts(db, parts) });

/**
 * The child's own test on this topic and day of which only some parts are asked, if there is one:
 * where an invitation to "get ready for the test" leads, so it stays inside those parts too.
 */
export async function testWithParts(
  db: Db,
  learnerId: string,
  { topicId, testDay }: { topicId: string; testDay?: string },
) {
  if (!testDay) return null;
  const event = await db.calendarEvent.findFirst({
    where: {
      learnerProfileId: learnerId,
      date: new Date(`${testDay}T00:00:00Z`),
      topics: { some: { topicId, parts: { some: {} } } },
    },
    select: { id: true },
  });
  return event?.id ?? null;
}

/** The names of these parts as the school plan has them, in its order: never shortened or made up. */
export async function partNames(db: Db, ids: readonly string[], language: string) {
  if (ids.length === 0) return [];
  const rows = await db.objective.findMany({
    where: { id: { in: [...ids] } },
    orderBy: { sortOrder: "asc" },
    select: {
      topicId: true,
      concept: true,
      text: true,
      names: {
        where: { language: language.startsWith("af") ? "af" : "en" },
        select: { concept: true, text: true },
      },
    },
  });
  return rows.map((r) => ({ topicId: r.topicId, name: partName(r.names[0] ?? r) }));
}

/** One line of the plan: its heading and what it says, each once. */
export const partName = (o: { concept: string; text: string }) =>
  !o.concept || o.text.includes(o.concept) ? o.text : `${o.concept}: ${o.text}`;
