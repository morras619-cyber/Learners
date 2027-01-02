"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { invitationAtTap } from "@/lib/home-view";
import { tickedParts } from "@/exams/test-parts";
import { cardKey, startStudyRound, studyStepsFor } from "@/learning/planner/study-round";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { openActivity } from "./open-activity";

/**
 * #67 gap 11: the invitation on the home board opens the activity itself. The page sends only
 * which topic it showed; WHAT to open is asked again from the one planner at the moment of the
 * tap, and each activity starts through its existing start action, with all of that action's own
 * checks (rests, open check-ups, stops, content status). So a page left open since yesterday
 * never starts something the Brain no longer offers: it opens the topic's own page instead.
 */
export async function openInvitationAction(shownTopicId: string) {
  const { learner, deviceId } = await requireChild();
  const shown = z.uuid().safeParse(shownTopicId);
  if (!getConfig().intelligentHome || !shown.success) redirect("/kids/home");
  const tap = await invitationAtTap(getLearnerDb(), { deviceId, learner }, shown.data);
  if (tap.go === "stay") redirect("/kids/home");
  if (tap.go === "topic") redirect(`/kids/topics/${tap.topicId}`);
  return openActivity(learner, tap.activity);
}

/**
 * A topic of today's study session (#176): opens what the planner has for that topic NOW, asked
 * again at the tap, or else the topic's own page. `forTest`: the child's own test of which only some
 * parts of this topic are asked; then the round stays inside those.
 */
export async function openStudyTopicAction(shownTopicId: string, forTest?: unknown) {
  const { learner, deviceId } = await requireChild();
  const { intelligentHome, allowDraftContent } = getConfig();
  const shown = z.uuid().safeParse(shownTopicId);
  if (!intelligentHome || !shown.success) redirect("/kids/home");
  const db = getLearnerDb();
  const topic = await topicForLearner(db, shown.data, learnerOptions(learner, allowDraftContent));
  if (!topic) redirect("/kids/calendar");
  const eventId = z.uuid().safeParse(forTest).data;
  const parts = eventId && (await tickedParts(db, learner.id, eventId)).get(topic.id);
  const on = [{ id: topic.id, eventId, subjectCode: topic.subject.code, ...(parts && { parts }) }];
  const steps = await studyStepsFor(db, deviceId, learner, on, { allowDraftContent });
  const activity = steps.get(cardKey(topic.id, eventId))?.activity;
  // Only some parts are in the test: a round on those. The Brain's own step is here only when it is
  // about nothing else, and opens as it is.
  if (eventId && parts && !activity?.source.startsWith("brain:")) {
    const on = { topicId: topic.id, eventId };
    const id = await startStudyRound(db, deviceId, learner, on, { allowDraftContent });
    redirect(id ? `/kids/practice/${id}` : "/kids/calendar#study");
  }
  if (!activity) redirect(`/kids/topics/${topic.id}`);
  return openActivity(learner, activity);
}
