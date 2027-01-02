/**
 * OQ346, for tests only: do two renderings of the parent's learning page (English and Afrikaans)
 * say the same, each in its own language? Used by bilingual.test.ts and bilingual.db.test.ts.
 */

/** The words of a page as the parent reads them, one string per piece of text. */
export function textsOf(html: string): string[] {
  return (
    html
      // The next-engine test view (never in the real app) and the language switch, where each
      // language is named in itself, are not part of the page's own words.
      .replace(/<details[^>]*data-testid="engine-test-view"[^]*?<\/details>/g, "")
      .replace(/<nav[^>]*data-testid="page-language"[^]*?<\/nav>/g, "")
      .replace(/<script[^]*?<\/script>/g, "")
      .replace(/<!--[^]*?-->/g, "")
      .split(/<[^>]+>/)
      .map((x) =>
        x
          .replaceAll("&#x27;", "'")
          .replaceAll("&quot;", '"')
          .replaceAll("&lt;", "<")
          .replaceAll("&gt;", ">")
          .replaceAll("&amp;", "&")
          .replace(/\s+/g, " ")
          .trim(),
      )
      .filter(Boolean)
  );
}

/** Common English words that are not also Afrikaans words (so not "is", "in", "was", "help"). */
export const ENGLISH =
  /\b(the|and|with|without|this|that|these|what|when|which|who|how|we|we'll|we're|you|your|their|has|have|had|been|not|yet|for|to|on|are|did|do|does|don't|can't|couldn't|can|could|will|check|checks|right|wrong|question|questions|answer|answers|lesson|lessons|practice|practise|practising|day|days|today|next|nothing|now|again|teaching|teacher|learning|because|after|before|explanation|request|evidence|difference|same|bottom|numbers|fractions?|multiply|divide|adding|subtracting|May|Oct|Dec)\b/i;

/** Every number on the page, in no order (the two languages may order a sentence differently).
 * The English page writes some days with a nought ("04 May"): the same number. */
export const numbersOf = (texts: string[]) =>
  (texts.join(" ").match(/\d+/g) ?? []).map((n) => n.replace(/^0+(?=\d)/, "")).sort();

/** English sentences or English words found in an Afrikaans page ([] when there are none). */
export function englishIn(afHtml: string, enHtml: string, names: string[]): string[] {
  const own = new Set(names);
  const english = textsOf(enHtml).filter(
    // Not a leak: a name, or a piece with no words (a number, a date like "4 Jun:", the
    // days of a week in a month like "15–21").
    (x) => !own.has(x) && x.length > 4 && !/^\d+ \w{3}:?$/.test(x) && !/^\d+–\d+$/.test(x),
  );
  const af = textsOf(afHtml);
  return [
    // "Do" alone is Donderdag, under its bar.
    ...af.filter((x) => x !== "Do" && ENGLISH.test(x)),
    ...english.filter((x) => af.some((y) => y.includes(x))),
  ];
}

/** The page's structure: every marked part, in order. Must be the same in both languages. */
export const partsOf = (html: string) =>
  [...html.matchAll(/data-(?:testid|intended|word)="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((x) => x !== "wording-note");
