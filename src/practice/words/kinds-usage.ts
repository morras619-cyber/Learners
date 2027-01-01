/**
 * Grammar and word use of Grades 4 to 7 (DRAFT, 1 January 2027): group words, short forms, one
 * word with two meanings, sentences that can mean two things, words that carry a feeling, dots and
 * brackets, making a question, English plurals, and what job a phrase, clause or -ing word does.
 * Asked after the other rules: only for questions that they do not know.
 */
import type { Ask } from "./kinds";

export const USAGE_KINDS = [
  "group-word",
  "short-form",
  "noun-phrase",
  "two-senses",
  "two-ways",
  "loaded-word",
  "special-mark",
  "make-question",
  "ing-noun",
  "verb-describer",
  "new-paragraph",
  "word-feel",
  "strong-word",
  "verb-object",
  "apostrophe",
  "adj-place",
  "clause-job",
] as const;
type Known =
  (typeof USAGE_KINDS)[number] | "agree" | "plural-form" | "word-order" | "sound-pattern";
type Found = { kind: Known; ask: string } | null;

const set = (s: string) => new Set(s.split("|"));
const low = (s: string) => s.toLocaleLowerCase("en").trim();

const GROUPS = set(
  "herd|flock|swarm|school|pride|pack|team|class|bunch|choir|crew|trop|swerm|kudde|skool|span|bos|tros|vloot",
);
const ONE_GROUP =
  /\b(team|class|family)\b ___|^(neither|either|each) of\b|^(everybody|everyone|nobody|somebody)\b/;
/** "The children in my class ___": the word next to the gap is not who it is about. */
const MORE_THAN_ONE = /^(the|my|his|her|our) (children|\w+[^s]s) (in|of|with|at) (the|my|our) /;

/** How an English plural is made, read from the plural itself. */
function pluralWay(more: string): string | null {
  if (/^(sheep|fish|deer)$/.test(more)) return "same";
  if (/^(children|mice|teeth|feet|men|women|geese|people)$/.test(more)) return "own";
  if (/[^aeiou]ves$|[aeo]aves$|[il]ives$|nives$/.test(more)) return "f";
  return /(x|s|z|ch|sh)es$/.test(more) ? "es" : null;
}

/** "Match each group to its word": is one of these in it? Then the lesson would show that pair. */
export const matches = (q: Ask, ...who: string[]): boolean =>
  q.format === "match" &&
  [...q.options, ...(q.targets ?? [])].some((x) => who.includes(low(x).split(" ").at(-1)!));

/** A missing word. */
export function usageGap(q: Ask): Found {
  if (q.format !== "word_bank" || q.passage || q.grade < 4) return null;
  const p = low(q.prompt);
  const right = low(q.right[0] ?? "");
  const options = q.options.map(low);
  const others = options.filter((o) => o !== right);

  if (GROUPS.has(right) && others.every((o) => GROUPS.has(o)))
    return { kind: "group-word", ask: "which" };
  if (q.language !== "en") return null;

  const family = others.filter((o) => o.slice(0, 1) === right.slice(0, 1)).length === others.length;
  const way = family ? pluralWay(right) : null;
  if (way && !others.some((o) => /(ing|ed)$/.test(o))) return { kind: "plural-form", ask: way };

  // "My mother ___ cook": only words for how sure or how strong it is.
  if (/^(must|mustn't|might|should)$/.test(right) && !others.includes("may"))
    return { kind: "strong-word", ask: /^might$/.test(right) ? "maybe" : "rule" };

  if (/^(crying|broken|barking|singing)$/.test(right) && /\bthe ___ \w+/.test(p))
    return { kind: "verb-describer", ask: "find" };
  if (/s'$/.test(right) && others.some((o) => /'s$/.test(o)))
    return { kind: "apostrophe", ask: "owners" };
  if (/^its$/.test(right) && others.includes("it's")) return { kind: "apostrophe", ask: "its" };

  // ---- one or more than one
  const isOne = /^(is|was|has|does)\b/.test(right);
  const isMore = /^(are|were|have|do)\b/.test(right);
  if (!isOne && !isMore && !/^go$/.test(right)) return null;
  const pair = [
    ["is", "are"],
    ["was", "were"],
    ["has", "have"],
    ["does", "do"],
    ["goes", "go"],
    ["has done", "have done"],
  ].some(([a, b]) => options.includes(a) && options.includes(b));
  // "if", "yesterday": then the time decides too.
  if (!pair || /\b(yesterday|last|ago|by the time|if|when)\b/.test(p)) return null;
  if (/^there ___/.test(p)) return { kind: "agree", ask: "after" };
  if (/^___ .*\?$/.test(p)) return { kind: "agree", ask: "after" };
  if (MORE_THAN_ONE.test(p) && !isOne) return { kind: "agree", ask: "far more" };
  if (ONE_GROUP.test(p) && isOne) return { kind: "agree", ask: "as one" };
  // "The children are": "was" never fits with more than one, whatever the time.
  return /^are$/.test(right) && options.every((o) => /^(is|are|was)$/.test(o))
    ? { kind: "agree", ask: "more" }
    : null;
}

/** `bare`: the prompt in small letters, without what it quotes. */
export function usageAsk(q: Ask, bare: string): Found {
  if (q.passage || q.grade < 4) return null;
  const en = q.language === "en";
  const right = low(q.right[0] ?? "");
  const one = q.format === "choose_one" || q.format === "best_explanation";
  const pick = one || q.format === "choose_all";
  const match = q.format === "match";
  const tf = q.format === "true_false";
  const has = (re: RegExp) => re.test(bare);
  const long = q.options.length > 0 && q.options.every((o) => o.trim().split(/\s+/).length >= 3);

  // "What is this? 'Ten tall trees.'": the lesson is about the same thing, and does not name it.
  if (one && /^allitera(tion|sie)$/.test(right) && !has(/\bwhy|hoekom\b/))
    return { kind: "sound-pattern", ask: "start" };

  // ---- words for a group
  if (pick && has(/\b(is ʼn versamelnaam|is a collective noun|choose all the collective nouns)\b/))
    return { kind: "group-word", ask: "find" };
  if (
    (one && has(/\bwhat do we call a group\b|\bwat noem ons ʼn (groot )?groep\b/)) ||
    ((one || match) && has(/\b(collective noun|group word|versamelnaam)\b/))
  )
    return { kind: "group-word", ask: "which" };

  // ---- short forms
  if (
    has(
      /\b(abbreviations?|short forms?|clipped|afkortings?|verkort(ing|e vorm)|akronieme?|stand for|waarvoor staan)\b/,
    ) ||
    /^(what does|wat beteken) _ (mean|stand)/.test(bare)
  ) {
    const latin = /\b(etc|e\.g|i\.e|nl)\b/i.test(q.prompt);
    if (latin || has(/\b(symbol|simbool|beginletters|wat is die afkorting|hoe skryf|mean\b)/))
      return null;
    // Every full word starts with the short one ("foto"): its letters decide nothing.
    const start = low(q.prompt.match(/['‘](\p{L}+)['’]/u)?.[1] ?? "");
    if (start.length > 2 && q.options.every((o) => low(o).startsWith(start))) return null;
    const kinds = has(/\b(kind|soort|clipped|letter by letter)\b/);
    if (kinds) return match || pick ? { kind: "short-form", ask: "kind" } : null;
    return match || one || tf ? { kind: "short-form", ask: "full" } : null;
  }

  // ---- marks
  if ((one || tf) && has(/\b(ellipsis|ellips|drie puntjies)\b/))
    return { kind: "special-mark", ask: "dots" };
  if (one && en && has(/\b(brackets|parenthes[ie]s)\b/))
    return { kind: "special-mark", ask: "brackets" };
  if (one && en && long && has(/\b(apostrophe|contraction)\b/))
    return { kind: "apostrophe", ask: /n't\b/.test(right) ? "left-out" : "owners" };

  // ---- what a word means here
  if (one && has(/\b(ambiguous|dubbelsinnig)\b|maak die betekenis duidelik/))
    return { kind: "two-ways", ask: has(/\b(why|hoekom)\b/) ? "why" : "which" };
  if (
    one &&
    long &&
    has(/\b(which sentence|watter sin)\b/) &&
    has(/\b(does|uses) (_|it)(?!\p{L}).*\bmean\b|\bbeteken _|\bhet _ ʼn ander betekenis/u) &&
    !has(/\b(figurat|figuurlik|letterlik|literal)/)
  )
    return { kind: "two-senses", ask: "sentence" };

  // ---- feelings and sides
  const words = `${bare} ${right}`;
  if ((one || tf) && has(/\b(emotive|emotiewe|gevoelstaal)\b/))
    return { kind: "loaded-word", ask: "feeling" };
  if (one && /\b(bias(ed)?|partydig(heid)?)\b/.test(words))
    return { kind: "loaded-word", ask: "side" };
  if (
    (one || match) &&
    has(/\b(connotation|konnotasie|feeling it carries|in a positive way|negatiewe manier)\b/)
  )
    return { kind: "word-feel", ask: "feeling" };
  if ((pick || match) && /\bjargon(woord)?\b/.test(words))
    return { kind: "word-feel", ask: "jargon" };
  if (one && /\b(colloquial|omgangstaal)\b/.test(words))
    return { kind: "word-feel", ask: "everyday" };

  // ---- a whole text
  if ((one || tf) && has(/\b(new paragraph|nuwe paragraaf)\b/))
    return { kind: "new-paragraph", ask: "when" };

  // ---- the job of a word or a group of words
  if (one && has(/\b(noun phrase|naamwoordfrase|naamwoordgroep|kern van hierdie woordgroep)\b/))
    return { kind: "noun-phrase", ask: has(/\bkern\b/) ? "core" : "find" };
  const clause =
    /\b(noun|adjectival|adverbial|relative|byvoeglike|bywoordelike) (clause|bysin)\b/.exec(
      words,
    )?.[1];
  // "What kind of adverbial clause?" asks about time, place or reason: another task.
  if ((one || tf) && clause && !has(/\bkind of (noun|adj|adv)|soort by(voeg|woord)/)) {
    const side = /^(adverbial|bywoordelike)$/.test(clause)
      ? "adverb"
      : clause === "noun"
        ? "noun"
        : "adjective";
    // "What kind of clause?": the answer says which, not the first name in the choices.
    return { kind: "clause-job", ask: side };
  }
  if (match && has(/\bbysin by sy soort\b/)) return { kind: "clause-job", ask: "adjective" };
  if (pick && has(/\b(attributive adjectives?|predikatief|attributief)\b/))
    return { kind: "adj-place", ask: has(/\bpredikatief\b/) ? "after" : "before" };
  if (one && en && /\bgerund\b/.test(words))
    return { kind: "ing-noun", ask: has(/\bgerund\b/) ? "find" : "job" };
  if ((one || tf) && /\b(participle|deelwoord)\b|kom van ʼn werkwoord, maar beskryf/.test(words))
    return { kind: "verb-describer", ask: has(/\bvoltooide deelwoord\b/) ? "done" : "find" };
  if (en && (one || tf) && has(/\b(in)?transitive\b/))
    return { kind: "verb-object", ask: has(/\bintransitive\b/) ? "without" : "with" };

  // ---- a question
  if (one && en && /\?$/.test(right)) {
    const helper = /(^|^wh\w+ |^how )(do|does|did) /.test(right);
    if (has(/\b(into|to) a question\b/))
      return { kind: "make-question", ask: helper ? "do" : "swap" };
    if (has(/^which question is correct\b/) && helper) return { kind: "make-question", ask: "do" };
  }
  if (!en && q.format === "order" && has(/\bwoorde\b.*\bvraag\b|\bvraag\b.*\bwoorde\b/))
    return { kind: "word-order", ask: "question" };

  // ---- English plurals
  if (en && one && has(/\bplural of\b/)) {
    const way = pluralWay(right);
    return way ? { kind: "plural-form", ask: way } : null;
  }
  return null;
}
