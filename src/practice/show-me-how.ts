/**
 * The one door to "Show me how" on the website and in the phone app (src/lib/mobile-practice.ts,
 * which sends the same lesson as plain data). It first asks session.ts for the
 * example exactly as before: that checks the round belongs to this child, refuses rounds without
 * hints, and records that the child had help (so the answer counts as supported). Only then, and
 * only where draft content may be shown, a draft lesson that teaches how takes its place
 * (src/practice/how-to); kinds without one get a true "why" (src/practice/why). Marking, evidence
 * and stored questions are untouched.
 */
import "@/practice/fair-draw";
import type { Db } from "@/db/client";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToLesson } from "./how-to";
import { handsOn, type HandsOn } from "./how-to/act";
import { numbersIn, type Setting } from "./how-to/kit";
import { orderOwn } from "./how-to/order";
import type { Level } from "./levels";
import type { Rng } from "./numbers";
import { partsNow } from "./own-parts";
import { ownSolution, type Parts } from "./own-solution";
import { safeMove } from "./safe-move";
import { tutorExample } from "./session";
import type { Step } from "./tutor";
import { beginsWith, secondWayFirst, startsWithSecondWay, type Way } from "./way-that-failed";
import { whyFor } from "./why";
import { firstMoves, freshExample, stepsOf, type Shown } from "./why/example";

export type Example = {
  /** Only when these are first steps for the child's own question, not another example. */
  heading?: string;
  prompt: string;
  steps: Step[];
  another?: Step[];
  /**
   * Which way `steps` are; `another` is the other one. The screen sends back the one it showed last.
   * Missing where draft content is off: there is only one way then.
   */
  way?: Way;
  /** Grades 1 to 3: the lesson says "ones", so the table heading must too. */
  onesHeading?: string;
  /** The child does the steps (draft, src/practice/how-to/act.ts). Without it: only looking. */
  handsOn?: HandsOn;
};

type Plan = {
  items: (Shown & {
    questionId: string;
    templateKey?: string | null;
    variants?: Shown[];
    level?: number;
  })[];
  language?: string;
  pending?: { index: number; step: string; exampleShown?: boolean };
  exampleBefore?: number[];
  noHints?: boolean;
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
  const key = question.templateKey;
  /**
   * For a kind without a lesson: another question of the same kind, with a true "why". Is there none
   * without the child's own answer in it? Then how to work out the question itself. Never nothing.
   */
  const fresh = (): Pick<Example, "heading" | "prompt" | "steps" | "another"> => {
    const found = freshExample(key, setting, (slot.level ?? 1) as Level, own, plan.language);
    // Not `asked`: the example's answers stay on the server.
    if (found) return { prompt: found.prompt, steps: found.steps, another: found.another };
    return {
      heading: setting.m.tutorUi.yourQuestion,
      prompt: setting.own.prompt,
      steps: firstMoves(key, setting, own, plan.language),
    };
  };
  const index = plan.pending?.step === "again" ? plan.pending.index : s._count.attempts;
  /** session.ts wrote down that this child had help with this question. */
  const helped =
    plan.pending?.step === "again"
      ? !!plan.pending.exampleShown
      : !plan.pending && !!plan.exampleBefore?.includes(index);
  const answer = own.answer;
  const pending = plan.pending?.step;
  return { lesson, fresh, helped, grade, answer, prompt: own.prompt, h, pending };
}

/** Did the first way not help this child with this kind of question today? */
async function failedForThisKind(db: Db, learnerId: string, sessionId: string): Promise<boolean> {
  const s = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: "practice" },
    select: { plan: true, _count: { select: { attempts: true } } },
  });
  if (!s) return false;
  const plan = s.plan as unknown as Plan;
  const kind = plan.items[plan.pending?.index ?? s._count.attempts]?.templateKey;
  if (!kind) return false;
  const same = (item: Plan["items"][number]) => item.templateKey === kind;
  return startsWithSecondWay(db, learnerId, { sessionId, same });
}

export async function showMeHow(
  db: Db,
  learnerId: string,
  sessionId: string,
  opts: { drafts: boolean; rng?: Rng },
): Promise<Example | null> {
  const rng = opts.rng ?? Math.random;
  const example = await tutorExample(db, learnerId, sessionId, rng);
  if (!opts.drafts) return example;
  // Scoped by the child again: this query never trusts the one above.
  const draft = await draftFor(db, learnerId, sessionId, rng);
  if (!draft) return example && { ...example, way: "lesson" };
  // Null can mean "no example of this kind differs from the answer", after the help was written
  // down. Then the child gets the lesson all the same; every other null stays null.
  if (!example && !draft.helped) return null;
  const { grade, answer, h } = draft;
  const other = !!draft.lesson && (await failedForThisKind(db, learnerId, sessionId));
  const lesson = draft.lesson && other ? secondWayFirst(draft.lesson) : draft.lesson;
  if (!lesson) {
    const same = draft.fresh();
    return {
      ...same,
      way: "lesson",
      handsOn: handsOn(same.steps, grade, !!same.another, answer, same.another),
    };
  }
  return {
    prompt: lesson.prompt,
    steps: lesson.steps,
    another: lesson.another,
    way: beginsWith(lesson, other),
    handsOn: handsOn(lesson.steps, grade, true, answer, lesson.another),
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

type HasTutor = { correctAnswer: string; workedStep: string; tutor: Step[] | null };
/** `solved`: the steps are a worked solution (own-solution); the answer comes with its first step. */
export type OwnSteps = {
  onesHeading?: string;
  handsOn?: HandsOn;
  another?: Step[];
  wayFrom?: number;
  solved?: true;
  /** "Which part is confusing?": the short lessons to choose from (own-parts.ts). */
  parts?: Parts;
};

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
 * lesson. A kind with a worked solution (own-solution) gets that in place of the short "why", and a
 * second way where there is one; also when the answer comes back after a lost reply. Not in a round
 * without hints: there everything stays as it was. The child acts the steps out; nothing is asked,
 * because the answer is on the screen already. Nothing is stored or marked here.
 */
export async function ownQuestionSteps<T extends HasTutor>(
  db: Db,
  learnerId: string,
  at: { sessionId: string; index: number },
  shown: T,
  /** `parts`: this solution opens by itself on the screen, so its parts go along. */
  opts: { drafts: boolean; parts?: boolean },
): Promise<T & OwnSteps> {
  if (!opts.drafts || !shown.workedStep) return shown;
  const s = await db.practiceSession.findFirst({
    where: { id: at.sessionId, learnerProfileId: learnerId },
    select: { plan: true, kind: true },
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
      ? whyFor(
          { ...done.q, templateKey: done.key, prompt, answer, workedStep },
          plan?.language,
          grade,
        )
      : null;
  const told = why ? { ...shown, workedStep: why.workedStep } : shown;
  const words = { grade, m, h: howToMessagesFor(plan?.language) };
  const q = prompt && answer !== undefined ? { prompt, answer: String(answer) } : null;
  const solved =
    done && q && s?.kind === "practice" && !plan?.noHints ? ownSolution(done.key, q, words) : null;
  if (done && q && solved) {
    const { steps, another, wayFrom } = solved;
    // Only after a question that ended without the right answer, and only for the one on the screen.
    const parts = opts.parts
      ? await partsNow(db, learnerId, at, { key: done.key, q, words, solved })
      : null;
    return {
      ...told,
      tutor: steps,
      another,
      wayFrom,
      handsOn: { grade, ask: false },
      solved: true,
      ...(parts && { parts }),
    };
  }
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
