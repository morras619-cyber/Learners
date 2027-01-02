/**
 * "Which part is confusing?", for the worked solution on the child's screen (./own-solution). The
 * four short lessons go along with the solution, so that they play without internet and hold up
 * nothing: together about as big as one small picture (own-solution/prime-parts.test.ts measures it).
 *
 * Only for the question that has just ended without the right answer, in this child's own practice
 * round with help, and where draft lessons may be shown. Everything else gets null: the answer is
 * still a secret, the answer was right, the child is on the next question already, or another child
 * asks. Only reads: what a child looks at here is a request for help, never a finding, so nothing
 * is sent back or written down about it.
 */
import "@/practice/fair-draw";
import type { Db } from "@/db/client";
import { numbersIn, type Words } from "./how-to/kit";
import { solutionParts, type Finished, type Parts, type Solution } from "./own-solution";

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
    { prompt?: string } | null | undefined;
  const own = slot.variants ? slot.variants[(slot.level ?? 1) - 1] : slot;
  return { plan, prompt: twin ? twin.prompt : own?.prompt };
}

/** The parts of this worked solution, when it is the one that opens by itself now; else null. */
export async function partsNow(
  db: Db,
  learnerId: string,
  at: At,
  it: { key: string; q: Finished; words: Words; solved: Solution },
): Promise<Parts | null> {
  const ended = await endedQuestion(db, learnerId, at);
  if (!ended || ended.prompt !== it.q.prompt) return null;
  return solutionParts(it.key, it.q, it.words, it.solved, stillToCome(ended.plan, at.index));
}
