/**
 * "Which part is confusing?", for the worked solution on the child's screen (./own-solution). The
 * choices go along with the solution; a part is worked out again on the server when the child taps it.
 *
 * Only for the question that has just ended without the right answer, in this child's own practice
 * round with help, and where draft lessons may be shown. Everything else gets null: the answer is
 * still a secret, the answer was right, the child is on the next question already, or another child
 * asks. Only reads: what a child asks for here is a request for help, never a finding, so nothing
 * is written down about it.
 */
import "@/practice/fair-draw";
import type { Db } from "@/db/client";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import type { DoStep } from "./how-to/act";
import { numbersIn } from "./how-to/kit";
import { onePart, ownSolution, solutionParts, type Finished, type Parts } from "./own-solution";

type Asked = {
  questionId: string;
  templateKey?: string | null;
  prompt?: string;
  answer?: string;
  choices?: string[];
};
type Slot = Asked & { variants?: Asked[]; level?: number };
type Plan = {
  items: Slot[];
  language?: string;
  noHints?: boolean;
  pending?: { index: number; step: string; twin?: Asked };
};
type At = { sessionId: string; index: number };

/** Asks about a number: the number itself must wait, its factors are in every lesson. */
const PRIME = "prime-factors";
/** In other questions a digit says nothing about an answer, and no lesson could do without them. */
const SMALL = 10;

/** The numbers of a question that still comes, which a lesson may not work out. */
function numbersOf(x: Asked, key: string | null | undefined): number[] {
  if (key === PRIME) return numbersIn(x.prompt ?? "");
  const texts = [x.prompt ?? "", String(x.answer ?? ""), ...(x.choices ?? [])];
  return texts.flatMap(numbersIn).filter((n) => n >= SMALL);
}

/** Every number of the open new question and of the questions after this one, at every level. */
export function stillToCome(plan: Plan, index: number): number[] {
  const twin = plan.pending?.twin;
  const later = plan.items.slice(index + 1);
  return [
    ...new Set([
      ...(twin ? numbersOf(twin, twin.templateKey) : []),
      ...later.flatMap((x) =>
        [x, ...(x.variants ?? [])].flatMap((v) => numbersOf(v, x.templateKey)),
      ),
    ]),
  ];
}

/** The question whose worked solution may be on the screen now, or null. */
async function endedQuestion(db: Db, learnerId: string, at: At) {
  const s = await db.practiceSession.findFirst({
    where: { id: at.sessionId, learnerProfileId: learnerId, kind: "practice" },
    select: { plan: true, _count: { select: { attempts: true } } },
  });
  const plan = s?.plan as unknown as Plan | undefined;
  const slot = plan?.items[at.index];
  if (!s || !plan || !slot || plan.noHints || at.index !== s._count.attempts - 1) return null;
  const attempt = await db.attempt.findFirst({
    where: {
      practiceSessionId: at.sessionId,
      questionIndex: at.index,
      learnerProfileId: learnerId,
    },
    select: {
      isCorrect: true,
      helpTries: { select: { step: true, isCorrect: true, shown: true } },
    },
  });
  const tries = attempt?.helpTries ?? [];
  // Right the first time or after help: no worked solution opens by itself. Still trying: a secret.
  if (!attempt || attempt.isCorrect || tries.some((t) => t.isCorrect)) return null;
  const open = plan.pending?.index === at.index ? plan.pending.step : null;
  if (open === "again") return null;
  const twin = tries.find((t) => t.step === "twin")?.shown as
    { prompt?: string; correctAnswer?: string; templateKey?: string | null } | null | undefined;
  const own = slot.variants ? slot.variants[(slot.level ?? 1) - 1] : slot;
  const [prompt, answer, key] = twin
    ? [twin.prompt, twin.correctAnswer, twin.templateKey]
    : [own?.prompt, own?.answer, slot.templateKey];
  if (!prompt || answer === undefined) return null;
  return { plan, slot, key, q: { prompt, answer: String(answer) } satisfies Finished };
}

/** The parts of the worked solution on the screen, with the lessons; null where there is none. */
export async function partsNow(
  db: Db,
  learnerId: string,
  at: At,
  opts: { drafts: boolean },
): Promise<{ q: Finished; grade: number; parts: Parts } | null> {
  if (!opts.drafts) return null;
  const ended = await endedQuestion(db, learnerId, at);
  if (!ended) return null;
  const { plan, slot, q } = ended;
  const question = await db.question.findUnique({
    where: { id: slot.questionId },
    select: {
      templateKey: true,
      objective: { select: { topic: { select: { grade: { select: { number: true } } } } } },
    },
  });
  const key = ended.key ?? question?.templateKey;
  if (!question || !key) return null;
  const grade = question.objective.topic.grade.number;
  const words = { grade, m: messagesFor(plan.language), h: howToMessagesFor(plan.language) };
  const solved = ownSolution(key, q, words);
  if (!solved) return null;
  const parts = solutionParts(key, q, words, solved, stillToCome(plan, at.index));
  return parts && { q, grade, parts };
}

/** One part as a lesson to play: its own example, and last the place in the child's own solution. */
export type PartLesson = {
  heading: string;
  prompt: string;
  steps: DoStep[];
  another?: DoStep[];
  /** The other way of the lesson is offered here already, before the last step. */
  wayFrom: number;
  grade: number;
  /** What the last button says, and the step of the solution it goes back to (0 is the first). */
  backTo: string;
  at: number;
};

/**
 * The lesson for the part the child tapped. `second`: the child came from the second way of the
 * solution, so it ends with, and goes back to, a step of that way.
 */
export async function partLesson(
  db: Db,
  learnerId: string,
  at: At,
  ask: { part: string; second: boolean },
  opts: { drafts: boolean },
): Promise<PartLesson | null> {
  const now = await partsNow(db, learnerId, at, opts);
  const part = now && onePart(now.parts, ask.part);
  if (!part) return null;
  const { at: step, bridge } = ask.second ? part.back.another : part.back.steps;
  return {
    heading: part.label,
    prompt: part.prompt,
    steps: [...part.steps, bridge],
    ...(part.another && { another: [...part.another, bridge] }),
    wayFrom: part.steps.length - 1,
    grade: now.grade,
    backTo: now.parts.backTo,
    at: step,
  };
}
