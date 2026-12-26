/**
 * The one door to "Show me how" on the website. (The phone app cannot draw these pictures or show a
 * second way yet, so src/lib/mobile-practice.ts keeps the steps from session.ts.) It first asks session.ts for the
 * example exactly as before: that checks the round belongs to this child, refuses rounds without
 * hints, and records that the child had help (so the answer counts as supported). Only then, and
 * only where draft content may be shown, a draft lesson that teaches how takes its place
 * (src/practice/how-to); kinds without one get a true "why" (src/practice/why). Marking, evidence
 * and stored questions are untouched.
 */
import type { Db } from "@/db/client";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToLesson } from "./how-to";
import { handsOn, type HandsOn } from "./how-to/act";
import { numbersIn, type Setting } from "./how-to/kit";
import { orderOwn } from "./how-to/order";
import type { Level } from "./levels";
import type { Rng } from "./numbers";
import { tutorExample } from "./session";
import type { Step } from "./tutor";
import { whyFor } from "./why";
import { firstMoves, freshExample, stepsOf, type Shown } from "./why/example";

export type Example = {
  /** Only when these are first steps for the child's own question, not another example. */
  heading?: string;
  prompt: string;
  steps: Step[];
  another?: Step[];
  /** Grades 1 to 3: the lesson says "ones", so the table heading must too. */
  onesHeading?: string;
  /** The child does the steps (draft, src/practice/how-to/act.ts). Without it: only looking. */
  handsOn?: HandsOn;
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
  const setting: Setting = {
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
  };
  const lesson = howToLesson(question.templateKey, setting);
  if (!lesson) {
    const { language } = plan;
    const level = (slot.level ?? 1) as Level;
    const same = freshExample(question.templateKey, setting, level, own, language);
    if (same) return { ...same, handsOn: handsOn(same.steps, grade, false, own.answer) };
    // Never the usual example instead: it was not checked for the child's own answer.
    const steps = firstMoves(question.templateKey, setting, own, language);
    if (!steps.length) return null;
    return { heading: setting.m.tutorUi.yourQuestion, prompt: own.prompt, steps };
  }
  return {
    prompt: lesson.prompt,
    steps: lesson.steps,
    another: lesson.another,
    handsOn: handsOn(lesson.steps, grade, true, own.answer),
    ...(grade <= 3 ? { onesHeading: h.onesLetter } : {}),
  };
}

type HasTutor = { correctAnswer: string; workedStep: string; tutor: Step[] | null };

/** The question that was just explained: the child's own, or the second one made after help. */
async function finishedQuestion(
  db: Db,
  learnerId: string,
  at: { sessionId: string; index: number },
  slot: Plan["items"][number],
  key: string,
  shown: HasTutor,
): Promise<{ key: string; q: Shown } | null> {
  const own = slot.variants ? slot.variants[(slot.level ?? 1) - 1] : slot;
  const all = [own, ...(slot.variants ?? [])];
  const mine = all.find((v) => v?.workedStep === shown.workedStep);
  if (mine) return { key, q: mine };
  const tried = await db.helpTry.findFirst({
    where: {
      learnerProfileId: learnerId,
      step: "twin",
      attempt: { practiceSessionId: at.sessionId, questionIndex: at.index },
    },
    select: { shown: true },
  });
  const twin = tried?.shown as {
    prompt?: string;
    correctAnswer?: string;
    workedStep?: string;
    templateKey?: string | null;
    choices?: string[] | null;
  } | null;
  if (!twin?.templateKey || twin.workedStep !== shown.workedStep) return null;
  // Its picture is not kept with the try: only the words can change.
  const wordsOnly =
    own?.facts?.kind === "steps" && shown.tutor?.every((x) => x.scene.kind === "lines");
  return {
    key: twin.templateKey,
    q: {
      prompt: twin.prompt,
      answer: twin.correctAnswer,
      workedStep: twin.workedStep,
      choices: twin.choices ?? undefined,
      ...(wordsOnly && {
        facts: { kind: "steps", steps: shown.tutor!.map((x) => ({ say: x.say })) },
      }),
    },
  };
}

/**
 * The steps for the child's OWN question, after it is finished and the answer is shown (after the
 * second mistake, for example). The line under the answer says why (src/practice/why), and so do the
 * steps that were only words; drawn steps stay. Numbers in order use the same method as the drafted
 * lesson. The child acts the steps out; nothing is asked, because the answer is on the screen
 * already. Nothing is stored or marked here.
 */
export async function ownQuestionSteps<T extends HasTutor>(
  db: Db,
  learnerId: string,
  at: { sessionId: string; index: number },
  shown: T,
  opts: { drafts: boolean },
): Promise<T & { onesHeading?: string; handsOn?: HandsOn }> {
  if (!opts.drafts || !shown.workedStep) return shown;
  const s = await db.practiceSession.findFirst({
    where: { id: at.sessionId, learnerProfileId: learnerId },
    select: { plan: true },
  });
  const plan = s?.plan as unknown as Plan | undefined;
  const slot = plan?.items[at.index];
  if (!slot?.questionId) return shown;
  const question = await db.question.findUnique({
    where: { id: slot.questionId },
    select: {
      templateKey: true,
      objective: { select: { topic: { select: { grade: { select: { number: true } } } } } },
    },
  });
  if (!question?.templateKey) return shown;
  const grade = question.objective.topic.grade.number;
  const m = messagesFor(plan?.language);
  const done = await finishedQuestion(db, learnerId, at, slot, question.templateKey, shown);
  const { prompt, answer, workedStep } = done?.q ?? {};
  const why =
    done && prompt && answer !== undefined && workedStep
      ? whyFor({ ...done.q, templateKey: done.key, prompt, answer, workedStep }, plan?.language)
      : null;
  const told = why ? { ...shown, workedStep: why.workedStep } : shown;
  if (!told.tutor) return told;
  const steps = why?.steps;
  const acting = {
    ...told,
    ...(steps ? { tutor: stepsOf(steps, { m }) } : {}),
    handsOn: { grade, ask: false },
  };
  if (question.templateKey !== "order-numbers") return acting;
  const h = howToMessagesFor(plan?.language);
  const inOrder = orderOwn(numbersIn(shown.correctAnswer), { grade, m, h });
  if (!inOrder) return acting;
  return { ...acting, tutor: inOrder, ...(grade <= 3 ? { onesHeading: h.onesLetter } : {}) };
}
