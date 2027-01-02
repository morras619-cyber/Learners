/**
 * The practice exam's words (LE4.02, 4.07, 4.09, 4.22): the child's start page and paper, and the
 * parent's result page. A separate module because en.ts and af.ts are frozen. Never a promise
 * about the school's paper, never pressure. The Afrikaans still needs a language reviewer (412).
 *
 * The name is the one the school uses (founder, 31 December 2026, #102): what CAPS and the teaching
 * plans call a controlled test in that grade and subject is never called an exam. Every other
 * sentence says "practice paper", which is true of both.
 */
/** Which paper: the term it is written in, and whether its pattern is a controlled test. */
export type PaperNamed = { term: number; controlled: boolean };

const en = {
  /** The paper a school writes in this term, by the school's own name for it. */
  name: ({ term, controlled }: PaperNamed) =>
    controlled
      ? `Practice for the ${term === 2 ? "June" : term === 4 ? "end-of-year" : `Term ${term}`} controlled test`
      : term === 2
        ? "June practice exam"
        : term === 4
          ? "End-of-year practice exam"
          : `Term ${term} practice exam`,
  /** Where the questions come from. Never "covers": a short paper cannot ask every topic. */
  covers: (terms: readonly number[]) =>
    terms.length === 4
      ? "Questions from the whole year's work"
      : terms.length === 1
        ? `Questions from the work of Term ${terms[0]}`
        : `Questions from the work of Terms ${terms.slice(0, -1).join(", ")} and ${terms.at(-1)}`,
  heading: "Practice papers",
  onlyIfYouWant: "Only if you want to. It is longer than a test on one topic.",
  questions: (n: number) => (n === 1 ? "1 question" : `${n} questions`),
  marks: (n: number) => (n === 1 ? "1 mark" : `${n} marks`),
  minutes: (n: number) => `About ${n} minutes`,
  shorter: (of: number) => `The pattern we follow has ${of} marks. This one is shorter.`,
  /** Honest about what it is not: never the school's paper, never a prediction. */
  notTheRealOne:
    "This is only practice. Your school's paper can be different. Ask your teacher what it is about.",
  takeYourTime: "Take your time. The clock never stops you.",
  saved: "Every answer is saved. You can stop and come back.",
  noHints: "There are no hints. You see your marks at the end.",
  /** The pattern is a draft, so this says nothing about "the real test". */
  onPaper:
    "The draft pattern we follow also has parts on paper. They are not in this practice paper:",
  parts: "In this paper",
  metBefore: (n: number) =>
    n === 1
      ? "You have seen 1 of these questions before. We do not have enough new ones yet."
      : `You have seen ${n} of these questions before. We do not have enough new ones yet.`,
  leftOut: "Some work is left out for now.",
  notEveryTopic: "Not every topic is in this paper.",
  missing: "We have no questions yet for:",
  missingTopics: "These topics have no questions in the app yet:",
  otherTerms: "Not in this work:",
  open: "Open the practice paper",
  carryOn: (n: number, of: number) => `Carry on: ${n} of ${of} answered`,
  startNew: "Or open a new one",
  notNow: "Not now",
  none: "This practice paper is not here now. You can still choose topics.",
  chooseTopics: "Choose topics",
  another: "Another practice paper",
  /** The phone's Exam Centre: a subject, or a grade (1 to 3), with no practice exam. */
  noneForSubject: "There is no practice paper for this subject now. You can still choose topics.",
  noneForGrade:
    "There are no practice papers for your grade. You can practise your subjects in the Practice Centre.",
  parent: {
    about: "This practice paper",
    shorter: (marks: number, of: number) =>
      `It has ${marks} marks. The draft school pattern it follows has ${of}.`,
    notTheSchools:
      "It does not predict the school's own paper, and its mark says nothing final about what your child knows.",
    notCompared:
      "Two practice papers with the same pattern are not equally hard, so their marks should not be compared.",
    sections: "Marks per part",
    ofSchool: (n: number) => `(${n} in the pattern)`,
    otherTerms: "Parts of the pattern whose work is not in these terms:",
    notAsked: "Topics of these terms that were not asked in this paper:",
    missingTopics: "These topics have no questions in the app yet (revise from the school book):",
    missing: "Parts with no questions in the app yet:",
    onPaper: "The draft pattern it follows also has parts done on paper:",
    leftOut: "Some work was left out because Wraggies is letting it rest for now.",
    thinking: "Kinds of thinking (draft)",
    thinkingNote:
      "The app worked these out from the kind of question. No teacher has checked them yet.",
    wanted: (marks: number, of: number, wanted: number) =>
      `${marks} of ${of} marks (the pattern asks for about ${wanted} of ${of})`,
    notPlaced: (marks: number, of: number) => `Not sorted yet: ${marks} of ${of} marks`,
  },
};
export type PracticeExamMessages = typeof en;
const af: PracticeExamMessages = {
  name: ({ term, controlled }) =>
    controlled
      ? `Oefening vir ${term === 2 ? "die Junie-" : term === 4 ? "die jaareinde-" : `die kwartaal ${term}-`}kontroletoets`
      : term === 2
        ? "Junie-oefeneksamen"
        : term === 4
          ? "Jaareinde-oefeneksamen"
          : `Kwartaal ${term}-oefeneksamen`,
  covers: (terms) =>
    terms.length === 4
      ? "Vrae uit die hele jaar se werk"
      : terms.length === 1
        ? `Vrae uit die werk van kwartaal ${terms[0]}`
        : `Vrae uit die werk van kwartaal ${terms.slice(0, -1).join(", ")} en ${terms.at(-1)}`,
  heading: "Oefenvraestelle",
  onlyIfYouWant: "Net as jy wil. Dit is langer as ’n toets oor een onderwerp.",
  questions: (n) => (n === 1 ? "1 vraag" : `${n} vrae`),
  marks: (n) => (n === 1 ? "1 punt" : `${n} punte`),
  minutes: (n) => `Omtrent ${n} minute`,
  shorter: (of) => `Die patroon wat ons volg, het ${of} punte. Hierdie een is korter.`,
  notTheRealOne:
    "Dit is net oefening. Jou skool se vraestel kan anders wees. Vra jou onderwyser waaroor dit gaan.",
  takeYourTime: "Vat jou tyd. Die horlosie keer jou nooit nie.",
  saved: "Elke antwoord word gestoor. Jy kan ophou en later terugkom.",
  noHints: "Daar is geen wenke nie. Jy sien jou punte aan die einde.",
  onPaper:
    "Die konseppatroon wat ons volg, het ook dele op papier. Dit is nie in hierdie oefenvraestel nie:",
  parts: "In hierdie vraestel",
  metBefore: (n) =>
    n === 1
      ? "Jy het 1 van hierdie vrae al gesien. Ons het nog nie genoeg nuwes nie."
      : `Jy het ${n} van hierdie vrae al gesien. Ons het nog nie genoeg nuwes nie.`,
  leftOut: "’n Deel van die werk is vir eers uitgelaat.",
  notEveryTopic: "Nie elke onderwerp is in hierdie vraestel nie.",
  missing: "Ons het nog geen vrae vir:",
  missingTopics: "Hierdie onderwerpe het nog geen vrae in Wraggies nie:",
  otherTerms: "Nie deel van hierdie werk nie:",
  open: "Maak die oefenvraestel oop",
  carryOn: (n, of) => `Gaan aan: ${n} van ${of} beantwoord`,
  startNew: "Of maak ’n nuwe een oop",
  notNow: "Nie nou nie",
  none: "Hierdie oefenvraestel is nie nou hier nie. Jy kan steeds onderwerpe kies.",
  chooseTopics: "Kies onderwerpe",
  another: "Nog ’n oefenvraestel",
  noneForSubject:
    "Daar is nie nou ’n oefenvraestel vir hierdie vak nie. Jy kan steeds onderwerpe kies.",
  noneForGrade:
    "Daar is geen oefenvraestelle vir jou graad nie. Jy kan jou vakke in die Oefensentrum oefen.",
  parent: {
    about: "Hierdie oefenvraestel",
    shorter: (marks, of) =>
      `Dit het ${marks} punte. Die konsep-skoolpatroon wat dit volg, het ${of}.`,
    notTheSchools:
      "Dit voorspel nie wat in die skool se vraestel gaan wees nie, en die punt sê niks finaals oor wat u kind weet nie.",
    notCompared:
      "Twee oefenvraestelle met dieselfde patroon is nie ewe moeilik nie. Moet dus nie die punte met mekaar vergelyk nie.",
    sections: "Punte per deel",
    ofSchool: (n) => `(${n} in die patroon)`,
    otherTerms: "Dele van die patroon waarvan die werk nie in hierdie kwartale is nie:",
    notAsked: "Onderwerpe van hierdie kwartale wat nie in hierdie vraestel gevra is nie:",
    missingTopics:
      "Wraggies het nog nie vrae oor hierdie onderwerpe nie (hersien dit uit die skoolboek):",
    missing: "Dele waarvoor Wraggies nog geen vrae het nie:",
    onPaper: "Die konseppatroon wat dit volg, het ook dele wat op papier gedoen word:",
    leftOut: "’n Deel van die werk is uitgelaat omdat Wraggies dit vir eers laat rus.",
    thinking: "Soorte denke (konsep)",
    thinkingNote:
      "Wraggies het dit volgens die soort vraag uitgewerk. Geen onderwyser het dit al nagegaan nie.",
    wanted: (marks, of, wanted) =>
      `${marks} uit ${of} punte (die patroon vra omtrent ${wanted} uit ${of})`,
    notPlaced: (marks, of) => `Nog nie ingedeel nie: ${marks} uit ${of} punte`,
  },
};
export const practiceExamMessagesFor = (language: string): PracticeExamMessages =>
  language.startsWith("af") ? af : en;
