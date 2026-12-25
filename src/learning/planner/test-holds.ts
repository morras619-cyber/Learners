/**
 * Planner founder decision 1 (24 December 2026, #38 comment 8035155922), applied beyond the
 * board with the intelligent homepage switch (FD-0077): a test date never bypasses a hold.
 * Practice for a recorded test is withheld while the Brain holds any of the test's topics, on
 * one skill or the whole topic. It asks the existing Brain (tutorStepInTopic, unchanged rules)
 * and translates its answer with brain-v43.ts, exactly as the planner's facts do. READ-ONLY;
 * it adds no rule, threshold or time window.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { tutorStepInTopic, type TutorStep } from "../tutor";
import { adviceFromTutor } from "./brain-v43";

type Learner = Parameters<typeof tutorStepInTopic>[1];
type ReadStep = (topicId: string, pausedOut: string[]) => Promise<TutorStep>;

/** The topics (of those given) the Brain holds: resting skills, or a held whole topic. */
export async function heldTopics(topicIds: readonly string[], read: ReadStep) {
  const held = new Set<string>();
  for (const topicId of new Set(topicIds)) {
    const paused: string[] = [];
    const step = await read(topicId, paused);
    const advice = adviceFromTutor(
      { topicId, subjectCode: "", approved: false, hasPractice: false },
      step,
    );
    if (paused.length > 0 || advice.advice === "hold") held.add(topicId);
  }
  return held;
}

/** Whether practice for a test on these topics is withheld for this child today. */
export async function testPracticeHeld(
  db: Db,
  learner: Learner,
  topicIds: readonly string[],
  opts: { allowDraftContent: boolean; now?: Date },
) {
  const held = await heldTopics(topicIds, (topicId, pausedOut) =>
    tutorStepInTopic(db, learner, topicId, { ...opts, pausedOut }),
  );
  return held.size > 0;
}

/** The same for a test or exam on this child's own calendar (another child's event reads as none). */
export async function eventPracticeHeld(
  db: Db,
  learner: Learner & { id: string },
  eventId: string,
  opts: { allowDraftContent: boolean; now?: Date },
) {
  if (!z.uuid().safeParse(eventId).success) return false;
  const event = await db.calendarEvent.findFirst({
    where: { id: eventId, learnerProfileId: learner.id },
    select: { topics: { select: { topicId: true } } },
  });
  if (!event) return false;
  return testPracticeHeld(
    db,
    learner,
    event.topics.map((t) => t.topicId),
    opts,
  );
}
