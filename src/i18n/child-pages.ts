/**
 * Short words for the child's own pages (night review, 26 December 2026): the few that were
 * missing when the pages were made calmer. A separate module because en.ts and af.ts are frozen.
 * DRAFT: the Afrikaans still needs a language reviewer.
 */
const en = {
  /** Topics of the class plan with no questions in the app: only their names, never a link. */
  classOnly: "More topics you do in class",
  classOnlyWhy: "We have no questions for these yet.",
  /** In place of the terms, when no topic of the subject has a question. */
  noneInSubject: "We have no questions for this subject yet.",
  otherTopic: "Choose another topic",
  /** Behind this tap: everything the start page of a practice exam says about its paper. */
  inThisPaper: "What is in this paper?",
  /** Exam Centre, Grades 1 to 3, with no recorded test. */
  noTest: "No test now. Let's learn something.",
  /** An empty calendar. */
  grownUpAdds: "A grown-up can add dates here.",
  seeWeek: "See my week",
  moreSigns: "More signs",
  moreKinds: "Another kind of question",
};
export type ChildPageWords = typeof en;
const af: ChildPageWords = {
  classOnly: "Nog onderwerpe wat julle in die klas doen",
  classOnlyWhy: "Ons het nog geen vrae hieroor nie.",
  noneInSubject: "Ons het nog geen vrae vir hierdie vak nie.",
  otherTopic: "Kies ’n ander onderwerp",
  inThisPaper: "Wat is in hierdie vraestel?",
  noTest: "Daar is nou geen toets nie. Kom ons leer iets.",
  grownUpAdds: "’n Grootmens kan hier datums byvoeg.",
  seeWeek: "Kyk na my week",
  moreSigns: "Nog tekens",
  moreKinds: "’n Ander soort vraag",
};
export const childPageWordsFor = (language: string): ChildPageWords =>
  language.startsWith("af") ? af : en;
