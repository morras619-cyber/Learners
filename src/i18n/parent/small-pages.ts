/**
 * The few words of a parent's pages that stand outside the others: a page that is not there, a page
 * that broke, and the names of the two delete pages (their text stays English until a lawyer has
 * checked it, as with consent). DRAFT Afrikaans, for a first-language reader.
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
};
export const smallPageWords = (language: Language) => (language === "af" ? af : en);
