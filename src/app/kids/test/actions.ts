"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { startPracticeTest } from "@/exams/practice-test";
import { submitTypedAnswer, type TypedAnswerResult } from "@/exams/typed-answer";
import { openTestToday, startCheckToday } from "@/exams/where-are-we";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { practiceWithheld } from "@/lib/test-offers";

/**
 * Checked again on the server: never start on a Brain hold (planner decision 1, FD-0077), and no
 * marked test in Grades 1 to 3 (#105).
 */
async function refuseHeld(learner: Parameters<typeof practiceWithheld>[1], eventId: string) {
  const { allowDraftContent } = getConfig();
  if (await practiceWithheld(getLearnerDb(), learner, eventId, { allowDraftContent }))
    redirect("/kids/calendar");
}

/** Start a practice test for a test or exam on the child's own calendar. */
export async function startTestAction(eventId: string) {
  const { learner } = await requireChild();
  if (typeof eventId !== "string" || eventId.length > 64) notFound();
  await refuseHeld(learner, eventId);
  // startPracticeTest only uses the child's own calendar.
  const id = await startPracticeTest(getLearnerDb(), learner, eventId, {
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
  // #95: without a skill that rests or was stopped today. Nothing to ask: back to the calendar.
  const check = await startCheckToday(getLearnerDb(), learner, eventId, { allowDraftContent });
  redirect(check ? `/kids/test/${check.testId}` : "/kids/calendar");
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
  const { allowDraftContent } = getConfig();
  if (
    (await openTestToday(getLearnerDb(), learner, parsed.data.testId, { allowDraftContent })) ===
    "ended"
  )
    return { ok: false, reason: "not_found" };
  // submitTypedAnswer checks the test belongs to THIS child.
  return submitTypedAnswer(getLearnerDb(), learner.id, parsed.data);
}
