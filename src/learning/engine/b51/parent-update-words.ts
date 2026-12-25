/**
 * A-B51-3 (G5; spec 0.5 and 0.9.5; OQ327, FD-0078): the words of the parent update, English and
 * Afrikaans. DRAFT WORDING: needs the founder's approval, a parent-experience review and a
 * language review (the Afrikaans is a first draft, not checked by a first-language speaker).
 * Kept out of en.ts and af.ts on purpose, until those reviews are done.
 *
 * Rules the words keep (standards section 5; spec 0.5, 0.9.5):
 *   - findings only: never a hypothesis as fact, never "mastered", never "struggling";
 *   - "What Wraggies did" names only what the child took part in (participation, OQ328);
 *     what comes next is labelled as planned;
 *   - "we don't know yet" where the evidence is thin;
 *   - never "Nothing for you to do": no line says the parent need not act (OQ327);
 *   - a request asks one specific, manageable thing, never to teach the lesson, and is never a
 *     nag or a condition for the child's other learning.
 */
import type { Language } from "@/i18n/languages";

export type UpdateLanguage = Extract<Language, "en" | "af">;

/** What the update says it did: only what the child took part in. */
export type DeliveredKind = "explanation-A" | "explanation-B" | "another-way" | "earlier-lesson";

/** What Wraggies plans next (labelled as planned, never as done). */
export type Intended =
  | "lesson-A"
  | "lesson-B"
  | "practice-with-help"
  | "questions-alone"
  | "memory-check"
  | "going-over-it"
  | "more-evidence"
  | "paused-for-request"
  | "none";

export type ChangeWord = "improved" | "no_clear_change" | "went_back" | "too-early-to-tell";

type Words = {
  heading: string;
  learning: (name: string, skill: string) => string;
  hardTitle: string;
  didTitle: string;
  did: Record<DeliveredKind, (name: string) => string>;
  didNothingYet: (name: string) => string;
  nextTitle: string;
  next: Record<Intended, (name: string) => string>;
  changeTitle: string;
  change: Record<ChangeWord, (name: string) => string>;
  requestTitle: string;
  requestTried: (name: string, tried: string[]) => string;
  requestAsk: (name: string, skill: string) => string;
  requestNoRush: (name: string) => string;
};

const EN: Words = {
  heading: "Update from Wraggies (draft)",
  learning: (name, skill) => `${name} is learning ${skill}.`,
  hardTitle: "Where it is hard",
  didTitle: "What Wraggies did",
  did: {
    "explanation-A": (n) => `A first explanation, and ${n} answered questions after it.`,
    "explanation-B": (n) => `A different explanation, and ${n} answered questions after it.`,
    "another-way": (n) => `Another way to see it (a short activity), with ${n}'s own choices.`,
    "earlier-lesson": (n) => `A lesson on an earlier idea, and ${n} answered questions after it.`,
  },
  didNothingYet: (n) => `Nothing ${n} has taken part in yet on this.`,
  nextTitle: "What Wraggies plans next",
  next: {
    "lesson-A": () => "A short lesson, then a few questions.",
    "lesson-B": () => "A different explanation, then a few questions.",
    "practice-with-help": () => "Practice with help, a little less help each time.",
    "questions-alone": () => "New questions without help, to see what can be done alone.",
    "memory-check": () => "A short check later, without hints, to see whether it stays.",
    "going-over-it": () => "Going over it again, then new questions without help.",
    "more-evidence": () =>
      "We don't know yet. Wraggies will ask a few more questions, of different kinds, before deciding.",
    "paused-for-request": () => "No new lessons on this for now (see the request below).",
    none: () => "Nothing more is planned on this part for now.",
  },
  changeTitle: "Work without help, since teaching began",
  change: {
    improved: (n) => `${n} gets more right without help than before the teaching began.`,
    no_clear_change: (n) =>
      `No clear change yet in what ${n} gets right without help since the teaching began.`,
    went_back: (n) => `${n} gets fewer right without help than before the teaching began.`,
    "too-early-to-tell": () => "Too early to tell: not enough answers without help yet.",
  },
  requestTitle: "A request for help",
  requestTried: (n, tried) =>
    tried.length
      ? `Wraggies tried: ${tried.join(" ")} ${n} has not yet shown it without help.`
      : `${n} has not yet shown it without help.`,
  requestAsk: (n, skill) => `Could you have a short chat with ${n}'s teacher about ${skill}?`,
  requestNoRush: (n) =>
    `${n} can keep learning everything else on Wraggies in the meantime. You don't need to teach the lesson yourself.`,
};

const AF: Words = {
  heading: "Opdatering van Wraggies (konsep)",
  learning: (name, skill) => `${name} leer ${skill}.`,
  hardTitle: "Waar dit moeilik is",
  didTitle: "Wat Wraggies gedoen het",
  did: {
    "explanation-A": (n) => `'n Eerste verduideliking, en ${n} het daarna vrae beantwoord.`,
    "explanation-B": (n) => `'n Ander verduideliking, en ${n} het daarna vrae beantwoord.`,
    "another-way": (n) =>
      `'n Ander manier om dit te sien ('n kort aktiwiteit), met ${n} se eie keuses.`,
    "earlier-lesson": (n) => `'n Les oor 'n vroeëre idee, en ${n} het daarna vrae beantwoord.`,
  },
  didNothingYet: (n) => `${n} het nog aan niks hieroor deelgeneem nie.`,
  nextTitle: "Wat Wraggies volgende beplan",
  next: {
    "lesson-A": () => "'n Kort les, dan 'n paar vrae.",
    "lesson-B": () => "'n Ander verduideliking, dan 'n paar vrae.",
    "practice-with-help": () => "Oefening met hulp, elke keer 'n bietjie minder hulp.",
    "questions-alone": () => "Nuwe vrae sonder hulp, om te sien wat alleen gedoen kan word.",
    "memory-check": () => "Later 'n kort toets, sonder wenke, om te sien of dit bly.",
    "going-over-it": () => "Dit weer deurgaan, dan nuwe vrae sonder hulp.",
    "more-evidence": () =>
      "Ons weet nog nie. Wraggies sal eers nog 'n paar vrae van verskillende soorte vra voordat ons besluit.",
    "paused-for-request": () => "Vir nou geen nuwe lesse hieroor nie (sien die versoek hieronder).",
    none: () => "Vir nou word niks meer op hierdie deel beplan nie.",
  },
  changeTitle: "Werk sonder hulp, sedert die onderrig begin het",
  change: {
    improved: (n) => `${n} kry meer reg sonder hulp as voordat die onderrig begin het.`,
    no_clear_change: (n) =>
      `Nog geen duidelike verandering in wat ${n} sonder hulp reg kry sedert die onderrig begin het nie.`,
    went_back: (n) => `${n} kry minder reg sonder hulp as voordat die onderrig begin het.`,
    "too-early-to-tell": () => "Te vroeg om te sê: nog nie genoeg antwoorde sonder hulp nie.",
  },
  requestTitle: "'n Versoek om hulp",
  requestTried: (n, tried) =>
    tried.length
      ? `Wraggies het probeer: ${tried.join(" ")} ${n} het dit nog nie sonder hulp gewys nie.`
      : `${n} het dit nog nie sonder hulp gewys nie.`,
  requestAsk: (n, skill) => `Kan u asseblief kortliks met ${n} se onderwyser oor ${skill} gesels?`,
  requestNoRush: (n) =>
    `${n} kan intussen met alles anders op Wraggies aanhou leer. U hoef nie self die les te gee nie.`,
};

export const parentUpdateWords = (language: UpdateLanguage): Words => (language === "af" ? AF : EN);
