"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { invitationAtTap } from "@/lib/home-view";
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
