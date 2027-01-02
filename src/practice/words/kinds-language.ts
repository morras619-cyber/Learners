/**
 * Which LANGUAGE concept does a Grade 4 to 7 question of a language subject test? (DRAFT.)
 *
 * The rules of kinds.ts know a few grammar tasks; these know the ones most questions ask. A lesson
 * about the wrong concept is worse than the hint, so a rule only answers when the question itself
 * settles it: by the term it uses ("simile", "onderwerp"), or by the choices it gives (is / are).
 * The second part of the answer (`ask`) says which side of the concept is asked, so that a lesson
 * can be chosen that fits it and does not show the child's own answer.
 */
import type { Ask } from "./kinds";
import { GRAMMAR_KINDS, grammarAsk, grammarGap } from "./kinds-grammar";
import { COMPREHENSION_KINDS, comprehensionAsk } from "./kinds-comprehension";
import { GAP_KINDS, gapAsk } from "./kinds-gaps";
import { TERM_KINDS, termAsk } from "./kinds-terms";
import { SCAN_KINDS } from "./kinds-scan";
import { TEXT_KINDS } from "./kinds-texts";
import { USAGE_KINDS, usageAsk, usageGap } from "./kinds-usage";
import { YOUNG_KINDS } from "./kinds-young";
import { ENG_KINDS } from "./kinds-eng";
import { ENG_MORE_KINDS } from "./kinds-eng-more";
import { AFR_KINDS } from "./kinds-afr";
import { READING_KINDS, readingAsk } from "./kinds-reading";

export const LANGUAGE_KINDS = [
  "figure",
  "saying",
  "proverb",
  "image",
  "word-meaning",
  "agree",
  "time-verb",
  "joining",
  "compare",
  "sentence-job",
  "who-does",
  "clauses",
  "passive",
  "same-meaning",
  "opposite-meaning",
  "word-parts",
  "fact-opinion",
  "main-idea",
  "abc",
  "adj-form",
  "split-word",
  "a-an",
  "self-word",
  "capitals",
  "quotes",
  "negative",
  ...GRAMMAR_KINDS,
  ...READING_KINDS,
  ...COMPREHENSION_KINDS,
  ...GAP_KINDS,
  ...TERM_KINDS,
  ...SCAN_KINDS,
  ...TEXT_KINDS,
  ...YOUNG_KINDS,
  ...USAGE_KINDS,
  ...ENG_KINDS,
  ...ENG_MORE_KINDS,
  ...AFR_KINDS,
] as const;
export type LanguageKind = (typeof LANGUAGE_KINDS)[number];
export type LanguageAsk = { kind: LanguageKind; ask: string };

const lower = (s: string) => s.toLocaleLowerCase("en").trim();
/** Afrikaans 'n is a word, not the start of a quotation. */
const norm = (s: string) => s.replace(/['’‘`]n(?=\s)/gi, "ʼn");
const QUOTED = /(^|[\s(:])(['"‘“])(.+?)['"’”](?=[\s.,?!:;)]|$)/g;
/** The question without the example it quotes, and what it quotes. */
function parts(prompt: string) {
  const p = norm(prompt).replace(
    /^(true or false|waar of onwaar|hersiening|eksamenhersiening):\s*/i,
    "",
  );
  const quoted = [...p.matchAll(QUOTED)].map((m) => m[3]);
  return { p, bare: lower(p.replace(QUOTED, "$1_")), quoted };
}
const all = (list: string[], re: RegExp) => list.length > 0 && list.every((x) => re.test(x));
const set = (s: string) => new Set(s.split("|"));

const FIGURES =
  /^(?:an? |ʼn )?(simile|metaphor|personification|vergelyking|metafoor|personifikasie)\b/;
const FIGURE_IN = /\b(simile|metaphor|personification|vergelyking|metafoor|personifikasie)s?\b/;
const SAME_FIGURE: Record<string, string> = {
  vergelyking: "simile",
  metafoor: "metaphor",
  personifikasie: "personification",
};
const figureName = (s: string) => SAME_FIGURE[s] ?? s;

/** Sayings the question files use without calling them an idiom. */
const SAYINGS =
  /cats and dogs|over the moon|piece of cake|an eye on|cat out of the bag|hold your horses|hit the books|an arm and a leg|break the ice|all ears|kat (eers )?uit die boom|deur in die huis|in die wolke|hand uit die mou|kat in die sak|koue voete|gat in die kop|rat voor die oë|hand in die hare|met die hoenders|bobbejaan agter|by die horings|lange baan|slag in die lug|koppe bymekaar/i;

const CONJUNCTIONS = set(
  "and|but|so|because|or|although|unless|until|when|so that|en|maar|want|omdat|of|dus|sodat|daarom",
);
const TIMES_EN = /\b(yesterday|last|tomorrow|next|now|look|listen|moment|ago|by the time)\b/i;

/** "walk" and "walks", "has" and "have": the same verb for one and for more than one. */
function verbPair(options: string[]): [string, string] | null {
  const o = options.map(lower);
  const known: [string, string][] = [
    ["is", "are"],
    ["was", "were"],
    ["has", "have"],
    ["goes", "go"],
  ];
  for (const [s, p] of known) if (o.includes(s) && o.includes(p)) return [s, p];
  for (const p of o) for (const s of [`${p}s`, `${p}es`]) if (o.includes(s)) return [s, p];
  return null;
}

function gapWords(q: Ask): LanguageAsk | null {
  const p = norm(q.prompt);
  const o = q.options.map(lower);
  const right = lower(q.right[0] ?? "");
  if (/["“]/.test(p) && !/[?.!]/.test(right)) return null;

  if (["?", "!"].includes(right) && all(o, /^[?.!,]$/)) return { kind: "sentence-job", ask: right };
  if (/\b(as|soos) (ʼn )?___/.test(p) && /\b(as \w+ as|so \p{L}+ soos)\b/u.test(p))
    return { kind: "image", ask: "finish" };

  if (o.length >= 2 && o.every((x) => CONJUNCTIONS.has(x))) {
    // Two words for one reason: in Afrikaans the place of the verb decides.
    const both = o.includes("want") && o.includes("omdat") && /^(want|omdat)$/.test(right);
    return { kind: "joining", ask: both ? "verb-place" : right };
  }

  if (q.language === "en") {
    // "We made the cake ourselves" only says it louder: the lesson's test does not fit that.
    if (/\b(the|a|an) \w+ ___/.test(p) && /sel(f|ves)$/.test(right)) return null;
    if (/sel(f|ves)$/.test(right)) return { kind: "self-word", ask: right };
    if (o.includes("a") && o.includes("an") && /^an?$/.test(right))
      return { kind: "a-an", ask: right };
    if (
      o.some((x) => /(er|est)$/.test(x)) &&
      /^(best|better|worst|worse|\w+er|\w+est)$/.test(right)
    ) {
      if (/\bthan\b/.test(p)) return { kind: "compare", ask: "two" };
      if (/\bthe ___/i.test(p)) return { kind: "compare", ask: "all" };
      return null;
    }
    const pair = verbPair(o);
    // The time word decides, and all the forms could go with this subject.
    const past = /\b(yesterday|last (week|year|night|month|\w+day))\b/i.test(p);
    const future = /\b(tomorrow|next (week|year|month|\w+day))\b/i.test(p);
    if (past && !/\bat this time\b/i.test(p)) {
      const forms =
        o.length >= 3 &&
        !o.includes("the") &&
        !/ing$/.test(right) &&
        !(o.includes("was") && o.includes("were"));
      return forms ? { kind: "time-verb", ask: "past" } : null;
    }
    if (future) {
      return /^will( \w+)?$/.test(right) &&
        !/[aeiouy]\p{L}*ing$|\bbe\b/u.test(right.slice(5)) &&
        !/this time/i.test(p)
        ? { kind: "time-verb", ask: "future" }
        : null;
    }
    if (/\b(look|listen)\b.*!|\bright now\b|\bat the moment\b/i.test(p))
      return /^(is|are) \w+ing$/.test(right) ? { kind: "time-verb", ask: "now" } : null;
    // "These days he ___", "The sun ___ and sets": first often or always, then who it is about.
    if (
      pair &&
      right === pair[0] &&
      !/^(is|was|has)$/.test(right) &&
      o.some((x) => !pair.includes(x) && !/^\p{L}+ing$/u.test(x)) &&
      (/\b(nowadays|these days)\b/i.test(p) || /___.* and \p{L}+[^s\W]s\b/iu.test(p))
    )
      return { kind: "time-verb", ask: "usual" };
    if (pair && pair.includes(right) && !TIMES_EN.test(p)) {
      if (/^there\b|\b(neither|everybody|nobody|team|class)\b/i.test(p)) return null;
      // "The bird / the birds in the tree ___": the word next to the gap is not who it is about.
      const before = p.split("___")[0];
      if (/^(one|each) of\b|^the \w+ (of|in|with) (the|my)\b/i.test(before))
        return { kind: "agree", ask: `far ${right === pair[0] ? "one" : "more"}` };
      const extra = o.filter((x) => !pair.includes(x) && !/ing$|^(am|be)$/.test(x));
      if (extra.length > 0 && !/^every\b|\bevery\b/i.test(p)) return null;
      return { kind: "agree", ask: right === pair[0] ? "one" : "more" };
    }
    return null;
  }

  // Afrikaans
  if (
    o.some((x) => /(er|ste)$/.test(x)) &&
    /^(beter|beste|meeste|\p{L}+[eë]r|\p{L}+ste)$/u.test(right) &&
    !/^agts/.test(right)
  ) {
    if (/___ as\b|\bnog ___/.test(p)) return { kind: "compare", ask: "two" };
    return /\bdie ___/.test(p) ? { kind: "compare", ask: "all" } : null;
  }
  // "goed / goeie", "sag / sagte", "oud / ou": the same word, in front of its noun.
  const nounAfter = /(ʼn|die|sy) (baie )?___ \p{L}+/iu.test(p);
  const stem = (x: string) => x.replace(/^ge/, "").slice(0, 2);
  if (
    nounAfter &&
    o.every((x) => stem(x) === stem(o[0])) &&
    !o.some((x) => /^ge|end|(er|ste)$/.test(x)) &&
    o.some((x) => x !== right && right.startsWith(x.slice(0, 2)))
  )
    return /^(ou|jong|goeie|slegte|sagte|nuwe|koue|lae)$/.test(right)
      ? { kind: "adj-form", ask: /^(ou|jong)$/.test(right) ? "short" : "long" }
      : null;
  return null;
}

/** One answer out of a few, all of them, or true or false: tasks a "which one is it?" test fits. */
const one = (q: Ask) => q.format === "choose_one" || q.format === "best_explanation";
const pickish = (q: Ask) => one(q) || q.format === "choose_all";

function byTerm(q: Ask): LanguageAsk | null {
  const { p, bare, quoted } = parts(q.prompt);
  const tf = q.format === "true_false";
  const o = q.options.map((x) => lower(norm(x)));
  const targets = (q.targets ?? []).map((x) => lower(norm(x)));
  const right = lower(norm(q.right[0] ?? ""));
  const long = q.options.every((x) => x.trim().split(/\s+/).length >= 3);

  // "Finish the simile: as soft as ___": what fits, not what it means.
  if (one(q) && /\bas \w+ as\b.*___|\bso \p{L}+ soos\b.*___/u.test(p))
    return { kind: "image", ask: "finish" };

  // ---- figures of speech
  if (one(q) && FIGURES.test(right) && o.length >= 3)
    return { kind: "figure", ask: `name ${figureName(FIGURES.exec(right)![1])}` };
  if (q.format === "match" && all(targets, FIGURES)) return { kind: "figure", ask: "name" };
  const fig = FIGURE_IN.exec(bare.replace(/trappe? van vergelyking/g, ""))?.[1];
  const meaning =
    /\b(means?|tell|suggest|help|show|picture|beteken|sê|wys|finish|voltooi|why|hoekom)\b/.test(
      bare,
    );
  if (fig && !meaning && (tf || (pickish(q) && long)) && !/\bfigurat/.test(bare))
    return { kind: "figure", ask: `find ${figureName(fig)}` };

  // ---- sayings, proverbs, pictures in words
  if (/\borganis(er|eerder)\b/.test(bare)) return null;
  const asksMeaning = /\b(means?|meaning|beteken|did|gedoen|fits?|pas|tell|sê)\b/.test(bare);
  if (/\b(proverbs?|spreekwoorde?)\b/.test(bare)) {
    const naming = tf && !/\bmeans?\b|beteken/.test(bare);
    return naming ? null : { kind: "proverb", ask: "meaning" };
  }
  if (/\b(idioms?|idiome?|idioom|idiomatiese)\b/.test(bare) || (SAYINGS.test(p) && asksMeaning))
    return /\bfigures? of speech\b/.test(bare) || (tf && !/means?|beteken|\btell/.test(bare))
      ? null
      : { kind: "saying", ask: "meaning" };
  if (one(q) && fig && meaning && !/\b(why|hoekom)\b/.test(bare))
    return { kind: "image", ask: "meaning" };
  if (
    one(q) &&
    quoted.some((x) => /\b(like (an? )?\w+|as \w+ as|soos)\b/.test(x)) &&
    /\b(what does this|what picture|what does the|wat beteken|wat sê|wat wys)\b/.test(bare)
  )
    return { kind: "image", ask: "meaning" };

  // ---- one word
  const word = quoted.find((x) => /^[\p{Ll}-]+( [\p{Ll}]+)?$/u.test(x) && !/^-|-$/.test(x));
  if (one(q) && word) {
    const here = q.passage ? lower(norm(q.passage)) : lower(p.replace(`'${word}'`, ""));
    if (
      /^(.{0,60}[.,:?!_] )?(what does _ mean|wat beteken _|what is an? _\?|wat is ʼn _\?)/.test(
        bare,
      ) &&
      here.includes(lower(word).slice(0, Math.max(4, word.length - 2)))
    )
      return { kind: "word-meaning", ask: "meaning" };
  }
  if (!/\b(prefix|suffix|voorvoegsel|agtervoegsel|oxymoron|oksimoron)\b/.test(bare)) {
    if (/\b(phrase|frase)\b/.test(bare) || quoted.filter((x) => /\s/.test(x)).length > 1)
      return null;
    // "possible, impossible, unpossible": the form is the task, not the meaning. Whole sentences
    // often begin alike ("Sipho eet nie vis", "Sipho eet nie vis nie"): that says nothing.
    const like = (x: string) => x.replace(/^(im|un|on|dis|non)/, "").slice(0, 5);
    const oneWord = o.every((x) => !/\s/.test(x));
    if (oneWord && o.length >= 3 && o.filter((x) => like(x) === like(o[0])).length >= 3)
      return null;
    if (
      /\b(synonyms?|sinonie(m|me)|same meaning|means the same|dieselfde betekenis|amper dieselfde)\b/.test(
        bare,
      )
    )
      return /homofo|homopho|homon/.test(bare) || /\b(sin|sentence)\b.*\bhet dieselfde/.test(bare)
        ? null
        : { kind: "same-meaning", ask: tf ? "judge" : "find" };
    if (/\b(antonyms?|opposites?(?! the)|antonie(m|me)|teenoorgestelde)\b/.test(bare))
      return { kind: "opposite-meaning", ask: tf ? "judge" : "find" };
  }
  if (/gevorm met die stamwoord/.test(bare)) return { kind: "word-parts", ask: "part" };
  if (
    (q.language === "en" ? /\b(stem|root word|base word)\b/ : /\b(stamwoord|basisvorm)\b/).test(
      bare,
    ) &&
    !/infinit/.test(bare) &&
    one(q)
  )
    return { kind: "word-parts", ask: "stem" };
  if (/\b(prefix|suffix|voorvoegsel|agtervoegsel)\b/.test(bare) && (one(q) || q.format === "match"))
    return { kind: "word-parts", ask: "part" };

  // ---- sentences
  if (/\b(passive|active|lydende|bedrywende)\b/.test(bare) || /^wie maak\b/.test(bare)) {
    if (!(one(q) || tf)) return null;
    const to = /\b(active|bedrywende)\b/.test(bare) ? "active" : "passive";
    return { kind: "passive", ask: tf ? "judge" : to };
  }
  if (q.format === "choose_one" && long && /\b(negative|ontken\w*|negatiewe)\b/.test(bare)) {
    if (q.language === "en")
      return /\b(do|does|did)(n't| not)\b/.test(right) ? { kind: "negative", ask: "do" } : null;
    // The same meaning said with "nie", not the opposite: a lesson of its own.
    if (/\bontkennende sin sê (dieselfde|dat)\b/.test(bare))
      return { kind: "negative", ask: "same" };
    return { kind: "negative", ask: /\b(niks|niemand|nooit)\b/.test(right) ? "word" : "nie" };
  }
  const part =
    /\b(subject|onderwerp)\b/.test(bare) && !/subject line|agree|finite|onderwerpre/.test(bare)
      ? "subject"
      : /\b(object|voorwerp)\b/.test(bare) && !/\bno object|with an object|has an object/.test(bare)
        ? "object"
        : /\b(gesegde)\b/.test(bare)
          ? "verb"
          : null;
  if (part && quoted.length + (p.includes(": ") ? 1 : 0) > 0 && (one(q) || tf))
    return { kind: "who-does", ask: part };
  if (
    q.format === "match" &&
    targets.length >= 2 &&
    all(targets, /onderwerp|voorwerp|gesegde|subject|object/)
  )
    return { kind: "who-does", ask: "all" };

  const clause =
    /\b(noun|adjectival|adverbial|relative|byvoeglike|bywoordelike) (clause|bysin)|tense\b|\bpunctuat|soort bysin|voeg|is reg\?|saam\?/.test(
      bare,
    )
      ? null
      : /\b(simple|enkelvoudige) (sentence|sin)\b/.exec(bare)
        ? "simple"
        : /\b(compound|saamgestelde) (sentence|sin)s?\b|\bbestaan uit twee hoofsinne\b/.exec(bare)
          ? "compound"
          : /\b(complex|komplekse) (sentence|sin)\b/.exec(bare)
            ? "complex"
            : /\bmain clause\b/.test(bare)
              ? "main"
              : /\bbysin\b/.test(bare)
                ? "waiting"
                : null;
  if (
    clause &&
    /\b(simple|compound|complex) sentences? (into|to)\b/.test(bare) === false &&
    !/^join|voeg/.test(bare)
  ) {
    if (tf || pickish(q)) return { kind: "clauses", ask: clause };
  }

  const speechAct =
    /\b(needs?|should end with|ends with|eindig|fits it|moet met|pas aan die einde|belongs at the end|should end this)\b.*\b(question mark|exclamation mark|punctuation|vraagteken|uitroepteken|leesteken|end\b|einde)|(right|fits|regte) (punctuation mark|leesteken)|\bis (a|ʼn) (question|statement|command|bevelsin|vraagsin|uitroepsin|stelsin)\b|gives a command|the commands\b|soort sin is\b|(imperative|command \(imperative\)) mood|^_ is ʼn (bevel|vraag|stel|uitroep)sin/;
  if (
    speechAct.test(bare) &&
    (pickish(q) || tf) &&
    !/koppelteken|quotation|inverted|clause/.test(bare)
  ) {
    if (
      /\bpeople\b|places|saamgestelde/.test(`${bare} ${right}`) ||
      q.options.some((x) => /["“]/.test(x))
    )
      return null;
    if (q.format === "choose_all" && !long) return null;
    const side = (t: string) =>
      /exclam|uitroep/.test(t)
        ? "!"
        : /command|imperative|bevel/.test(t)
          ? "do"
          : /question|vraag/.test(t)
            ? "?"
            : /statement|stelsin/.test(t)
              ? "."
              : null;
    const mark = /[?!.]$/.exec(right)?.[0];
    return { kind: "sentence-job", ask: side(right) ?? side(bare) ?? mark ?? "." };
  }
  if (
    q.format === "match" &&
    all(
      targets,
      /^(ʼn )?(statement|question|command|exclamation|stelsin|vraagsin|bevelsin|uitroepsin|asks|tells|gives)/,
    )
  )
    return { kind: "sentence-job", ask: "all" };

  // ---- marks
  const speech = q.options.filter((x) => /["“].+["”]/.test(x)).length >= 2;
  if (
    (/\b(quotation marks|inverted commas|aanhalingstekens)\b/.test(bare) ||
      (speech && /punctuat|leestekens/.test(bare))) &&
    (one(q) || tf) &&
    !q.passage &&
    !/\b(why|hoekom|title of|hoofletter|storie)\b/.test(bare) &&
    // "Mama said that ...": nobody's exact words, so the speech bubble would mislead.
    !/\b(said|told \w+|asked \w+|sê|gesê|vertel) (that|dat)\b/.test(q.prompt)
  )
    return { kind: "quotes", ask: tf ? "judge" : "find" };
  if (
    /\b(capital letters?|hoofletters?)\b/.test(bare) &&
    pickish(q) &&
    !q.passage &&
    !long &&
    !/\b(why|hoekom|waarom|effect|effek|leestekens|aanhalingstekens)\b/.test(bare)
  )
    return { kind: "capitals", ask: "find" };

  // ---- dictionary, syllables
  if (/\b(dictionary|alphabetical|alfabetiese|woordeboek)\b/.test(bare)) {
    if (/guide words|rigwoorde|kopwoorde|tussen watter|between _ and _|tussen _ en _/.test(bare))
      return { kind: "abc", ask: "page" };
    if (
      q.format === "order" ||
      /comes? first|kom eerste|eerste in die woordeboek|order\?/.test(bare)
    )
      return { kind: "abc", ask: "order" };
    return null;
  }
  if (
    /\b(syllables?|lettergrepe)\b/.test(bare) ||
    /\b(divided?|split|breek|afbreek)\b.*\b(line|hyphen|reël)\b/.test(bare)
  ) {
    if (q.format === "choose_one")
      return {
        kind: "split-word",
        ask: /how many|hoeveel|\b(two|three|four|twee|drie|vier) (syllables|lettergrepe)/.test(bare)
          ? "count"
          : "split",
      };
    return null;
  }

  // ---- whole texts
  if (one(q) || tf) {
    if (/\b(facts?|opinions?|feit|mening)\b/.test(bare)) {
      if (/sources?|bronne|why|hoekom|ondersteun|you use facts/.test(bare)) return null;
      return tf || long
        ? {
            kind: "fact-opinion",
            ask:
              /^(which|watter).*\b(fact|feit)\b(?! or| of)/.test(bare) &&
              !/(opinion|mening), (not|nie)/.test(bare)
                ? "fact"
                : "opinion",
          }
        : null;
    }
  }
  if (one(q)) {
    if (/before (reading|you read)|only (at|the)|net die/.test(bare)) return null;
    if (
      /\b(main idea|central idea|mainly about|hoofgedagte|waaroor gaan (die|hierdie) (teks|gedig|kennisgewing|storie))\b/.test(
        bare,
      )
    )
      return /\b(nie|not|ondersteunende)\b/.test(bare)
        ? null
        : { kind: "main-idea", ask: q.passage ? "text" : "list" };
  }
  return null;
}

/** The concept and which side of it is asked, or null when the question does not settle it. */
export function languageAsk(q: Ask): LanguageAsk | null {
  if (q.grade < 4 || q.options.some((x) => x.length > 160)) return null;
  if (q.format === "word_bank") return gapWords(q) ?? grammarGap(q) ?? gapAsk(q) ?? usageGap(q);
  const known = byTerm(q) ?? grammarAsk(q, parts(q.prompt).bare);
  if (known) return known;
  const skill = readingAsk(q) ?? comprehensionAsk(q);
  if (skill) return { kind: skill, ask: "text" };
  const { bare } = parts(q.prompt);
  return termAsk(q, bare) ?? usageAsk(q, bare);
}
export const languageKind = (q: Ask): LanguageKind | null => languageAsk(q)?.kind ?? null;
/** For `when` in a lesson. */
export const asks =
  (...sides: string[]) =>
  (q: Ask) =>
    sides.includes(languageAsk(q)?.ask ?? "");
