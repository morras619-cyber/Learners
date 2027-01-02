/**
 * Afrikaans maths words as the KABV has them, for a few that the stored word file (maths-af.ts, part
 * of the content version) still has otherwise. "Inset" and "uitset" stand in the KABV Wiskunde Gr 4-6
 * (from PDF page 24). "GGD" stands in the KABV Wiskunde Gr 7-9, p. 15, 40 and 43 (once also "GGF", p. 80);
 * the full words "grootste gemene deler" do not stand there: those are for a teacher to confirm.
 * "Lynsegment" stands in the KABV Wiskunde Gr 7-9 (p. 35 and 54 of the PDF; never "lynstuk" there).
 * Loading this file changes the words in the running program; the
 * stored file gets them with the next content version (open question 514). Rounds that were
 * started before keep the old words, so both are read (`asksHcf`, `isSegment`).
 */
import { messagesFor } from "./index";

const { mq } = messagesFor("af");
Object.assign(mq, {
  hcfOf: (a: string, b: string) => `Wat is die grootste gemene deler (GGD) van ${a} en ${b}?`,
  input: "Inset",
  output: "Uitset",
});
Object.assign(mq.lineName, { segment: "lynsegment" });
Object.assign(mq.lineRule, { segment: "'n Lynsegment het twee eindpunte." });
Object.assign(mq.pic, {
  table: (cols: string) => `'n Tabel van insette en uitsette: ${cols}`,
});

/** Is this "What is the highest common factor", in either language and in the old words too? */
export const asksHcf = (prompt: string) => /\((?:HCF|GG[DF])\)/.test(prompt);

/** Is this the name of a line segment, in either language and in the old word too? */
export const isSegment = (name: string) => /^(?:line segment|lynsegment|lynstuk)$/.test(name);
