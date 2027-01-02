/**
 * Words for the fraction answer boxes where a whole number, a fraction or both can be the answer
 * (dx-en.ts and dx-af.ts are frozen). Draft: a teacher and a first-language Afrikaans reader check.
 */
const en = {
  whole: "whole number",
  /** Only the top box was filled in: which box is for what. The child's number is never guessed. */
  which: "A whole number goes in the first box. A fraction needs a top and a bottom number.",
};
const af: typeof en = {
  whole: "heelgetal",
  which: "’n Heelgetal kom in die eerste blokkie. ’n Breuk kort ’n boonste en ’n onderste getal.",
};
export const fractionPadFor = (language: unknown) => (language === "af" ? af : en);
