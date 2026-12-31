"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { invitationAtTap } from "@/lib/home-view";
import { homeMessagesFor } from "@/i18n/home";
import { studySteps } from "@/learning/planner/home";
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
 * again at the tap, or else the topic's own page.
 */
export async function openStudyTopicAction(shownTopicId: string) {
  const { learner, deviceId } = await requireChild();
  const { intelligentHome, allowDraftContent } = getConfig();
  const shown = z.uuid().safeParse(shownTopicId);
  if (!intelligentHome || !shown.success) redirect("/kids/home");
  const db = getLearnerDb();
  const topic = await topicForLearner(db, shown.data, learnerOptions(learner, allowDraftContent));
  if (!topic) redirect("/kids/calendar");
  const steps = await studySteps(
    db,
    deviceId,
    learner,
    [{ id: topic.id, subjectCode: topic.subject.code }],
    homeMessagesFor(learner.language),
    { allowDraftContent },
  );
  const activity = steps.get(topic.id)?.activity;
  if (!activity) redirect(`/kids/topics/${topic.id}`);
  return openActivity(learner, activity);
}
