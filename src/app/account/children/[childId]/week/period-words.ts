/**
 * The words of the parent's month page, the shop games and "practised so far" (LE8.06, LE8.15,
 * LE8.19). DRAFT wording, like progress-words.ts. Counts only: nothing here says a child is good
 * or bad at something, and playing is never called learning.
 */
import type { ParentLanguage } from "@/learning/engine/parent-words";

const EN = {
  month: {
    title: "One month",
    link: "See the month",
    before: "The month before",
    after: "The next month",
    nothing: (n: string) => `${n} did not practise in this month. A break is fine.`,
    improvedNone: "Nothing new to report this month. That does not mean nothing was learnt.",
    taughtNone: "No lessons this month.",
  },
  games: (n: string, count: number) =>
    `${n} finished ${count === 1 ? "1 Pizza Shop game" : `${count} Pizza Shop games`}. We count it as play, not as proof of learning.`,
  soFar: (done: number, of: number, grade: number) =>
    `Practised so far: ${done} of the ${of} topics Wraggies has for Grade ${grade}. This counts what was practised, not what your child understands.`,
};
type PeriodWords = typeof EN;
const AF: PeriodWords = {
  month: {
    title: "Een maand",
    link: "Sien die maand",
    before: "Die maand voor dit",
    after: "Die volgende maand",
    nothing: (n) => `${n} het nie in hierdie maand geoefen nie. 'n Blaaskans is reg.`,
    improvedNone:
      "Niks nuuts om hierdie maand te vertel nie. Dit beteken nie dat niks geleer is nie.",
    taughtNone: "Geen lesse hierdie maand nie.",
  },
  games: (n, count) =>
    `${n} het ${count === 1 ? "1 Pizzawinkel-speletjie" : `${count} Pizzawinkel-speletjies`} klaargemaak. Ons tel dit as speel, nie as bewys van leer nie.`,
  soFar: (done, of, grade) =>
    `Tot dusver geoefen: ${done} van die ${of} onderwerpe wat Wraggies vir Graad ${grade} het. Dit tel wat geoefen is, nie wat u kind verstaan nie.`,
};
export const periodWords = (language: ParentLanguage): PeriodWords => (language === "af" ? AF : EN);
