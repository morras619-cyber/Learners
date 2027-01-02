/**
 * Prescribed books, stories, plays and poems (#176, step 6), by the name the parent typed and the
 * part of it the test is about. Nothing here says anything about what is IN the work: the app has
 * no text of it, and makes no questions about it. The Afrikaans still needs a language reviewer.
 */
import type { Work } from "@/lib/calendar";

type Lang = "en" | "af";
const PLACES = {
  en: { chapters: ["chapter", "chapters"], pages: ["page", "pages"], to: "to" },
  af: { chapters: ["hoofstuk", "hoofstukke"], pages: ["bladsy", "bladsye"], to: "tot" },
} as const;

/** “The Lost Kite”, chapters 3 to 5. */
export function workName({ title, range, from, to }: Omit<Work, "kind">, language: Lang) {
  if (range === "all" || from === null || to === null) return `“${title}”`;
  const w = PLACES[language];
  const [one, more] = w[range];
  return `“${title}”, ${from === to ? `${one} ${from}` : `${more} ${from} ${w.to} ${to}`}`;
}
