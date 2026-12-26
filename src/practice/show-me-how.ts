/**
 * The one door to "Show me how" on the website. (The phone app cannot draw these pictures or show a
 * second way yet, so src/lib/mobile-practice.ts keeps the steps from session.ts.) It first asks session.ts for the
 * example exactly as before: that checks the round belongs to this child, refuses rounds without
 * hints, and records that the child had help (so the answer counts as supported). Only then, and
 * only where draft content may be shown, a draft lesson that teaches how takes its place
 * (src/practice/how-to). Marking, evidence and stored questions are untouched.
 */
import type { Db } from "@/db/client";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import type { Facts } from "./template-kit";
import { howToLesson } from "./how-to";
import { handsOn, type HandsOn } from "./how-to/act";
import { numbersIn } from "./how-to/kit";
import { orderOwn } from "./how-to/order";
import type { Rng } from "./numbers";
import { tutorExample } from "./session";
import type { Step } from "./tutor";
import type { Visual } from "./visuals";

export type Example = {
  prompt: string;
  steps: Step[];
  another?: Step[];
  /** Grades 1 to 3: the lesson says "ones", so the table heading must too. */
  onesHeading?: string;
  /** The child does the steps (draft, src/practice/how-to/act.ts). Without it: only looking. */
  handsOn?: HandsOn;
};

type Shown = {
  prompt?: string;
  choices?: string[];
  answer?: string;
  facts?: Facts;
  visual?: Visual;
};
type Plan = {
  items: (Shown & { questionId: string; variants?: Shown[]; level?: number })[];
  language?: string;
  pending?: { index: number; step: string };
};

export async function showMeHow(
  db: Db,
  learnerId: string,
  sessionId: string,
  opts: { drafts: boolean; rng?: Rng },
): Promise<Example | null> {
  const rng = opts.rng ?? Math.random;
  const example = await tutorExample(db, learnerId, sessionId, rng);
  if (!example || !opts.drafts) return example;
  // Scoped by the child again: this query never trusts the one above.
  const s = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: "practice" },
    select: { plan: true, _count: { select: { attempts: true } } },
  });
  if (!s) return example;
  const plan = s.plan as unknown as Plan;
  const slot = plan.items[plan.pending?.step === "again" ? plan.pending.index : s._count.attempts];
  const own = slot?.variants ? slot.variants[(slot.level ?? 1) - 1] : slot;
  if (!own?.prompt || own.answer === undefined) return example;
  const question = await db.question.findUnique({
    where: { id: slot.questionId },
    select: {
      templateKey: true,
      params: true,
      objective: { select: { topic: { select: { grade: { select: { number: true } } } } } },
    },
  });
  if (!question?.templateKey) return example;
  const grade = question.objective.topic.grade.number;
  const h = howToMessagesFor(plan.language);
  const lesson = howToLesson(question.templateKey, {
    own: {
      prompt: own.prompt,
      choices: own.choices,
      answer: own.answer,
      says: own.facts?.kind === "steps" ? own.facts.steps.map((x) => x.say) : [],
      visual: own.visual,
    },
    params: question.params,
    grade,
    rng,
    m: messagesFor(plan.language),
    h,
  });
  if (!lesson) return { ...example, handsOn: handsOn(example.steps, grade, false, own.answer) };
  return {
    prompt: lesson.prompt,
    steps: lesson.steps,
    another: lesson.another,
    handsOn: handsOn(lesson.steps, grade, true, own.answer),
    ...(grade <= 3 ? { onesHeading: h.onesLetter } : {}),
  };
}

type HasTutor = { correctAnswer: string; tutor: Step[] | null };

/**
 * The steps for the child's OWN question, after it is finished and the answer is shown (after the
 * second mistake, for example). Numbers in order only, as an example for the founder: the same
 * method as the drafted lesson. Every other kind keeps its steps. In all of them the child acts the
 * steps out; nothing is asked, because the answer is on the screen already. Nothing is stored or
 * marked here.
 */
export async function ownQuestionSteps<T extends HasTutor>(
  db: Db,
  learnerId: string,
  at: { sessionId: string; index: number },
  shown: T,
  opts: { drafts: boolean },
): Promise<T & { onesHeading?: string; handsOn?: HandsOn }> {
  if (!opts.drafts || !shown.tutor) return shown;
  const s = await db.practiceSession.findFirst({
    where: { id: at.sessionId, learnerProfileId: learnerId },
    select: { plan: true },
  });
  const plan = s?.plan as unknown as Plan | undefined;
  const questionId = plan?.items[at.index]?.questionId;
  if (!questionId) return shown;
  const question = await db.question.findUnique({
    where: { id: questionId },
    select: {
      templateKey: true,
      objective: { select: { topic: { select: { grade: { select: { number: true } } } } } },
    },
  });
  if (!question?.templateKey) return shown;
  const grade = question.objective.topic.grade.number;
  const acting = { ...shown, handsOn: { grade, ask: false } };
  if (question.templateKey !== "order-numbers") return acting;
  const h = howToMessagesFor(plan?.language);
  const steps = orderOwn(numbersIn(shown.correctAnswer), {
    grade,
    m: messagesFor(plan?.language),
    h,
  });
  if (!steps) return acting;
  return { ...acting, tutor: steps, ...(grade <= 3 ? { onesHeading: h.onesLetter } : {}) };
}
