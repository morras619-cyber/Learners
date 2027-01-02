/**
 * The few words of a parent's pages that stand outside the others: a page that is not there, a page
 * that broke, and the names and links of consent, data and deleting (the notice, the withdraw
 * button and the text of the two delete pages stay English until a lawyer has checked them). DRAFT Afrikaans, for a first-language reader.
 */
import type { Language } from "@/i18n/languages";

const en = {
  lost: "We can't find that page",
  lostText: "The link may be old, or the address may have a typing mistake.",
  home: "Go to the home page",
  broke: "Something went wrong on our side",
  brokeText: "Sorry about that. Please try again in a moment.",
  again: "Try again",
  deleteAccount: "Delete your account",
  deleteChild: "Delete child profile",
  cancel: "Cancel",
  agreed: "What you agreed to",
  deleteMine: "Delete my account",
  dataOf: (name: string) => `${name}'s data`,
  download: (name: string) => `Download ${name}'s data`,
  file: (name: string) =>
    `A file with everything Wraggies stores about ${name} (a JSON file, readable in any text editor).`,
  deleteProfile: (name: string) => `Delete ${name}'s profile`,
};
const af: typeof en = {
  lost: "Ons kan nie daardie bladsy kry nie",
  lostText: "Die skakel is dalk oud, of daar is dalk 'n tikfout in die adres.",
  home: "Gaan na die tuisblad",
  broke: "Iets het aan ons kant verkeerd geloop",
  brokeText: "Jammer daaroor. Probeer asseblief oor 'n rukkie weer.",
  again: "Probeer weer",
  deleteAccount: "Vee u rekening uit",
  deleteChild: "Vee kindprofiel uit",
  cancel: "Kanselleer",
  agreed: "Waartoe u ingestem het",
  deleteMine: "Vee my rekening uit",
  dataOf: (name) => `${name} se data`,
  download: (name) => `Laai ${name} se data af`,
  file: (name) =>
    `'n Lêer met alles wat Wraggies oor ${name} stoor ('n JSON-lêer wat in enige teksredigeerder oopmaak).`,
  deleteProfile: (name) => `Vee ${name} se profiel uit`,
};
export const smallPageWords = (language: Language) => (language === "af" ? af : en);
