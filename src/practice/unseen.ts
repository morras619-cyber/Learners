/**
 * Questions this child never had on the screen, for a check that only counts new ones (the shared
 * skill step, planner/skill-check.ts). "The same question" is the evidence reader's own rule
 * (exams/own-work.ts, `sameQuestionKey`): a question made by code comes back with new numbers, but a
 * small set of pictures runs out, and then there is nothing new to ask. It never fills up with an
 * old one: too few is no check. A question with only two answers is never asked: a right answer there
 * can be a guess (one-of-two.ts).
 */
import "@/practice/fair-draw";
import type { Db } from "@/db/client";
import { sameQuestionKey } from "@/exams/own-work";
import { messagesFor } from "@/i18n";
import { toLanguage } from "@/i18n/languages";
import { easyWays } from "./easy-answers";
import { LEVELS, type Level } from "./levels";
import { questionKey } from "./no-repeats";
import { seededRng, shuffle, type Rng } from "./numbers";
import { ofTwo } from "./one-of-two";
import { tapVariant, templateVariant, type PracticeQuestion, type Variant } from "./session";

/**
 * A question, and for one made by code how it is asked: the same at every level, for a check stays at
 * the one level it was made for.
 */
export type Unseen = { question: PracticeQuestion; level: Level; variants?: Variant[] };

/** What this child met of these questions: in practice, after help and in practice tests. */
export async function metBefore(db: Db, learnerId: string, questionIds: string[]) {
  const where = { questionId: { in: questionIds } };
  const select = { questionId: true, shown: true } as const;
  const rows = (
    await Promise.all([
      db.attempt.findMany({ where: { ...where, learnerProfileId: learnerId }, select }),
      db.helpTry.findMany({ where: { ...where, learnerProfileId: learnerId }, select }),
      db.practiceTestAnswer.findMany({
        where: { ...where, practiceTest: { learnerProfileId: learnerId } },
        select,
      }),
    ])
  ).flat();
  return {
    ids: new Set(rows.map((r) => r.questionId!)),
    keys: new Set(rows.map((r) => sameQuestionKey(r.questionId!, r.shown))),
  };
}

/** How the evidence reader will know it again (session.ts stores these parts of a question). */
const keyOf = (q: PracticeQuestion, v: Variant) =>
  sameQuestionKey(q.id, {
    prompt: v.prompt,
    choices: v.choices ?? null,
    correctAnswer: v.answer,
    workedStep: v.workedStep,
  });

/** Draw this many times before saying that there is no other. */
const DRAWS = 60;

/**
 * So many questions that are new to the child and differ from each other; null: there are fewer.
 * `fits`: only sums that ask the right skill.
 */
export function unseenQuestions(
  questions: readonly PracticeQuestion[],
  met: Awaited<ReturnType<typeof metBefore>>,
  size: number,
  opts: {
    language: unknown;
    level: Level;
    fits?: (q: PracticeQuestion, v: Variant) => boolean;
    /** So many at most that one little rule gets right (easy-answers.ts); not given: no matter. */
    most?: number;
    rng?: Rng;
  },
): Unseen[] | null {
  const { level, rng = Math.random } = opts;
  const m = messagesFor(toLanguage(opts.language));
  const taken = new Set(met.keys);
  const onScreen = new Set<string>();
  const out: Unseen[] = [];
  const easy = new Map<string, number>();

  function made(q: PracticeQuestion): Variant[] | null {
    const start = Math.floor(rng() * 1_000_000_000);
    for (let n = 0; n < DRAWS; n++) {
      const v = templateVariant(q.templateKey!, q.params, level, seededRng(start + n), m);
      if (ofTwo(v) || taken.has(keyOf(q, v)) || onScreen.has(questionKey(v))) continue;
      const ways = easyWays(v);
      if (ways.some((w) => (easy.get(w) ?? 0) >= (opts.most ?? Infinity))) continue;
      if (opts.fits && !opts.fits(q, v)) continue;
      for (const w of ways) easy.set(w, (easy.get(w) ?? 0) + 1);
      taken.add(keyOf(q, v));
      onScreen.add(questionKey(v));
      return LEVELS.map(() => v);
    }
    return null;
  }

  let turn = shuffle(rng, [...questions]);
  while (out.length < size && turn.length > 0) {
    const again: PracticeQuestion[] = [];
    for (const q of turn) {
      if (out.length === size) break;
      if (!q.templateKey) {
        // Hand-written: asked once, ever.
        const language = toLanguage(opts.language);
        if (!met.ids.has(q.id) && !ofTwo(tapVariant(q.authoredKey!, q.content, language, rng)))
          out.push({ question: q, level });
        continue;
      }
      const variants = made(q);
      if (!variants) continue;
      out.push({ question: q, level, variants });
      again.push(q);
    }
    turn = again;
  }
  return out.length === size ? out : null;
}
