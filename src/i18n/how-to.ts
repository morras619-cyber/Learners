/** The draft "how to" lesson words in the child's language (en.ts and af.ts are frozen). */
import { toLanguage } from "./languages";
import { howToAf } from "./how-to-af";
import { howToEn, type HowToMessages } from "./how-to-en";

export const howToMessagesFor = (language: unknown): HowToMessages =>
  toLanguage(language) === "af" ? howToAf : howToEn;
