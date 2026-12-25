/**
 * The languages a child can learn in. Each child has one (chosen by the parent); every
 * child screen, question and tutor explanation uses it. A parent chooses the language of their own
 * pages separately (src/lib/parent-language.ts).
 */
export const LANGUAGES = ["en", "af"] as const;
export type Language = (typeof LANGUAGES)[number];

/** Each language named in itself, so a parent recognises their own. */
export const LANGUAGE_NAMES: Record<Language, string> = { en: "English", af: "Afrikaans" };

export function toLanguage(value: unknown): Language {
  return value === "af" ? "af" : "en";
}

/** The HTML `lang` value, so screen readers pronounce the words in the right language. */
export function htmlLang(language: unknown): string {
  return toLanguage(language) === "af" ? "af-ZA" : "en-ZA";
}
