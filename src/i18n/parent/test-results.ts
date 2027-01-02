/**
 * How an answer and a test are marked on the parent's pages (founder, 2 January 2027): a tick or a
 * cross, always with the word beside it. A separate module, because the phone's copy of the other
 * report words must stay equal. DRAFT Afrikaans, for a first-language reader.
 *
 * Never a reason for a wrong answer, and never a judgement of the child: only what was answered.
 */
import type { Language } from "@/i18n/languages";
import type { AnswerState } from "@/exams/answer-state";

type Words = {
  /** Beside the mark on one answer. */
  state: Record<AnswerState, string>;
  /** So many of them in a test or a topic. */
  count: Record<AnswerState, (n: number) => string>;
  question: (n: number, state: string) => string;
  glance: string;
  tapOne: string;
  correct: string;
  how: string;
  marks: (got: number, of: number) => string;
  onlyMissed: string;
  showAll: string;
  onlyMissedOn: string;
  /** Above one of the marking points where the page's own language stands first. */
  englishPoint: string;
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
  question: (n, state) => `Question ${n}: ${state}`,
  glance: "Question by question",
  tapOne: "Choose a question to see its answer.",
  correct: "Right answer",
  how: "How to work it out",
  marks: (got, of) => `${got} out of ${of} ${of === 1 ? "mark" : "marks"}`,
  onlyMissed: "Show only what was not fully right",
  showAll: "Show every answer",
  onlyMissedOn: "Only the answers that were not fully right are shown here.",
  englishPoint: "In English:",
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
  question: (n, state) => `Vraag ${n}: ${state}`,
  glance: "Vraag vir vraag",
  tapOne: "Kies 'n vraag om die antwoord te sien.",
  correct: "Regte antwoord",
  how: "Hoe om dit uit te werk",
  marks: (got, of) => `${got} uit ${of} ${of === 1 ? "punt" : "punte"}`,
  onlyMissed: "Wys net wat nie heeltemal reg was nie",
  showAll: "Wys elke antwoord",
  onlyMissedOn: "Net die antwoorde wat nie heeltemal reg was nie, word hier gewys.",
  englishPoint: "In Engels:",
  memo: "Nasienriglyn (konsep, nog nie deur 'n onderwyser nagegaan nie)",
  questionsIn: (n, languageSubject) =>
    languageSubject
      ? "Die vrae is in Engels, want die vak is Engels."
      : `Die vrae is in Engels, want ${n} oefen in Engels.`,
};
export const resultWords = (language: Language): Words => (language === "af" ? af : en);
