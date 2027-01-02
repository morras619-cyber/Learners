/**
 * The Exam Centre's words and the "what next" words after a practice test (#67 Q6-a). A separate
 * module because en.ts and af.ts are frozen. The Afrikaans still needs a language reviewer.
 */
const en = {
  title: "Exam Centre",
  comingUp: "Tests coming up",
  carryOn: "Carry on",
  answered: (n: number, of: number) => `${n} of ${of} answered`,
  choose: "Get ready for any subject",
  /** The child's own choice is never presented as what the school will ask. */
  yourChoice: "You choose the topics. Ask your teacher what your real test is about.",
  pickTopics: "Tick your topics",
  pickOne: "Tick at least one topic first.",
  practise: "Practise",
  startTest: "Start a practice test",
  nothingHere: "No practice test here yet. You can still learn and practise this subject.",
  toSubject: "Learn and practise",
  notNow: "Choose other topics for now.",
  done: "Finished practice tests",
  back: "Back to the Exam Centre",
  next: "What next?",
  orChoose: "Or choose something else",
};
export type ExamCentreMessages = typeof en;
const af: ExamCentreMessages = {
  title: "Eksamensentrum",
  comingUp: "Toetse wat kom",
  carryOn: "Gaan voort",
  answered: (n, of) => `${n} van ${of} beantwoord`,
  choose: "Maak jou gereed vir enige vak",
  yourChoice: "Jy kies die onderwerpe. Vra jou onderwyser waaroor jou regte toets gaan.",
  pickTopics: "Merk jou onderwerpe",
  pickOne: "Merk eers ten minste een onderwerp.",
  practise: "Oefen",
  startTest: "Begin ’n oefentoets",
  nothingHere: "Nog geen oefentoets hier nie. Jy kan steeds hierdie vak leer en oefen.",
  toSubject: "Leer en oefen",
  notNow: "Kies nou eers ander onderwerpe.",
  done: "Oefentoetse wat klaar is",
  back: "Terug na die Eksamensentrum",
  next: "Wat nou?",
  orChoose: "Of kies iets anders",
};
export const examCentreMessagesFor = (language: string): ExamCentreMessages =>
  language.startsWith("af") ? af : en;
