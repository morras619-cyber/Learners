"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import {
  completeLesson,
  startCheckup,
  startSkillSession,
  submitDx,
  type DxAnswerResult,
} from "@/diagnosis/checkup";
import { topicDiagnosis, type StepKind } from "@/diagnosis/report";

/** Start (or carry on) today's check-up for a topic. */
export async function startCheckupAction(topicId: string) {
  const { learner } = await requireChild();
  const r = await startCheckup(getDb(), learner, String(topicId), {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (!r.ok) redirect(`/kids/topics/${encodeURIComponent(String(topicId))}`);
  redirect(`/kids/checkup/${r.sessionId}`);
}

const StepInput = z.object({
  topicId: z.uuid(),
  skillId: z.uuid(),
  kind: z.enum(["lesson", "guided", "independent", "retest"]),
});

/** Open the child's NEXT step for a skill. Only a step the plan offers now can be started. */
export async function startStepAction(topicId: string, skillId: string, kind: StepKind) {
  const { learner } = await requireChild();
  const input = StepInput.safeParse({ topicId, skillId, kind });
  if (!input.success) notFound();
  const { allowDraftContent } = getConfig();
  const d = await topicDiagnosis(getDb(), learner, input.data.topicId, { allowDraftContent });
  const plan = d?.plans.find((p) => p.skillId === input.data.skillId);
  const step = plan?.steps.find((s) => s.kind === input.data.kind);
  if (!plan || step?.status !== "next") redirect(`/kids/topics/${input.data.topicId}`);
  if (input.data.kind === "lesson") {
    redirect(`/kids/lesson/${input.data.skillId}${plan.explanation === 2 ? "?way=2" : ""}`);
  }
  const r = await startSkillSession(getDb(), learner, input.data.skillId, input.data.kind, {
    allowDraftContent,
    earlierSkillIds: plan.earlierSkillIds,
  });
  if (!r.ok) redirect(`/kids/topics/${input.data.topicId}`);
  redirect(`/kids/checkup/${r.sessionId}`);
}

/** The child read the lesson to the end. */
export async function finishLessonAction(skillId: string, explanation: number) {
  const { learner } = await requireChild();
  if (!z.uuid().safeParse(skillId).success) notFound();
  const db = getDb();
  const ok = await completeLesson(db, learner, skillId, {
    allowDraftContent: getConfig().allowDraftContent,
    explanation: explanation === 2 ? 2 : 1,
  });
  if (!ok) notFound();
  const skill = await db.diagnosticSkill.findUniqueOrThrow({
    where: { id: skillId },
    select: { topicId: true },
  });
  redirect(`/kids/topics/${skill.topicId}`);
}

const AnswerInput = z.object({
  sessionId: z.string().max(64),
  index: z.number().int().min(0).max(100),
  // Numbers, a fraction like "2 3/4", or a choice key: never free text (checked again when marked).
  answer: z.string().max(50),
  notSure: z.boolean().optional(),
  hintShown: z.boolean().optional(),
});

export async function dxAnswerAction(input: z.infer<typeof AnswerInput>): Promise<DxAnswerResult> {
  const { learner } = await requireChild();
  const parsed = AnswerInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "not_found" };
  // submitDx checks the session belongs to THIS child.
  return submitDx(getDb(), learner.id, parsed.data, {
    allowDraftContent: getConfig().allowDraftContent,
  });
}
