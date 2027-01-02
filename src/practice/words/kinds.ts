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
import { scanAsk } from "./kinds-scan";
import { youngAsk } from "./kinds-young";
import { engAsk, engSide } from "./kinds-eng";
import { moreAsk, moreSide } from "./kinds-eng-more";
import { afrAsk, afrSide } from "./kinds-afr";
import { textAsk } from "./kinds-texts";
import { LANGUAGE_SUBJECTS, type Format } from "@/questions/formats";
import { IDEA_KINDS, ideaKind } from "./ideas";
import { SOC_KINDS, societyKind } from "./kinds-society";
import { SUB_KINDS, subjectKind, subjectSide } from "./kinds-sub";
import { SCIENCE_KINDS, scienceKind } from "./kinds-science-more";
import { LANGUAGE_KINDS, languageKind } from "./kinds-language";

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
  "true-parts",
  "true-all",
  "order-events",
  "order-story",
  "order-dates",
  "clue",
  "word-class",
  "tense",
  "speech-indirect",
  "speech-direct",
  "plural-y",
  "plural-af",
  "why",
  ...LANGUAGE_KINDS,
  ...IDEA_KINDS,
  ...SUB_KINDS,
  ...SOC_KINDS,
  ...SCIENCE_KINDS,
] as const;
export type WordKind = (typeof WORD_KINDS)[number];

/** What the rules need to know about a question. Server only: it has the right answer in it. */
export type Ask = {
  /** The question's id in its file: subject lessons go by it (src/practice/subjects). */
  id?: string;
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
  /** Match only: the partners. */
  targets?: string[];
  /** Grades 1-3: a picture for each option (same order), and whether its name stays hidden. */
  pictures?: (string | undefined)[];
  hideWords?: boolean;
  /** The big picture above the question. */
  picture?: string;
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
    // "Gister het Pa die koerant ___": the helper word is there, the verb needs ge-. "Is" or "are",
    // "was" or "were": also one or many. Neither is what the lesson about "when" explains.
    if (q.language === "af" && /\b(het|sal|gaan)\b/i.test(q.prompt)) return null;
    if (q.language === "en" && /\bwill\b/i.test(q.prompt)) return null;
    if (["is are", "was were", "am is"].some((p) => p.split(" ").every((w) => has(words, w))))
      return null;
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
  // "Zama is the ___: happy, happier, happiest": the form is the task, not the meaning.
  const er = words.some((w) => words.includes(`${w}er`) || words.includes(`${w.slice(0, -1)}ier`));
  return er || family || words.some((w) => SMALL_WORDS.has(w)) ? null : "gap-word";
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
  /^(?:vir (?=wie)|sedert (?=wanneer)|jy wil \p{L}+\. )?(who|where|when|what (colour|time|day|did|does|do|is|are|was|were|must|happened)|which (animal|day|bird|fruit|pet|child|town|city|colour)|how (many|much|long|old|often)|wie|waar|wanneer|wat (doen|het|is|was|eet|sien|maak|soek|kry|verkoop|moet|gebeur)|watter (kleur|dag|dier|vrug|stad|dorp|kind)|hoeveel|hoe (laat|oud|lank|gereeld))\b/iu;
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

/** A table to compare, or the whole text: there is no one sentence to find. */
const WHOLE_TEXT =
  /\b(hottest|coldest|warmest|wettest|driest|warmste|koudste|natste|droogste|koelste|coolest|moral|sedeles|main character|hoofkarakter|same (number|amount)|dieselfde (getal|aantal)|ewe veel|gaan (die|hierdie) (storie|verhaal|teks) oor|(story|text) (is )?about|most|least|meeste|minste|highest|lowest|hoogste|laagste|fewer|total|altogether|altesaam)\b|^waaroor\b/i;
const TOUCH =
  /^(hot|cold|wet|dry|soft|hard|rough|smooth|warm|cool|sticky|koud|nat|droog|sag|glad|grof|koel|taai)$/i;

function reading(q: Ask & { passage: string }): WordKind | null {
  // Two numbers held against each other: no single sentence says it.
  const scan = q.format === "true_false" ? (textAsk(q) ?? scanAsk(q)) : null;
  if (scan && scan !== "read-true") return scan;
  if (ABOUT_THE_TEXT.test(q.prompt) || WHOLE_TEXT.test(q.prompt)) return null;
  if (q.format === "true_false")
    return /\b(times|half|keer|helfte|fact|feit|opinion|mening)\b/i.test(q.prompt)
      ? null
      : "read-true";
  if (q.format !== "choose_one" && q.format !== "best_explanation") return null;
  // "How does the sand feel? Hot": a touch, not a feeling to work out.
  if (q.options.some((o) => TOUCH.test(o.trim()))) return null;
  // "Why do we call this a legend?" is about the kind of text: no sentence in it gives the reason.
  if (/\b(do we call|noem ons)\b/i.test(q.prompt)) return null;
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
  /\b(ABC|sol-?fa|going (up|down)|food (chain|web)|song|songs|poem|voedsel(ketting|web)|liedjie|lied|gedig|rympie|van (laag|hoog)|alphabet\w*|dictionary|from (?!earliest|first|start|the start|the beginning|oldest)\S+.* to|closest|nearest|furthest|farthest|fastest|slowest|most|least|biggest|smallest|largest|longest|shortest|tallest|widest|poorest|strongest|loudest|highest|lowest|north|south|planets?|categories|layers?|levels?|zones?|sizes?|alfabet\w*|woordeboek\w*|natste|droogste|sagste|hardste|softest|landinwaarts|revolves|wentel|eats whom|wie wie eet|priority|belangrikheid|inland|notebalk|stave|van (?!vroegste|eerste|die begin|oudste)\S+.* na|naaste|verste|vinnigste|stadigste|meeste|minste|grootste|kleinste|langste|kortste|hoogste|laagste|sterkste|parts?|points|dele|punte|swakste|noord|suid|planete?|kategorieë|lae|vlakke|sones|groottes?|trappe)\b/i;
/** People held as slaves: no lesson until a History teacher has helped to write one (OQ625). */
const SLAVERY =
  /\b(enslaved|slave|slaves|slavery|verslaafde|verslaafdes|slaaf|slawe\w*|slawerny)\b/i;
const A_STORY =
  /\b(steps?|story|recipe|card|day|stappe|storie|resep|dag|gebeure|events|kaartjie|instructions|aanwysings)\b/i;

/** Exactly these four, by themselves: a proper noun, a finite verb or a noun phrase is another task. */
const CLASS =
  /\b(?:which (?:word|words|one)|what word|choose all the|watter (?:woord|woorde)|kies al die)\b[^?.]*?\b(noun|verb|adjective|adverb|selfstandige naamwoord|werkwoord|byvoeglike naamwoord|bywoord)(?:s|e)?\b/i;
const NARROWER =
  /\b(concrete|konkrete|abstract|proper|common|collective|countable|uncountable|compound|finite|infinitive|helping|auxiliary|linking|modal|irregular|regular|comparative|superlative|phrase|clause|abstrakte|eie|soort|versamel\w*|telbare|samegestelde|hulp\w*|koppel\w*|deeltjie\w*|infinitief|hoof\w*|trap\w*|attributiewe|predikatiewe|main|samestelling|quantity|quantitative|degree|graad|number|hoeveel\w*|attributive|predicative|kind of|type of|describe[sd]?|beskryf|not|nie|same|opposite)\b/i;
/** The class a question asks for, or null. */
export function askedClass(prompt: string): "noun" | "verb" | "adjective" | "adverb" | null {
  if (NARROWER.test(prompt.replace(/['"‘“][^'"’”]*[.!?]['"’”]/g, ""))) return null;
  const found = CLASS.exec(prompt)?.[1].toLowerCase();
  if (!found) return null;
  if (/^(adverb|bywoord)$/.test(found)) return "adverb";
  if (/^(adjective|byvoeglike)/.test(found)) return "adjective";
  return /^(verb|werkwoord)$/.test(found) ? "verb" : "noun";
}
/** The tense a question asks for: only the plain past and future have one clear rule. */
export function askedTense(prompt: string): "past" | "future" | null {
  if (
    /\b(continuous|perfect|spell?|irregular|verb form|present|teenwoordige|duur\w*|voltooide)\b/i.test(
      prompt,
    )
  )
    return null;
  const past = /\b(past tense|verlede tyd)\b/i.test(prompt);
  const future = /\b(future tense|toekomende tyd)\b/i.test(prompt);
  return past === future ? null : past ? "past" : "future";
}

/** Grammar, Grades 4 to 7, only where the task is plain in the question itself. */
function grammar(q: Ask): WordKind | null {
  const p = q.prompt;
  const words = q.options.every((o) => /^[\p{L}'-]+$/u.test(o.trim()));
  if (askedClass(p) && (q.format === "choose_one" || q.format === "choose_all")) {
    // "Die Johannesburg"? The lesson's test does not work for a name.
    const name = askedClass(p) === "noun" && q.right.some((o) => /^\p{Lu}/u.test(o));
    // The test asks for a word's job: without a sentence there is none.
    const p1 = p.toLocaleLowerCase("en");
    const inSentence = q.right.every((o) => p1.includes(o.toLocaleLowerCase("en")));
    return words && !name && inSentence ? "word-class" : null;
  }
  if (q.format !== "choose_one") return null;
  const sentences = q.options.every((o) => o.trim().split(/\s+/).length >= 3);
  // "Vertrek", "besoek": no ge-, which is not what the lesson explains.
  const noGe = q.options.some((o) => /\bge(ver|be|ge|her|ont|er)\p{L}{2,}/iu.test(o));
  const right = q.right.join(" ");
  if (askedTense(p)) {
    // The lesson shows het + ge-, sal, and will: only for answers built that way ("het gaan swem" is not).
    const built =
      askedTense(p) === "future"
        ? /\b(will|sal)\b/i.test(right)
        : q.language === "en" || /\bhet\b.*(^|\s)ge\p{L}+/iu.test(right);
    return sentences && !noGe && built ? "tense" : null;
  }
  if (!sentences) return null;
  // A question or an order changes in its own way: "asked if", "told him to".
  const told = [p, ...q.right].join(" ");
  if (/[?!]["”]|\b(told|asked?|asks|vra|beveel|command|order)\b/i.test(told)) return null;
  if (/\b(change|which sentence is|watter sin is|verander|skryf|write)\b/i.test(p)) {
    if (/\b((indirect|reported) speech|indirekte rede)\b/i.test(p)) {
      const plain = /\b(said|dat)\b/i.test(right) && !/\bstel voor\b/i.test(right);
      // The speaker talks about himself, and in Afrikaans the verb really is last.
      const own = /\b(I|we|my|our|ek|ons)\b/i.test(p.replace(/^[^:'"“‘]*:/, ""));
      return plain && own && !/\bis\s+\p{L}/iu.test(right) ? "speech-indirect" : null;
    }
    if (/\b(direct speech|direkte rede)\b/i.test(p)) return "speech-direct";
  }
  return null;
}

/** "What is the plural of baby?": the word, or null. */
const PLURAL_OF = /^(?:which|what) is the (?:correct )?plural of ['"‘“]?(\p{L}+)['"’”]?\?$/iu;
const PLURAL_AF = /^(watter meervoude is reg gespel\?|die meervoud van \p{L}+ is \p{L}+\.)$/iu;

const RHYME_ALL = /^(which words rhyme with \S+\?|watter woorde rym met \S+\?)$/i;
const OLD_NEW = /\b(oldest|newest|earliest|oudste|nuutste|vroegste)\b/i;
const YEAR = /\b1\d{3}\b|\b20\d{2}\b/;
/** "All birds can fly": one example that does not fit is enough. */
const ALL_NEVER = /^(all|every|alle|elke)\b|\b(always|altyd)\b/i;
/**
 * Not what that lesson explains: "only" turns the test round (look for one of the OTHERS that also
 * can), "for ever" is a length of time, and in "even if" and "because" the word is not the claim.
 */
const NOT_ALL_NEVER =
  /\b(only|slegs|net|vir altyd)\b|\b(even if|selfs|because|omdat)\b.*\b(always|altyd)\b/i;
/** Two facts in one sentence. */
const TWO_PARTS =
  /,? (and|but) (it|they|he|she|we|you|is|are|can|has|have)\b|,? (en|maar) (dit|hulle|hy|sy|ons|jy|is|kan|het)\b/i;

/** The kind of task, or null when no rule is sure. */
export function wordKind(q: Ask): WordKind | null {
  // An idea of the subject comes before a way to work: it is about what the child got wrong.
  const known = ideaKind(q) ?? taskKind(q);
  // The other subjects: a way of thinking comes before the question's own clue (kinds-sub.ts).
  if (!Object.hasOwn(LANGUAGE_SUBJECTS, q.subject))
    return (
      (known === null || known === "clue"
        ? (subjectKind(q) ?? scienceKind(q) ?? societyKind(q))
        : null) ?? known
    );
  if (known) return known;
  const more = moreAsk(q)?.kind;
  if (q.grade < 4) return youngAsk(q)?.kind ?? engAsk(q)?.kind ?? more ?? afrAsk(q)?.kind ?? null;
  return languageKind(q) ?? textAsk(q) ?? scanAsk(q) ?? more ?? afrAsk(q)?.kind ?? null;
}

/**
 * Which side of its kind this question asks ("start" or "end" of a word), or null where the kind
 * is taught and checked as one thing. Two questions are the same skill when both kind and side are.
 * A side nobody else asks about means "not enough evidence yet", never "can do it".
 */
export function askedSide(q: Ask): string | null {
  const kind = wordKind(q);
  if (!kind) return null;
  const afrikaans = afrAsk(q)?.kind === kind ? afrSide(q) : null;
  return engSide(q, kind) ?? moreSide(q, kind) ?? afrikaans ?? subjectSide(q);
}

function taskKind(q: Ask): WordKind | null {
  const own = Object.hasOwn(LANGUAGE_SUBJECTS, q.subject);
  const p = q.prompt.trim();
  if (own && SAME.test(p))
    return q.grade <= 3 && (q.format === "choose_one" || q.format === "choose_all")
      ? "same-letters"
      : null;
  if (
    q.format === "order" &&
    (OLD_NEW.test(p) || q.options.filter((o) => YEAR.test(o)).length >= 2)
  )
    return q.grade > 3 ? "order-dates" : null;
  if (own && !q.passage) {
    const one = PLURAL_OF.exec(p)?.[1].toLowerCase();
    if (one && q.language === "en" && q.format === "choose_one") {
      if (/[^aeiou]y$/.test(one) && q.right[0]?.toLowerCase() === `${one.slice(0, -1)}ies`)
        return "plural-y";
      return q.grade <= 3 && [`${one}s`, `${one}es`].includes(q.right[0]?.toLowerCase())
        ? "gap-many"
        : null;
    }
    if (q.grade <= 3 && q.language === "af" && PLURAL_AF.test(p)) return "plural-af";
    const known = q.grade > 3 ? grammar(q) : null;
    if (known) return known;
  }
  switch (q.format) {
    case "choose_all":
      if (!own) return "clue";
      return q.grade <= 3 && RHYME_ALL.test(p) ? "rhyme" : null;
    case "match":
      return own ? null : "clue";
    case "order":
      if (NOT_IN_TIME.test(p) || [p, ...q.options].some((x) => SLAVERY.test(x))) return null;
      if (own && WORD_ORDER.test(p) && !q.passage)
        // The lesson looks for a capital letter and a full stop.
        return q.options.some((o) => /\.$/.test(o)) ? "sentence-order" : null;
      if (q.passage) return "order-story";
      // A story without its text can only be put in order by what must come first.
      return !own || A_STORY.test(p) ? "order-events" : null;
    case "build_word":
      return /^(make the word|maak die woord)\.$/i.test(p) ? "make-word" : null;
  }
  // The text may hold the word, but the answer is the word on the other side.
  if (q.language === "af" && own && q.grade <= 3 && q.format === "choose_one" && OPPOSITE.test(p))
    return "opposite";
  if (q.passage) return reading({ ...q, passage: q.passage });
  if (own) {
    if (q.format === "word_bank") return gap(q);
    if (q.format !== "choose_one") return null;
    if (q.grade > 3) return null;
    if (RHYME.test(p)) return "rhyme";
    if (OPPOSITE.test(p)) return "opposite";
    if (START.test(p)) return "sound-first";
    if (END.test(p)) {
      const end = /-?(\p{L}{1,2})\?$/u.exec(p)?.[1].toLowerCase() ?? "";
      // Hand, tent: a last d sounds like t. "Shy": no sound of y. The ear cannot tell these.
      const heard =
        q.language === "af"
          ? !/^(nd|nt|rd|d)$/.test(end) &&
            !(end === "t" && q.options.some((o) => /d$/i.test(o.trim())))
          : end !== "y";
      return heard ? "sound-last" : null;
    }
    if (q.language === "af" && IN_AF.test(p)) return "sound-in";
    return CLAPS.test(p) && q.options.every((o) => /^\d$/.test(o)) ? "syllables" : null;
  }
  if (q.format === "true_false") {
    if (ALL_NEVER.test(p) && !NOT_ALL_NEVER.test(p)) return "true-all";
    // "Buying goods and selling them is called trading": one fact, however long.
    return TWO_PARTS.test(p) &&
      !/^(om|wanneer|as|when|if)\b|\b(beteken|means|wat 'n toneel)\b/i.test(p)
      ? "true-parts"
      : "clue";
  }
  if (q.format === "best_explanation" || q.format === "choose_one") {
    const why =
      /^(why|hoekom|waarom)\b/i.test(p) ||
      (q.format === "best_explanation" && /\b(why|hoekom|waarom)\b[^?]*\?/i.test(p));
    return why ? "why" : "clue";
  }
  return q.format === "word_bank" ? "clue" : null;
}
