/**
 * When a young child is told, in one short line, to ask someone to read with them (#109, 26
 * December 2026). There are no recordings yet, so this is only for the few questions that Grades 1
 * to 3 cannot begin without reading:
 *
 *  - a maths story with no picture that is longer than the lessons for these grades ever ask a child
 *    to read at once (YOUNG_BUBBLE_WORDS, already kept by how-to/words.test.ts);
 *  - in Grade 1, the first question of a round in the language the child only starts to learn (the
 *    parent is asked the same: readWithChildNote in read-aloud.ts). Not at every question, and not
 *    where the child must find a written word: hearing that word read would do the task.
 *
 * Never for a passage or another question in the child's own language, where reading is what is
 * practised; never in a challenge without hints, a test or a check-up; never once a recording is
 * there. It opens nothing and records nothing.
 */
import { countWords, YOUNG_BUBBLE_WORDS } from "@/practice/how-to/words";
import { clipUrl } from "./read-aloud";

/** "Find this word: bag" / "Soek dié woord: tas": reading the word is the task. */
const FIND_WORD = /^(Find this word|Soek dié woord)\b/;
export const findsWrittenWord = (prompt: string) => FIND_WORD.test(prompt.normalize("NFC").trim());

type Asked = {
  grade: number;
  /** The question's place in the round, from 0. */
  index: number;
  prompt: string;
  /** The child's language, and the question's own (a language subject). */
  language: string;
  ownLanguage?: string;
  /** Not a template: a stored question, with or without a passage. */
  stored: boolean;
  passage: boolean;
  picture: boolean;
  noHints: boolean;
};

export function askToRead(q: Asked): boolean {
  const own = q.ownLanguage ?? q.language;
  return !clipUrl(own === "af" ? "af" : "en", q.prompt) && needsReader(q);
}

/** The same rule before looking for a recording: the phone may not be able to play one. */
export function needsReader(q: Asked): boolean {
  if (q.grade > 3 || q.noHints || q.passage) return false;
  const own = q.ownLanguage ?? q.language;
  if (q.stored)
    return q.grade === 1 && own !== q.language && q.index === 0 && !findsWrittenWord(q.prompt);
  return !q.picture && countWords(q.prompt) > YOUNG_BUBBLE_WORDS;
}
