/**
 * More English tasks, Grades 1 to 7 (DRAFT, 2 January 2027). Asked after every other rule, and only
 * for English without a reading text: a question another rule knows keeps its lesson. Narrow on
 * purpose, like kinds.ts. Word meanings, picture words, facts to remember, borrowed words and
 * sayings are left out: there is no way of working to teach, and the explained answer serves them.
 */
import type { Ask } from "./kinds";

export const ENG_MORE_KINDS = [
  "the-one",
  "measure-word",
  "be-ing",
  "step-word",
  "word-family",
  "join-end",
  "hear-same",
  "first-sounds",
  "sound-count",
  "change-sound",
  "noun-kind",
  "tense-name",
  "join-sentences",
  "pronoun-kind",
  "speaker-trick",
  "order-signs",
] as const;
type Shared =
  | "compare"
  | "joining"
  | "sentence-job"
  | "who-word"
  | "how-word"
  | "same-meaning"
  | "word-parts"
  | "two-senses"
  | "abc"
  | "capitals"
  | "speech-indirect"
  | "speech-direct";
export type MoreAsk = { kind: (typeof ENG_MORE_KINDS)[number] | Shared; ask: string };
type Found = MoreAsk | null;

const low = (s: string) => s.toLocaleLowerCase("en").replace(/[‘’`]/g, "'").trim();
const only = (o: string[], words: string) => {
  const known = new Set(words.split(" "));
  return o.length > 1 && o.every((w) => known.has(w));
};

/** "The moon": there is only one. "A moon" is the wrong choice, and not "an" against "a". */
function theOne(q: Ask, o: string[], right: string): Found {
  if (q.format === "word_bank")
    return only(o, "a an the") && (right === "the" || (right === "a" && !o.includes("an")))
      ? { kind: "the-one", ask: right }
      : null;
  return q.grade < 4 && /^the is for one special thing/i.test(q.hint) && /\bthe \p{L}/u.test(right)
    ? { kind: "the-one", ask: "the" }
    : null;
}

function gap(q: Ask): Found {
  const o = q.options.map(low);
  const right = low(q.right[0] ?? "");
  const p = q.prompt;
  const young = q.grade < 4;
  const found = theOne(q, o, right);
  if (found || !young) return found;
  if (/^which word can we use with this thing\?$/i.test(q.hint.trim()))
    return { kind: "measure-word", ask: "one" };
  const er = o.some((w) => /er$/.test(w)) && o.some((w) => /est$/.test(w));
  const family = o.every((w) => w.replace(/^(more|most) /, "").slice(0, 2) === right.slice(0, 2));
  if (er && family && /er$/.test(right) && /\bthan\b/i.test(p))
    return { kind: "compare", ask: "two" };
  if (er && family && /est$/.test(right) && /\bthe ___/i.test(p))
    return { kind: "compare", ask: "all" };
  if (only(o, "and but so or because") && /\p{L},? ___ \p{L}/u.test(p))
    return { kind: "joining", ask: "young" };
  if (only(o, "is are am was were") && /___ \p{L}+ing\b/u.test(p))
    return { kind: "be-ing", ask: "one" };
  if (o.every((w) => /^(first|next|finally|then|once upon a time)$/.test(w)))
    return { kind: "step-word", ask: right === "first" ? "start" : "later" };
  if (
    /ly$/.test(right) &&
    o.some((w) => w !== right && right.startsWith(w)) &&
    /\bhow\b/i.test(q.hint)
  )
    return { kind: "how-word", ask: "young" };
  if (who(o)) return { kind: "who-word", ask: "he-his" };
  return /\bare in one family\.$/i.test(p) ? { kind: "word-family", ask: "goes" } : null;
}
const who = (o: string[]) =>
  only(o, "he she his her him they") &&
  o.some((w) => /^(he|she)$/.test(w)) &&
  o.some((w) => /^(his|her|him)$/.test(w));

// "Match each sentence to its kind" is left out: a lesson has to name the three kinds.
const JOB =
  /^(?:which sentence is an? (?:command|question|statement)\?|which one is an instruction\?|tap the instructions\.|which one asks a question\?|which sentence tells, not asks\?|which sentence needs a question mark\?)$/i;
const SAME = /^which (?:word )?means (?:the same as )?\p{L}+\?$/iu;
const GOES = /^which (?:goes with \p{L}+ and \p{L}+\?|are in the -\p{L}+ family\?)$/iu;
const ENDS_LIKE = /^which words? ends? like (?:this: -\p{L}+|\p{L}+)\?$/iu;
const PAGE =
  /\bgoes? on (?:the \p{L} page\b|which page\?)|^which word goes under \p{L}\?$|^which page (?:is|does) \p{L}+ (?:go )?on\?$/iu;
const HEAR =
  /^(?:tap|tap words with|tap words|where does|which has|which has a|which)?:?\s*.*(?:\bthe sound in \p{L}+\b|\blong [aeiou]\b|\b(?:c|g|ea) sounds? (?:like|as)\b|\bou like\b|\bthe f sound\b)/iu;
const FIRST =
  /^which (?:ones?|words?|names?) starts? (?:with \p{L}|like \p{L}+)\?$|^tap all that start with \p{L}\.$/iu;

function young(q: Ask): Found {
  const p = q.prompt.trim();
  const o = q.options.map(low);
  const right = low(q.right[0] ?? "");
  if (PAGE.test(p) && q.format !== "match") return { kind: "abc", ask: "first-letter" };
  if (JOB.test(p)) return { kind: "sentence-job", ask: "young" };
  if (q.format === "true_false")
    return /\b(two|three|four) sounds\.$/i.test(p) ? { kind: "sound-count", ask: "one" } : null;
  if (q.format !== "choose_one" && q.format !== "choose_all") return null;
  const the = theOne(q, o, right);
  if (the) return the;
  if (/^which word replaces \p{L}+, a (?:girl|boy)\?$/iu.test(p) && who(o))
    return { kind: "who-word", ask: "he-his" };
  if (SAME.test(p) && /same meaning|almost the same/i.test(q.hint))
    return { kind: "same-meaning", ask: "young" };
  if (GOES.test(p) || ENDS_LIKE.test(p)) return { kind: "word-family", ask: "goes" };
  if (/^which word does not belong\?$/i.test(p)) return { kind: "word-family", ask: "odd" };
  if (/^what does (?:un|re)\p{L}+ mean\?$|^what does \p{L}+ful mean\?$/iu.test(p))
    return /^what does (?:thoughtful|grateful|realise|unique)\b/i.test(p)
      ? null
      : { kind: "word-parts", ask: "mean" };
  const [, part, base] = /^add (ed|ly|ful|ness) to (\p{L}+)\./iu.exec(p)?.map(low) ?? [];
  if (base && right === base + part) return { kind: "join-end", ask: "one" };
  if (/^how many sounds(?:: \p{L}+)?\?$/iu.test(p)) return { kind: "sound-count", ask: "one" };
  if (/^change (?:the )?\p{L} in \p{L}+ to \p{L}\./iu.test(p))
    return { kind: "change-sound", ask: "one" };
  if (HEAR.test(p)) return { kind: "hear-same", ask: "one" };
  // "Scream" and "stream" start the same too: there the first sound alone does not decide.
  if (FIRST.test(p) && !/ like (?:st|sc|sh|th|ch)/i.test(p))
    return { kind: "first-sounds", ask: "one" };
  // "Which bat is an animal?": every sentence has the word in it.
  const word = /^which (\p{L}+) (?:is(?! very)|means|tells)\b/iu.exec(p)?.[1].toLowerCase();
  return word && q.options.length > 1 && o.every((s) => s.includes(" ") && s.includes(word))
    ? { kind: "two-senses", ask: "young" }
    : null;
}

const ABSTRACT = /\babstract\b/i;
const PROPER = /\bproper\b/i;
function older(q: Ask): Found {
  const p = q.prompt.trim();
  const right = low(q.right[0] ?? "");
  const t = (q.targets ?? []).join(" ");
  if (q.format === "order")
    return /\bsentences\b.*\b(paragraph|chronological)\b/i.test(p)
      ? { kind: "order-signs", ask: "one" }
      : null;
  if (q.format === "match") {
    if (!/^match each (?:noun to its kind|word to its kind of noun)\.$/i.test(p))
      return /^match each pronoun to its kind\.$/i.test(p)
        ? { kind: "pronoun-kind", ask: "one" }
        : null;
    if (PROPER.test(t)) return { kind: "noun-kind", ask: "name" };
    return ABSTRACT.test(t) ? { kind: "noun-kind", ask: "touch" } : null;
  }
  if (q.format === "true_false") {
    if (/\bis in the (?:simple |past |present |future )+(?:continuous )?tense\b/i.test(p))
      return { kind: "tense-name", ask: "one" };
    if (/\bis an? (?:demonstrative|reflexive) pronoun\b/i.test(p))
      return { kind: "pronoun-kind", ask: "one" };
    return /\bquestion the speaker expects people to answer\b/i.test(p)
      ? { kind: "speaker-trick", ask: "answer" }
      : null;
  }
  if (q.format !== "choose_one" && q.format !== "choose_all") return null;
  if (/\b(?:proper|common) nouns?\b/i.test(p) && /^choose all\b|\bchoose all the\b/i.test(p))
    return { kind: "noun-kind", ask: "name" };
  if (/\bcompound nouns?\b/i.test(p)) return { kind: "noun-kind", ask: "joined" };
  if (/^which sentence is in the (?:past|future|present) continuous tense\?$/i.test(p))
    return { kind: "tense-name", ask: "one" };
  if (/^join\b.*\bsentences?\b/i.test(p)) return { kind: "join-sentences", ask: "one" };
  if (/^which sentence uses capital (?:and lowercase )?letters correctly\?$/i.test(p))
    return { kind: "capitals", ask: "sentence" };
  if (/^choose the (?:reported|indirect)\b.*\bsaid\b/i.test(p))
    return { kind: "speech-indirect", ask: "one" };
  if (/^choose the direct speech for\b/i.test(p)) return { kind: "speech-direct", ask: "one" };
  if (
    /\b(?:indefinite|possessive|personal) pronouns?\b|\bwhat kind of pronoun\b/i.test(p) ||
    /\b(?:indefinite|demonstrative) pronoun$/.test(right)
  )
    return { kind: "pronoun-kind", ask: "one" };
  if (right === "a rhetorical question") return { kind: "speaker-trick", ask: "answer" };
  return right === "repetition" ? { kind: "speaker-trick", ask: "again" } : null;
}

/** An English question that no other rule knows, or null. */
export function moreAsk(q: Ask): MoreAsk | null {
  if (q.language !== "en" || !q.subject.startsWith("ENG") || q.passage) return null;
  if (q.format === "word_bank") return gap(q);
  return q.grade < 4 ? young(q) : older(q);
}
/** Its key has the shape "... said that he was ...", like the Musa example: it needs another one. */
export const saidHeWas = (q: Ask) => /\bthat (?:he|she) was\b/i.test(q.right[0] ?? "");
/** For a lesson's own condition. */
export const asksMore =
  (...sides: string[]) =>
  (q: Ask) =>
    sides.includes(moreAsk(q)?.ask ?? "");
/** Which side of its kind it asks, or null where the kind is one thing to learn. */
export function moreSide(q: Ask, kind: string): string | null {
  const found = moreAsk(q);
  return found?.kind === kind && found.ask !== "one" ? found.ask : null;
}
