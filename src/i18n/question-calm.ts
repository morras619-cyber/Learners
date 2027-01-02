/**
 * Small words for the calm question screens (founder on a phone, 25 December 2026). A separate
 * module because en.ts and af.ts are frozen. The Afrikaans still needs a language reviewer.
 */
import type { StepTone } from "@/components/sketch/Teaching";

type QuestionCalmMessages = {
  /** After the explanation of a question missed twice: on to the new question. */
  tryNew: string;
  /** The next step of an explanation that has several. */
  nextStep: string;
  /** Beside "Next step": out of the explanation, on with the round. */
  nextQuestion: string;
  /** Opens the worked example of the child's own question. */
  showSteps: string;
  readAgain: string;
  /** A teaching sitting: its length is not known, so only which question this is. */
  question: (n: number) => string;
  tag: Record<StepTone, string>;
  nowYou: string;
  /** After a first mistake, above the first move of the lesson. */
  notQuite: string;
  seeExample: string;
};

const en: QuestionCalmMessages = {
  tryNew: "Try a new one",
  nextStep: "Next step",
  nextQuestion: "Next question",
  showSteps: "Show me the steps",
  readAgain: "Read it again",
  question: (n) => `Question ${n}`,
  tag: { help: "With help", alone: "On my own", extra: "Extra practice" },
  nowYou: "Now I'll try",
  notQuite: "Not quite.",
  seeExample: "See the example",
};

const af: QuestionCalmMessages = {
  tryNew: "Probeer ’n nuwe een",
  nextStep: "Volgende stap",
  nextQuestion: "Volgende vraag",
  showSteps: "Wys my die stappe",
  readAgain: "Lees dit weer",
  question: (n) => `Vraag ${n}`,
  tag: { help: "Met hulp", alone: "Op my eie", extra: "Ekstra oefening" },
  nowYou: "Nou probeer ek",
  notQuite: "Nie heeltemal nie.",
  seeExample: "Kyk na die voorbeeld",
};

export const questionCalmFor = (language: string) => (language.startsWith("af") ? af : en);
