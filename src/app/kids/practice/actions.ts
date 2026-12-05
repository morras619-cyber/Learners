"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { startPractice, submitAnswer, tutorExample, type AnswerResult } from "@/practice/session";

export async function startPracticeAction(topicId: string) {
  const { learner } = await requireChild();
  const id = await startPractice(getDb(), learner, topicId, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (!id) notFound();
  redirect(`/kids/practice/${id}`);
}

const AnswerInput = z.object({
  sessionId: z.string().max(64),
  index: z.number().int().min(0).max(100),
  answer: z.string().max(50), // a number, a choice, tapped keys ("a,c", "a:1,b:2") or one spelled word
  timeTakenMs: z.number().min(0).max(86_400_000).optional(),
});

export async function answerAction(input: z.infer<typeof AnswerInput>): Promise<AnswerResult> {
  const { learner } = await requireChild();
  const parsed = AnswerInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "not_found" };
  // submitAnswer checks the session belongs to THIS child.
  return submitAnswer(getDb(), learner.id, parsed.data);
}

/** "Show me how": a worked example like the current question (never the question itself). */
export async function tutorExampleAction(sessionId: string) {
  const { learner } = await requireChild();
  if (typeof sessionId !== "string" || sessionId.length > 64) return null;
  // tutorExample checks the session belongs to THIS child.
  return tutorExample(getDb(), learner.id, sessionId);
}
