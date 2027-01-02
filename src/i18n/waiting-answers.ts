/**
 * For parents: what waits to be checked is named as waiting, and advice says what it rests on
 * (audit WMI3, item B1). A separate module, because en.ts and af.ts are frozen; the phone gets
 * these words from the server. The Afrikaans still needs a language reviewer.
 */
const en = {
  /** Behind a topic's or a test's marks. */
  waiting: (n: number) => (n === 1 ? "1 answer still to check" : `${n} answers still to check`),
  noneChecked: "No marks yet",
  /** Under "What to work on next". */
  restsOn: "This uses only answers that are already checked, at least 2 on a topic.",
  notKnown: (topics: string) =>
    `We can't say yet for: ${topics}. Too few answers are checked. Please check the waiting answers.`,
};
export type WaitingWords = typeof en;
const af: WaitingWords = {
  waiting: (n) => (n === 1 ? "nog 1 antwoord om na te gaan" : `nog ${n} antwoorde om na te gaan`),
  noneChecked: "Nog geen punte nie",
  restsOn: "Dit gebruik net antwoorde wat klaar nagegaan is, ten minste 2 oor 'n onderwerp.",
  notKnown: (topics) =>
    `Ons kan nog niks sê oor ${topics} nie. Te min antwoorde is nagegaan. Gaan asseblief die antwoorde na wat nog wag.`,
};
export const waitingWords = (language: string): WaitingWords =>
  language.startsWith("af") ? af : en;

/** "3 out of 8 marks", from checked answers only; "No marks yet" when nothing is checked. */
export const checkedMarks = (
  language: string,
  marks: (got: number, of: number) => string,
  got: number,
  of: number,
  waiting: number,
) => (of === 0 && waiting > 0 ? waitingWords(language).noneChecked : marks(got, of));
