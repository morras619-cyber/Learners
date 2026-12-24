/**
 * NO ANSWER UNDER A PICTURE (A-SAF-5, CAR1 ASM-04, 24 December 2026). A hand-written question can
 * show one picture with its name printed under it ("picture", Stage 35). When that printed name
 * IS a right answer ("Which word matches the picture?" with "boek" under the book; "We go to
 * school on the ___." with "bus" under the bus), the child matches text to text and the question
 * no longer checks reading. The server then hides the printed name (it stays the picture's
 * screen-reader name, as with showWords: false). The guard over every question file is
 * picture-word-leak.test.ts.
 *
 * It counts as giving the answer when the printed name (after a leading "a", "an", "the", "die"
 * or "'n", curly or straight, quotes and end punctuation) IS a right answer, or appears as a whole
 * word in a right answer and in no wrong one, and not in the prompt ("Dit is Ouma." beside "Dit
 * is Oupa."): then the child can match the word instead of reading (review of 24 Dec 2026).
 */
import type { QuestionDef } from "./formats";
import { isPictureWord, pictureName } from "./pictures";

/** A word or phrase as the child would see it, without a leading article or end punctuation. */
export function plainWord(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFC")
    .replace(/[\u2018\u2019]/gu, "'")
    .replace(/["\u201c\u201d]/gu, "")
    .replace(/[.!?,;:]+$/u, "")
    .trim()
    .replace(/^(?:'n|a|an|the|die)\s+/u, "")
    .trim();
}

/** A match's answer is a map of pairs; the other formats give one key or a list of keys. */
function answerKeys(q: QuestionDef): string[] {
  const a = q.answer as unknown;
  if (a && typeof a === "object" && !Array.isArray(a)) return Object.keys(a);
  return (Array.isArray(a) ? a : [a]).map(String);
}

/** The right answers' words, in one language. */
function rightWords(q: QuestionDef, block: { options?: Record<string, string> }): string[] {
  const keys = answerKeys(q);
  if (q.format === "build_word") return [String(q.answer)];
  if (q.format === "spell") {
    const accept = (q as { accept?: string[] }).accept ?? [];
    return [String(q.answer), ...accept];
  }
  if (q.format === "order") return [keys.map((k) => block.options?.[k] ?? "").join("")];
  if (q.format === "true_false") return [];
  return keys.map((k) => block.options?.[k]).filter((w): w is string => typeof w === "string");
}

/** Whether the printed name under the question's picture would show a right answer. */
export function pictureWordGivesAnswer(q: QuestionDef, language: "en" | "af"): boolean {
  if (!q.picture || !isPictureWord(q.picture)) return false;
  const block = q[language];
  if (!block) return false;
  const name = plainWord(pictureName(q.picture, language) ?? q.picture);
  const right = rightWords(q, block);
  if (right.some((w) => plainWord(w) === name)) return true;
  // A whole word in a right answer only, and not in the prompt.
  const word = new RegExp(
    `(?<![\\p{L}'])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`,
    "u",
  );
  const keys = new Set(answerKeys(q));
  const wrong = Object.entries(block.options ?? {})
    .filter(([k]) => !keys.has(k))
    .map(([, w]) => w);
  const inRight = right.some((w) => word.test(w.toLowerCase()));
  const inWrong = wrong.some((w) => word.test(w.toLowerCase()));
  return inRight && !inWrong && !word.test(block.prompt.toLowerCase());
}
