/**
 * Which KIND of task is this hand-written question? (DRAFT, 26 December 2026.) A strategy lesson is
 * only useful when it fits the task, and a wrong lesson is worse than none
 * (docs/review/practice-help-audit.md, PH-06). So every rule here is narrow, and a question no rule
 * is sure about has no lesson and keeps its hint only.
 *
 * The rules read what the server already keeps with the question: subject, grade, format, prompt,
 * options, right answer and passage. The kind never goes to the child's screen.
 * `scripts/review/word-lesson-coverage.ts` counts the kinds and draws samples to read by hand.
 */
import { LANGUAGE_SUBJECTS, type Format } from "@/questions/formats";

export const WORD_KINDS = [
  "gap-word",
  "gap-who",
  "gap-when",
  "gap-many",
  "same-letters",
  "sound-first",
  "sound-last",
  "sound-in",
  "rhyme",
  "make-word",
  "sentence-order",
  "syllables",
  "opposite",
  "read-find",
  "read-why",
  "read-true",
  "choose-all",
  "true-false",
  "order-events",
  "match",
  "why",
] as const;
export type WordKind = (typeof WORD_KINDS)[number];

/** What the rules need to know about a question. Server only: it has the right answer in it. */
export type Ask = {
  subject: string;
  grade: number;
  /** The language the question is written in. */
  language: "en" | "af";
  format: Format;
  prompt: string;
  /** The option texts, in any order (none for true/false and spell). */
  options: string[];
  /** The right options in words, or the word to make. */
  right: string[];
  passage?: string;
  hint: string;
};

const has = (list: readonly string[], w: string) => list.includes(w);
const lower = (s: string) => s.toLocaleLowerCase("en").trim();
const isWord = (s: string) => /^\p{L}{2,}$/u.test(s);

/** Words that need their own reason (who owns it, one or many, when), not "does it make sense?". */
const SMALL_WORDS = new Set(
  `a an the is are am was were be been has have had do does did will shall would can could
   he she it they we you me him her us them his its their our my your mine this that these those
   'n die het sal gaan word wil kan hy sy dit hulle ons jy jou my haar hom sy se julle hul
   hierdie daardie more most less much many big bigger biggest meer minder meeste minste`.split(
    /\s+/,
  ),
);
/** "One hen, two ___": only s or es is added (a y that changes is another rule). */
const ONE_TWO = /^one \p{L}+, (two|three|many) ___\.$/iu;
const IS_ARE = ["is", "are", "am"];
const WHEN_EN =
  /\b(yesterday|last (night|week|year|month)|tomorrow|next (week|year|month)|long ago|right now)\b/i;
const WHEN_AF =
  /\b(gister|gisteraand|eergister|verlede (week|jaar|maand|nag|naweek)|m[oô]re|volgende (week|jaar|maand|naweek)|nou)(?=[\s.,!?]|$)/i;

/** "kick" and "kicks", "kicked" or "kicking"; "speel" and "gespeel". */
function sameStem(a: string, b: string): boolean {
  if (a === b) return false;
  const [s, l] = a.length <= b.length ? [a, b] : [b, a];
  if (l === `ge${s}`) return true;
  const base = s.replace(/[ey]$/, "");
  return (
    base.length >= 2 &&
    l.startsWith(base) &&
    /^(e?s|ies|ied|e?d|ing|ning|ming|ping|ting|er|est|e|te|le|ie|jie|tjie|pie|ly)$/.test(
      l.slice(base.length),
    )
  );
}

/** A missing word, Grades 1 to 3. Only real words are tried: spelling and signs are other tasks. */
function gap(q: Ask): WordKind | null {
  if (q.grade > 3 || q.passage || /[●★\d]/.test(q.prompt)) return null;
  const words = q.options.map(lower);
  const family = words.some((a, i) => words.some((b, k) => k > i && sameStem(a, b)));
  const when = (q.language === "af" ? WHEN_AF : WHEN_EN).test(q.prompt);
  if (when && words.every((w) => /^[\p{L} ]+$/u.test(w))) {
    // The word for "when" is itself the answer in "___ we went home": then this is another task.
    const times =
      q.language === "af"
        ? ["het", "sal", "is", "was", "gaan"]
        : ["will", "is", "are", "was", "were"];
    if (family || words.filter((w) => has(times, w)).length >= 2) return "gap-when";
    if (words.some((w) => SMALL_WORDS.has(w))) return null;
  }
  if (q.language === "en") {
    if (words.every((w) => has(IS_ARE, w)) && has(words, "is") && has(words, "are"))
      return "gap-who";
    if (/verb gets an s/i.test(q.hint)) return "gap-who";
    const one = /^one (\p{L}+),/iu.exec(q.prompt)?.[1].toLowerCase();
    if (ONE_TWO.test(q.prompt))
      return [`${one}s`, `${one}es`].includes(lower(q.right[0] ?? "")) ? "gap-many" : null;
  }
  if (!words.every(isWord)) return null;
  // Only where the question's own hint says no more than "read it with each word".
  const generic =
    /^(read the sentence\. which word (makes sense|fits)\?|read the sentence with each word\.|lees die sin( hardop)?\. watter woord (pas|maak sin)\?|lees die sin met elke woord\.)$/i;
  if (!generic.test(q.hint.trim())) return null;
  // "fliet / fluit / floet": which spelling, not which word.
  const bones = words.map((w) => w.replace(/[aeiouyêëïôû]+/g, "-"));
  if (words.every((w) => w.length >= 5) && new Set(bones).size === 1) return null;
  return family || words.some((w) => SMALL_WORDS.has(w)) ? null : "gap-word";
}

const START =
  /^(which (one|word) (starts|begins) with \p{L}{1,2}\?|(which|what) letters? does it start with\?|watter (een|woord) begin met (die )?\p{L}{1,2}\?|met watter letters? begin dit\?)$/iu;
const END =
  /^(which (one|word) ends with \p{L}{1,2}\?|(which|what) letters? does it end with\?|watter (een|woord) eindig met (die )?-?\p{L}{1,2}\?|met watter letters? eindig dit\?)$/iu;
const IN_AF =
  /^(in watter een hoor jy [aeiouy]{1,3}\?|watter (woord|prent) het die (klank [aeiouy]{1,3}|[aeiouy]{1,3}-klank)\?)$/iu;
const RHYME = /^(which (one|word) rhymes with \S+\?|watter (een|woord) rym met \S+\?)$/i;
const SAME =
  /(^find this word:|^soek dié woord:|dieselfde woord|woorde wat dieselfde is|dieselfde woorde)/i;
const CLAPS =
  /^(how many (claps|syllables)( in \S+)?\?|hoeveel lettergrepe het \S+\?|klap: \S+ hoeveel lettergrepe\?)$/i;
const OPPOSITE =
  /^(what is the opposite of \S+\?|which word is the opposite of \S+\?|wat is die teenoorgestelde van \S+\?|\S+ se teenoorgestelde is \.\.\.)$/i;
const WORD_ORDER =
  /^(put the words in order\.|make the sentence\.|sit die woorde in volgorde\.|bou die sin\.|maak die sin\.)$/i;

/** Asks about the words, the writer or the shape of the text: not "find it" and not "use clues". */
const ABOUT_THE_TEXT =
  /['"‘“”’«].+['"’”]|\b(writer|author|poet|poem|cartoon(ist)?|advert|poster|cover|stanza|verse|lines?|rhymes?|heading|title|caption|word|words|sentence|text|message|lesson|mean|means|purpose|audience|tone|figure|narrator|frame|panel|picture|graph|kind of|type of|skrywer|digter|gedig|spotprent|tekenaar|advertensie|plakkaat|omslag|strofe|vers|reëls?|rym|opskrif|titel|byskrif|woord|woorde|betekenisse?|fotograaf|foto|geteken|photo\w*|drawn|sin|sinne|teks|boodskap|les|beteken|doel|gehoor|toon|beeldspraak|verteller|raam|raampie|prent|grafiek|soort|tipe)\b/i;
const ASKS_A_FACT =
  /^(who|where|when|what (colour|time|day|did|does|do|is|are|was|were|must|happened)|which (animal|day|bird|fruit|pet|child|town|city|colour)|how (many|much|long|old|often)|wie|waar|wanneer|wat (doen|het|is|was|eet|sien|maak|soek|kry|verkoop|moet|gebeur)|watter (kleur|dag|dier|vrug|stad|dorp|kind)|hoeveel|hoe (laat|oud|lank|gereeld))\b/i;
/** Thinking beyond the words: feelings, reasons, guesses. */
const BEYOND =
  /\b(feel|feels|felt|think|thinks|probably|might|if|next|best|mostly|main|mainly|show|shows|tell|tells|why|learn|same|different|voel|dink|dalk|waarskynlik|as|volgende|beste|hoofsaaklik|hoof\w*|wys|sê|hoekom|waarom|leer|dieselfde|anders)\b/i;
const ASKS_WHY =
  /^(why|how (does|did|do) .{1,30} feel\b|what can you (infer|tell)|hoekom|waarom|hoe voel|wat kan jy aflei)/i;

const contentWords = (t: string) =>
  (lower(t).match(/[\p{L}\d:]+/gu) ?? []).filter((w) => w.length > 2 || /\d/.test(w));
/** Can the right answer be read in the passage in nearly the same words? */
function inText(answer: string, passage: string): boolean {
  const text = new Set(contentWords(passage));
  const small = new Set([
    "the",
    "and",
    "die",
    "van",
    "vir",
    "met",
    "for",
    "her",
    "his",
    "has",
    "het",
  ]);
  const words = contentWords(answer).filter((w) => !small.has(w));
  return words.length > 0 && words.every((w) => text.has(w));
}

const TOUCH =
  /^(hot|cold|wet|dry|soft|hard|rough|smooth|warm|cool|sticky|koud|nat|droog|sag|glad|grof|koel|taai)$/i;

function reading(q: Ask & { passage: string }): WordKind | null {
  if (ABOUT_THE_TEXT.test(q.prompt)) return null;
  if (q.format === "true_false")
    return /\b(times|half|keer|helfte|fact|feit|opinion|mening)\b/i.test(q.prompt)
      ? null
      : "read-true";
  if (q.format !== "choose_one" && q.format !== "best_explanation") return null;
  // "How does the sand feel? Hot": a touch, not a feeling to work out.
  if (q.options.some((o) => TOUCH.test(o.trim()))) return null;
  if (ASKS_WHY.test(q.prompt)) return "read-why";
  // "Where can you read about honey?": the answer is a heading, not a place.
  // "How many more?" is a sum, and "What is the problem?" is about the whole text.
  if (/\b(more|meer|problem|probleem)\b/i.test(q.prompt)) return null;
  if (/\b(read|lees)\b/i.test(q.prompt) || q.options.every((o) => /\?$/.test(o))) return null;
  if (ASKS_A_FACT.test(q.prompt) && !BEYOND.test(q.prompt))
    return inText(q.right[0] ?? "", q.passage) ? "read-find" : null;
  return null;
}

/** By size, distance or the alphabet: there is no "what happened first?" in it. */
const NOT_IN_TIME =
  /\b(ABC|sol-?fa|going (up|down)|food (chain|web)|song|songs|poem|voedsel(ketting|web)|liedjie|lied|gedig|rympie|van (laag|hoog)|alphabet\w*|dictionary|from (?!earliest|first|start|the start|the beginning|oldest)\S+.* to|closest|nearest|furthest|farthest|fastest|slowest|most|least|biggest|smallest|largest|longest|shortest|tallest|widest|poorest|strongest|loudest|highest|lowest|north|south|planets?|categories|layers?|levels?|zones?|sizes?|alfabet\w*|woordeboek|van (?!vroegste|eerste|die begin|oudste)\S+.* na|naaste|verste|vinnigste|stadigste|meeste|minste|grootste|kleinste|langste|kortste|hoogste|laagste|sterkste|parts?|points|dele|punte|swakste|noord|suid|planete?|kategorieë|lae|vlakke|sones|groottes?|trappe)\b/i;
const A_STORY =
  /\b(steps?|story|recipe|card|day|stappe|storie|resep|dag|gebeure|events|kaartjie|instructions|aanwysings)\b/i;

/** The kind of task, or null when no rule is sure. */
export function wordKind(q: Ask): WordKind | null {
  const own = Object.hasOwn(LANGUAGE_SUBJECTS, q.subject);
  const p = q.prompt.trim();
  if (own && SAME.test(p))
    return q.grade <= 3 && (q.format === "choose_one" || q.format === "choose_all")
      ? "same-letters"
      : null;
  switch (q.format) {
    case "choose_all":
      return ABOUT_THE_TEXT.test(p) && q.passage && q.grade > 3 ? null : "choose-all";
    case "match":
      return q.options.length >= 3 ? "match" : null;
    case "order":
      if (own && !q.passage) {
        // The lesson looks for a capital letter and a full stop.
        if (WORD_ORDER.test(p))
          return q.options.some((o) => /\.$/.test(o)) ? "sentence-order" : null;
        return A_STORY.test(p) && !NOT_IN_TIME.test(p) ? "order-events" : null;
      }
      return NOT_IN_TIME.test(p) ? null : "order-events";
    case "build_word":
      return /^(make the word|maak die woord)\.$/i.test(p) ? "make-word" : null;
  }
  if (q.passage) return reading({ ...q, passage: q.passage });
  if (own) {
    if (q.format === "word_bank") return gap(q);
    if (q.format !== "choose_one") return null;
    if (q.grade > 3) return null;
    if (RHYME.test(p)) return "rhyme";
    if (OPPOSITE.test(p)) return "opposite";
    if (START.test(p)) return "sound-first";
    if (END.test(p)) return "sound-last";
    if (q.language === "af" && IN_AF.test(p)) return "sound-in";
    return CLAPS.test(p) && q.options.every((o) => /^\d$/.test(o)) ? "syllables" : null;
  }
  if (q.format === "true_false") return "true-false";
  if (q.format === "best_explanation" || q.format === "choose_one")
    return /^(why|hoekom|waarom)\b/i.test(p) ||
      (q.format === "best_explanation" && /\b(why|hoekom|waarom)\b[^?]*\?/i.test(p))
      ? "why"
      : null;
  return null;
}
