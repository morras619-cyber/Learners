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
    nothing: (n: string) => `There is nothing of ${n} to show for this month. A break is fine.`,
    improvedNone: "Nothing new to report this month. That does not mean nothing was learnt.",
    taughtNone: "No lessons this month.",
  },
  games: (n: string, count: number) =>
    `${n} finished ${count === 1 ? "1 Pizza Shop game" : `${count} Pizza Shop games`}. We count it as play, not as proof of learning.`,
  tests: (n: string, count: number) =>
    `${n} finished ${count === 1 ? "1 practice test" : `${count} practice tests`}.`,
  testsLink: "See the practice tests",
  taught: (count: number) =>
    `Wraggies taught in ${count === 1 ? "1 session" : `${count} sessions`} here.`,
  taughtElsewhere:
    "How that teaching is going is on “See how it is going overall”, because it is told as one story, not per week or month.",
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
    nothing: (n) => `Daar is niks van ${n} om vir hierdie maand te wys nie. 'n Blaaskans is reg.`,
    improvedNone:
      "Niks nuuts om hierdie maand te vertel nie. Dit beteken nie dat niks geleer is nie.",
    taughtNone: "Geen lesse hierdie maand nie.",
  },
  games: (n, count) =>
    `${n} het ${count === 1 ? "1 Pizzawinkel-speletjie" : `${count} Pizzawinkel-speletjies`} klaargemaak. Ons tel dit as speel, nie as bewys van leer nie.`,
  tests: (n, count) =>
    `${n} het ${count === 1 ? "1 oefentoets" : `${count} oefentoetse`} klaargemaak.`,
  testsLink: "Sien die oefentoetse",
  taught: (count) =>
    `Wraggies het in ${count === 1 ? "1 sessie" : `${count} sessies`} hier onderrig gegee.`,
  taughtElsewhere:
    "Hoe daardie onderrig gaan, staan by “Sien hoe dit oor die algemeen gaan”, want dit word as een storie vertel, nie per week of maand nie.",
  soFar: (done, of, grade) =>
    `Tot dusver geoefen: ${done} van die ${of} onderwerpe wat Wraggies vir Graad ${grade} het. Dit tel wat geoefen is, nie wat u kind verstaan nie.`,
};
export const periodWords = (language: ParentLanguage): PeriodWords => (language === "af" ? AF : EN);
