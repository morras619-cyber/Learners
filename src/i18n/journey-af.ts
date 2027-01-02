/**
 * I3: Afrikaans words for teaching sittings. Same shape as journey-en.ts (TypeScript checks it).
 * Needs a language review before any real child sees it.
 */
import type { JourneyMessages } from "./journey-en";

export const journeyAf: JourneyMessages = {
  title: "Kom ons leer dit saam",
  start: "Kom ons leer dit",
  resume: "Gaan voort",
  ready: "Vandag se leerwerk",
  earlierFirst: "Eers iets wat hiermee help.",
  waitTomorrow: "Klaar vir vandag. Kom môre terug.",
  waitOn: (date: string) => `Volgende keer: ${date}`,
  memoryOn: (date: string) => `Op ${date} kyk ons wat jy onthou.`,
  finishedAlone: "Jy kan dit op jou eie doen. Mooi so!",
  finishedGrownUp: "Kom ons doen hierdie een saam met 'n grootmens.",
  finishedNotYet: "Ons kom later weer na hierdie een terug.",
  mode: {
    "lesson-check": "Probeer nou self 'n paar, om te wys wat jy geleer het.",
    example: "Kyk eers na die voorbeeld. Probeer dan 'n soortgelyke een.",
    hint: "Daar is 'n wenk as jy dit nodig het.",
    "try-first": "Probeer hierdie keer eers self. As dit nog nie reg is nie, help ons jou.",
    alone: "Nou op jou eie, sonder wenke, sodat ons kan sien wat jy weet.",
    memory: "Tyd om te onthou! Op jou eie, sonder wenke.",
    extra: "Ekstra oefening! Na elke vraag sien jy of dit reg is.",
  },
  exampleTitle: "Voorbeeld",
  exampleAnswer: (answer: string) => `Antwoord: ${answer}`,
  sittingDone: "Klaar vir vandag. Mooi so!",
  // Review B6 (Afrikaans AI-checked only: for a first-language reviewer).
  improvedAlone: (date: string) =>
    `Jy het dit op jou eie gedoen. Op ${date} kyk ons of jy dit nog onthou.`,
  goodTry: "Mooi probeer!",
  // v4.5: nog 'n sessie kan vandag begin, na 'n blaaskans (nooit verplig nie).
  carryOnToday: "Neem 'n blaaskans as jy wil. Jy kan vandag verder werk.",
  anotherWayToday: "Neem 'n blaaskans as jy wil. Dan probeer ons vandag 'n ander manier.",
  // v4.5: die daaglikse vraag-limiet, en 'n blaaskans ná 'n les voor oefening.
  dailyLimit: "Dis baie leer vir vandag. Mooi so! Kom ons gaan môre verder.",
  restFirst: "Rus 'n bietjie ná die les. Jy kan later oefen.",
  anotherWayOn: (date: string) => `Volgende keer (${date}): 'n ander manier.`,
  notYetDone: "Klaar vir vandag. Dankie dat jy probeer het!",
  extraDone: "Goed geoefen. Mooi so!",
  answered: (n: number) => `Jy het vandag ${n} ${n === 1 ? "vraag" : "vrae"} beantwoord.`,
  practiseMore: "Oefen nog",
  homeTitle: "Jou leerwerk",
  backToTopic: "Terug na die onderwerp",
};
