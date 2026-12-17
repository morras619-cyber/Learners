"use server";

import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { markBookStepDone, startStep, swapStep } from "@/missions/mission";

/** Open a step of the child's OWN mission today (carries on a started round). */
export async function startStepAction(index: number) {
  const { learner } = await requireChild();
  const r = await startStep(getDb(), learner, index, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (!r.ok) notFound();
  if (r.to === "session") redirect(`/kids/practice/${r.sessionId}`);
  if (r.to === "topic") redirect(`/kids/topics/${r.topicId}`);
  redirect("/kids/study");
}

/** "Something else" (at most twice per step). */
export async function swapStepAction(index: number) {
  const { learner } = await requireChild();
  await swapStep(getDb(), learner, index, { allowDraftContent: getConfig().allowDraftContent });
  redirect("/kids/mission");
}

/** "I did it" for school-book revision. */
export async function bookStepDoneAction(index: number) {
  const { learner } = await requireChild();
  await markBookStepDone(getDb(), learner, index, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  redirect("/kids/mission");
}
