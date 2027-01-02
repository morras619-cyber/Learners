"use server";

import "@/practice/fair-draw";
import { redirect } from "next/navigation";
import { z } from "zod";
import { openActivity } from "@/app/kids/home/open-activity";
import { startPracticeAction } from "@/app/kids/practice/actions";
import { restedOpts } from "@/app/kids/practice/rested-opts";
import { getLearnerDb } from "@/db/learner-db";
import { pizzaCall } from "@/games/pizza/api";
import { practiceSuggested } from "@/games/pizza/game";
import { homeMessagesFor } from "@/i18n/home";
import { beginsWithHelp } from "@/learning/planner/begins-with-help";
import { subjectStep } from "@/learning/planner/home";
import type { Purpose } from "@/learning/planner/types";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import type { TutorStep } from "@/learning/tutor";
import { startPractice } from "@/practice/session";

/**
 * The website's door for the Pizza Shop game's messages: the same checked call as the phone's
 * route (src/games/pizza/api.ts), for the signed-in child only.
 */
export async function pizzaAction(raw: unknown) {
  const { learner } = await requireChild();
  const cfg = getConfig();
  if (!cfg.pizzaShop) return { status: 404, body: { error: "not_found" } };
  return pizzaCall(getLearnerDb(), learner, raw, { allowDraftContent: cfg.allowDraftContent });
}

/** Help the child asked for: teaching and practice. */
const WITH_HELP: ReadonlySet<Purpose> = new Set(["teach", "practice"]);

/**
 * "Practise with help" after a hard game (LE7.09). With the intelligent homepage switch the
 * shared planner is asked first: where the Brain leads on this topic with teaching or practice,
 * its own step opens, if it really begins with help (begins-with-help.ts). Questions to do alone,
 * a memory check or a check-up are not the help the child asked for, so then the topic's own page opens and the child sees what it is first. The same page, and
 * nothing started, when the topic rests, or when the Brain holds any of its objectives today (an
 * ordinary round would ask those too). Otherwise ordinary practice. Playing a game never decides
 * what is practised, and nothing here counts as evidence.
 */
export async function practiseAfterGameAction(rawTopicId: string) {
  const { intelligentHome, allowDraftContent, pizzaShop } = getConfig();
  if (!intelligentHome) return startPracticeAction(rawTopicId);
  const { learner, deviceId } = await requireChild();
  const topicId = z.uuid().safeParse(rawTopicId);
  if (!pizzaShop || !topicId.success) redirect("/kids/home");
  const db = getLearnerDb();
  const topicPage = `/kids/topics/${topicId.data}`;
  const suggested = await practiceSuggested(db, learner, topicId.data);
  if (!suggested) redirect(topicPage);
  const found = await subjectStep(
    db,
    deviceId,
    learner,
    "MATH",
    homeMessagesFor(learner.language),
    { allowDraftContent, topicIds: [topicId.data] },
  );
  // Only a step on the topic the child tapped: never a quiet switch to another topic.
  const step = found?.activity.topicId === topicId.data ? found.activity : null;
  if (step?.source.startsWith("brain:")) {
    const detail = step.detail as TutorStep | undefined;
    if (
      WITH_HELP.has(step.purpose) &&
      (detail?.kind !== "journey" || (await beginsWithHelp(db, learner, detail.skillId)))
    )
      return openActivity(learner, step);
    redirect(topicPage);
  }
  if (suggested.held) redirect(topicPage);
  const id = await startPractice(db, learner, topicId.data, { allowDraftContent, fromGame: true });
  redirect(id ? `/kids/practice/${id}` : topicPage);
}

/**
 * "Practise again" at the end of a round that came from the game (its check, or the practice after
 * a hard game): the same topic without anything the Brain rests or holds today. The page offers
 * it only when something is left; checked again here, in case that changed.
 */
export async function practiseAgainAfterGameAction(rawTopicId: string) {
  if (!getConfig().intelligentHome) return startPracticeAction(rawTopicId);
  const { learner } = await requireChild();
  const topicId = z.uuid().safeParse(rawTopicId);
  if (!topicId.success) redirect("/kids/home");
  const { resting, ...opts } = await restedOpts(learner, topicId.data);
  const id = resting?.has(topicId.data)
    ? null
    : await startPractice(getLearnerDb(), learner, topicId.data, { ...opts, fromGame: true });
  redirect(id ? `/kids/practice/${id}` : `/kids/topics/${topicId.data}`);
}
