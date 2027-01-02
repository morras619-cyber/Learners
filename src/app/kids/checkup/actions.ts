"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { awardSticker } from "@/learning/stickers";
import {
  answeredDx,
  completeLesson,
  helpedDx,
  lessonFor,
  openLesson,
  recordCheckupReason,
  submitDx,
  submitDxHelp,
  type DxAnswerResult,
  type DxHelpResult,
  type ReasonResult,
} from "@/diagnosis/checkup";
import { REASON_IDEAS, type ReasonCode } from "@/learning/fractions-ideas";
import { practiseAfterCheckup } from "@/practice/after-checkup";
import { openTogether } from "@/practice/look-together";
import { onlyRepeats, startOpenStep } from "@/diagnosis/held-steps";
import type { StepKind } from "@/diagnosis/report";
import { journeySkillIds } from "@/learning/engine/sitting";
import { openCheckupToday, startCheckupToday } from "@/diagnosis/checkup-today";

/** Start (or carry on) today's check-up for a topic. */
export async function startCheckupAction(topicId: string) {
  const { learner } = await requireChild();
  const db = getLearnerDb();
  const allowDraftContent = getConfig().allowDraftContent;
  // #95: without a skill that rests or was stopped today.
  const r = await startCheckupToday(db, learner, String(topicId), { allowDraftContent });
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
  const { topicId: t, skillId: id } = input.data;
  // I3: a skill the teaching engine teaches has no separate steps (its journey card instead).
  if ((await journeySkillIds(getLearnerDb(), learner, t)).has(id)) redirect(`/kids/topics/${t}`);
  const r = await startOpenStep(getLearnerDb(), learner, t, id, input.data.kind, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (!r.ok) redirect(`/kids/topics/${t}`);
  if (r.kind === "lesson") redirect(`/kids/lesson/${id}${r.explanation === 2 ? "?way=2" : ""}`);
  redirect(`/kids/checkup/${r.sessionId}`);
}

/**
 * The child opened the topic's lesson (MIF1.2): recorded at once, so answers later that day
 * count as straight after teaching even if the lesson is never finished.
 */
export async function openLessonAction(skillId: string, explanation: number) {
  const { learner } = await requireChild();
  if (!z.uuid().safeParse(skillId).success) return;
  const db = getLearnerDb();
  // A skill a teaching journey is teaching gets its lessons from the journey, which records them
  // itself (as the phone refuses with "in_journey").
  const skill = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: { topicId: true },
  });
  if (!skill || (await journeySkillIds(db, learner, skill.topicId)).has(skillId)) return;
  await openLesson(db, learner, skillId, {
    allowDraftContent: getConfig().allowDraftContent,
    explanation: explanation === 2 ? 2 : 1,
  });
}

/** The child read the lesson to the end. */
export async function finishLessonAction(skillId: string, explanation: number) {
  const { learner } = await requireChild();
  if (!z.uuid().safeParse(skillId).success) notFound();
  const db = getLearnerDb();
  const { allowDraftContent } = getConfig();
  const asked = explanation === 2 ? 2 : 1;
  // #114: the held "another way" was never shown, so nothing was read to the end.
  const lesson = asked === 2 && (await lessonFor(db, learner, skillId, allowDraftContent, asked));
  if (lesson && (await onlyRepeats(db, skillId, asked, lesson)))
    redirect(`/kids/topics/${lesson.topicId}`);
  const ok = await completeLesson(db, learner, skillId, { allowDraftContent, explanation: asked });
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
  /** The last send was lost on the way: if it did arrive, give back what was recorded. */
  resend: z.boolean().optional(),
});

export async function dxAnswerAction(input: z.infer<typeof AnswerInput>): Promise<DxAnswerResult> {
  const { learner } = await requireChild();
  const parsed = AnswerInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "not_found" };
  const opts = { allowDraftContent: getConfig().allowDraftContent };
  // submitDx checks the session belongs to THIS child. This screen can ask why (decision 271).
  // #95: a question about a resting skill is not marked; the page then shows what comes instead.
  const now = await openCheckupToday(getLearnerDb(), learner, parsed.data.sessionId, opts);
  const r: DxAnswerResult =
    now.waits || now.ended
      ? { ok: false, reason: "not_found" }
      : await submitDx(now.db, learner.id, parsed.data, { ...opts, offerReason: true });
  // Stage 49b: a finished skill session may earn the "Never gave up" sticker (a cosmetic
  // reward for persistence; the end screen shows it).
  if (r.ok && r.finished) await awardSticker(getLearnerDb(), learner, parsed.data.sessionId, opts);
  if (parsed.data.resend && !r.ok && (r.reason === "already_answered" || r.reason === "not_found"))
    return answeredDx(getLearnerDb(), learner.id, parsed.data, opts);
  return r;
}

const HelpInput = z.object({
  sessionId: z.string().max(64),
  index: z.number().int().min(0).max(100),
  step: z.enum(["again", "twin"]),
  answer: z.string().max(50).optional(),
  gaveUp: z.boolean().optional(),
  resend: z.boolean().optional(),
});

/** Stage 49a: a try after help in fractions practice, or "Show me the answer". */
export async function dxHelpAction(input: z.infer<typeof HelpInput>): Promise<DxHelpResult> {
  const { learner } = await requireChild();
  const parsed = HelpInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "not_found" };
  // submitDxHelp checks the session belongs to THIS child and that this help step is open.
  const now = await openCheckupToday(getLearnerDb(), learner, parsed.data.sessionId, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (now.waits || now.ended) return { ok: false, reason: "not_found" };
  const r = await submitDxHelp(now.db, learner.id, parsed.data, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (parsed.data.resend && !r.ok && r.reason === "already_answered")
    return helpedDx(getLearnerDb(), learner.id, parsed.data);
  return r;
}

const ReasonInput = z.object({
  sessionId: z.string().max(64),
  index: z.number().int().min(0).max(100),
  // A code from the fixed list, or null for Skip. Never free text.
  code: z.enum(Object.keys(REASON_IDEAS) as [ReasonCode, ...ReasonCode[]]).nullable(),
});

/** Founder decision 271: the reason a child chose for a check-up answer (observation only). */
export async function dxReasonAction(input: z.infer<typeof ReasonInput>): Promise<ReasonResult> {
  const { learner } = await requireChild();
  const parsed = ReasonInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "bad_choice" };
  // recordCheckupReason checks the check-up belongs to THIS child and asked this question.
  return recordCheckupReason(getLearnerDb(), learner.id, parsed.data);
}

/** At the end of the child's own check-up: practice in that topic, if it may be offered now. */
export async function practiseAfterCheckupAction(sessionId: string) {
  const { learner } = await requireChild();
  const r = await practiseAfterCheckup(getLearnerDb(), learner, String(sessionId), {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (!r) redirect("/kids/home");
  redirect(r.sessionId ? `/kids/practice/${r.sessionId}` : `/kids/topics/${r.topicId}`);
}

/**
 * On the day this child finished their own check-up: one lesson on its topic to do together, only
 * where draft lessons may be shown. It is recorded as an opened lesson before it is returned, so
 * the Brain knows of the teaching.
 */
export async function lookTogetherAction(sessionId: string) {
  const { learner } = await requireChild();
  if (!z.uuid().safeParse(sessionId).success) return null;
  return openTogether(getLearnerDb(), learner, sessionId, {
    drafts: getConfig().allowDraftContent,
  });
}
