/**
 * Writing and spelling in Grades 1 to 3: which one thing does the question ask about? (DRAFT.)
 * Full stops and capital letters, ABC order, naming and doing words, silent letters; in Afrikaans
 * also joining parts, small forms and more than one. As in kinds.ts a rule answers only where the
 * question itself settles it: a question with two things wrong at once, or a word that does not
 * follow the rule of the lesson ("een arm, twee arms"), keeps its hint. `ask` chooses the lesson.
 */
import type { Ask } from "./kinds";

export const YOUNG_KINDS = [
  "sentence-marks",
  "word-sort",
  "join-parts",
  "silent-letter",
  "sound-parts",
] as const;
type YoungKind = (typeof YOUNG_KINDS)[number] | "abc" | "small-form" | "plural-af";
export type YoungAsk = { kind: YoungKind; ask: string };

const lower = (s: string) => s.toLocaleLowerCase("en").trim();
/** The sentence without its marks and capitals: "Die kat sit." and "die kat sit" are the same. */
const bare = (s: string) => lower(s).replace(/[.,!?]/g, "");
/** Everything after the first letter and before the last mark. */
const middle = (s: string) =>
  s
    .trim()
    .slice(1)
    .replace(/[.!?]$/, "");
const commas = (s: string) => s.replace(/[^,\p{L}]/gu, "").toLocaleLowerCase("en");

/** The same sentence each time, written with other marks or capitals. */
function marks(q: Ask): string | null {
  // "Where do you live ___": only the mark at the end is asked.
  if (q.format === "word_bank" && q.options.every((o) => /^[.,!?]$/.test(o.trim()))) {
    const right = q.right[0]?.trim();
    if (right === ",") return /\b(and|en)\b/.test(q.prompt) ? "list" : null;
    if (!/___$/.test(q.prompt.trim())) return null;
    if (right === "!") return "shout";
    return q.options.some((o) => o.trim() === "?") ? "asking" : "start-end";
  }
  if (q.format !== "choose_one" || q.options.length < 2) return null;
  const right = q.right[0] ?? "";
  if (/["“”:]/.test(q.options.join(" ")) || !/\s/.test(right.trim())) return null;
  if (q.options.some((o) => bare(o) !== bare(right))) return null;
  // Two sentences in one answer ("I ran. I fell.") are more than one thing.
  if (/[.!?]/.test(middle(right))) return null;
  if (q.options.some((o) => commas(o) !== commas(right)))
    return /,/.test(right) && /\b(and|en)\b/.test(right) ? "list" : null;
  const ends = new Set(q.options.map((o) => /[.!?]$/.exec(o.trim())?.[0] ?? ""));
  const names = q.options.some((o) => middle(o) !== middle(right));
  const asking = ends.has("?") && ends.size > 1;
  if (names) return asking ? null : "name";
  // "Spaar water." is right too, only calmer: then the feeling of the sentence does not decide.
  if (/!$/.test(right)) return q.options.includes(right.replace(/!$/, ".")) ? null : "shout";
  return asking ? "asking" : "start-end";
}

const ABC_ASK =
  /\b(ABC order|dictionary order)\b|\b(ABC|alfabetiese |woordeboek)-?volgorde\b|^which comes (first|last) in a dictionary\?$|^wat kom (eerste|laaste) in die woordeboek\?$/i;
const PAGE =
  /^(onder watter letter skryf jy \p{L}+\?|watter woorde? hoort onder \p{L}\?|words for the \p{L} page\?)$/iu;
function abc(q: Ask): string | null {
  const first = q.options.map((o) => lower(o)[0] ?? "");
  if (PAGE.test(q.prompt.trim()))
    // Fiets and vis begin with the same sound: the ear cannot tell which letter.
    return [...q.right, ...q.options].some((o) => /^[fv]/i.test(o)) ? null : "page";
  if (!ABC_ASK.test(q.prompt) || !/^(order|choose_one)$/.test(q.format)) return null;
  return new Set(first).size < first.length ? "second" : "first";
}

/** Exactly these three, by themselves: a pronoun, an adverb or a proper noun is another task. */
const SORTS: [RegExp, string][] = [
  [/^(nouns?|naming words?|selfstandige naamwoorde?)$/i, "noun"],
  [/^(verbs?|doing words?|werkwoorde?)$/i, "verb"],
  [/^(adjectives?|byvoeglike naamwoorde?)$/i, "adjective"],
];
const SORT_ASK = [
  /^which (?:one|words?) (?:is|are) (?:an? )?([\p{L} ]+)\?$/iu,
  /^tap the (\p{L}+)\.$/iu,
  /^(?:find the|soek die) ([\p{L} ]+): .+$/iu,
  /^watter woorde? is (?:'n )?([\p{L} ]+)\?$/iu,
  /^\p{L}+ is (?:an?|'n) ([\p{L} ]+)\.$/iu,
];
function sort(q: Ask): string | null {
  const term = SORT_ASK.flatMap((re) => re.exec(q.prompt.trim())?.[1] ?? [])[0];
  return (term && SORTS.find(([re]) => re.test(term))?.[1]) ?? null;
}

const PARTS = /^(?:maak (?:die|'n) woord: )?(\p{L}+) \+ (\p{L}+)(?:\.| = (?:\?|___|\p{L}+))$/iu;
function joined(q: Ask): string | null {
  const [, a, b] = PARTS.exec(q.prompt.trim()) ?? [];
  // -skap is an ending, not a word of its own.
  if (!a || !b || /^(skap|heid)$/i.test(b)) return null;
  if (q.format !== "true_false" && lower(q.right[0] ?? "") !== lower(a + b)) return null;
  return /[aeiouyêëï]/i.test(a) ? "words" : "sounds";
}

const groups = (w: string) => w.match(/[aeiouyêëïôû]+/gi)?.length ?? 0;
const SMALL = /^(?:wat is )?(?:maak )?(?:die )?verkleinwoord van (\p{L}+)(?:\?|\.| is \p{L}+\.)$/iu;
function small(q: Ask): string | null {
  const word = lower(SMALL.exec(q.prompt.trim())?.[1] ?? "");
  if (!word) return null;
  // Leerling, tweeling: -linkie or -lingetjie? For a first-language reader (open question 603).
  if (/ling$/.test(word)) return null;
  if (/ng$/.test(word)) return groups(word) === 1 ? "ng-one" : "ng-more";
  // One short vowel: kas, kassie. (Before t and d nothing is doubled: pot, potjie.)
  if (/(^|[^aeiouy])[aeiou][fgkps]$/.test(word)) return "double";
  // Bal, man, kar: balletjie, mannetjie, karretjie. Another rule, not taught here.
  if (groups(word) === 1 && /(^|[^aeiouy])[aeiou][lrn]$/.test(word)) return null;
  return /([aeiouy]{2}m|[rl]m|[lrndt]|[aeiouy]{2}k)$/.test(word) ? "end" : null;
}

const MORE = /^een (\p{L}+), (?:twee|baie|drie) (?:___|\.\.\.)\.?$/iu;
/** "Een maan, twee ...": one letter less or more; or only -s or -e. Kinders and dae are neither. */
export function pluralAsk(q: Ask): "short-long" | "s-or-e" | null {
  const word = lower(MORE.exec(q.prompt.trim())?.[1] ?? "");
  const right = lower(q.right[0] ?? "");
  if (!word || !right) return null;
  // Voete or voede: that asks t or d.
  if (
    !q.options.some((o) => [word, `${word}s`, `${word}e`].includes(lower(o)) && lower(o) !== right)
  )
    return null;
  const last = word.at(-1)!;
  const long = word.replace(/([aeou])\1([^aeiou])$/, "$1$2");
  if (right === `${word}${last}e` || (long !== word && right === `${long}e`))
    return q.grade >= 2 ? "short-long" : null;
  // The lesson's rule: one beat often -e, more than one often -s. Arms and maats break it.
  const beats = groups(word.replace(/ië|eë|oë/g, "ie-e"));
  if (right === `${word}s`) return beats > 1 || /ë/.test(word) ? "s-or-e" : null;
  // Glas, glase: with glasse there to choose, one letter or two is the question, and glas breaks that.
  if (
    q.options.some((o) => lower(o) === `${word}${last}e`) &&
    /[^aeiou][aeiou][^aeiou]$/.test(word)
  )
    return null;
  return right === `${word}e` && beats === 1 && !/ë/.test(word) ? "s-or-e" : null;
}

const SILENT =
  /^(which letter is silent in \p{L}+\?|which word has a silent ([bhklw]|letter)\?|tap words with a silent ([bhklw]|letter)\.)$/iu;

const TOGETHER = /^(ch|ck|ng|sh|tch|th|wh|[aeo][aeiouwy]|[aeiou]r)$/;
/** S-l-ee-p has two letters that work together; f-l-a-g has one letter for every sound. */
function sounds(q: Ask): string | null {
  if (!/^which shows the sounds in \p{L}+\?$/iu.test(q.prompt.trim())) return null;
  const long = lower(q.right[0] ?? "")
    .split("-")
    .filter((p) => p.length > 1);
  if (!long.length) return "each";
  return long.every((p) => TOGETHER.test(p)) ? "together" : null;
}

/** Writing and spelling of Grades 1 to 3, or null when no rule is sure. */
export function youngAsk(q: Ask): YoungAsk | null {
  if (q.grade > 3 || q.passage) return null;
  const say = (kind: YoungKind, ask: string | null) => (ask ? { kind, ask } : null);
  const both = say("sentence-marks", marks(q)) ?? say("abc", abc(q)) ?? say("word-sort", sort(q));
  if (both) return both;
  if (q.language === "af")
    return (
      say("join-parts", joined(q)) ?? say("small-form", small(q)) ?? say("plural-af", pluralAsk(q))
    );
  if (SILENT.test(q.prompt.trim()))
    // In know, hour and window another letter is hard to hear too.
    return /\b(know|hour|window)\b/i.test([q.prompt, ...q.options].join(" "))
      ? null
      : { kind: "silent-letter", ask: "letter" };
  return say("sound-parts", sounds(q));
}
/** For a lesson's own condition: only the questions that ask this. */
export const asksYoung = (ask: string) => (q: Ask) => youngAsk(q)?.ask === ask;
