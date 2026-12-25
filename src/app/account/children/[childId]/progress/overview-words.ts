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
  /** Skills are followed, but none is shown alone yet: that is said, not "too early". */
  noneAlone: "No skill shown alone yet",
  noneAloneNote: "A skill comes here once it is shown without help, on more than one day.",
  /** The Brain keeps a history of steps for one topic so far (BRAIN_GRADES, fractions-brain.ts). */
  stepsFor: "Step by step, for Grade 6 fractions so far.",
  noSteps: "Answers in practice. We follow skills step by step only in Grade 6 fractions for now.",
  again: "To look at again",
  againSays: (x: string, day: string) => `${x}: not all right yet at a later check (${day}).`,
  slipped: (x: string, day: string) =>
    `${x}: shown alone on ${day}, but not in the latest answers.`,
  /** Some skill is shown alone already, only not newly in this choice. */
  noneNew: "No skill newly shown alone",
  noneNewNote: "What was shown alone before is under “Can do alone”.",
  noneNewPeriod: "Choose “All so far” to see what was shown alone before.",
  bySkill: "Fractions are counted skill by skill.",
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
      ? "1 test has written answers for you to check."
      : `${n} tests have written answers for you to check.`,
  alsoTested: (names: string) => `Also tested: ${names}.`,
  allTests: "See all practice tests",
  skills: "Now shown alone",
  now: "Where things stand now",
  practised: (n: number, of: number) => `${n} of ${of} topics practised`,
  more: (n: number) => `+${n} more`,
  moreAlone: (n: number) => (n === 1 ? "1 more skill shown alone" : `${n} more skills shown alone`),
  moreOf: (n: number, group: string) => `${n} more: ${group}`,
  few: "We need more answers alone, on more than one day.",
  allSubjects: "For all subjects",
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
  steps: { before: "Besig om te oefen", now: "Self gewys", later: "Weet dit nog" },
  noChange: "Nog niks om hier te wys nie",
  noneAlone: "Nog geen vaardigheid self gewys nie",
  noneAloneNote: "'n Vaardigheid kom hier sodra dit sonder hulp gewys is, op meer as een dag.",
  stepsFor: "Stap vir stap, tot dusver vir Graad 6-breuke.",
  noSteps:
    "Antwoorde in oefening. Ons volg vaardighede vir eers net in Graad 6-breuke stap vir stap.",
  again: "Om weer na te kyk",
  againSays: (x, day) => `${x}: met 'n latere kontrole nog nie heeltemal reg nie (${day}).`,
  slipped: (x, day) => `${x}: op ${day} self gewys, maar nie in die jongste antwoorde nie.`,
  noneNew: "Geen vaardigheid nuut self gewys nie",
  noneNewNote: "Wat voorheen self gewys is, staan onder “Kan dit alleen doen”.",
  noneNewPeriod: "Kies “Alles tot nou” om te sien wat voorheen self gewys is.",
  bySkill: "Breuke word vaardigheid vir vaardigheid getel.",
  overTimeTitle: "Hoekom is daar nie 'n grafieklyn nie?",
  overTime:
    "Die vrae verskil van week tot week en van toets tot toets, en so 'n lyn kan 'n verandering wys wat nie werklik is nie. Ons sal een teken wanneer resultate regverdig vergelyk kan word.",
  tests: "Oefentoetsuitslae",
  testSays: (subject, day, n, of) => `${subject}, oefentoets op ${day}: ${n} van ${of} punte`,
  different: "Die toetse verskil, dus kan hierdie punte nie vergelyk word nie.",
  met: (n) =>
    n === 1
      ? "1 vraag in hierdie toetse was nie vir u kind nuut nie."
      : `${n} vrae in hierdie toetse was nie vir u kind nuut nie.`,
  waiting: (n) =>
    n === 1
      ? "1 toets het geskrewe antwoorde wat u moet nagaan."
      : `${n} toetse het geskrewe antwoorde wat u moet nagaan.`,
  alsoTested: (names) => `Ook getoets: ${names}.`,
  allTests: "Sien al die oefentoetse",
  skills: "Nou self gewys",
  now: "Hoe dit nou staan",
  practised: (n, of) => `${n} van ${of} onderwerpe geoefen`,
  more: (n) => `en nog ${n}`,
  moreAlone: (n) => (n === 1 ? "nog 1 vaardigheid self gewys" : `nog ${n} vaardighede self gewys`),
  moreOf: (n, group) => `nog ${n}: ${group}`,
  few: "Ons het nog antwoorde sonder hulp nodig, op meer as een dag.",
  allSubjects: "Vir al die vakke",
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
