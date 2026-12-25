/**
 * LE8.03, LE8.11, LE8.35: the words of the parent's dashboard "How it is going". DRAFT, for the
 * founder, a teacher and a first-language Afrikaans reviewer; same wording rules as
 * progress-words.ts. Short on purpose: the longer explanations are on the details page.
 */
import type { ParentLanguage } from "@/learning/engine/parent-words";

const EN = {
  chart: "What we have seen",
  steps: { before: "Practising", now: "Shown alone", later: "Still knows it" },
  noChange: "Nothing to show here yet",
  lessons: "Better alone after a lesson",
  before: "Before",
  after: "After",
  lessonSays: (x: string, b: string, a: string) =>
    `${x}. Alone before the lesson: ${b}. Alone on another day after it: ${a}.`,
  again: "To look at again",
  againSays: (x: string, day: string) => `${x}: not all right yet at a later check (${day}).`,
  overTimeTitle: "Why is there no line over time?",
  overTime:
    "The questions differ from week to week and from test to test, so a line could show a change that is not real. We will draw one when results can be compared fairly.",
  tests: "Practice test results",
  testSays: (subject: string, day: string, n: number, of: number) =>
    `${subject}, practice test on ${day}: ${n} of ${of} marks`,
  different: "The tests differ, so these marks cannot be compared.",
  met: (n: number) =>
    n === 1
      ? "1 question in these tests was not new to your child."
      : `${n} questions in these tests were not new to your child.`,
  waiting: (n: number) =>
    n === 1
      ? "1 test shows here once you have checked the written answers."
      : `${n} tests show here once you have checked the written answers.`,
  allTests: "See all practice tests",
  skills: "Now shown alone",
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
  chart: "Wat ons gesien het",
  steps: { before: "Oefen", now: "Alleen gewys", later: "Weet dit nog" },
  noChange: "Nog niks om hier te wys nie",
  lessons: "Ná 'n les beter alleen",
  before: "Voor",
  after: "Ná",
  lessonSays: (x, b, a) => `${x}. Alleen voor die les: ${b}. Alleen op 'n ander dag daarna: ${a}.`,
  again: "Om weer na te kyk",
  againSays: (x, day) => `${x}: met 'n latere kontrole nog nie heeltemal reg nie (${day}).`,
  overTimeTitle: "Hoekom is daar geen lyn oor tyd nie?",
  overTime:
    "Die vrae verskil van week tot week en van toets tot toets, en so 'n lyn kan 'n verandering wys wat nie werklik is nie. Ons sal een teken wanneer resultate regverdig vergelyk kan word.",
  tests: "Oefentoetsuitslae",
  testSays: (subject, day, n, of) => `${subject}, oefentoets op ${day}: ${n} van ${of} punte`,
  different: "Die toetse verskil, so hierdie punte kan nie vergelyk word nie.",
  met: (n) =>
    n === 1
      ? "1 vraag in hierdie toetse was nie vir u kind nuut nie."
      : `${n} vrae in hierdie toetse was nie vir u kind nuut nie.`,
  waiting: (n) =>
    n === 1
      ? "1 toets wys hier sodra u die geskrewe antwoorde nagegaan het."
      : `${n} toetse wys hier sodra u die geskrewe antwoorde nagegaan het.`,
  allTests: "Sien al die oefentoetse",
  skills: "Nou alleen gewys",
  now: "Hoe dit nou staan",
  counted: (n) =>
    n === 1 ? "1 onderwerp of vaardigheid geoefen" : `${n} onderwerpe en vaardighede geoefen`,
  more: (n) => `en nog ${n}`,
  few: "Te min antwoorde om iets te sê. Dit is nie 'n probleem nie.",
  child: "Kind",
  children: "U kinders",
  grade: (g) => `Graad ${g}`,
  coming: "Wat voorlê",
  test: (day) => `Toets op ${day}`,
  exam: (day) => `Eksamen op ${day}`,
  ready: (n, of) => `${n} van ${of} onderwerpe gereed`,
  noTopics: "Nog geen onderwerpe gekies nie",
  detail: "Onderwerpe, antwoorde en lesse",
  back: "Terug na die oorsig",
};

export const overviewWords = (language: ParentLanguage) => (language === "af" ? AF : EN);
