/** The parent pages' words in one language (LE8.25). Which language: src/lib/parent-language.ts. */
import type { Language } from "../languages";
import { parentAf } from "./af";
import { parentEn, type ParentWords } from "./en";

export type { ParentWords };
export const parentWords = (language: Language): ParentWords =>
  language === "af" ? parentAf : parentEn;

/** A message the server sent back in English, in the parent's language where we have it. */
export const inWords = (message: string, language: Language) =>
  parentWords(language).errors[message] ?? message;
