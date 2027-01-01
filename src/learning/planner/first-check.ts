/**
 * After a topic's first check-up the child practises there before the next check-up leads, and the
 * home leads to at most one first check-up a day (founder, 31 December 2026; #143, open question
 * 469). Facts only, for the one planner (plan.ts). No evidence rule is touched: the Brain's own
 * answers decide what is known, a rest or hold keeps the topic quiet, and the child may still open
 * any check-up from its own topic page.
 */
import type { Db } from "@/db/client";
import { canPractiseNow } from "@/practice/after-checkup";
import { startOfSaDay } from "@/practice/xp";
import type { TutorStep } from "../tutor";
import type { FirstCheckFacts } from "./plan";

type Child = Parameters<typeof canPractiseNow>[1];
type Asked = { topicId: string; subjectCode: string; approved: boolean; step: TutorStep };

/** Only then: the Brain has nothing of its own to teach here, and no closer look planned. */
const practiceFits = (s: TutorStep) =>
  (s.kind === "rest" && s.why === "today") || (s.kind === "checkup" && s.why === "more_evidence");

export async function firstCheckFacts(
  db: Db,
  child: Child,
  asked: readonly Asked[],
  opts: { allowDraftContent: boolean; now: Date },
): Promise<FirstCheckFacts> {
  const firstLooks = asked
    .filter(({ step }) => step.kind === "checkup" && step.why === "discover")
    .map((a) => a.topicId);
  const checkups = await db.practiceSession.findMany({
    where: { learnerProfileId: child.id, kind: "checkup", completedAt: { not: null } },
    select: { topicId: true, completedAt: true },
    orderBy: { completedAt: "asc" },
  });
  const times = Map.groupBy(checkups, (c) => c.topicId);
  const today = startOfSaDay(opts.now);
  const firstLookToday = [...times.values()].some(([first]) => first.completedAt! >= today);

  // The Brain's own next look in a topic it has begun, once the child has practised there since the
  // last one: a round comes between two looks, never one check-up after the other.
  const wanted = asked.filter((a) => a.step.kind === "checkup" && a.step.why === "more_evidence");
  const rounds = await db.practiceSession.groupBy({
    by: ["topicId"],
    where: {
      ...{ learnerProfileId: child.id, kind: "practice", completedAt: { not: null } },
      topicId: { in: wanted.map((a) => a.topicId) },
    },
    _max: { startedAt: true },
  });
  const closerLooks = rounds
    .filter((r) => {
      const looked = times.get(r.topicId)?.at(-1)?.completedAt;
      return looked && r._max.startedAt && r._max.startedAt >= looked;
    })
    .map((r) => r.topicId);

  const last = checkups.at(-1);
  const topic = last && asked.find((a) => a.topicId === last.topicId);
  if (!topic || times.get(last.topicId)!.length > 1 || !practiceFits(topic.step))
    return { firstLooks, closerLooks, firstLookToday };
  // One finished round, or any teaching begun there since: then the usual order goes on.
  const since = await db.practiceSession.findFirst({
    where: {
      learnerProfileId: child.id,
      topicId: topic.topicId,
      startedAt: { gte: last.completedAt! },
      OR: [
        { kind: "practice", completedAt: { not: null } },
        { kind: { notIn: ["practice", "checkup"] }, attempts: { some: {} } },
      ],
    },
    select: { id: true },
  });
  if (since || !(await canPractiseNow(db, child, topic.topicId, opts)))
    return { firstLooks, closerLooks, firstLookToday };
  const { topicId, subjectCode, approved } = topic;
  return {
    firstLooks,
    closerLooks,
    firstLookToday,
    justChecked: { topicId, subjectCode, approved },
  };
}
