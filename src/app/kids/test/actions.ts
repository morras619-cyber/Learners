"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db/client";
import { checkOffer, startPracticeTest } from "@/exams/practice-test";
import { submitTypedAnswer, type TypedAnswerResult } from "@/exams/typed-answer";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { eventPracticeHeld } from "@/learning/planner/test-holds";

/** Planner decision 1 (FD-0077), checked again on the server: never start on a Brain hold. */
async function refuseHeld(learner: Parameters<typeof eventPracticeHeld>[1], eventId: string) {
  const { intelligentHome, allowDraftContent } = getConfig();
  if (
    intelligentHome &&
    (await eventPracticeHeld(getDb(), learner, eventId, { allowDraftContent }))
  )
    redirect("/kids/calendar");
}

/** Start a practice test for a test or exam on the child's own calendar. */
export async function startTestAction(eventId: string) {
  const { learner } = await requireChild();
  if (typeof eventId !== "string" || eventId.length > 64) notFound();
  await refuseHeld(learner, eventId);
  // startPracticeTest only uses the child's own calendar.
  const id = await startPracticeTest(getDb(), learner, eventId, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (!id) notFound();
  redirect(`/kids/test/${id}`);
}

/**
 * Stage 47: start (or carry on with) the "Where are we?" check for a test on the child's own
 * calendar, only while it is offered.
 */
export async function startCheckAction(eventId: string) {
  const { learner } = await requireChild();
  if (typeof eventId !== "string" || eventId.length > 64) notFound();
  const allowDraftContent = getConfig().allowDraftContent;
  const offer = await checkOffer(getDb(), learner, eventId, { allowDraftContent });
  if (!offer) notFound();
  if (offer.continueId) redirect(`/kids/test/${offer.continueId}`);
  const id = await startPracticeTest(getDb(), learner, eventId, {
    allowDraftContent,
    kind: "check",
  });
  if (!id) notFound();
  redirect(`/kids/test/${id}`);
}

const AnswerInput = z.object({
  testId: z.string().max(64),
  index: z.number().int().min(0).max(99),
  // A number, a choice, tapped keys, or (Stage 46) a typed answer: the server checks its length
  // (at most 300 characters after tidying) and characters before anything is stored.
  answer: z.string().max(600),
  timeTakenMs: z.number().min(0).max(86_400_000).optional(),
});

export async function testAnswerAction(
  input: z.infer<typeof AnswerInput>,
): Promise<TypedAnswerResult> {
  const { learner } = await requireChild();
  const parsed = AnswerInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "not_found" };
  // submitTypedAnswer checks the test belongs to THIS child.
  return submitTypedAnswer(getDb(), learner.id, parsed.data);
}
