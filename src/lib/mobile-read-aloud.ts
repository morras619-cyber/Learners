/**
 * "Read to me" for the phone app (#109, FD-0100). The website decides, the phone only shows: which
 * words have an approved recording (`clipUrl`, the same clip ids), and where a young child is told
 * to ask someone to read (`needsReader`, the same rule). The phone gets an address only for words
 * that have a recording; there is none yet, so nothing is sent for one. Options, hints,
 * explanations and passages are never given an address. Tests, check-ups and the questions of a
 * guided adventure do not come through here.
 */
import { findsWrittenWord, needsReader } from "@/questions/ask-to-read";
import { clipUrl, readText, type ReadPart } from "@/questions/read-aloud";
import type { PhoneLesson, PhoneWordLesson } from "./mobile-lesson";

const lang = (language: string) => (language === "af" ? "af" : "en");

/** `reads`: the address of the recording, by the exact words on the screen. Absent without any. */
export function readsFor(language: string, texts: (string | undefined)[], part: ReadPart) {
  const reads: Record<string, string> = {};
  for (const text of texts) {
    const url = text && clipUrl(lang(language), text, part);
    if (text && url) reads[readText(text)] = url;
  }
  return Object.keys(reads).length > 0 ? { reads } : {};
}

/** Every line the phone can say in a lesson: never an answer to choose, never the question. */
export const lessonLines = (lesson: PhoneLesson) =>
  lesson.ways
    .flat()
    .flatMap((step) => [
      step.say,
      step.act?.say,
      ...(step.act?.kind === "pick" ? step.act.options.map((o) => o.reply) : []),
    ]);

export const wordLessonLines = (lesson: PhoneWordLesson) =>
  lesson.ways.flat().flatMap(({ say, act }) => {
    if (!act) return [say];
    if (act.kind !== "judge") return [say, ...act.cards.flatMap((c) => [c.reply, c.early])];
    return [
      say,
      act.start,
      act.end?.none,
      act.end?.one,
      act.end?.many,
      ...act.buttons.map((b) => b.reply),
    ];
  });

type Shown = {
  prompt: string;
  visual: unknown;
  tap?: { language?: string; passage?: unknown } | null;
};

/**
 * A practice question with, only where the website has them, `read` (the address of the recording of
 * its instruction; hand-written questions only) and `askToRead: true`.
 */
export function withReading<T extends Shown | null>(
  q: T,
  learner: { language: string; gradeNumber: number },
  at: { index: number; noHints: boolean },
): T & { read?: string; askToRead?: true } {
  if (!q) return q as T & { read?: string };
  const own = q.tap?.language ?? learner.language;
  // Never where finding the written word is the task: hearing it would do the task.
  const read = q.tap && !findsWrittenWord(q.prompt) ? clipUrl(lang(own), q.prompt) : null;
  const ask = needsReader({
    grade: learner.gradeNumber,
    index: at.index,
    prompt: q.prompt,
    language: learner.language,
    ownLanguage: q.tap?.language,
    stored: !!q.tap,
    passage: !!q.tap?.passage,
    picture: !!q.visual,
    noHints: at.noHints,
  });
  return { ...q, ...(read && { read }), ...(ask && { askToRead: true as const }) };
}
