"use server";

import "@/practice/fair-draw";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import {
  answeredResult,
  helpedResult,
  type AnswerResult,
  type Explained,
  type HelpResult,
} from "@/practice/session";
import { answerFairly, helpFairly } from "@/practice/fair-twin";
import { firstMoveFor, ownQuestionSteps, showMeHow } from "@/practice/show-me-how";
import { openWordLesson, wordLessonOffered } from "@/practice/words/open";
import { startLookAgain } from "@/practice/look-again";
import { quietHere } from "@/learning/planner/home";
import { startLessonRound } from "@/learning/planner/start-help";
import { startFreshQuestions } from "@/learning/planner/skill-check";
import { restedOpts } from "./rested-opts";
import { startMastery, startQuick } from "@/practice/activities";
import { KEPT, saysNothingYet, type Kept } from "@/practice/explained-at-end";
import { startMemoryCheck } from "@/practice/remember-help";
import {
  startInvited,
  startOwnPractice,
  startOwnPuzzles,
  waitsToday,
} from "@/practice/todays-holds";

export async function startPracticeAction(topicId: string) {
  const { learner } = await requireChild();
  const topic = Id.parse(topicId);
  // #98: never a skill the child stopped for today. Nothing left: the topic's page says so kindly.
  const id = await startOwnPractice(getLearnerDb(), learner, topic, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  redirect(id ? `/kids/practice/${id}` : `/kids/topics/${encodeURIComponent(topic)}`);
}

/**
 * The app's own invitation to an ordinary round (shared skill step): without the parts that wait for
 * their later questions. The child's own "Start" is the action above, with the whole topic.
 */
export async function startInvitedAction(topicId: string) {
  const { learner, deviceId } = await requireChild();
  const { allowDraftContent } = getConfig();
  const topic = Id.parse(topicId);
  const opts = { allowDraftContent };
  const waiting = await quietHere(getLearnerDb(), deviceId, learner, topic, opts);
  const id = await startInvited(getLearnerDb(), learner, topic, waiting, opts);
  redirect(id ? `/kids/practice/${id}` : `/kids/topics/${encodeURIComponent(topic)}`);
}

/** "Show me first": a round that begins with its lesson, in the way the planner offers now. */
export async function startWithLessonAction(topicId: string) {
  const { learner, deviceId } = await requireChild();
  const { allowDraftContent } = getConfig();
  const topic = Id.parse(topicId);
  const id = await startLessonRound(getLearnerDb(), deviceId, learner, topic, {
    allowDraftContent,
  });
  if (!id) return startPracticeAction(topic);
  redirect(`/kids/practice/${id}`);
}

/** A few new questions: of a kind that was taught, or on what was not right in a practice test. */
export async function startTestCheckAction(topicId: string) {
  const { learner } = await requireChild();
  const { allowDraftContent, intelligentHome } = getConfig();
  const topic = Id.parse(topicId);
  const id = intelligentHome
    ? await startFreshQuestions(getLearnerDb(), learner, topic, { allowDraftContent })
    : null;
  if (!id) return startPracticeAction(topic);
  redirect(`/kids/practice/${id}`);
}

/** The end of a round, "Look again": a short round that opens with the lesson about that kind. */
export async function startLookAgainAction(sessionId: string) {
  const { learner } = await requireChild();
  const { allowDraftContent } = getConfig();
  const id = await startLookAgain(getLearnerDb(), learner, Id.parse(sessionId), {
    allowDraftContent,
  });
  redirect(id ? `/kids/practice/${id}` : "/kids/home");
}

// Stage 34 activities. Each start function checks what this child may see and whether the
// activity is offered; when it is not, the child goes back to where they came from.
const Code = z.string().max(16);
const Id = z.string().max(64);

export async function startQuickAction(subjectCode: string) {
  const { learner } = await requireChild();
  const code = Code.parse(subjectCode);
  const id = await startQuick(
    getLearnerDb(),
    learner,
    code,
    await restedOpts(learner, { subjects: [code] }),
  );
  redirect(id ? `/kids/practice/${id}` : "/kids/quick");
}

export async function startMemoryAction(subjectCode: string) {
  const { learner } = await requireChild();
  const code = Code.parse(subjectCode);
  const opts = await restedOpts(learner, { subjects: [code] });
  const id = await startMemoryCheck(getLearnerDb(), learner, { subjectCode: code }, opts);
  redirect(id ? `/kids/practice/${id}` : `/kids/subjects/${encodeURIComponent(code)}`);
}

export async function startMasteryAction(topicId: string) {
  const { learner } = await requireChild();
  const topic = Id.parse(topicId);
  const id = await startMastery(getLearnerDb(), learner, topic, await restedOpts(learner, topic));
  redirect(id ? `/kids/practice/${id}` : `/kids/topics/${encodeURIComponent(topic)}`);
}

export async function startPuzzlesAction(topicId: string) {
  const { learner } = await requireChild();
  const topic = Id.parse(topicId);
  const id = await startOwnPuzzles(getLearnerDb(), learner, topic, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  redirect(id ? `/kids/practice/${id}` : `/kids/topics/${encodeURIComponent(topic)}`);
}

const AnswerInput = z.object({
  sessionId: z.string().max(64),
  index: z.number().int().min(0).max(100),
  answer: z.string().max(50), // a number, a choice, tapped keys ("a,c", "a:1,b:2") or one spelled word
  timeTakenMs: z.number().min(0).max(86_400_000).optional(),
  hintShown: z.boolean().optional(),
  /** The way of explaining a lesson showed last before this try (way-that-failed.ts). */
  way: z.enum(["lesson", "second_way"]).optional(),
  /** The last send was lost on the way: if it did arrive, give back what was recorded. */
  resend: z.boolean().optional(),
});

type At = { sessionId: string; index: number };
/** Once the answer is shown, the steps for the child's own question teach how (draft, one kind). */
async function ownSteps(learnerId: string, at: At, r: AnswerResult): Promise<AnswerResult>;
async function ownSteps(learnerId: string, at: At, r: HelpResult): Promise<HelpResult>;
async function ownSteps(learnerId: string, at: At, r: AnswerResult | HelpResult) {
  if (!r.ok) return r;
  const opts = { drafts: getConfig().allowDraftContent };
  const teach = <T extends Explained>(x: T) =>
    ownQuestionSteps(getLearnerDb(), learnerId, at, x, opts);
  const help = r.help?.step === "twin" ? { ...r.help, first: await teach(r.help.first) } : r.help;
  // Only the steps change; the rest of the result stays as it was.
  if ("explained" in r) return { ...r, help, explained: await teach(r.explained) };
  return { ...(await teach(r)), help };
}

/**
 * After a first mistake: how to start (from the draft lesson for this question). After a second one
 * a new question comes: is there a word lesson for it? (Draft lessons only.)
 */
type WithLesson<T> = T & { twinLesson?: boolean; firstMove?: string | null };
async function withLesson<T extends AnswerResult | HelpResult>(
  learnerId: string,
  at: At,
  r: T,
): Promise<WithLesson<T>> {
  if (!r.ok || !r.help) return r;
  const { allowDraftContent: drafts, intelligentHome } = getConfig();
  if (r.help.step === "again")
    return intelligentHome
      ? { ...r, firstMove: await firstMoveFor(getLearnerDb(), learnerId, at.sessionId, { drafts }) }
      : r;
  return {
    ...r,
    twinLesson: await wordLessonOffered(getLearnerDb(), learnerId, at.sessionId, {
      drafts,
      pictures: true,
    }),
  };
}

export async function answerAction(
  input: z.infer<typeof AnswerInput>,
): Promise<WithLesson<AnswerResult> | Kept> {
  const { learner } = await requireChild();
  const parsed = AnswerInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "not_found" };
  const r = await marked(learner, parsed.data);
  // A round that explains at its end: the answer is kept, and the screen learns nothing more.
  return r.ok && (await saysNothingYet(getLearnerDb(), learner.id, parsed.data.sessionId))
    ? KEPT
    : r;
}

async function marked(
  learner: Awaited<ReturnType<typeof requireChild>>["learner"],
  data: z.infer<typeof AnswerInput>,
): Promise<WithLesson<AnswerResult>> {
  // #98: a round that still asks what the child stopped today waits (another tab, or a round left
  // open): nothing is marked, and the page then goes back to the topic.
  const waits = await waitsToday(getLearnerDb(), learner, data.sessionId);
  if (waits && !data.resend) return { ok: false, reason: "not_found" };
  // submitAnswer checks the session belongs to THIS child.
  const r: AnswerResult = waits
    ? { ok: false, reason: "not_found" }
    : await answerFairly(getLearnerDb(), learner.id, data);
  const { sessionId, index, answer, resend } = data;
  // Refused: it is on record already, or the round ended with it.
  if (resend && !r.ok && (r.reason === "already_answered" || r.reason === "not_found"))
    return ownSteps(
      learner.id,
      data,
      await answeredResult(getLearnerDb(), learner.id, sessionId, index, answer),
    );
  return withLesson(learner.id, data, await ownSteps(learner.id, data, r));
}

/** "Show me how" for hand-written questions: a draft strategy lesson with a fresh example. */
export async function wordLessonAction(sessionId: string) {
  const { learner } = await requireChild();
  if (typeof sessionId !== "string" || sessionId.length > 64) return null;
  if (await waitsToday(getLearnerDb(), learner, sessionId)) return null;
  // openWordLesson checks the session belongs to THIS child and records that they had help.
  return openWordLesson(getLearnerDb(), learner.id, sessionId, {
    drafts: getConfig().allowDraftContent,
    pictures: true,
  });
}

/** "Show me how": a worked example like the current question (never the question itself). */
export async function tutorExampleAction(sessionId: string) {
  const { learner } = await requireChild();
  if (typeof sessionId !== "string" || sessionId.length > 64) return null;
  if (await waitsToday(getLearnerDb(), learner, sessionId)) return null;
  // showMeHow checks the session belongs to THIS child.
  return showMeHow(getLearnerDb(), learner.id, sessionId, {
    drafts: getConfig().allowDraftContent,
  });
}

const HelpInput = z.object({
  sessionId: z.string().max(64),
  index: z.number().int().min(0).max(100),
  step: z.enum(["again", "twin"]),
  answer: z.string().max(50).optional(),
  gaveUp: z.boolean().optional(),
  /** The way of explaining a lesson showed last before this try (way-that-failed.ts). */
  way: z.enum(["lesson", "second_way"]).optional(),
  resend: z.boolean().optional(),
});

/** Stage 49a: a try after help, or "Show me the answer". */
export async function helpAction(
  input: z.infer<typeof HelpInput>,
): Promise<WithLesson<HelpResult>> {
  const { learner } = await requireChild();
  const parsed = HelpInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "not_found" };
  // #98, as in answerAction.
  const waits = await waitsToday(getLearnerDb(), learner, parsed.data.sessionId);
  if (waits && !parsed.data.resend) return { ok: false, reason: "not_found" };
  // submitHelp checks the session belongs to THIS child and that this help step is open.
  const r: HelpResult = waits
    ? { ok: false, reason: "already_answered" }
    : await helpFairly(getLearnerDb(), learner.id, parsed.data);
  if (parsed.data.resend && !r.ok && r.reason === "already_answered")
    return ownSteps(
      learner.id,
      parsed.data,
      await helpedResult(getLearnerDb(), learner.id, parsed.data),
    );
  return withLesson(learner.id, parsed.data, await ownSteps(learner.id, parsed.data, r));
}
