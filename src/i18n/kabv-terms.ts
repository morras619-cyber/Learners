/**
 * Afrikaans maths words as the KABV has them, for a few that the stored word file (maths-af.ts, part
 * of the content version) still has otherwise. "Inset" and "uitset" stand in the KABV Wiskunde Gr 4-6
 * (from PDF page 24). "Grootste gemene deler (GGD)" was only cited in a review, for Senior Fase p. 15
 * and 40. That file is not in docs/sources, and the Gr 4-6 file has neither GGD nor GGF: so it is NOT
 * CHECKED here, and a teacher must say which word is right. Loading this file changes the words in the running program; the
 * stored file gets them with the next content version (open question 514). Rounds that were
 * started before keep the old words, so both are read (`asksHcf`).
 */
import { messagesFor } from "./index";

const { mq } = messagesFor("af");
Object.assign(mq, {
  hcfOf: (a: string, b: string) => `Wat is die grootste gemene deler (GGD) van ${a} en ${b}?`,
  input: "Inset",
  output: "Uitset",
});
Object.assign(mq.pic, {
  table: (cols: string) => `'n Tabel van insette en uitsette: ${cols}`,
});

/** Is this "What is the highest common factor", in either language and in the old words too? */
export const asksHcf = (prompt: string) => /\((?:HCF|GG[DF])\)/.test(prompt);
