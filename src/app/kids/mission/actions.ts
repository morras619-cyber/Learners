"use server";

import { notFound, redirect } from "next/navigation";
import { getLearnerDb } from "@/db/learner-db";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { markBookStepDone, startStep, swapStep } from "@/missions/mission";

/**
 * With the intelligent homepage, the board is the one invitation (spec decision 5, FD-0077): the
 * tutor's mission list is not a second set of recommendations, so its steps are not opened here.
 */
function boardOnly() {
  if (getConfig().intelligentHome) redirect("/kids/home");
}

/** Open a step of the child's OWN mission today (carries on a started round). */
export async function startStepAction(index: number) {
  const { learner } = await requireChild();
  boardOnly();
  const r = await startStep(getLearnerDb(), learner, index, {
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
  boardOnly();
  await swapStep(getLearnerDb(), learner, index, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  redirect("/kids/mission");
}

/** "I did it" for school-book revision. */
export async function bookStepDoneAction(index: number) {
  const { learner } = await requireChild();
  boardOnly();
  await markBookStepDone(getLearnerDb(), learner, index, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  redirect("/kids/mission");
}
