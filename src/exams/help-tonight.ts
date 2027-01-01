/**
 * "Help tonight" (Stage 47): a 5-minute note for the parent before a test, for one topic:
 *
 * - Ask at supper: two questions from the app's own question bank for that topic, with the
 *   answer. Questions the child got wrong recently come first, then questions not seen yet,
 *   then any; maths sums come from the templates (the code works out the answer).
 * - Watch out for: the child's own most common mix-up on the topic (only when it came back, by the
 *   same rule as the parent's topic page: one answer never describes a child), else a national
 *   pattern from the ANA reports (data/exams/national-mistakes.json) that this topic's questions
 *   can show, else nothing.
 *
 * Nothing new is invented and nothing is stored. Parent functions only reach the parent's own
 * children (readyForTest checks that).
 */
import "@/practice/fair-draw";
import { readFileSync } from "node:fs";
import { z } from "zod";
import type { Db } from "@/db/client";
import { evidenceOf } from "@/evidence/child";
import { usable } from "@/evidence/corrections";
import { mixUpsSaid } from "@/evidence/mix-up-came-back";
import { messagesFor } from "@/i18n";
import { toLanguage, type Language } from "@/i18n/languages";
import { addDays, todayInSA } from "@/lib/calendar";
import { TOP_LEVEL } from "@/practice/levels";
import { seededRng, type Rng } from "@/practice/numbers";
import {
  questionsForTopics,
  shownAnswer,
  tapVariant,
  templateVariant,
  type Variant,
} from "@/practice/session";
import type { StoredContent } from "@/questions/import";
import type { ReadyCard } from "./ready";

/** Questions from the last this-many days count as "wrong recently" and "seen". */
const ASKED_DAYS = 60;
export const SUPPER_QUESTIONS = 2;

const NationalFile = z.object({
  note: z.string(),
  source: z.string(),
  subjects: z.array(z.string()).min(1),
  grades: z.array(z.number().int().min(1).max(7)).min(1),
  areas: z.array(z.object({ codes: z.array(z.string().min(1)).min(1), en: z.string().min(5) })),
});
let national: z.infer<typeof NationalFile> | undefined;
export function nationalMistakes() {
  national ??= NationalFile.parse(
    JSON.parse(readFileSync("data/exams/national-mistakes.json", "utf8")),
  );
  return national;
}

type Learner = {
  id: string;
  gradeNumber: number;
  language: string;
  homeLanguage: string;
  artForms: string[];
};

export type SupperQuestion = { question: string; choices: string[]; answer: string };
export type HelpTonight = {
  topic: { id: string; title: string };
  questions: SupperQuestion[];
  watchOut: { kind: "own" | "national"; text: string; source?: string } | null;
};

/** The topic to help with tonight: the one needing most work, else the next one planned. */
export function helpTopic(card: ReadyCard, nextPlanned: string | null) {
  // Never a topic the Educational Brain rests now: supper practice would work against the rest.
  const practised = card.topics.filter((t) => t.practise && !t.resting);
  return (
    practised.find((t) => t.readiness === "needs_work") ??
    practised.find((t) => t.id === nextPlanned) ??
    practised.find((t) => t.readiness !== "ready") ??
    practised[0] ??
    null
  );
}

/** A question as plain words for a parent to read aloud. */
export function supperQuestion(v: Variant): SupperQuestion {
  const tap = v.tap;
  const picture = tap?.picture ? `${tap.picture.emoji} ` : "";
  const choices =
    v.choices ??
    (tap &&
    ["choose_one", "choose_all", "true_false", "best_explanation", "word_bank"].includes(tap.format)
      ? tap.options.map((o) => o.text)
      : []);
  return { question: `${picture}${v.prompt}`, choices, answer: shownAnswer(v) };
}

type Question = Awaited<ReturnType<typeof questionsForTopics>>[number];

function variantOf(q: Question, rng: Rng, language: Language): Variant | null {
  if (q.source === "template") {
    return templateVariant(q.templateKey!, q.params, TOP_LEVEL, rng, messagesFor(language));
  }
  const content = q.content as unknown as StoredContent;
  // A question about a reading passage needs the passage: not for supper.
  if (content.passageText) return null;
  // The parent's language, unless the question only exists in its own language.
  return tapVariant(q.authoredKey!, q.content, toLanguage(content.ownLanguage ?? language), rng);
}

export async function helpTonight(
  db: Db,
  learner: Learner,
  topic: { id: string; title: string },
  subjectCode: string,
  opts: { allowDraftContent: boolean; now?: Date; rng?: Rng; language?: Language },
): Promise<HelpTonight> {
  const language = opts.language ?? "en";
  const today = todayInSA(opts.now);
  // The same questions all evening; different ones tomorrow.
  const rng = opts.rng ?? seededRng(hash(`${learner.id}:${topic.id}:${today}`));
  const pool = await questionsForTopics(db, learner, [topic.id], opts.allowDraftContent);
  const since = new Date(`${addDays(today, -ASKED_DAYS)}T00:00:00+02:00`);
  const attempts = await db.attempt.findMany({
    where: {
      learnerProfileId: learner.id,
      objective: { topicId: topic.id },
      answeredAt: { gte: since },
    },
    select: {
      questionId: true,
      diagnosticItemId: true,
      diagnosticItem: { select: { generatorKey: true } },
      shown: true,
      isCorrect: true,
      answeredAt: true,
      question: { select: { authoredKey: true } },
      skill: { select: { code: true } },
    },
    orderBy: { answeredAt: "desc" },
  });

  // Ask at supper: wrong recently, then not seen, then the rest (templates any time).
  const wrong = new Set(
    attempts
      .filter((a) => !a.isCorrect && usable(a, a.question, a.skill?.code).mark)
      .map((a) => a.questionId),
  );
  const seen = new Set(attempts.map((a) => a.questionId));
  const rank = (q: Question) => (wrong.has(q.id) ? 0 : !seen.has(q.id) ? 1 : 2);
  const ordered = [...pool]
    .map((q) => ({ q, r: rank(q), k: rng() }))
    .sort((a, b) => a.r - b.r || a.k - b.k)
    .map((x) => x.q);
  const questions: SupperQuestion[] = [];
  for (const q of ordered) {
    if (questions.length >= SUPPER_QUESTIONS) break;
    const v = variantOf(q, rng, language);
    if (v) questions.push(supperQuestion(v));
  }

  // Watch out for: the child's own mix-up, said only where the parent's topic page says it too, by
  // the one rule for both (src/evidence/mix-up-came-back.ts); else a national pattern.
  const evidence = await evidenceOf(db, learner.id, [topic.id]);
  const back = (await mixUpsSaid(db, learner.id, evidence, [topic.id], language)).get(topic.id)!;
  let watchOut: HelpTonight["watchOut"] = null;
  const own = back.sort((a, b) => b.times - a.times)[0]?.text;
  if (own) watchOut = { kind: "own", text: own };
  else {
    const n = nationalMistakes();
    if (n.subjects.includes(subjectCode) && n.grades.includes(learner.gradeNumber)) {
      const codes = new Set(
        pool.flatMap((q) =>
          Object.keys(
            (q.content as { mixUpText?: Record<string, unknown> } | null)?.mixUpText ?? {},
          ),
        ),
      );
      const area = n.areas.find((a) => a.codes.some((c) => codes.has(c)));
      if (area) watchOut = { kind: "national", text: area.en, source: n.source };
    }
  }
  return { topic, questions, watchOut };
}

/** A small stable number from a string, for the evening's choice of questions. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
