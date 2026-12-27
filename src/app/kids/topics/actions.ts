"use server";

import { notFound, redirect } from "next/navigation";
import { getLearnerDb } from "@/db/learner-db";
import { learnerOptions } from "@/curriculum/browse";
import { clearClassTopic, setClassTopic } from "@/lib/class-topics";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";

/** "We're doing this in class": only a topic this child may see. */
export async function markInClassAction(topicId: string) {
  const { learner } = await requireChild();
  const ok = await setClassTopic(
    getLearnerDb(),
    learner.id,
    topicId,
    learnerOptions(learner, getConfig().allowDraftContent),
  );
  if (!ok) notFound();
  redirect(`/kids/topics/${topicId}`);
}

export async function unmarkInClassAction(topicId: string) {
  const { learner } = await requireChild();
  await clearClassTopic(getLearnerDb(), learner.id, topicId);
  redirect(`/kids/topics/${topicId}`);
}
