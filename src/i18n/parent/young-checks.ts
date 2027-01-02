/**
 * What a parent reads where Grades 4 to 7 read about practice tests (founder decision #105): in
 * Grades 1 to 3 the calendar offers a short, calm check-up without marks instead. The Afrikaans
 * needs a first-language reader; a teacher confirms the six questions (question 451).
 */
import type { Language } from "../languages";

const EN = {
  review: "Go over all the topics, calmly",
  none: (n: string) =>
    `${n} gets no practice tests: in Grades 1 to 3 the calendar offers a short check-up without marks instead.`,
};
const AF: typeof EN = {
  review: "Gaan rustig weer deur al die onderwerpe",
  none: (n) =>
    `${n} kry nie oefentoetse nie: in Graad 1 tot 3 bied die kalender eerder ’n kort toetsie sonder punte aan.`,
};
export const youngCheckWords = (language: Language) => (language === "af" ? AF : EN);
