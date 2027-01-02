/**
 * Founder decision 271: the words around the check-up reason question, in the child's language.
 * Kept outside the main catalogue (en.ts, af.ts and dx-*.ts are frozen).
 */
import { toLanguage } from "./languages";
import { reasonAf } from "./reason-af";
import { reasonEn, type ReasonMessages } from "./reason-en";

export function reasonMessagesFor(language: unknown): ReasonMessages {
  return toLanguage(language) === "af" ? reasonAf : reasonEn;
}
