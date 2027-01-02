/**
 * The words of the parent's check-up report (LE8.25). The rules and the numbers are the same in
 * both languages. The Afrikaans is a DRAFT for a first-language reader (open question 432).
 */
import type { StepKind, StepStatus } from "@/diagnosis/report";
import type { Change, HowSure, Overall, SkillWord } from "@/diagnosis/progression";
import type { Language } from "../languages";

type Count = { right: number; answers: number };
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const s = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
const list = (xs: string[], and: string) =>
  xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} ${and} ${xs[xs.length - 1]}`;
const small = (text: string) => text.replace(/^./, (c) => c.toLowerCase());
const capital = (text: string) => text.replace(/^./, (c) => c.toUpperCase());

const EN = {
  word: {
    not_checked: "Not checked yet",
    not_enough_evidence: "Not enough evidence yet",
    needs_help: "Needs help",
    still_developing: "Still developing",
    strong: "Strong",
    learnt: "Learnt",
  } as Record<SkillWord, string>,
  overallWord: {
    not_enough_evidence: "Not enough evidence yet",
    improving: "Improving",
    mixed: "Some progress, some slipping back",
    keep_practising: "Keep practising",
    doing_well: "Doing well",
  } as Record<Overall, string>,
  sureWord: {
    not_sure_yet: "Not sure yet",
    fairly_sure: "Fairly sure",
    quite_sure: "Quite sure",
  } as Record<HowSure, string>,
  changeWord: {
    improved: "Improved after practice",
    no_clear_change: "No clear change yet",
    went_back: "Went back a little",
  } as Record<Change["word"], string>,
  step: {
    lesson: "Learn it (a short lesson)",
    guided: "Practise with hints",
    independent: "Practise on their own",
    retest: "Show what they learnt (a short retest)",
  } as Record<StepKind, string>,
  stepStatus: {
    done: "done",
    next: "next",
    later: "later",
    tomorrow: "from tomorrow",
  } as Record<StepStatus, string>,
  /** "2026-03-12" as "12 Mar". */
  day: (day: string) =>
    new Date(`${day}T12:00:00Z`).toLocaleDateString("en-ZA", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
  list: (xs: string[]) => list(xs, "and"),
  noAnswers: "No answers yet.",
  based: (answers: number, days: number) =>
    `Based on ${plural(answers, "answer")} on ${plural(days, "day")}.`,
  checkedAgain: " Checked again about a week later.",
  change: (word: string, before: Count, after: Count) =>
    `${word}: before ${before.right} of ${before.answers} right, after ${after.right} of ${after.answers}.`,
  startsEarlier: (n: string, names: string[]) =>
    `The gap seems to start earlier: ${n} also found the earlier-grade skill hard (${names.join(", ")}). The practice starts there.`,
  earlierFine: (names: string[], grade: number) =>
    `The earlier-grade skill (${names.join(", ")}) looks fine, so the difficulty is with the Grade ${grade} step itself.`,
  notFinished: (n: string) => `${n} has not finished a check-up on this topic yet.`,
  overall: (word: string) => `Overall: ${word}`,
  progressed: (n: string, names: string[]) => `${n} has made progress with ${list(names, "and")}. `,
  practice: (names: string[]) =>
    `${capital(list(names, "and"))} still ${names.length === 1 ? "needs" : "need"} practice.`,
  sure: (word: string, answers: number, days: number) =>
    `How sure are we? ${word}: ${plural(answers, "answer")} over ${plural(days, "day")}.`,
  notSure: (n: string, times: number) => ` ${n} said "not sure yet" ${plural(times, "time")}.`,
  resting: (n: string, days: number) =>
    `this is taking longer than usual. A teacher could help find out why. We will not offer more rounds on it for ${days} days; ${n} can still practise freely.`,
  others: (n: number) => `Other skills (${n}, not checked yet)`,
  workOnNext: "What to work on next",
  stepBack: "First a step back: ",
  mixUp: "A likely mix-up:",
  tryThis: "Try this together (about 10 minutes)",
  overTime: "Over time",
  misunderstandings: "Possible misunderstandings",
  grownOut: "seems to have grown out of it",
  seen: (times: number, days: number, names: string[]) =>
    `Seen ${plural(times, "time")} on ${plural(days, "day")} (${names.join(", ")}).`,
  tryTogether: "Try together:",
  wordProblems: "Word problems:",
  wordProblemsText: (n: string, sums: Count, stories: Count) =>
    `${n} does the plain calculations well (${sums.right} of ${sums.answers} right) but finds the same maths harder in a story (${stories.right} of ${stories.answers} right). Reading the question together, and asking "what must we find?", may help more than extra sums.`,
  /** Where the word problems are read apart (stories.ts). No cause: nothing here shows one. */
  wordProblemsApart: (n: string, skills: string[]) =>
    `${n} does well with ${list(skills.map(small), "and")}, but finds it harder in a story. We can't tell why yet.`,
  wordProblemsNotYet: (n: string, skills: string[]) =>
    `We don't know yet how ${n} does with ${list(skills.map(small), "and")} in a story.`,
  nextSteps: (n: string) => `${n}'s next steps`,
  none: (grade: number) =>
    `There are no check-ups for Grade ${grade} yet. The first one is for Grade 6 fractions.`,
  knows: "What Wraggies knows so far, skill by skill (early version)",
  how: "How this works",
  howList: (
    n: string,
    r: { answers: number; days: number; categories: number; before: number },
  ) => [
    `A check-up asks a few questions per skill: some about the idea, some calculations, some word problems, and some that check for a common mix-up. ${n} is not told right or wrong, and can say "not sure yet".`,
    `We only give a label once there is enough evidence: at least ${r.answers} answers, on at least ${r.days} different days, of at least ${r.categories} kinds. One check-up never gives a label.`,
    `"Not enough evidence yet" means we have not seen enough answers, on enough different days, to say anything fair. It is not a bad result: more check-ups will tell.`,
    `"Learnt" means strong now, and still right when we checked again about a week later. "Before" and "after" numbers only appear once there are at least ${r.before} answers on each side.`,
    "A misunderstanding is only shown when the same kind of wrong answer comes up more than once, on different days.",
    `These rules are a first version and have not yet been checked against real results. The questions have not yet been reviewed by a teacher. Treat this as a hint, not a verdict, and talk to ${n}'s teacher if you are worried. This is a guide for parents, not a diagnosis of a learning difficulty.`,
  ],
  back: "Back to progress",
};
export type CheckupWords = typeof EN;

const MONTHS = "Jan. Feb. Mrt. Apr. Mei Jun. Jul. Aug. Sep. Okt. Nov. Des.".split(" ");
const AF: CheckupWords = {
  word: {
    not_checked: "Nog nie getoets nie",
    not_enough_evidence: "Nog nie genoeg bewyse nie",
    needs_help: "Het hulp nodig",
    still_developing: "Ontwikkel nog",
    strong: "Sterk",
    learnt: "Geleer",
  },
  overallWord: {
    not_enough_evidence: "Nog nie genoeg bewyse nie",
    improving: "Dit gaan al beter",
    mixed: "In party dele gaan dit beter, in ander 'n bietjie minder goed",
    keep_practising: "Hou aan oefen",
    doing_well: "Dit gaan goed",
  },
  sureWord: {
    not_sure_yet: "Nog nie seker nie",
    fairly_sure: "Redelik seker",
    quite_sure: "Baie seker",
  },
  changeWord: {
    improved: "Beter ná oefening",
    no_clear_change: "Nog geen duidelike verandering nie",
    went_back: "'n Bietjie minder goed as voorheen",
  },
  step: {
    lesson: "Leer dit ('n kort les)",
    guided: "Oefen met wenke",
    independent: "Oefen sonder hulp",
    retest: "Wys wat geleer is ('n kort hertoets)",
  },
  stepStatus: { done: "klaar", next: "volgende", later: "later", tomorrow: "van môre af" },
  day: (day) => `${Number(day.slice(8, 10))} ${MONTHS[Number(day.slice(5, 7)) - 1]}`,
  list: (xs) => list(xs, "en"),
  noAnswers: "Nog geen antwoorde nie.",
  based: (answers, days) =>
    `Gegrond op ${s(answers, "antwoord", "antwoorde")} op ${s(days, "dag", "dae")}.`,
  checkedAgain: " Omtrent 'n week later weer getoets.",
  change: (word, before, after) =>
    `${word}: vooraf ${before.right} van ${before.answers} reg, daarna ${after.right} van ${after.answers}.`,
  startsEarlier: (n, names) =>
    `Dit lyk of die gaping by vroeër werk begin: ${n} het die vaardigheid van 'n vorige graad ook moeilik gevind (${names.join(", ")}). Die oefening begin daar.`,
  earlierFine: (names, grade) =>
    `Die vaardigheid van 'n vorige graad (${names.join(", ")}) lyk goed. Dit is dus die Graad ${grade}-werk self wat moeilik is.`,
  notFinished: (n) => `${n} het nog nie 'n kort toets oor hierdie onderwerp klaargemaak nie.`,
  overall: (word) => `Oor die algemeen: ${word}`,
  progressed: (n, names) => `Dit gaan beter met ${list(names, "en")}. `,
  practice: (names) => `${capital(list(names, "en"))} het nog oefening nodig.`,
  sure: (word, answers, days) =>
    `Hoe seker is ons? ${word}: ${s(answers, "antwoord", "antwoorde")} oor ${s(days, "dag", "dae")}.`,
  notSure: (n, times) => ` ${n} het ${s(times, "keer", "keer")} "nog nie seker nie" gesê.`,
  resting: (n, days) =>
    `dit neem langer as gewoonlik. 'n Onderwyser kan help uitvind hoekom. Ons laat dit nou ${days} dae lank rus; ${n} kan intussen steeds self oefen.`,
  others: (n) => `Ander vaardighede (${n}, nog nie getoets nie)`,
  workOnNext: "Waaraan nou gewerk kan word",
  stepBack: "Eers 'n stap terug: ",
  mixUp: "Wat waarskynlik verwarrend is:",
  tryThis: "Probeer dit saam (omtrent 10 minute)",
  overTime: "Met verloop van tyd",
  misunderstandings: "Moontlike misverstande",
  grownOut: "kom blykbaar nie meer voor nie",
  seen: (times, days, names) =>
    `${times} keer gesien op ${s(days, "dag", "dae")} (${names.join(", ")}).`,
  tryTogether: "Probeer saam:",
  wordProblems: "Woordsomme:",
  wordProblemsText: (n, sums, stories) =>
    `${n} doen die gewone berekeninge goed (${sums.right} van ${sums.answers} reg), maar vind dieselfde wiskunde moeiliker in 'n storie (${stories.right} van ${stories.answers} reg). Dit help dalk meer om die vraag saam te lees en te vra "Wat moet ons uitvind?" as om ekstra somme te doen.`,
  wordProblemsApart: (n, skills) =>
    `${n} vaar goed met ${list(skills.map(small), "en")}, maar vind dit moeiliker in 'n storie. Ons kan nog nie sê hoekom nie.`,
  wordProblemsNotYet: (n, skills) =>
    `Ons weet nog nie hoe ${n} met ${list(skills.map(small), "en")} in 'n storie vaar nie.`,
  nextSteps: (n) => `${n} se volgende stappe`,
  none: (grade) =>
    `Daar is nog nie kort toetse vir Graad ${grade} nie. Die eerste een gaan oor Graad 6-breuke.`,
  knows: "Wat ons tot nou toe oor elke vaardigheid weet (vroeë weergawe)",
  how: "Hoe dit werk",
  howList: (n, r) => [
    `'n Kort toets vra 'n paar vrae per vaardigheid: party oor die idee, party berekeninge, party woordsomme, en party wat kyk of daar 'n algemene verwarring is. ${n} hoor nie of 'n antwoord reg of verkeerd is nie, en kan "nog nie seker nie" sê.`,
    `Ons sê eers iets oor 'n vaardigheid as daar genoeg bewyse is: ten minste ${r.answers} antwoorde, op ten minste ${r.days} verskillende dae, van ten minste ${r.categories} soorte. Een kort toets is nooit genoeg daarvoor nie.`,
    `"Nog nie genoeg bewyse nie" beteken ons het nog nie genoeg antwoorde, op genoeg verskillende dae, gesien om iets billiks te sê nie. Dit is nie 'n slegte uitslag nie: meer van hierdie kort toetse sal wys.`,
    `"Geleer" beteken nou sterk, en steeds reg toe ons omtrent 'n week later weer getoets het. Die getalle vir "vooraf" en "daarna" verskyn eers wanneer daar ten minste ${r.before} antwoorde aan elke kant is.`,
    "'n Misverstand word net gewys wanneer dieselfde soort verkeerde antwoord meer as een keer, op verskillende dae, voorkom.",
    `Hierdie reëls is 'n eerste weergawe en is nog nie teen regte uitslae getoets nie. 'n Onderwyser het die vrae nog nie nagegaan nie. Sien dit as 'n aanduiding, nie as 'n finale uitspraak nie, en gesels met ${n} se onderwyser as u bekommerd is. Dit is 'n gids vir ouers, nie 'n diagnose van 'n leerprobleem nie.`,
  ],
  back: "Terug na vordering",
};
export const checkupWords = (language: Language) => (language === "af" ? AF : EN);
