/**
 * How an answer and a test are marked on the parent's pages (founder, 2 January 2027): a tick or a
 * cross, always with the word beside it. A separate module, because the phone's copy of the other
 * report words must stay equal. DRAFT Afrikaans, for a first-language reader.
 *
 * Never a reason for a wrong answer, and never a judgement of the child: only what was answered.
 */
import type { Language } from "@/i18n/languages";
import { checkedMarks } from "@/i18n/waiting-answers";
import { dashboardWords } from "./dashboard-v1";
import type { AnswerState } from "@/exams/answer-state";

type Words = {
  /** Beside the mark on one answer. */
  state: Record<AnswerState, string>;
  /** So many of them in a test or a topic. */
  count: Record<AnswerState, (n: number) => string>;
  /** One card, for a screen reader: "Question 3 of 20: Wrong". */
  question: (n: number, of: number, state: string) => string;
  /** Above the cards. */
  position: (n: number, of: number) => string;
  previous: string;
  next: string;
  cards: string;
  /** The row of numbers above the cards. */
  glance: string;
  correct: string;
  how: string;
  marks: (got: number, of: number) => string;
  /** The two choices above the cards. */
  filter: string;
  showAll: string;
  onlyMissed: string;
  deleteSure: string;
  memo: string;
  /** Why the questions are in the other language than the page. */
  questionsIn: (n: string, languageSubject: boolean) => string;
};

const en: Words = {
  state: {
    right: "Right",
    wrong: "Wrong",
    partly: "Partly right",
    waiting: "Waiting for you",
    none: "Not answered",
  },
  count: {
    right: (n) => `${n} right`,
    wrong: (n) => `${n} wrong`,
    partly: (n) => `${n} partly right`,
    waiting: (n) => `${n} to check`,
    none: (n) => `${n} not answered`,
  },
  question: (n, of, state) => `Question ${n} of ${of}: ${state}`,
  position: (n, of) => `Question ${n} of ${of}`,
  previous: "Previous question",
  next: "Next question",
  cards: "Answers, one card at a time",
  glance: "Question by question",
  correct: "Right answer:",
  how: "How to work it out",
  marks: (got, of) => `${got} out of ${of} ${of === 1 ? "mark" : "marks"}`,
  filter: "Which answers",
  showAll: "All",
  onlyMissed: "Not fully right",
  deleteSure: "This cannot be undone. Only this practice test and its answers are deleted.",
  memo: "Marking guide (draft, not yet checked by a teacher)",
  questionsIn: (n, languageSubject) =>
    languageSubject
      ? "The questions are in Afrikaans, because the subject is Afrikaans."
      : `The questions are in Afrikaans, because ${n} practises in Afrikaans.`,
};
const af: Words = {
  state: {
    right: "Reg",
    wrong: "Verkeerd",
    partly: "Deels reg",
    waiting: "Wag vir u",
    none: "Nie beantwoord nie",
  },
  count: {
    right: (n) => `${n} reg`,
    wrong: (n) => `${n} verkeerd`,
    partly: (n) => `${n} deels reg`,
    waiting: (n) => `${n} om na te gaan`,
    none: (n) => `${n} nie beantwoord nie`,
  },
  question: (n, of, state) => `Vraag ${n} van ${of}: ${state}`,
  position: (n, of) => `Vraag ${n} van ${of}`,
  previous: "Vorige vraag",
  next: "Volgende vraag",
  cards: "Antwoorde, een kaart op 'n slag",
  glance: "Vraag vir vraag",
  correct: "Regte antwoord:",
  how: "Hoe om dit uit te werk",
  marks: (got, of) => `${got} uit ${of} ${of === 1 ? "punt" : "punte"}`,
  filter: "Watter antwoorde",
  showAll: "Almal",
  onlyMissed: "Nie heeltemal reg nie",
  deleteSure:
    "Dit kan nie ongedaan gemaak word nie. Net hierdie oefentoets en sy antwoorde word uitgevee.",
  memo: "Nasienriglyn (konsep, nog nie deur 'n onderwyser nagegaan nie)",
  questionsIn: (n, languageSubject) =>
    languageSubject
      ? "Die vrae is in Engels, want die vak is Engels."
      : `Die vrae is in Engels, want ${n} oefen in Engels.`,
};
/**
 * The marks of a test or a topic. While an answer waits for the parent they are not final, and say
 * so in the dashboard's own words ("14 uit 17 punte tot dusver").
 */
export const marksSoFar = (
  language: Language,
  marks: (got: number, of: number) => string,
  got: number,
  of: number,
  waiting: number,
) =>
  waiting > 0 && of > 0
    ? dashboardWords(language).finishedSoFar(got, of)
    : checkedMarks(language, marks, got, of, waiting);

export const resultWords = (language: Language): Words => (language === "af" ? af : en);
