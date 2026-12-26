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
import { B51_NOT_YET_NOTES, ONE_KIND_REQUEST, ONE_KIND_SWITCH } from "./review";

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
  | "earlier-idea"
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
  /** `before`: the child did it alone earlier, so "not yet shown" would be untrue. */
  requestTried: (name: string, tried: string[], before: boolean, oneKind?: boolean) => string;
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
    "earlier-idea": () =>
      "An earlier idea first, because this builds on it. Then new questions on this without help.",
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
  requestTried: (n, tried, before, oneKind) => {
    const now = oneKind
      ? `${n} gets most of this right without help, but one kind of question still goes wrong.`
      : before
        ? `${n} has done this without help before, but it has not lasted yet.`
        : `${n} has not yet shown it without help.`;
    return tried.length ? `Wraggies tried: ${tried.join(" ")} ${now}` : now;
  },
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
    "earlier-idea": () =>
      "Eers 'n vroeëre idee, want hierdie een bou daarop. Dan nuwe vrae hieroor sonder hulp.",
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
  requestTried: (n, tried, before, oneKind) => {
    const now = oneKind
      ? `${n} kry die meeste hiervan sonder hulp reg, maar een soort vraag gaan nog verkeerd.`
      : before
        ? `${n} het dit al voorheen sonder hulp gedoen, maar dit het nog nie gehou nie.`
        : `${n} het dit nog nie sonder hulp gewys nie.`;
    return tried.length ? `Wraggies het probeer: ${tried.join(" ")} ${now}` : now;
  },
  requestAsk: (n, skill) => `Kan u asseblief kortliks met ${n} se onderwyser oor ${skill} gesels?`,
  requestNoRush: (n) =>
    `${n} kan intussen met alles anders op Wraggies aanhou leer. U hoef nie self die les te gee nie.`,
};

export const parentUpdateWords = (language: UpdateLanguage): Words => (language === "af" ? AF : EN);

/**
 * Review F3: the "not yet confirmed" decisions that only the slice's checkpoint reviews write
 * (policy.ts, rules "v4.3-b51"), worded as their notes say. Never "improving": the review did
 * not find improvement. v4.3 never writes these notes, so its own wording is unchanged. Null for
 * any other note (the caller keeps its own words). DRAFT, for the same reviews as above.
 */
type NotYet = { decision: (n: string) => string; status: (n: string) => string; next: string };
const NOT_YET: Record<UpdateLanguage, Record<keyof typeof B51_NOT_YET_NOTES, NotYet>> = {
  en: {
    thin: {
      decision: (n) =>
        `We don't know yet whether ${n} can do this without help: there is not enough evidence to decide.`,
      status: (n) =>
        `We don't know yet whether ${n} can do this without help: there was not enough evidence to decide.`,
      next: "More questions on this later, to find out.",
    },
    lessonLeft: {
      decision: (n) =>
        `We don't know yet whether ${n} can do this without help. Another explanation is still to be tried.`,
      status: (n) =>
        `We don't know yet whether ${n} can do this without help. Another explanation is still to be tried.`,
      next: "Another explanation when this comes up again.",
    },
    earlierFirst: {
      decision: (n) =>
        `${n} can't do this without help yet. The check-ups suggest that an earlier idea is the reason, so we will teach that first.`,
      status: (n) =>
        `${n} can't do this without help yet. The check-ups suggest that an earlier idea is the reason.`,
      next: "The earlier idea first. Then we check this again.",
    },
    steady: {
      decision: (n) =>
        `${n} gets about half of these questions right without help. That is a start, but not yet steady, so we can't say yet that ${n} can do this alone.`,
      status: (n) =>
        `${n} gets about half of these questions right without help. That is not yet steady.`,
      next: "More questions on this later, to see how it goes.",
    },
    afterRevision: {
      decision: (n) =>
        `After going over it again, ${n} did not yet show this without help at the later check. We don't know yet why: there is not enough evidence to decide.`,
      status: (n) =>
        `${n} did not yet show this without help at the later check. We don't know yet why.`,
      next: "More questions on this later, to find out.",
    },
    oneKind: {
      decision: (n) =>
        `${n} gets most of this right without help, but the same kind of question went wrong on different days. So we don't say yet that ${n} can do this alone. We practise that kind first, then ask it again.`,
      status: (n) =>
        `${n} gets most of this right without help. One kind of question went wrong on different days, and we haven't yet seen it go right alone.`,
      next: "More questions of that kind later, to see how it goes.",
    },
  },
  af: {
    thin: {
      decision: (n) =>
        `Ons weet nog nie of ${n} dit sonder hulp kan doen nie: daar is nie genoeg bewyse om te besluit nie.`,
      status: (n) =>
        `Ons weet nog nie of ${n} dit sonder hulp kan doen nie: daar was nie genoeg bewyse om te besluit nie.`,
      next: "Later meer vrae hieroor, om uit te vind.",
    },
    lessonLeft: {
      decision: (n) =>
        `Ons weet nog nie of ${n} dit sonder hulp kan doen nie. 'n Ander verduideliking moet nog probeer word.`,
      status: (n) =>
        `Ons weet nog nie of ${n} dit sonder hulp kan doen nie. 'n Ander verduideliking moet nog probeer word.`,
      next: "'n Ander verduideliking wanneer dit weer opkom.",
    },
    earlierFirst: {
      decision: (n) =>
        `${n} kan dit nog nie sonder hulp doen nie. Die toetsies dui daarop dat 'n vroeëre idee die rede is, so ons leer dit eers.`,
      status: (n) =>
        `${n} kan dit nog nie sonder hulp doen nie. Die toetsies dui daarop dat 'n vroeëre idee die rede is.`,
      next: "Eers die vroeëre idee. Dan kyk ons weer hierna.",
    },
    steady: {
      decision: (n) =>
        `${n} kry omtrent die helfte van hierdie vrae sonder hulp reg. Dit is 'n begin, maar nog nie bestendig nie, so ons kan nog nie sê dat ${n} dit alleen kan doen nie.`,
      status: (n) =>
        `${n} kry omtrent die helfte van hierdie vrae sonder hulp reg. Dit is nog nie bestendig nie.`,
      next: "Later meer vrae hieroor, om te sien hoe dit gaan.",
    },
    afterRevision: {
      decision: (n) =>
        `Nadat ons dit weer deurgegaan het, het ${n} dit nog nie by die latere toets sonder hulp gewys nie. Ons weet nog nie hoekom nie: daar is nie genoeg bewyse om te besluit nie.`,
      status: (n) =>
        `${n} het dit nog nie by die latere toets sonder hulp gewys nie. Ons weet nog nie hoekom nie.`,
      next: "Later meer vrae hieroor, om uit te vind.",
    },
    oneKind: {
      decision: (n) =>
        `${n} kry die meeste hiervan sonder hulp reg, maar dieselfde soort vraag was op verskillende dae verkeerd. Daarom sê ons nog nie dat ${n} dit alleen kan doen nie. Ons oefen eers daardie soort en vra dit dan weer.`,
      status: (n) =>
        `${n} kry die meeste hiervan sonder hulp reg. Een soort vraag was op verskillende dae verkeerd, en ons het nog nie gesien dat dit alleen reg gaan nie.`,
      next: "Later meer vrae van daardie soort, om te sien hoe dit gaan.",
    },
  },
};

export function b51NotYetWords(note: string, language: UpdateLanguage = "en"): NotYet | null {
  const key = (Object.keys(B51_NOT_YET_NOTES) as (keyof typeof B51_NOT_YET_NOTES)[]).find(
    (k) => B51_NOT_YET_NOTES[k] === note,
  );
  return key ? NOT_YET[language][key] : null;
}

/** A memory check not passed, and why is not known (B51_WHY_UNKNOWN). DRAFT, as above. */
export const whyUnknownWords = (n: string, check: string, language: UpdateLanguage = "en") =>
  language === "af"
    ? `By die ${check} kon ${n} dit ná 'n ruskans nog nie sonder hulp doen nie. Ons weet nog nie hoekom nie. Ons leer dit weer en kyk dan weer.`
    : `At the ${check}, ${n} couldn't yet do this without help after a break. We don't know yet why. We will teach it again, then check again.`;

/**
 * Question 300: "Where it is hard" on a request made after the child stopped showing the mix-up
 * this started with. `now`: the approved words of the mix-up the newer answers show, or null
 * (the reason is not known yet). Never "solved". DRAFT, for the same reviews as above.
 */
export const reconsideredWords = (
  first: string,
  now: string | null,
  language: UpdateLanguage = "en",
) =>
  language === "af"
    ? now
      ? `Eers was dit: ${first} Die nuwer antwoorde wys iets anders: ${now}`
      : `Eers was dit: ${first} Die nuwer antwoorde wys dit nie meer nie, maar dit is nog moeilik. Ons weet nog nie hoekom nie.`
    : now
      ? `At first it was this: ${first} The newer answers show something else: ${now}`
      : `At first it was this: ${first} The newer answers don't show that any more, but it is still hard. We don't know yet why.`;

/**
 * "v4.3-b51-kind" (question 452): the words for a request, or a change of teaching, about ONE kind
 * of question. Null for every other note. DRAFT, for the same reviews as above.
 */
export function oneKindWords(
  note: string,
  n: string,
  language: UpdateLanguage = "en",
): string | null {
  const af = language === "af";
  if (note.startsWith(ONE_KIND_REQUEST))
    return af
      ? `${n} kry die meeste hiervan sonder hulp reg, maar een soort vraag gaan nog verkeerd, ook nadat ons dit geleer het. 'n Gesprek met die onderwyser kan help.`
      : `${n} gets most of this right without help, but one kind of question still goes wrong, also after we taught it. A chat with the teacher could help.`;
  if (note.startsWith(ONE_KIND_SWITCH))
    return af
      ? `Een soort vraag was weer verkeerd nadat ons dit geleer het, so ons verduidelik dit nou op 'n ander manier.`
      : `One kind of question went wrong again after we taught it, so we're now explaining it a different way.`;
  return null;
}
