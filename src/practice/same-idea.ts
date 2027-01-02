/**
 * Is another hand-written question about the same idea? The second question after help ("a new one,
 * on your own") must practise what was just explained: a comma question after a metaphor teaches
 * nothing, and praise for it is not true (second walk of 26 December 2026).
 *
 * What the content itself says decides, in this order:
 *   1. the mix-ups its authors named: one shared mix-up is the same idea; different ones are not;
 *   2. without those, the same kind of question asked in the same way ("Who is happy?" and "Who is
 *      sad?"), or the same telling word in both ("habitat").
 * In a language subject one mix-up covers several tasks (homophones and words with two meanings share
 * one), so there the task must be the same too (third walk): a shared mix-up in the same kind of
 * question, asked in the same words; or two gaps to fill with the same mix-ups.
 * In doubt it is not the same idea: then no second question is given.
 */

type Content = {
  format?: string;
  mixUps?: Record<string, string>;
  passage?: string;
  answer?: unknown;
  ownLanguage?: string;
  en?: Said;
  af?: Said;
};
type Said = { prompt?: string; options?: Record<string, string> };

/** About how a text was read, not about one idea: only the same when it is the same text. */
const READING = new Set([
  "NOT_IN_TEXT",
  "CONTRADICTS_TEXT",
  "MISREAD_DETAIL",
  "LITERAL_READING",
  "CONTEXT_CLUES_MISSED",
]);

/**
 * Mix-ups about one rule, so they name the task by themselves: two gaps that share one practise the
 * same rule, also when one of them can show another mix-up as well. The other codes do not ("the
 * word does not fit", tenses, homophones): read pair by pair, 26 December 2026.
 */
const ONE_RULE = new Set([
  "SUBJECT_VERB_AGREEMENT",
  "PLURAL_FORM_MIXED",
  "PLURAL_DIMINUTIVE_MIXED",
  "LIDWOORD",
  "SE_SY",
]);

/** Words of the asking itself: they say nothing about what a question is about. */
const ASKING = new Set(
  `which what when where does these they them their this that from with your word words best
   sentence sentences choose correct correctly right true false about many much more most have
   answer question match each picture pictures read look tell tells mean means write used uses
   make makes people children learner learners example revision according
   watter waar wanneer hierdie daardie hulle jou woord woorde beste sin sinne kies korrek regte waar
   onwaar baie meer meeste antwoord vraag pas elke prent prente lees kyk beteken skryf gebruik
   maak mense kinders leerder leerders voorbeeld alles almal hersiening eksamenhersiening volgens`.split(
    /\s+/,
  ),
);
const wordsOf = (t: string) => t.toLowerCase().match(/[\p{L}]+/gu) ?? [];
const telling = (t: string) =>
  new Set(
    wordsOf(t)
      .filter((w) => w.length >= 5 && !ASKING.has(w))
      .map((w) => w.slice(0, 6)),
  );
const promptOf = (c: Content) => (c.ownLanguage === "af" ? c.af : c.en)?.prompt ?? "";
const shared = <T>(a: ReadonlySet<T>, b: ReadonlySet<T>) => [...a].filter((x) => b.has(x)).length;

/** Asked in the same way: at least two of the same words, and at least half of the shorter one. */
function sameAsking(a: string, b: string) {
  const [x, y] = [new Set(wordsOf(a)), new Set(wordsOf(b))];
  const both = shared(x, y);
  return both >= 2 && both * 2 >= Math.min(x.size, y.size);
}

/** The words of the task: what stands in quotes is only the example. */
const outsideQuotes = (t: string) =>
  t.replace(/(^|[\s(:])(?!['’]n )['"‘“].*?['"’”](?=[\s.,;:?!)]|$)/gu, "$1");

/** Two questions of a language subject: the same thing to do? `x`, `y`: their own mix-ups;
 * `reading`: a mix-up in common, also one about how a text was read. */
function sameTask(
  a: Content,
  b: Content,
  x: Set<string>,
  y: Set<string>,
  reading: boolean,
): boolean {
  if (a.format !== b.format) return false;
  const [p, q] = [a, b].map((c) => outsideQuotes(promptOf(c)));
  const word = shared(telling(p), telling(q)) > 0;
  const asked = sameAsking(p, q);
  if (a.passage && a.passage === b.passage) return reading || word || asked;
  const gap = [p, q].filter((t) => /_{2,}/.test(t)).length;
  if (x.size > 0 && y.size > 0) {
    const both = shared(x, y);
    if (both === 0) return false;
    if (gap === 0) return word || asked;
    // A gap to fill does not say in words what is practised: then every mix-up must be the same, or
    // all of one's mix-ups are among the other's and they share one rule.
    const all = both === x.size && both === y.size;
    const within =
      both === Math.min(x.size, y.size) && [...x].some((c) => y.has(c) && ONE_RULE.has(c));
    return gap === 2 && (all || within);
  }
  // "Who is happy?" and "Who is sad?": more than half of every word is the same.
  const [v, w] = [p, q].map((t) => new Set(wordsOf(t)));
  const close = shared(v, w) * 2 > Math.max(v.size, w.size);
  return gap === 0 && asked && (word || close);
}

export function sameIdea(first: unknown, second: unknown): boolean {
  const [a, b] = [first, second].map((c) => (c ?? {}) as Content);
  const [x, y] = [a, b].map((c) => new Set(Object.values(c.mixUps ?? {})));
  const own = (codes: Set<string>) => new Set([...codes].filter((c) => !READING.has(c)));
  const [p, q] = [promptOf(a), promptOf(b)];
  if (a.ownLanguage || b.ownLanguage) return sameTask(a, b, own(x), own(y), shared(x, y) > 0);
  if (shared(own(x), own(y)) > 0) return true;
  if (shared(x, y) > 0 && a.passage && a.passage === b.passage) return true;
  if (own(x).size > 0 && own(y).size > 0) return false;
  if (a.format !== b.format) return false;
  return sameAsking(p, q) || shared(telling(p), telling(q)) > 0;
}
