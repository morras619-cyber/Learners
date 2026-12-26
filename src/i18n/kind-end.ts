/**
 * The end of a check-up. A check-up never says how it went, so its last screen has no praise and no
 * pity, and it promises only what is really there: a next step, or something to look at together. A
 * separate module because en.ts, af.ts and dx-en.ts are frozen. The words after a day that did not
 * go well are in journey-en.ts ("Good try!"). The Afrikaans still needs a language reviewer.
 */
const en = {
  checkupDone: "Check-up finished!",
  /** True for every child, however it went. */
  checkupThanks: "Thank you! Your answers help me teach you.",
  /** There is no step yet: the answers of one day are too few to choose one. */
  another: "We will look a little more another day.",
  /** Ordinary practice in the topic just looked at, where "Show me how" teaches. */
  practise: (topic: string) => `Now practise: ${topic}`,
  /** Opens the child's next step itself. */
  nextStep: "My next step",
  /** A lesson to work through: help, never a test. */
  together: "Let's look at one together",
  backTo: (topic: string) => `Back to ${topic}`,
  /** After the last question, where no results follow. */
  lastSaved: "Thanks! That was the last one.",
  finish: "Finish",
};
export type KindEndMessages = typeof en;
const af: KindEndMessages = {
  checkupDone: "Klaar!",
  checkupThanks: "Dankie! Jou antwoorde help my om jou te leer.",
  another: "Ons kyk 'n ander dag weer 'n bietjie verder.",
  practise: (topic) => `Oefen nou: ${topic}`,
  nextStep: "My volgende stap",
  together: "Kom ons kyk saam na een",
  backTo: (topic) => `Terug na ${topic}`,
  lastSaved: "Dankie! Dit was die laaste een.",
  finish: "Klaar",
};
export const kindEndMessagesFor = (language: string): KindEndMessages =>
  language.startsWith("af") ? af : en;
