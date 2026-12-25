"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db/client";
import { homeMessagesFor } from "@/i18n/home";
import { homeInvitation } from "@/learning/planner/home";
import type { TutorStep } from "@/learning/tutor";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { missionsOn } from "@/missions/mission";
import { hasPracticeQuestions } from "@/practice/session";
import { startCheckupAction, startStepAction } from "../checkup/actions";
import { startExtraPracticeAction, startJourneyAction } from "../journey/actions";
import { startPracticeAction } from "../practice/actions";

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
  if (!(await missionsOn(getDb(), learner.id))) redirect("/kids/home");
  const { activity } = await homeInvitation(
    getDb(),
    deviceId,
    learner,
    homeMessagesFor(learner.language),
    { allowDraftContent },
  );
  if (!activity || activity.topicId !== shown.data) redirect(topicPage);

  // Where the Brain leads, its own step says exactly what to open (brain-v43.ts).
  if (activity.source.startsWith("brain:")) {
    const step = activity.detail as TutorStep | undefined;
    switch (step?.kind) {
      case "checkup":
        return startCheckupAction(step.topicId);
      case "journey":
        return startJourneyAction(step.topicId, step.skillId);
      case "step":
        return startStepAction(step.topicId, step.skillId, step.step);
      case "practice":
        return startExtraPracticeAction(step.topicId, step.skillId);
    }
    redirect(topicPage);
  }
  // A class topic or a coming test: one ordinary practice round on the topic.
  if (await hasPracticeQuestions(getDb(), learner, activity.topicId, allowDraftContent))
    return startPracticeAction(activity.topicId);
  redirect(topicPage);
}
