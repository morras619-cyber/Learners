/**
 * Language terms of Grades 4 to 7 (DRAFT, 1 January 2027): sounds that come back in a line, words
 * that are a picture, the drawing that fits the job, a burst of feeling, the small word before a
 * noun and words for numbers. Asked last: only for questions that no other rule knows.
 */
import type { Ask } from "./kinds";

export const TERM_KINDS = [
  "sound-pattern",
  "not-literal",
  "picture-plan",
  "feeling-word",
  "before-noun",
  "number-word",
] as const;
type Found = { kind: (typeof TERM_KINDS)[number]; ask: string } | null;

/** `bare`: the prompt in small letters, without what it quotes. */
export function termAsk(q: Ask, bare: string): Found {
  const one = q.format === "choose_one";
  const tf = q.format === "true_false";
  if (!one && !tf && q.format !== "choose_all") return null;
  // "What is assonance?" asks for the meaning of the word, which the lesson would tell.
  if (/^(what|wat) is |\b(meaning|betekenis)\b/.test(bare)) return null;
  const has = (re: RegExp) => re.test(bare);

  if (has(/\b(alliterati|alliterasie|assonan|onomatop|klanknaboots|naboots)/)) {
    if (has(/\b(not|nie) (rhyme|rym)\b/)) return null;
    const ask = has(/\balliter/) ? "start" : has(/\bassonan/) ? "vowel" : "noise";
    return { kind: "sound-pattern", ask };
  }
  if (one && has(/\b(graphic organiser|grafiese organiseerder)\b/)) {
    const right = (q.right[0] ?? "").toLocaleLowerCase("en");
    const ask = /venn/.test(right)
      ? "compare"
      : /sequence|flow|volgorde|vloei/.test(right)
        ? "order"
        : /mind map|breinkaart|kopkaart/.test(right)
          ? "ideas"
          : null;
    return ask && { kind: "picture-plan", ask };
  }
  if (q.passage) return null;
  if (has(/\b(figurative|figuratively|figuurlike?|literally|letterlik)\b/))
    return { kind: "not-literal", ask: "picture" };
  if (has(/\b(interjection|tussenwerpsel|uitroep)\b/)) return { kind: "feeling-word", ask: "find" };
  if (q.language === "en")
    return has(/\bdeterminers?\b/) ? { kind: "before-noun", ask: "find" } : null;
  if (one && has(/\blidwoord\b/))
    return { kind: "before-noun", ask: has(/\bonbepaalde\b/) ? "any" : "known" };
  if (has(/\b(rang)?telwoorde?\b/) && !has(/\bonbepaalde\b/))
    return { kind: "number-word", ask: "find" };
  return null;
}
