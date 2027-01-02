/**
 * How many letters the longest word has, for the style sheets: a long name gets smaller letters
 * instead of breaking in the middle. A hyphen is a place where a name may break.
 */
export const longestWord = (words: string) =>
  Math.max(1, ...words.split(/[\s-]+/).map((w) => w.length));
