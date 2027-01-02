/**
 * What the counted answers can and cannot show (src/evidence/classes.ts). The website draws these
 * lines and the phone receives them, so the words live once. DRAFT English and Afrikaans, for the
 * founder and a first-language reader. Counts only: "after", never "because of".
 */
import type { Count, Tally } from "@/dashboard/parent-progress";
import { BRAIN_RULES } from "@/learning/brain";
import type { ParentLanguage } from "@/learning/engine/parent-words";

const DAYS = BRAIN_RULES.remembers.afterDays;

const EN = {
  taught: (right: number, of: number) =>
    `Straight after a lesson or an explanation: ${right} of ${of} right.`,
  later: (right: number, of: number) => `Alone after a break: ${right} of ${of} right.`,
  laterMeans: `After a break: ${DAYS} days or more without practice of it.`,
  unsure: (n: number) =>
    n === 1
      ? "For 1 answer we do not know if there was help, so it is under “With help or seen before”."
      : `For ${n} answers we do not know if there was help, so they are under “With help or seen before”.`,
  leftOut: (n: number) =>
    n === 1
      ? "1 answer is not counted here: the question had a mistake, or we can no longer tell which question it was. The mark your child saw then has not changed."
      : `${n} answers are not counted here: the questions had a mistake, or we can no longer tell which questions they were. The marks your child saw then have not changed.`,
  transfer: "In a new kind of task: Wraggies cannot see this yet.",
  school: "School results: Wraggies has none.",
  changed: {
    title: "Why some numbers are lower now",
    text: "Since 27 December 2026, “alone” counts only answers without recent teaching. No mark changed.",
  },
};
const AF: typeof EN = {
  taught: (right, of) => `Net ná 'n les of 'n verduideliking: ${right} van ${of} reg.`,
  later: (right, of) => `Sonder hulp, nadat dit 'n ruk nie geoefen is nie: ${right} van ${of} reg.`,
  laterMeans: `'n Ruk nie geoefen nie: ${DAYS} dae of langer.`,
  unsure: (n) =>
    n === 1
      ? "By 1 antwoord weet ons nie of daar hulp was nie, daarom tel dit onder “Met hulp of voorheen gesien”."
      : `By ${n} antwoorde weet ons nie of daar hulp was nie, daarom tel hulle onder “Met hulp of voorheen gesien”.`,
  leftOut: (n) =>
    n === 1
      ? "1 antwoord tel nie hier mee nie: daar was 'n fout in die vraag, of ons kan nie meer sien watter vraag dit was nie. Die punt wat u kind toe gesien het, het nie verander nie."
      : `${n} antwoorde tel nie hier mee nie: daar was foute in die vrae, of ons kan nie meer sien watter vrae dit was nie. Die punte wat u kind toe gesien het, het nie verander nie.`,
  transfer: "Wraggies kan nog nie sien of u kind dit in 'n nuwe soort taak kan gebruik nie.",
  school: "Wraggies het nie die skool se punte nie.",
  changed: {
    title: "Hoekom party getalle nou laer is",
    text: "Sedert 27 Desember 2026 tel net antwoorde sonder onlangse onderrig as “alleen”. Geen punt het verander nie.",
  },
};
const wordsIn = (language: ParentLanguage) => (language === "af" ? AF : EN);

/** What went well straight after teaching: under the bars, and first in the plain answer. */
export const taughtLine = ({ right, of }: Count, language: ParentLanguage) =>
  wordsIn(language).taught(right, of);

/**
 * `shown`: at most three lines, directly under the bars. A child who answered well after an
 * explanation must never read only as "alone 0 of 16". `folded`: behind the page's own fold.
 */
export type EvidenceLines = { shown: string[]; folded: string[] };
export function evidenceLines(
  c: Pick<Tally, "own" | "helped" | "kinds" | "leftOut"> & { unmarked?: number; byParent?: number },
  language: ParentLanguage,
): EvidenceLines {
  const w = wordsIn(language);
  const leftOut = c.leftOut ? [w.leftOut(c.leftOut)] : [];
  if (c.own.of + c.helped.of + (c.unmarked ?? 0) === 0) return { shown: leftOut, folded: [] };
  const { taught, later, unsure } = c.kinds;
  return {
    shown: [
      ...(taught.of > 0 ? [taughtLine(taught, language)] : []),
      ...(later.of > 0 ? [w.later(later.right, later.of)] : []),
      ...(c.byParent ? [answersMarkedByParent(c.byParent, language)] : []),
    ],
    folded: [
      ...(later.of > 0 ? [w.laterMeans] : []),
      ...(unsure > 0 ? [w.unsure(unsure)] : []),
      ...leftOut,
      w.transfer,
      w.school,
    ],
  };
}

/** Said wherever such answers or marks are counted: a parent's own marking is never hidden (FD-0124). */
export const answersMarkedByParent = (n: number, language: ParentLanguage) =>
  language === "af"
    ? `'n Ouer het ${n === 1 ? "1 van hierdie antwoorde" : `${n} van hierdie antwoorde`} nagesien.`
    : `A parent marked ${n} of these answers.`;
export const markedByParent = (marks: number, of: number, language: ParentLanguage) =>
  marks >= of
    ? language === "af"
      ? "'n Ouer het alles wat hier tel, self nagesien."
      : "A parent marked everything counted here."
    : language === "af"
      ? `${marks} van hierdie ${of} punte kom van antwoorde wat 'n ouer self nagesien het.`
      : `A parent marked answers worth ${marks} of these ${of} marks.`;

/** Answers that are in none of the numbers beside this line. */
export const leftOutLine = (n: number, language: ParentLanguage) => wordsIn(language).leftOut(n);

/** On one test: a mistake was found in some of its questions later. The mark stays as it was. */
export const correctedLater = (n: number, language: ParentLanguage) =>
  language === "af"
    ? `In ${n === 1 ? "1 vraag" : `${n} vrae`} van hierdie toets was daar 'n fout, of ons kan nie meer sien watter ${n === 1 ? "vraag dit was" : "vrae dit was"} nie. Die punt bly soos dit was, maar ons gebruik ${n === 1 ? "daardie vraag" : "daardie vrae"} nie om te besluit wat u kind nou nodig het nie.`
    : `${n === 1 ? "1 question" : `${n} questions`} of this test had a mistake, or we can no longer tell which ${n === 1 ? "question it was" : "questions they were"}. The mark stays as it was, but we do not use ${n === 1 ? "that question" : "those questions"} to decide what your child needs now.`;

/** One dated line, for a child whose older answers were told as "alone" before (child.ts). */
export const countedChange = (language: ParentLanguage) => wordsIn(language).changed;
