"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { openActivity } from "@/app/kids/home/open-activity";
import { startPracticeAction } from "@/app/kids/practice/actions";
import { getDb } from "@/db/client";
import { pizzaCall } from "@/games/pizza/api";
import { practiceSuggested } from "@/games/pizza/game";
import { homeMessagesFor } from "@/i18n/home";
import { subjectStep } from "@/learning/planner/home";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";

/**
 * The website's door for the Pizza Shop game's messages: the same checked call as the phone's
 * route (src/games/pizza/api.ts), for the signed-in child only.
 */
export async function pizzaAction(raw: unknown) {
  const { learner } = await requireChild();
  const cfg = getConfig();
  if (!cfg.pizzaShop) return { status: 404, body: { error: "not_found" } };
  return pizzaCall(getDb(), learner, raw, { allowDraftContent: cfg.allowDraftContent });
}

/**
 * "Practise with help" after a hard game (LE7.09). With the intelligent homepage switch the
 * shared planner is asked first: where the Brain leads on this topic, its own step opens; a topic
 * that rests now opens its own page and starts nothing; otherwise ordinary practice, as the child
 * asked. Playing a game never decides what is practised, and nothing here counts as evidence.
 */
export async function practiseAfterGameAction(rawTopicId: string) {
  const { intelligentHome, allowDraftContent, pizzaShop } = getConfig();
  if (!intelligentHome) return startPracticeAction(rawTopicId);
  const { learner, deviceId } = await requireChild();
  const topicId = z.uuid().safeParse(rawTopicId);
  if (!pizzaShop || !topicId.success) redirect("/kids/home");
  const db = getDb();
  if (!(await practiceSuggested(db, learner, topicId.data)))
    redirect(`/kids/topics/${topicId.data}`);
  const found = await subjectStep(
    db,
    deviceId,
    learner,
    "MATH",
    homeMessagesFor(learner.language),
    { allowDraftContent, topicIds: [topicId.data] },
  );
  // Only a step on the topic the child tapped: never a quiet switch to another topic.
  if (found?.activity.topicId === topicId.data) return openActivity(learner, found.activity);
  return startPracticeAction(topicId.data);
}
