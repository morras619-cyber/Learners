/** A-PLN-2 (#38): the intelligent homepage's words, in the child's language. */
import { homeAf } from "./home-af";
import { homeEn, type HomeMessages } from "./home-en";
import { toLanguage } from "./languages";

export function homeMessagesFor(language: unknown): HomeMessages {
  return toLanguage(language) === "af" ? homeAf : homeEn;
}
