/** The draft "how to" lesson words in the child's language (en.ts and af.ts are frozen). */
import { toLanguage } from "./languages";
import { howToAf } from "./how-to-af";
import { howToEn, type HowToMessages } from "./how-to-en";

export const howToMessagesFor = (language: unknown): HowToMessages =>
  toLanguage(language) === "af" ? howToAf : howToEn;

/** "8 ones" is "8 units" from Grade 4, as in the rest of the app and in the CAPS (eenhede). */
const inUnits = (text: string) =>
  text
    .replace(/\b1 one\b/g, "1 unit")
    .replace(/\bones\b/g, "units")
    .replace(/\bOnes\b/g, "Units")
    .replace(/\b1 een\b/g, "1 eenheid")
    .replace(/\bene\b/g, "eenhede");

/** One section of the lesson words, with the place name that this grade uses. */
export function placeWords<T extends object>(section: T, grade: number): T {
  if (grade < 4) return section;
  const said = (x: unknown) => (typeof x === "string" ? inUnits(x) : x);
  return Object.fromEntries(
    Object.entries(section).map(([key, x]) => [
      key,
      typeof x === "function" ? (...a: unknown[]) => said(x(...a)) : said(x),
    ]),
  ) as T;
}
