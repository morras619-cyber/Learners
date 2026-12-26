/**
 * The one door to "Show me how" on the website and in the phone app (src/lib/mobile-practice.ts,
 * which sends the same lesson as plain data). It first asks session.ts for the
 * example exactly as before: that checks the round belongs to this child, refuses rounds without
 * hints, and records that the child had help (so the answer counts as supported). Only then, and
 * only where draft content may be shown, a draft lesson that teaches how takes its place
 * (src/practice/how-to); kinds without one get a true "why" (src/practice/why). Marking, evidence
 * and stored questions are untouched.
 */
import type { Db } from "@/db/client";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import type { Facts, GeneratedQuestion } from "./template-kit";
import { howToLesson } from "./how-to";
import { handsOn, type HandsOn } from "./how-to/act";
import { numbersIn, type Setting } from "./how-to/kit";
import { orderOwn } from "./how-to/order";
import { questionAtLevel, type Level } from "./levels";
import type { Rng } from "./numbers";
import { safeMove } from "./safe-move";
import { tutorExample } from "./session";
import { explain, type Step } from "./tutor";
import type { Visual } from "./visuals";
import { whyFor, type Why } from "./why";
import { lawOf } from "./why/kinds";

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
  type?: string;
  workedStep?: string;
  facts?: Facts;
  visual?: Visual;
};
type Plan = {
  items: (Shown & { questionId: string; variants?: Shown[]; level?: number })[];
  language?: string;
  pending?: { index: number; step: string };
};

/** The question in front of this child, and the draft lesson for it (if there is one). Only reads. */
async function draftFor(db: Db, learnerId: string, sessionId: string, rng: Rng) {
  const s = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: "practice" },
    select: { plan: true, _count: { select: { attempts: true } } },
  });
  if (!s) return null;
  const plan = s.plan as unknown as Plan;
  const slot = plan.items[plan.pending?.step === "again" ? plan.pending.index : s._count.attempts];
  const own = slot?.variants ? slot.variants[(slot.level ?? 1) - 1] : slot;
  if (!own?.prompt || own.answer === undefined) return null;
  const question = await db.question.findUnique({
    where: { id: slot.questionId },
    select: {
      templateKey: true,
      params: true,
      objective: { select: { topic: { select: { grade: { select: { number: true } } } } } },
    },
  });
  if (!question?.templateKey) return null;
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
  /** For a kind without a lesson: another question of the same kind, with a true "why". */
  const fresh = () =>
    freshExample(question.templateKey!, setting, (slot.level ?? 1) as Level, own, plan.language);
  const answer = own.answer;
  return { lesson, fresh, grade, answer, prompt: own.prompt, h, pending: plan.pending?.step };
}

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
  const draft = await draftFor(db, learnerId, sessionId, rng);
  if (!draft) return example;
  const { lesson, grade, answer, h } = draft;
  if (!lesson) {
    const same = draft.fresh() ?? example;
    return { ...same, handsOn: handsOn(same.steps, grade, false, answer) };
  }
  return {
    prompt: lesson.prompt,
    steps: lesson.steps,
    another: lesson.another,
    handsOn: handsOn(lesson.steps, grade, true, answer),
    ...(grade <= 3 ? { onesHeading: h.onesLetter } : {}),
  };
}

/**
 * Is there a real draft lesson for the question on screen, not only the template's old steps? The
 * calm screens open a lesson by themselves only then; otherwise the child starts with the question.
 */
export async function hasDraftLesson(
  db: Db,
  learnerId: string,
  sessionId: string,
  opts: { drafts: boolean; rng?: Rng },
): Promise<boolean> {
  if (!opts.drafts) return false;
  return !!(await draftFor(db, learnerId, sessionId, opts.rng ?? Math.random))?.lesson;
}

/**
 * After a first mistake: how to start, from the draft lesson for this question (its closing line).
 * Null without a lesson. A try after help is never the child's own, whatever is shown, so nothing
 * is recorded here; the lesson itself still is, when it is opened.
 */
export async function firstMoveFor(
  db: Db,
  learnerId: string,
  sessionId: string,
  opts: { drafts: boolean; rng?: Rng },
): Promise<string | null> {
  if (!opts.drafts) return null;
  const draft = await draftFor(db, learnerId, sessionId, opts.rng ?? Math.random);
  if (draft?.pending !== "again" || !draft.lesson) return null;
  return safeMove(draft.lesson.steps, draft);
}

type Lines = NonNullable<Why["steps"]>;
/** Why-steps as pictures: words, with their sums next to them. */
const stepsOf = (steps: Lines, setting: Pick<Setting, "m">): Step[] =>
  explain({ kind: "steps", steps }, setting.m).steps;

/** 11 ÷ 11 teaches nothing about dividing ("That's 1 jumps"). */
const oneGroup = (key: string, answer: string) =>
  ["divide", "times-table"].includes(key) && answer === "1";

/**
 * The example for a kind without a draft lesson: made as before (another question of the same kind,
 * never the child's own or its answer), but it says why, a "same answer" example is about the same
 * law as the child's question, and dividing does not end in 1. Null: the usual example stays.
 */
export function freshExample(
  key: string,
  s: Setting,
  level: Level,
  own: Shown,
  language: string | undefined,
): { prompt: string; steps: Step[] } | null {
  const law = lawOf({ templateKey: key, prompt: s.own.prompt, answer: s.own.answer }, s.m.mq);
  const like = (q: GeneratedQuestion, answer: string, strict: boolean) => {
    if (answer === s.own.answer || q.prompt === s.own.prompt || oneGroup(key, answer)) return false;
    if (strict && s.own.choices?.includes(answer)) return false;
    if (!law) return true;
    const its = lawOf({ templateKey: key, prompt: q.prompt, answer }, s.m.mq);
    return its?.law === law.law && its.op === law.op;
  };
  const tries = law ? 400 : 60;
  for (let i = 0; i < tries; i++) {
    const q = questionAtLevel(key, s.params, level, s.rng, s.m);
    const answer = String(q.answer);
    if (!like(q, answer, i < tries / 2)) continue;
    // Several questions of one kind can ask for different things: the same picture kind at least.
    if (i < tries / 2 && q.visual?.kind !== own.visual?.kind) continue;
    const why = whyFor({ ...q, templateKey: key, answer }, language);
    const { steps } = explain(q.facts, s.m);
    return { prompt: q.prompt, steps: why?.steps ? stepsOf(why.steps, s) : steps };
  }
  return null;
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
  // The second one is there only once the first is finished, so it is looked at first: a stored
  // line without numbers ("Line up the commas") is the same for both.
  const isTwin =
    twin?.templateKey &&
    twin.workedStep === shown.workedStep &&
    twin.correctAnswer === shown.correctAnswer;
  if (!isTwin) {
    const mine = [own, ...(slot.variants ?? [])].find((v) => v?.workedStep === shown.workedStep);
    return mine ? { key, q: mine } : null;
  }
  // Its picture is not kept with the try: only the words can change.
  const wordsOnly =
    own?.facts?.kind === "steps" && shown.tutor?.every((x) => x.scene.kind === "lines");
  return {
    key: twin.templateKey!,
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
