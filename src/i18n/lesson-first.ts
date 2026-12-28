/**
 * "Show me first": a round that starts with a lesson, when the child wants that. The line beside it
 * is only there for a topic that is new to the child or needs practice, and never says which. The
 * phone's own words are in mobile/LiveLearningCentre.js. The Afrikaans still needs a language reviewer.
 */
const en = { showFirst: "Show me first", seeHow: "Want to see how it works first?" };
const af: typeof en = { showFirst: "Wys my eers", seeHow: "Wil jy eers sien hoe dit werk?" };
export const lessonFirstMessagesFor = (language: string): typeof en =>
  language.startsWith("af") ? af : en;
