/**
 * The decimals pack's words (D2) for a child's language, or for the catalogue the check-up
 * generators were given. Outside the frozen catalogues (en.ts, af.ts, dx-*.ts).
 */
import { messagesFor, type Messages } from "./index";
import { dpackAf } from "./dpack-af";
import { dpackEn, type DpackMessages } from "./dpack-en";
import { toLanguage } from "./languages";

export type { DpackMessages };

/** By language ("en", "af"; anything else is English). */
export function dpackFor(language: unknown): DpackMessages {
  return toLanguage(language) === "af" ? dpackAf : dpackEn;
}

/** By the catalogue a generator was given (generators receive Messages, not a language). */
export function dpackOf(m: Messages): DpackMessages {
  return m === messagesFor("af") ? dpackAf : dpackEn;
}
