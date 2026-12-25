/**
 * LE8.03, LE8.11, LE8.35: the words of the parent's dashboard "How it is going". DRAFT, for the
 * founder, a teacher and a first-language Afrikaans reviewer; same wording rules as
 * progress-words.ts. Short on purpose: the longer explanations are on the details page.
 */
import type { ParentLanguage } from "@/learning/engine/parent-words";

const EN = {
  chart: "Improvement",
  steps: { before: "Not yet", now: "Alone", later: "Still knows it" },
  noChange: "Not enough to show a change yet",
  overTimeTitle: "Why is there no line over time?",
  overTime:
    "The questions differ from week to week and from test to test, so a line could show a change that is not real. We will draw one when results can be compared fairly.",
  tests: "Practice tests, done alone",
  mark: (n: number, of: number) => `${n} of ${of}`,
  testSays: (day: string, n: number, of: number) => `Practice test on ${day}: ${n} of ${of} marks`,
  different: "Each test has different questions.",
  waiting: (n: number) =>
    n === 1
      ? "1 more test shows here once you have checked the written answers."
      : `${n} more tests show here once you have checked the written answers.`,
  allTests: "See all practice tests",
  skills: "Skills that got better",
  now: "Where things stand now",
  counted: (n: number) =>
    n === 1 ? "1 topic or skill practised" : `${n} topics and skills practised`,
  more: (n: number) => `+${n} more`,
  few: "Too few answers to say. This is not a problem.",
  child: "Child",
  children: "Your children",
  grade: (g: number) => `Grade ${g}`,
  coming: "Coming up",
  test: (day: string) => `Test on ${day}`,
  exam: (day: string) => `Exam on ${day}`,
  ready: (n: number, of: number) => `${n} of ${of} topics ready`,
  noTopics: "No topics chosen yet",
  detail: "Topics, answers and lessons",
  back: "Back to the overview",
};
export type OverviewWords = typeof EN;

const AF: OverviewWords = {
  chart: "Verbetering",
  steps: { before: "Nog nie", now: "Alleen", later: "Weet dit nog" },
  noChange: "Nog nie genoeg om 'n verandering te wys nie",
  overTimeTitle: "Hoekom is daar geen lyn oor tyd nie?",
  overTime:
    "Die vrae verskil van week tot week en van toets tot toets, en so 'n lyn kan 'n verandering wys wat nie werklik is nie. Ons sal een teken wanneer resultate billik vergelyk kan word.",
  tests: "Oefentoetse, alleen gedoen",
  mark: (n, of) => `${n} van ${of}`,
  testSays: (day, n, of) => `Oefentoets op ${day}: ${n} van ${of} punte`,
  different: "Elke toets het ander vrae.",
  waiting: (n) =>
    n === 1
      ? "Nog 1 toets wys hier sodra u die geskrewe antwoorde nagegaan het."
      : `Nog ${n} toetse wys hier sodra u die geskrewe antwoorde nagegaan het.`,
  allTests: "Sien al die oefentoetse",
  skills: "Vaardighede wat beter gaan",
  now: "Hoe dit nou staan",
  counted: (n) =>
    n === 1 ? "1 onderwerp of vaardigheid geoefen" : `${n} onderwerpe en vaardighede geoefen`,
  more: (n) => `+${n} meer`,
  few: "Te min antwoorde om iets te sê. Dit is nie 'n probleem nie.",
  child: "Kind",
  children: "U kinders",
  grade: (g) => `Graad ${g}`,
  coming: "Kom binnekort",
  test: (day) => `Toets op ${day}`,
  exam: (day) => `Eksamen op ${day}`,
  ready: (n, of) => `${n} van ${of} onderwerpe gereed`,
  noTopics: "Nog geen onderwerpe gekies nie",
  detail: "Onderwerpe, antwoorde en lesse",
  back: "Terug na die oorsig",
};

export const overviewWords = (language: ParentLanguage) => (language === "af" ? AF : EN);
