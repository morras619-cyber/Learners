/**
 * Is another hand-written question about the same idea? The second question after help ("a new one,
 * on your own") must practise what was just explained: a comma question after a metaphor teaches
 * nothing, and praise for it is not true (second walk of 26 December 2026).
 *
 * What the content itself says decides, in this order:
 *   1. the mix-ups its authors named: one shared mix-up is the same idea; different ones are not;
 *   2. without those, the same kind of question asked in the same way ("Who is happy?" and "Who is
 *      sad?"), or the same telling word in both ("habitat").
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

/** Words of the asking itself: they say nothing about what a question is about. */
const ASKING = new Set(
  `which what when where does these they them their this that from with your word words best
   sentence sentences choose correct correctly right true false about many much more most have
   answer question match each picture pictures read look tell tells mean means write used uses
   make makes people children learner learners example
   watter waar wanneer hierdie daardie hulle jou woord woorde beste sin sinne kies korrek regte waar
   onwaar baie meer meeste antwoord vraag pas elke prent prente lees kyk beteken skryf gebruik
   maak mense kinders leerder leerders voorbeeld alles almal`.split(/\s+/),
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

export function sameIdea(first: unknown, second: unknown): boolean {
  const [a, b] = [first, second].map((c) => (c ?? {}) as Content);
  const [x, y] = [a, b].map((c) => new Set(Object.values(c.mixUps ?? {})));
  const own = (codes: Set<string>) => new Set([...codes].filter((c) => !READING.has(c)));
  if (shared(own(x), own(y)) > 0) return true;
  if (shared(x, y) > 0 && a.passage && a.passage === b.passage) return true;
  if (own(x).size > 0 && own(y).size > 0) return false;
  if (a.format !== b.format) return false;
  const [p, q] = [promptOf(a), promptOf(b)];
  return sameAsking(p, q) || shared(telling(p), telling(q)) > 0;
}
