/**
 * The words for a child's language. Small enough to send to the phone (no downloads later).
 */
import { af } from "./af";
import { en, type Messages } from "./en";
import { toLanguage, type Language } from "./languages";

export type { Messages };
export type { Language };

const CATALOGUES: Record<Language, Messages> = { en, af };

export function messagesFor(language: unknown): Messages {
  return CATALOGUES[toLanguage(language)];
}
