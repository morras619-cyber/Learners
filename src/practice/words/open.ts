/**
 * "Show me how" for hand-written questions (DRAFT): which lesson, for whom, and what is recorded.
 *
 * The same rules as the maths example in ../session.ts (tutorExample), on the same plan fields:
 * - only this child's own practice round, and never a round without hints (memory and mastery);
 * - before the first answer the question is recorded in `exampleBefore`, so that answer is
 *   supported, not independent (src/learning/independence.ts). It is recorded BEFORE the lesson
 *   leaves the server;
 * - during help after a mistake it is recorded with the open help step. A try after help never
 *   counts as the child's own, whatever is recorded;
 * - on the new question after help (the twin) the try is already recorded as "after an explanation".
 * With drafts off there are no lessons at all, and nothing here is stored about what a child taps.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import type { MarkKey, TapView } from "@/questions/formats";
import { pick, shuffle, type Rng } from "../numbers";
import { MAPS, subjectLessons } from "../subjects";
import { ATTACHED } from "../subjects/attached";
import type { SubjectLesson } from "../subjects/types";
import { asWordSteps } from "../subjects/in-words";
import { beginsWith, secondWayFirst, startsWithSecondWay, type Way } from "../way-that-failed";
import { lessonsFor, wordLesson } from "./choose";
import { wordKind, type Ask } from "./kinds";
import type { Card, Judge, WordStep } from "./lesson";
import { skillName, stepIsOn } from "../skill-kinds";
import { drawnSkill, wordSkill } from "./skill";

type Item = {
  questionId: string;
  authoredKey?: string;
  tap?: TapView;
  mark?: MarkKey;
  prompt?: string;
  answer?: string;
};
type Plan = {
  items: Item[];
  noHints?: boolean;
  exampleBefore?: number[];
  /** With the shared skill step on: the skill that the lesson before the first answer was about. */
  taughtSkill?: string;
  pending?: { index: number; step: "again" | "twin"; exampleShown?: boolean; twin?: Item };
};

/** A card as the screen gets it. `place`: its turn in an "order" step, null when it is not used. */
export type CardView = Card & { place: number | null };
export type StepView = Omit<WordStep, "act"> & {
  act?: CardAct | Judge;
};
export type CardAct = { kind: "try" | "text" | "order"; frame?: string; cards: CardView[] };
export type WordLessonView = {
  language: "en" | "af";
  prompt: string;
  /** Made from the child's own question and hint, not an example. */
  own?: true;
  /**
   * A drawn lesson of the subject itself (src/practice/subjects). The website shows this one; `steps`
   * holds the same lesson in words, for a screen that cannot draw it (the phone app).
   */
  subject?: Omit<SubjectLesson, "answers"> & {
    grade: number;
    /** The child's own question and its answers, as on the screen behind: shown again at the end. */
    question: string;
    choices: string[];
  };
  steps: StepView[];
  another?: StepView[];
};
/** `way`: which way `steps` are; `another` is the other one (show-me-how.ts, Example). */
export type OpenedWordLesson = WordLessonView & { way: Way };

/** What the rules of kinds.ts need, from the question as this child has it. */
function askOf(item: Item, subject: string, grade: number): Ask | null {
  const { tap, mark } = item;
  if (!tap || !mark) return null;
  const text = new Map(tap.options.map((o) => [o.key, o.text]));
  const right =
    tap.format === "order" || tap.format === "match"
      ? []
      : (Array.isArray(mark.answer) ? mark.answer : [String(mark.answer)]).map((k) =>
          tap.format === "true_false" ? k : (text.get(k) ?? k),
        );
  return {
    subject,
    grade,
    language: tap.language ?? "en",
    format: tap.format,
    prompt: tap.prompt,
    options: tap.format === "true_false" ? [] : tap.options.map((o) => o.text),
    right,
    ...(tap.passage && { passage: tap.passage.text }),
    ...(tap.targets && { targets: tap.targets.map((t) => t.text) }),
    pictures: tap.options.map((o) => o.emoji),
    hideWords: tap.showWords === false,
    ...(tap.picture && { picture: tap.picture.emoji }),
    hint: tap.hint,
  };
}

/** The question this child has in front of them, where a lesson may help. */
async function current(db: Db, learnerId: string, sessionId: string) {
  if (!z.uuid().safeParse(sessionId).success) return null;
  const s = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: "practice" },
    select: { id: true, plan: true, completedAt: true, _count: { select: { attempts: true } } },
  });
  if (!s) return null;
  // A copy, so that a change to the plan never changes the stored version read with it.
  const plan = structuredClone(s.plan) as unknown as Plan;
  if (plan.noHints || (s.completedAt && !plan.pending)) return null;
  const index = plan.pending?.index ?? s._count.attempts;
  const item = plan.pending?.step === "twin" ? plan.pending.twin : plan.items[index];
  if (!item?.tap) return null;
  const question = await db.question.findUnique({
    where: { id: item.questionId },
    select: {
      authoredKey: true,
      objective: {
        select: {
          topic: {
            select: { grade: { select: { number: true } }, subject: { select: { code: true } } },
          },
        },
      },
    },
  });
  const topic = question?.objective.topic;
  const asked = topic && askOf(item, topic.subject.code, topic.grade.number);
  const ask = asked && question.authoredKey ? { ...asked, id: question.authoredKey } : asked;
  return ask && topic ? { s, plan, index, ask, topic } : null;
}

/** The kind of a hand-written question (kinds.ts); null when no rule is sure. */
export function wordKindOf(item: Pick<Item, "tap" | "mark">, subject: string, grade: number) {
  const ask = askOf({ questionId: "", ...item }, subject, grade);
  return ask && wordKind(ask);
}

/**
 * The subject lessons this screen can show. `pictures`: it draws them (the website). Reading a map
 * is nothing without the map, so another screen does not get those.
 */
const drawnFor = (q: Ask, opts: { pictures?: boolean }): SubjectLesson[] =>
  subjectLessons(q).filter((l) => opts.pictures || !MAPS.includes(l.kind));

/** A question before it is in a round. A drawn lesson belongs to its `authoredKey`. */
type Unasked = Pick<Item, "tap" | "mark"> & { authoredKey?: string | null };
const askUnasked = ({ authoredKey, ...item }: Unasked, subject: string, grade: number) => {
  const ask = askOf({ questionId: "", ...item }, subject, grade);
  return ask && authoredKey ? { ...ask, id: authoredKey } : ask;
};

/** The drawn lessons of a stored question, maps as well: what the website shows. */
export function subjectLessonsOf(item: Unasked, subject: string, grade: number): SubjectLesson[] {
  const ask = askUnasked(item, subject, grade);
  return ask ? drawnFor(ask, { pictures: true }) : [];
}

/** Is there a lesson for this question, before it is in a round? */
export function hasWordLesson(item: Unasked, subject: string, grade: number): boolean {
  const ask = askUnasked(item, subject, grade);
  return !!ask && (drawnFor(ask, {}).length > 0 || lessonsFor(ask).length > 0);
}

/** The real lessons (never a clue made from the question itself) for a question not asked yet: the drawn
 * ones where there are any, as `openWordLesson` does (no maps: the phone cannot draw those). */
export function wordLessonsFor(item: Unasked, subject: string, grade: number) {
  const ask = askUnasked(item, subject, grade);
  if (!ask) return [];
  const drawn = drawnFor(ask, {});
  return drawn.length > 0 ? drawn : lessonsFor(ask).filter((l) => l.kind !== "clue");
}

/** Is there a lesson for the question on the screen? Records nothing. */
export async function wordLessonOffered(
  db: Db,
  learnerId: string,
  sessionId: string,
  opts: { drafts: boolean; pictures?: boolean },
): Promise<boolean> {
  if (!opts.drafts) return false;
  const now = await current(db, learnerId, sessionId);
  return !!now && (drawnFor(now.ask, opts).length > 0 || lessonsFor(now.ask).length > 0);
}

/**
 * No screen holds only a sentence. "Now you" stands beside the child's own question; a step in
 * between keeps what the child has just found; a first step shows the example's question.
 */
export function withBoard(steps: WordStep[], example: string, q: Ask): WordStep[] {
  let seen = [example];
  return steps.map((step, i) => {
    if (step.act?.kind === "judge" || step.emoji) return step;
    if (step.act) seen = step.act.cards.filter((c) => c.fits).map((c) => c.text);
    else if (step.show) seen = step.show;
    else if (i === steps.length - 1 && i > 0 && q.prompt.length <= 160)
      return { ...step, show: [q.prompt], ...(q.picture && { emoji: q.picture }) };
    else return { ...step, show: seen };
    return step;
  });
}

function screenSteps(steps: WordStep[], rng: Rng): StepView[] {
  return steps.map(({ act, ...step }) => {
    if (!act) return step;
    if (act.kind === "judge") return { ...step, act };
    let turn = 0;
    const cards = act.cards.map((c) => ({
      ...c,
      place: act.kind === "order" && c.fits ? turn++ : null,
    }));
    if (act.kind !== "order") return { ...step, act: { ...act, cards } };
    // "Put in order" never starts in the right order.
    let shown = shuffle(rng, cards);
    for (let i = 0; i < 20 && shown[0].place === 0; i++) shown = shuffle(rng, cards);
    return { ...step, act: { ...act, cards: shown } };
  });
}

/** Did the first way not help this child with this kind of question today? */
async function failedForThisKind(
  db: Db,
  learnerId: string,
  { s, index, ask }: NonNullable<Awaited<ReturnType<typeof current>>>,
): Promise<boolean> {
  const kind = wordKind(ask);
  const drawn = drawnKind(ask.id);
  return startsWithSecondWay<Item>(db, learnerId, {
    sessionId: s.id,
    same: (item, place, at) => {
      if (drawn) return drawnKind(item.authoredKey) === drawn;
      // No rule for its kind (kinds.ts): then only the question itself counts.
      if (!kind) return at.sessionId === s.id && at.index === index;
      return wordKindOf(item, place.subject, place.grade) === kind;
    },
  });
}
/** What the lesson of a question not asked yet is about: its drawn lesson, else its kind. */
export const lessonKindOf = (item: Unasked, subject: string, grade: number) => {
  const drawn = drawnKind(item.authoredKey ?? undefined);
  return drawn ? `drawn ${drawn}` : wordKindOf(item, subject, grade);
};
/**
 * The skill of a question (skill.ts): its kind, the side of it that is asked and the lessons that fit.
 * Null: no lesson settles it. Read with the question's own key, as the lesson on the screen is.
 */
export const lessonSkillOf = (item: Unasked, subject: string, grade: number) => {
  const ask = askUnasked(item, subject, grade);
  return drawnSkill(item.authoredKey) ?? (ask && wordSkill(ask));
};
const drawnKind = (key: string | undefined) => (key ? ATTACHED[key]?.kind : undefined);

/** A drawn subject lesson, with the same lesson in words beside it. */
function drawnView(lesson: SubjectLesson, q: Ask, rng: Rng, way: Way): OpenedWordLesson {
  const { kind, prompt, steps, another } = lesson;
  const inWords = (list: SubjectLesson["steps"]) =>
    screenSteps(withBoard(asWordSteps(list, q.language), prompt, q), rng);
  return {
    language: q.language,
    prompt,
    subject: {
      kind,
      prompt,
      steps,
      ...(another && { another }),
      grade: q.grade,
      question: q.prompt,
      choices: q.options,
    },
    steps: inWords(steps),
    way,
    ...(another && { another: inWords(another) }),
  };
}

/** Opens the lesson: records that the child had help, then gives it. Null: nothing to show. */
export async function openWordLesson(
  db: Db,
  learnerId: string,
  sessionId: string,
  opts: { drafts: boolean; rng?: Rng; pictures?: boolean },
): Promise<OpenedWordLesson | null> {
  if (!opts.drafts) return null;
  const rng = opts.rng ?? Math.random;
  for (let tries = 0; tries < 5; tries++) {
    const now = await current(db, learnerId, sessionId);
    const own = now ? drawnFor(now.ask, opts) : [];
    const words = own.length === 0 && now ? wordLesson(now.ask, rng) : null;
    if (!now || !(own.length > 0 || words)) return null;
    const other = await failedForThisKind(db, learnerId, now);
    // When the second way comes first, a lesson that has one goes before a lesson that has not.
    const twoWays = <T extends { another?: unknown[] }>(all: T[]) => {
      const two = other ? all.filter((l) => !!l.another?.length) : [];
      return two.length > 0 ? two : null;
    };
    const firstDrawn = own.length > 0 ? pick(rng, twoWays(own) ?? own) : null;
    const wordsTwo = words && twoWays(lessonsFor(now.ask));
    const firstWords = wordsTwo ? pick(rng, wordsTwo) : words;
    const drawn = firstDrawn && other ? secondWayFirst(firstDrawn) : firstDrawn;
    const lesson = firstWords && other ? secondWayFirst(firstWords) : firstWords;
    // What this screen really gets. The phone cannot draw a map: there a question about one has
    // another lesson or none, and a clue is about the question itself only.
    const subject = now.topic.subject.code;
    const about = drawn
      ? drawnSkill(now.ask.id)
      : lesson && lesson.kind !== "clue"
        ? wordSkill(now.ask)
        : null;
    const taught = stepIsOn(subject) && about ? skillName(subject, about.kind, about) : null;
    // The round changed meanwhile: look again.
    if (!(await recordHelp(db, now, taught))) continue;
    if (drawn) return drawnView(drawn, now.ask, rng, beginsWith(drawn, other));
    if (!lesson) return null;
    return {
      language: now.ask.language,
      prompt: lesson.prompt,
      ...(lesson.kind === "clue" && { own: true as const }),
      steps: screenSteps(withBoard(lesson.steps, lesson.prompt, now.ask), rng),
      way: beginsWith(lesson, other),
      ...(lesson.another && {
        another: screenSteps(withBoard(lesson.another, lesson.prompt, now.ask), rng),
      }),
    };
  }
  return null;
}

/** False when the round changed since it was read (then nothing is written). */
async function recordHelp(
  db: Db,
  { s, plan, index }: NonNullable<Awaited<ReturnType<typeof current>>>,
  taught: string | null,
): Promise<boolean> {
  if (plan.pending?.step === "twin") return true;
  if (plan.pending) {
    if (plan.pending.exampleShown) return true;
    plan.pending.exampleShown = true;
  } else {
    const first = index === 0 && taught !== null && plan.taughtSkill !== taught;
    if (plan.exampleBefore?.includes(index) && !first) return true;
    plan.exampleBefore = [...new Set([...(plan.exampleBefore ?? []), index])];
    if (first) plan.taughtSkill = taught;
  }
  // Written only if neither the plan nor the number of answers changed in between: an answer that
  // arrives at the same moment never leaves the next question without its record.
  const changed = await db.$executeRaw`
    UPDATE app.practice_sessions
    SET plan = ${JSON.stringify(plan)}::jsonb
    WHERE id = ${s.id}::uuid
      AND plan = ${JSON.stringify(s.plan satisfies Prisma.JsonValue)}::jsonb
      AND (SELECT count(*) FROM app.attempts a WHERE a."practiceSessionId" = ${s.id}::uuid)
          = ${s._count.attempts}`;
  return changed === 1;
}
