/** A-PLN-2 (#38): the intelligent homepage's words in Afrikaans (see home-en.ts). */
import type { HomeMessages } from "./home-en";

export const homeAf: HomeMessages = {
  destinations: {
    learn: "Leer en oefen",
    exams: "Eksamensentrum",
    homework: "Huiswerkhulp",
    world: "Wraggies-wêreld",
    calendar: "My kalender",
    progress: "My vordering",
  },
  notReady: "Hierdie deel is nog nie gereed nie.",
  close: "Maak toe",
  somethingElse: { short: "Iets anders", name: "Iets anders: sien al die keuses" },
  invitation: {
    resume: { title: "Welkom terug!", line: (t) => `Gaan voort: ${t}`, action: "Gaan voort" },
    diagnose: {
      title: "Kom ons vind saam uit",
      line: (t) => `’n Paar vrae: ${t}`,
      action: "Begin",
    },
    teach: { title: "Kom ons leer", line: (t) => `Leer oor ${t}`, action: "Begin" },
    independent_check: {
      title: "Jou beurt",
      line: (t) => `Op jou eie: ${t}`,
      action: "Ek probeer",
    },
    retention_check: {
      title: "Onthou jy dit?",
      line: (t) => `Kyk of jy nog onthou: ${t}`,
      action: "Kom ons kyk",
    },
    transfer_check: {
      title: "Iets nuuts",
      line: (t) => `Gebruik wat jy weet: ${t}`,
      action: "Ek probeer",
    },
    practice: { title: "Wil jy oefen?", line: (t) => `Oefen: ${t}`, action: "Oefen" },
    test_preparation: {
      title: "Maak jou gereed",
      line: (t, s) => `Vir jou toets in ${s}: ${t}`,
      action: "Kom ons oefen",
    },
    explore: { title: "Kom ons ontdek", line: (t) => `Kyk na: ${t}`, action: "Kom ons kyk" },
  },
  noInvitation: {
    first_login: { title: "Welkom!", line: "Kies waar om te begin" },
    completed: { title: "Alles klaar vir eers", line: "Mooi so! Kies enigiets wat jy wil" },
    nothing_due: { title: "Niks wag nie", line: "Kies enigiets wat jy wil" },
    safeguard_rest: { title: "Iets anders", line: "Kies enigiets wat jy wil" },
    holiday: { title: "Geniet jou vakansie!", line: "Jy kan leer wanneer jy wil" },
    unavailable: { title: "Jy kies", line: "Kies enigiets wat jy wil" },
  },
  choose: "Kies",
  todaysAdventure: "Vandag se avontuur",
  sketch: {
    prototype: "Prototipe",
    homeName: "Tuis",
    logoAlt: "Wraggies: Nou verstaan ek!",
    ready: "Vandag se bladsy is gereed.",
    pinned: "Vasgespeld op my bladsy",
    notes: {
      learn: "Elke vak",
      exams: "Maak gereed vir toetse",
      world: "Speel en leer",
      soon: "Kom binnekort",
    },
  },
  withHelpNow: "Jy het hulp met hierdie een gekry",
};
