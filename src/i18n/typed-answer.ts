/**
 * Why a typed answer could not be sent, in one short line for the child (audit WMI3, item B4).
 * Never "wrong": nothing was marked. A separate module, because en.ts and af.ts are frozen. The
 * server says the line, so the website and the phone show the same. The Afrikaans still needs a
 * language reviewer.
 */
import type { Refusal } from "@/questions/typed-signs";

const en = {
  contact: "Leave out phone numbers and email addresses. They are private.",
  date: "Write the month as a word, like 27 April 1994.",
  number: "Write a long number with a space, like 15 000.",
  between: "Write a word between numbers, like 10 000 and 20 000.",
  sign: (sign: string) => `The box can't take ${sign}. Use a word for it.`,
};
export type TypedAnswerWords = typeof en;
const af: TypedAnswerWords = {
  contact: "Los telefoonnommers en e-posadresse uit. Dit is privaat.",
  date: "Skryf die maand as 'n woord, soos 27 April 1994.",
  number: "Skryf 'n lang getal met 'n spasie, soos 15 000.",
  between: "Skryf 'n woord tussen getalle, soos 10 000 en 20 000.",
  sign: (sign) => `Die blokkie kan nie ${sign} vat nie. Gebruik 'n woord daarvoor.`,
};
export const typedAnswerWords = (language: string): TypedAnswerWords =>
  language.startsWith("af") ? af : en;

/** The line for this refusal, or null: then the usual line of the test page stands. */
export function refusalLine(r: Refusal, language: string): string | null {
  const w = typedAnswerWords(language);
  return r.kind === "other" ? null : r.kind === "sign" ? w.sign(r.sign) : w[r.kind];
}
