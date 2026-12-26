"use server";

import "@/practice/fair-draw";
/**
 * The teaching journey's actions (I3). Every one checks the signed-in child (requireChild) and
 * the TEACHING_ENGINE switch, which cannot be on in production; the sitting functions check
 * again that the sitting belongs to this child.
 */
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import type { DxAnswerResult, DxHelpResult } from "@/diagnosis/checkup";
import {
  answeredJourney,
  finishJourneyLesson,
  helpedJourney,
  startExtraPractice,
  startSkillSitting,
  stopJourneySitting,
  submitJourneyAnswer,
  submitJourneyHelp,
} from "@/learning/engine/sitting";
import { pretendDayPassed, previewDayShiftOn } from "@/learning/engine/preview-day";

/**
 * A-B51-3 (G7): the child closes a "v4.3-b51" journey sitting: it stops for today, with no side
 * effects, and the child goes back to the topic. Only the child's own sitting.
 */
export async function stopJourneyAction(topicId: string, sessionId: string) {
  const { learner } = await requireChild();
  if (!getConfig().teachingEngine) notFound();
  const ids = z
    .object({ topicId: z.uuid(), sessionId: z.uuid() })
    .safeParse({ topicId, sessionId });
  if (!ids.success) notFound();
  await stopJourneySitting(getLearnerDb(), learner.id, ids.data.sessionId);
  redirect(`/kids/topics/${ids.data.topicId}`);
}

/** The child taps a skill's journey card: carry on, or start today's sitting. */
export async function startJourneyAction(topicId: string, skillId: string) {
  const { learner } = await requireChild();
  if (!getConfig().teachingEngine) notFound();
  const ids = z.object({ topicId: z.uuid(), skillId: z.uuid() }).safeParse({ topicId, skillId });
  if (!ids.success) notFound();
  const r = await startSkillSitting(getLearnerDb(), learner, ids.data.skillId);
  if (!r.ok) redirect(`/kids/topics/${ids.data.topicId}`);
  redirect(`/kids/journey/${r.sessionId}`);
}

/**
 * "Practise more" (founder decision after the I3 report): an extra-practice sitting once today's
 * journey sitting is done. Never evidence; the journey does not move on.
 */
export async function startExtraPracticeAction(topicId: string, skillId: string) {
  const { learner } = await requireChild();
  if (!getConfig().teachingEngine) notFound();
  const ids = z.object({ topicId: z.uuid(), skillId: z.uuid() }).safeParse({ topicId, skillId });
  if (!ids.success) notFound();
  const r = await startExtraPractice(getLearnerDb(), learner, ids.data.skillId);
  if (!r.ok) redirect(`/kids/topics/${ids.data.topicId}`);
  redirect(`/kids/journey/${r.sessionId}`);
}

const AnswerInput = z.object({
  sessionId: z.string().max(64),
  index: z.number().int().min(0).max(1000),
  // Numbers, a fraction like "2 3/4", or a choice key: never free text (checked again when marked).
  answer: z.string().max(50),
  notSure: z.boolean().optional(),
  hintShown: z.boolean().optional(),
  /** The last send was lost on the way: if it did arrive, give back what was recorded. */
  resend: z.boolean().optional(),
});

export async function journeyAnswerAction(
  input: z.infer<typeof AnswerInput>,
): Promise<DxAnswerResult> {
  const { learner } = await requireChild();
  const parsed = AnswerInput.safeParse(input);
  if (!getConfig().teachingEngine || !parsed.success) return { ok: false, reason: "not_found" };
  const r = await submitJourneyAnswer(getLearnerDb(), learner, parsed.data);
  // Refused: it is on record already, or the sitting ended with it.
  if (parsed.data.resend && !r.ok && (r.reason === "already_answered" || r.reason === "not_found"))
    return answeredJourney(getLearnerDb(), learner.id, parsed.data);
  return r;
}

const HelpInput = z.object({
  sessionId: z.string().max(64),
  index: z.number().int().min(0).max(1000),
  step: z.enum(["again", "twin"]),
  answer: z.string().max(50).optional(),
  gaveUp: z.boolean().optional(),
  resend: z.boolean().optional(),
});

export async function journeyHelpAction(input: z.infer<typeof HelpInput>): Promise<DxHelpResult> {
  const { learner } = await requireChild();
  const parsed = HelpInput.safeParse(input);
  if (!getConfig().teachingEngine || !parsed.success) return { ok: false, reason: "not_found" };
  const r = await submitJourneyHelp(getLearnerDb(), learner, parsed.data);
  if (parsed.data.resend && !r.ok && (r.reason === "already_answered" || r.reason === "not_found"))
    return helpedJourney(getLearnerDb(), learner.id, parsed.data);
  return r;
}

/** The child read the sitting's lesson to the end. */
export async function finishJourneyLessonAction(sessionId: string, explanation: number) {
  const { learner } = await requireChild();
  if (!getConfig().teachingEngine || !z.uuid().safeParse(sessionId).success) notFound();
  await finishJourneyLesson(getLearnerDb(), learner, sessionId, Number(explanation));
  redirect(`/kids/journey/${sessionId}`);
}

/** Where the "pretend a day has passed" control may send the child back to (its own pages). */
const PreviewReturn = z
  .string()
  .regex(/^\/kids\/(home|topics\/[0-9a-f-]{36}|journey\/[0-9a-f-]{36})$/);

/**
 * Temporary test environment only: "pretend a day has passed" for the signed-in made-up child
 * (their own learning dates only; preview-day.ts). Not found anywhere else.
 */
export async function pretendDayPassedAction(returnTo: string) {
  const { learner } = await requireChild();
  const back = PreviewReturn.safeParse(returnTo);
  if (!previewDayShiftOn() || !back.success) notFound();
  await pretendDayPassed(getLearnerDb(), learner.id, { type: "learner" });
  redirect(back.data);
}
