/**
 * The names of the places in a whole number, up to millions (review of batch 2, B1 and B2,
 * 22 December 2026). The catalogues en.ts and af.ts are frozen and stop at ten thousands, so a
 * 6- or 7-digit number showed "undefined" in a worked step and a blank chart heading. This
 * adds the bigger places in both languages, keeping the catalogues' own names for the rest.
 * Frozen-change proposal: add the same names to `places` and `placeShort` in en.ts and af.ts.
 */
import type { Messages } from "@/i18n";

const MORE = {
  en: { places: ["hundred thousands", "millions"], short: ["HTh", "M"] },
  af: { places: ["honderdduisende", "miljoene"], short: ["HD", "M"] },
} as const;

const languageOf = (m: Pick<Messages, "places">) => (m.places[0] === "eenhede" ? "af" : "en");

/** Place names from units (0) to millions (6). */
export function placesOf(m: Pick<Messages, "places">): readonly string[] {
  return [...m.places, ...MORE[languageOf(m)].places];
}

/** Short chart headings from units (0) to millions (6). */
export function placeShortOf(m: Pick<Messages, "places" | "placeShort">): readonly string[] {
  return [...m.placeShort, ...MORE[languageOf(m)].short];
}
