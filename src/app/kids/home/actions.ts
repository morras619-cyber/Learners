"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { homeMessagesFor } from "@/i18n/home";
import { homeInvitation } from "@/learning/planner/home";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { missionsOn } from "@/missions/mission";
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
  const { intelligentHome, allowDraftContent } = getConfig();
  const shown = z.uuid().safeParse(shownTopicId);
  if (!intelligentHome || !shown.success) redirect("/kids/home");
  const topicPage = `/kids/topics/${shown.data}`;
  // The parent's daily-mission setting also governs the invitation (founder decision 5, #38).
  if (!(await missionsOn(getLearnerDb(), learner.id))) redirect("/kids/home");
  const { activity } = await homeInvitation(
    getLearnerDb(),
    deviceId,
    learner,
    homeMessagesFor(learner.language),
    { allowDraftContent },
  );
  if (!activity || activity.topicId !== shown.data) redirect(topicPage);
  return openActivity(learner, activity);
}
