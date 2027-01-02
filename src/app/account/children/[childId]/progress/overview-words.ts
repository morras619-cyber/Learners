/**
 * LE8.03, LE8.11, LE8.35: the words of the parent's dashboard "How it is going". DRAFT, for the
 * founder, a teacher and a first-language Afrikaans reviewer; same wording rules as
 * progress-words.ts. Short on purpose: the longer explanations are on the details page.
 */
import type { ParentLanguage } from "@/learning/engine/parent-words";

const EN = {
  chart: "What we have seen",
  steps: { before: "Practising", now: "Shown alone", later: "Remembers it" },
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
  /** FD-0124: a parent's own marking counts, and is never hidden. */
  byParent: "A parent marked some of these answers.",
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
  detail: "Topics, answers and lessons",
  back: "Back to the overview",
};
export type OverviewWords = typeof EN;

const AF: OverviewWords = {
  chart: "Wat ons gesien het",
  steps: { before: "Besig om te oefen", now: "Sonder hulp gewys", later: "Onthou dit" },
  noChange: "Nog niks om hier te wys nie",
  noneAlone: "Nog geen vaardigheid sonder hulp gewys nie",
  noneAloneNote: "'n Vaardigheid verskyn hier sodra dit op meer as een dag sonder hulp gewys is.",
  stepsFor: "Stap vir stap, tot nou toe net vir Graad 6-breuke.",
  noSteps:
    "Hierdie antwoorde kom uit oefening. Ons volg vaardighede vir eers net by Graad 6-breuke stap vir stap.",
  again: "Om weer na te kyk",
  againSays: (x, day) =>
    `${x}: toe ons dit later weer gevra het, was dit nog nie heeltemal reg nie (${day}).`,
  slipped: (x, day) => `${x}: op ${day} sonder hulp gewys, maar nie in die jongste antwoorde nie.`,
  noneNew: "Geen nuwe vaardigheid sonder hulp gewys nie",
  noneNewNote: "Wat voorheen sonder hulp gewys is, staan onder “Kan dit alleen doen”.",
  noneNewPeriod: "Kies “Alles tot nou” om te sien wat voorheen sonder hulp gewys is.",
  bySkill: "Breuke word vaardigheid vir vaardigheid getel.",
  overTimeTitle: "Hoekom is daar nie 'n grafieklyn nie?",
  overTime:
    "Die vrae verskil van week tot week en van toets tot toets. 'n Lyn kan dus 'n verandering wys wat nie werklik daar is nie. Ons sal een teken sodra ons die uitslae regverdig kan vergelyk.",
  tests: "Oefentoetsuitslae",
  testSays: (subject, day, n, of) => `${subject}, oefentoets op ${day}: ${n} uit ${of} punte`,
  different: "Die toetse verskil, dus kan hierdie punte nie vergelyk word nie.",
  met: (n) =>
    n === 1
      ? "U kind het 1 vraag in hierdie toetse al voorheen gesien."
      : `U kind het ${n} vrae in hierdie toetse al voorheen gesien.`,
  byParent: "'n Ouer het sommige van hierdie antwoorde self nagesien.",
  waiting: (n) =>
    n === 1
      ? "1 toets het geskrewe antwoorde wat u moet nasien."
      : `${n} toetse het geskrewe antwoorde wat u moet nasien.`,
  alsoTested: (names) => `Ook getoets: ${names}.`,
  allTests: "Sien al die oefentoetse",
  skills: "Nou sonder hulp gewys",
  now: "Hoe dit nou staan",
  practised: (n, of) => `${n} van ${of} onderwerpe geoefen`,
  more: (n) => `en nog ${n}`,
  moreAlone: (n) =>
    n === 1 ? "nog 1 vaardigheid sonder hulp gewys" : `nog ${n} vaardighede sonder hulp gewys`,
  moreOf: (n, group) => `nog ${n}: ${group}`,
  few: "Ons het nog antwoorde sonder hulp nodig, op meer as een dag.",
  allSubjects: "Vir alle vakke",
  child: "Kind",
  children: "U kinders",
  grade: (g) => `Graad ${g}`,
  coming: "Wat voorlê",
  test: (day) => `Toets op ${day}`,
  exam: (day) => `Eksamen op ${day}`,
  detail: "Onderwerpe, antwoorde en lesse",
  back: "Terug na die oorsig",
};

export const overviewWords = (language: ParentLanguage) => (language === "af" ? AF : EN);
