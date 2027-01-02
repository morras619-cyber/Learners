/** The mascot's invitations in Afrikaans. DRAFT, see types.ts; needs a first-language reader. */
import type { InvitationLibrary } from "./types";

export const invitationsAf: InvitationLibrary = {
  greetings: {
    middle: [(n) => `${n}, ek het iets vir ons`, (n) => `${n}, kyk net hier`],
    senior: [(n) => `${n}, hier is ’n idee`, (n) => `${n}, ’n voorstel vir jou`],
  },
  other: {
    young: { short: "Ek kies self", name: "Ek kies self: sien al die keuses" },
    middle: { short: "Iets anders", name: "Iets anders: sien al die keuses" },
    senior: { short: "Iets anders", name: "Iets anders: sien al die keuses" },
  },
  page: {
    young: { ready: "Jou bladsy is gereed.", pinned: "Jy kan kies" },
    senior: { ready: "Jou bladsy vir vandag.", pinned: "Alles op my bladsy" },
  },
  words: {
    resume: {
      young: [
        {
          hook: "Ek het ons plek gehou!",
          purpose: (t) => `Ons gaan voort met ${t}.`,
          action: "Gaan voort",
        },
        {
          hook: "Ons bladsy is nog oop.",
          purpose: (t) => `Gaan voort met ${t}.`,
          action: "Gaan voort",
        },
      ],
      middle: [
        {
          hook: "Ek het ons plek gehou.",
          purpose: (t) => `Gaan voort met ${t}.`,
          action: "Gaan voort",
        },
        {
          hook: "Jou werk is net soos jy dit gelos het.",
          purpose: (t) => `Gaan voort met ${t}.`,
          action: "Gaan voort",
        },
      ],
      senior: [
        {
          hook: "Jou werk is gestoor. Wil jy verder gaan?",
          purpose: (t) => `Gaan voort met ${t}.`,
          action: "Gaan voort",
        },
        {
          hook: "Jy het reeds begin.",
          purpose: (t) => `Werk verder aan ${t}.`,
          action: "Gaan voort",
        },
      ],
    },
    diagnose: {
      young: [
        {
          hook: "Ek wonder wat jy weet!",
          purpose: (t) => `’n Paar vrae oor ${t}.`,
          action: "Kom ons kyk",
        },
        {
          hook: "Wys my hoe jy dink!",
          purpose: (t) => `Vrae oor ${t}.`,
          action: "Begin",
        },
      ],
      middle: [
        {
          hook: "Ek is nuuskierig oor hoe jy hieroor dink.",
          purpose: (t) => `’n Paar vrae oor ${t}.`,
          action: "Kom ons vind uit",
        },
        {
          hook: "Wat weet jy reeds?",
          purpose: (t) => `’n Klompie vrae oor ${t}.`,
          action: "Begin",
        },
      ],
      senior: [
        {
          hook: "Ek wil graag sien hoe jy dink.",
          purpose: (t) => `’n Paar vrae oor ${t}.`,
          action: "Begin",
        },
        {
          hook: "Wat weet jy reeds hieroor?",
          purpose: (t) => `’n Klompie vrae oor ${t}.`,
          action: "Begin",
        },
      ],
    },
    teach: {
      young: [
        {
          hook: "Ek wil jou iets wys!",
          purpose: (t) => `Kom ons leer oor ${t}.`,
          action: "Wys my",
        },
        {
          hook: "Kom ons kyk saam hierna!",
          purpose: (t) => `Ons leer oor ${t}.`,
          action: "Kom ons begin",
        },
      ],
      middle: [
        {
          hook: "Het jy al gewonder hoekom dit so werk?",
          purpose: (t) => `Leer oor ${t}.`,
          action: "Wys my",
        },
        {
          hook: "Kom ons kyk hoe dit werk.",
          purpose: (t) => `Leer saam met my oor ${t}.`,
          action: "Kom ons leer",
        },
      ],
      senior: [
        {
          hook: "Weet hoekom dit werk, dan word dit jou eie.",
          purpose: (t) => `Leer oor ${t}.`,
          action: "Begin leer",
        },
        {
          hook: "Kom ons haal dit uitmekaar.",
          purpose: (t) => `Werk deur ${t}.`,
          action: "Begin leer",
        },
      ],
    },
    independent_check: {
      young: [
        {
          hook: "Nou is dit jou beurt!",
          purpose: (t) => `Probeer op jou eie: ${t}.`,
          action: "Ek probeer",
        },
        {
          hook: "Ek wil sien hoe jy probeer!",
          purpose: (t) => `’n Paar vrae vir jou: ${t}.`,
          action: "Ek probeer",
        },
      ],
      middle: [
        {
          hook: "Hierdie keer lei jy.",
          purpose: (t) => `Probeer ${t} op jou eie.`,
          action: "Ek probeer",
        },
        {
          hook: "Hoe sal jy dit op jou eie doen?",
          purpose: (t) => `Vrae oor ${t}, op jou eie.`,
          action: "Ek probeer",
        },
      ],
      senior: [
        {
          hook: "Nou is dit jou beurt om self te dink.",
          purpose: (t) => `Vrae oor ${t}, op jou eie.`,
          action: "Ek probeer dit",
        },
        {
          hook: "Probeer dit op jou eie manier.",
          purpose: (t) => `Werk op jou eie aan ${t}.`,
          action: "Ek probeer dit",
        },
      ],
    },
    retention_check: {
      young: [
        {
          hook: "Onthou jy dit nog?",
          purpose: (t) => `’n Paar vrae oor ${t}.`,
          action: "Kom ons kyk",
        },
        {
          hook: "Ek wonder wat jy nog onthou!",
          purpose: (t) => `Ons kyk weer na ${t}.`,
          action: "Kom ons kyk",
        },
      ],
      middle: [
        {
          hook: "Wat onthou jy nog?",
          purpose: (t) => `’n Paar vrae oor ${t}.`,
          action: "Kom ons kyk",
        },
        {
          hook: "Onthou jy dit nog?",
          purpose: (t) => `Dink terug aan ${t}.`,
          action: "Kom ons kyk",
        },
      ],
      senior: [
        {
          hook: "Wat onthou jy nog?",
          purpose: (t) => `’n Paar vrae oor ${t}.`,
          action: "Kom ons kyk",
        },
        {
          hook: "Wat onthou jy as jy terugdink?",
          purpose: (t) => `Dink terug aan ${t}.`,
          action: "Kom ons kyk",
        },
      ],
    },
    transfer_check: {
      young: [
        {
          hook: "Hier is iets ’n bietjie anders!",
          purpose: (_, s) => `Nuwe vrae in ${s}.`,
          action: "Ek probeer",
        },
        {
          hook: "Wat sal jy hier doen?",
          purpose: (_, s) => `Iets nuuts in ${s}.`,
          action: "Ek probeer",
        },
      ],
      middle: [
        {
          hook: "Hierdie een lyk anders.",
          purpose: (_, s) => `Vrae wat dalk anders lyk, in ${s}.`,
          action: "Ek probeer",
        },
        {
          hook: "Waar begin jy as ’n vraag nuut lyk?",
          purpose: (_, s) => `Probeer iets nuuts in ${s}.`,
          action: "Ek probeer",
        },
      ],
      senior: [
        {
          hook: "Waar sal jy hiermee begin?",
          purpose: (_, s) => `Vrae in ${s} om self deur te dink.`,
          action: "Ek probeer dit",
        },
        {
          hook: "Kan jy wat jy weet op ’n nuwe plek gebruik?",
          purpose: (_, s) => `Vrae in ’n nuwe situasie, in ${s}.`,
          action: "Ek probeer dit",
        },
      ],
    },
    practice: {
      young: [
        {
          hook: "Wil jy saam met my probeer?",
          purpose: (t) => `Oefen ${t}.`,
          action: "Oefen",
        },
        {
          hook: "Kom ons doen ’n paar saam!",
          purpose: (t) => `Ons oefen ${t}.`,
          action: "Kom ons oefen",
        },
      ],
      middle: [
        {
          hook: "Sal ons ’n bietjie saam oefen?",
          purpose: (t) => `Oefen ${t}.`,
          action: "Oefen",
        },
        {
          hook: "Wil jy ’n paar probeer?",
          purpose: (t) => `’n Oefenronde oor ${t}.`,
          action: "Oefen",
        },
      ],
      senior: [
        {
          hook: "Wil jy teen jou eie pas werk?",
          purpose: (t) => `’n Paar vrae oor ${t}.`,
          action: "Oefen",
        },
        {
          hook: "Probeer jou eie manier uit.",
          purpose: (t) => `’n Oefenronde oor ${t}.`,
          action: "Oefen",
        },
      ],
    },
    test_preparation: {
      young: [
        {
          hook: "Kom ons berei saam voor!",
          purpose: (t, s) => `Vir jou toets in ${s}: ${t}.`,
          short: (s) => `Jou toets: ${s}.`,
          action: "Kom ons oefen",
        },
        {
          hook: "Ek help jou voorberei!",
          purpose: (t, s) => `Jou toets in ${s}: ${t}.`,
          short: (s) => `Jou toets: ${s}.`,
          action: "Kom ons oefen",
        },
      ],
      middle: [
        {
          hook: "Daar is ’n toets op jou kalender.",
          purpose: (t, s) => `Vir jou toets in ${s}: ${t}.`,
          action: "Kom ons oefen",
        },
        {
          hook: "Kom ons berei voor, een onderwerp op ’n slag.",
          purpose: (t, s) => `Vir jou toets in ${s}: oefen ${t}.`,
          action: "Kom ons oefen",
        },
      ],
      senior: [
        {
          hook: "Daar is ’n toets op jou kalender.",
          purpose: (t, s) => `Berei voor vir ${s}: ${t}.`,
          action: "Berei voor",
        },
        {
          hook: "Berei een onderwerp op ’n slag voor.",
          purpose: (t, s) => `Vir jou toets in ${s}: ${t}.`,
          action: "Berei voor",
        },
      ],
    },
    explore: {
      young: [
        {
          hook: "Ek wonder wat hier is!",
          purpose: (t) => `Kom ons kyk na ${t}.`,
          action: "Kom ons kyk",
        },
        {
          hook: "Kom kyk saam met my!",
          purpose: (t) => `Dit gaan oor ${t}.`,
          action: "Kom ons kyk",
        },
      ],
      middle: [
        {
          hook: "Wat gaan jy eerste raaksien?",
          purpose: (t) => `Kyk gerus na ${t}.`,
          action: "Kom ons kyk",
        },
        {
          hook: "Het jy lus om iets uit te vind?",
          purpose: (t) => `Verken ${t}.`,
          action: "Kom ons verken",
        },
      ],
      senior: [
        {
          hook: "Wonder jy waaroor dit gaan?",
          purpose: (t) => `Kyk gerus na ${t}.`,
          action: "Kom ons kyk",
        },
        {
          hook: "Wat trek jou aandag hier?",
          purpose: (t) => `Verken ${t} teen jou eie pas.`,
          action: "Verken",
        },
      ],
    },
  },
};
