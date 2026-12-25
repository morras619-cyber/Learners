/** The mascot's invitations in Afrikaans. DRAFT, see types.ts; needs a first-language reader. */
import type { InvitationLibrary } from "./types";

export const invitationsAf: InvitationLibrary = {
  greetings: {
    young: [(n) => `${n}, kom kyk!`, (n) => `${n}, kyk hier!`],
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
          purpose: (t) => `Ons gaan aan met ${t}.`,
          action: "Gaan aan",
        },
        {
          hook: "Ons bladsy is nog oop.",
          purpose: (t) => `Gaan voort met ${t}.`,
          action: "Gaan voort",
        },
      ],
      middle: [
        {
          hook: "Ek het ons plek gehou. Sal ons kyk wat volgende kom?",
          purpose: (t) => `Gaan voort waar jy gestop het: ${t}.`,
          action: "Gaan voort",
        },
        {
          hook: "Jou werk is net soos jy dit gelos het.",
          purpose: (t) => `Gaan aan met ${t} van waar jy gestop het.`,
          action: "Gaan voort",
        },
      ],
      senior: [
        {
          hook: "Jou werk hieraan is gestoor. Wil jy verder gaan?",
          purpose: (t) => `Gaan voort met ${t} van waar jy gestop het.`,
          action: "Gaan voort",
        },
        {
          hook: "Jy het reeds begin. Waarheen lei dit?",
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
          purpose: (t) => `’n Paar vrae oor ${t}, sodat ek weet wat ons volgende doen.`,
          action: "Kom ons vind uit",
        },
        {
          hook: "Wat weet jy reeds? Kom ons vind saam uit.",
          purpose: (t) => `’n Paar vrae oor ${t}. Wys my net wat jy dink.`,
          action: "Begin",
        },
      ],
      senior: [
        {
          hook: "Voor ons iets beplan, wil ek graag sien hoe jy dink.",
          purpose: (t) => `’n Paar vrae oor ${t}, om te besluit wat volgende kom.`,
          action: "Begin",
        },
        {
          hook: "Wat weet jy reeds hieroor? Kom ons kyk.",
          purpose: (t) => `’n Paar vrae oor ${t}, op jou eie manier.`,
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
          purpose: (t) => `Ons gaan stap vir stap deur ${t}.`,
          action: "Wys my",
        },
        {
          hook: "Kom ons kyk hoe dit werk, een stap op ’n slag.",
          purpose: (t) => `Leer saam met my oor ${t}.`,
          action: "Kom ons leer",
        },
      ],
      senior: [
        {
          hook: "As jy weet hoekom ’n metode werk, word dit jou eie.",
          purpose: (t) => `Leer oor ${t}, een stap op ’n slag.`,
          action: "Begin leer",
        },
        {
          hook: "Kom ons haal dit uitmekaar en kyk hoe dit werk.",
          purpose: (t) => `Werk deur ${t} met verduidelikings.`,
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
          hook: "Hierdie keer lei jy en ek kyk stil saam.",
          purpose: (t) => `’n Paar vrae om op jou eie te probeer: ${t}.`,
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
          hook: "Hoe ver kan jy dit op jou eie vat?",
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
          hook: "Ons het dit ’n ruk gelede gedoen. Wat onthou jy nog?",
          purpose: (t) => `’n Paar vrae oor ${t}.`,
          action: "Kom ons kyk",
        },
        {
          hook: "Party dinge bly in jou kop. Is dit een van hulle?",
          purpose: (t) => `Kyk wat jy nog van ${t} onthou.`,
          action: "Kom ons kyk",
        },
      ],
      senior: [
        {
          hook: "’n Ruk het verbygegaan. Hoeveel hiervan het by jou gebly?",
          purpose: (t) => `’n Paar vrae oor ${t}.`,
          action: "Kom ons kyk",
        },
        {
          hook: "Wat jy later onthou, wys wat regtig by jou gebly het.",
          purpose: (t) => `Kyk wat jy nog van ${t} onthou.`,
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
          hook: "Hierdie een lyk anders. Wat sal jy daarmee doen?",
          purpose: (_, s) => `Nuwe soorte vrae in ${s}.`,
          action: "Ek probeer",
        },
        {
          hook: "Hoe begin jy met iets wat jy nog nie gesien het nie?",
          purpose: (_, s) => `Probeer iets nuuts in ${s}.`,
          action: "Ek probeer",
        },
      ],
      senior: [
        {
          hook: "Jy het nog nie hierdie soort vraag teëgekom nie. Waar sal jy begin?",
          purpose: (_, s) => `Onbekende vrae in ${s} om self deur te dink.`,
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
          purpose: (t) => `Oefen ${t} met ’n paar vrae.`,
          action: "Oefen",
        },
        {
          hook: "As ons probeer, vind ons uit. Wil jy ’n paar probeer?",
          purpose: (t) => `’n Oefenronde oor ${t}.`,
          action: "Oefen",
        },
      ],
      senior: [
        {
          hook: "Wil jy hieraan werk teen jou eie pas?",
          purpose: (t) => `Werk deur ’n paar vrae oor ${t}.`,
          action: "Oefen",
        },
        {
          hook: "Hier kan jy jou eie manier uitprobeer.",
          purpose: (t) => `’n Oefenronde oor ${t}.`,
          action: "Oefen",
        },
      ],
    },
    test_preparation: {
      young: [
        {
          hook: "Kom ons maak saam gereed!",
          purpose: (t, s) => `Vir jou toets in ${s}: ${t}.`,
          action: "Kom ons oefen",
        },
        {
          hook: "Ek help jou gereed maak!",
          purpose: (t, s) => `Jou toets in ${s} kom: ${t}.`,
          action: "Kom ons oefen",
        },
      ],
      middle: [
        {
          hook: "Daar is ’n toets op jou kalender. Sal ons saam gereed maak?",
          purpose: (t, s) => `Vir jou toets in ${s}: oefen ${t}.`,
          action: "Kom ons oefen",
        },
        {
          hook: "Een onderwerp op ’n slag is ’n goeie manier om gereed te maak.",
          purpose: (t, s) => `Een onderwerp vir jou toets in ${s}: ${t}.`,
          action: "Kom ons oefen",
        },
      ],
      senior: [
        {
          hook: "Daar is ’n toets op jou kalender. Waar wil jy begin?",
          purpose: (t, s) => `Berei voor vir jou toets in ${s}: ${t}.`,
          action: "Berei voor",
        },
        {
          hook: "Een onderwerp op ’n slag is ’n goeie manier om voor te berei.",
          purpose: (t, s) => `Werk aan ${t} vir jou toets in ${s}.`,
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
          hook: "Ek wonder wat jy eerste hier gaan raaksien.",
          purpose: (t) => `Kyk gerus na ${t}.`,
          action: "Kom ons kyk",
        },
        {
          hook: "Het jy lus om iets uit te vind?",
          purpose: (t) => `Verken ${t} en kyk wat jy dink.`,
          action: "Kom ons ontdek",
        },
      ],
      senior: [
        {
          hook: "Wonder jy waaroor hierdie onderwerp gaan?",
          purpose: (t) => `Kyk na ${t}. Jy hoef niks voor te berei nie.`,
          action: "Kom ons kyk",
        },
        {
          hook: "Wat vang jou oog hier?",
          purpose: (t) => `Verken ${t} teen jou eie pas.`,
          action: "Verken",
        },
      ],
    },
  },
};
