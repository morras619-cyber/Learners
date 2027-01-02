/**
 * OQ346: the Afrikaans words of the parent's "What Wraggies knows" page, the same parts as
 * page-words.tsx (TypeScript checks it). DRAFT: a first Afrikaans version, not yet checked by a
 * first-language speaker, so the page says so. Kept out of src/i18n/af.ts until that review.
 * The check-up is "toets-jouself", as the child's screens call it (src/i18n/dx-af.ts).
 */
import { RULES } from "@/diagnosis/evidence";
import { BRAIN_RULES } from "@/learning/brain";
import { PARENT_WORDS_AF } from "@/learning/engine/parent-words-af";
import { todayInSA } from "@/lib/calendar";
import type { PageWords } from "./page-words";

const plural = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
const dae = (n: number) => plural(n, "dag", "dae");

export const pageWordsAf: PageWords = {
  title: "Wat Wraggies weet",
  wordingNote:
    "Konsep: 'n eerstetaalspreker moet die Afrikaans op hierdie bladsy nog nagaan. Die feite en getalle is dieselfde as op die Engelse bladsy.",
  languageLabel: "Taal",
  date: (d) => {
    const day = todayInSA(d);
    return `${Number(day.slice(8, 10))} ${PARENT_WORDS_AF.months[Number(day.slice(5, 7)) - 1]}`;
  },

  journey: {
    // The Afrikaans mix-ups begin with "Die verwarring is ..." themselves.
    heading: (episode, what, mixUp) =>
      `${episode > 1 ? `Ons werk weer hieraan (keer ${episode})` : "Ons werk hieraan"}${mixUp ? "." : ":"} ${what}`,
    label: {
      Learning: "Leer",
      Practising: "Oefen",
      Checking: "Toets",
      Waiting: "Wag",
      "Going over it": "Gaan dit weer deur",
      Finished: "Klaar",
      "Stopped early": "Vroeg gestop",
    },
    next: "Volgende:",
    askedTitle: "Help asseblief hiermee",
    tryTogether: "Probeer saam:",
    askedTeacher: "As dit moeilik bly, kan 'n gesprek met die onderwyser help.",
    nothingToDo: "U hoef nou niks te doen nie.",
    timeline: "Wat tot dusver gebeur het",
  },

  level: {
    not_enough_evidence: "Nog nie genoeg bewyse nie",
    getting_it: "Begin dit regkry",
    can_do_alone: "Kan dit alleen doen",
    remembers_it: "Onthou dit",
  },
  sure: {
    not_sure_yet: "Nog nie seker nie",
    fairly_sure: "Redelik seker",
    quite_sure: "Taamlik seker",
  },
  pattern: {
    none: null,
    slips:
      "'n Paar verkeerde antwoorde, maar geen patroon nie: almal maak foutjies, so dit is nie 'n swakheid nie.",
    pattern:
      "'n Patroon oor verskeie dae en soorte vrae: hierdie vaardigheid het nog werk nodig (nie op grond van een antwoord of een dag nie).",
  },

  missing: {
    rightAnswers: (n) =>
      `Nog ${plural(n, "ander vraag", "verskillende vrae")} reg (met of sonder hulp).`,
    daysWithRightAnswers: (n) => `Regte antwoorde op nog ${dae(n)}.`,
    independentAnswers: (n) =>
      `Nog ${plural(n, "antwoord", "antwoorde")} sonder hulp, op vrae wat vir u kind nuut is.`,
    independentDays: (n) => `Antwoorde sonder hulp op nog ${dae(n)}.`,
    kinds: (n) => `Antwoorde op nog ${plural(n, "soort vraag", "soorte vrae")}.`,
    moreRightAlone: (right, of, want) =>
      `Meer reg sonder hulp: nou ${right} van die laaste ${of}, ${want} nodig.`,
    mixUp: "'n Waarskynlike verwarring om eers te oorkom (sien die toets-jouself-verslag).",
    laterCheck: (from) => `'n Kort toets vanaf ${from}, met geen les, wenke of hulp tussenin nie.`,
    laterCheckAgain: (from) =>
      `Die vorige latere toets het nie goed gegaan nie: oefen eers, dan nog 'n toets vanaf ${from}.`,
    transfer:
      "\"Kan dit gebruik\" (die vaardigheid in 'n nuwe soort probleem) kom in 'n latere deel.",
  },
  next: {
    findOut: "Vind uit waar u kind nou is: 'n kort toets-jouself.",
    lookUnderneath:
      "Kyk dieper: toets die vroeëre vaardighede wat hiervoor nodig is, en leer dit dan op 'n ander manier.",
    teach: "Leer dit eers: 'n kort les.",
    practiseAlone: (n) =>
      `Oefen sonder hulp (geen wenke nie), met nuwe vrae, op 'n dag sonder 'n les hieroor, sodat ons kan sien wat ${n} alleen kan doen.`,
    checkNow: "'n Kort toets noudat daar tyd verby is, om te sien of dit gebly het.",
    checkFrom: (from) =>
      `Vir nou niks nuuts nie. 'n Kort toets vanaf ${from} om te sien of dit gebly het.`,
    keepStrong: "Hou dit sterk met nou en dan 'n vraag.",
  },

  skill: {
    did: (n) => `1. Wat ${n} gedoen het`,
    nothingYet: "Nog niks oor hierdie vaardigheid nie.",
    notCounted: "Vrae in lesse waarin ons saam leer, word nie hier getel nie.",
    activity: (a) =>
      `${plural(a.questions, "vraag", "vrae")} beantwoord, op ${dae(a.days)}` +
      (a.lessons > 0 ? `; ${plural(a.lessons, "les", "lesse")} gelees` : "") +
      (a.tries > 0 ? `; ${plural(a.tries, "probeerslag", "probeerslae")} ná hulp` : "") +
      (a.hints > 0 ? `; ${plural(a.hints, "wenk", "wenke")} oopgemaak` : "") +
      (a.shown > 0 ? `; gevra om ${plural(a.shown, "antwoord", "antwoorde")} te sien` : "") +
      ".",
    show: "2. Wat die antwoorde wys",
    onTheirOwn: "Sonder hulp:",
    noneAlone: "nog geen antwoorde op nuwe vrae sonder hulp nie.",
    alone: (right, of, days) =>
      `${right} van ${of} nuwe vrae reg met geen hulp nie, op ${dae(days)}.`,
    withHelp: "Met hulp of direk ná onderrig:",
    helped: (right, of, n) =>
      `${right} van ${of} reg. Dit wys dat ${n} leer; dit tel nie vir "kan dit alleen doen" nie.`,
    say: "3. Wat ons tot dusver kan sê",
    howSure: (sure) => `Hoe seker: ${sure}`,
    laterCheck: (day, right, of) => `Latere toets op ${day}: ${right} van ${of} reg.`,
    stillNeeded: "Nog nodig vir die volgende stap:",
    overTime: "Oor tyd:",
    next: "Volgende:",
  },

  previewDates: "Toetsweergawe: datums is by benadering nadat dae voorgegee is.",
  previewDay: (n) => `Toetsweergawe: maak asof 'n dag vir ${n} verby is`,
  intro: (n, fractionsOnly) => (
    <>
      {fractionsOnly ? "'n Vroeë weergawe, net vir Graad 6-breuke." : "'n Vroeë weergawe."} Ons hou
      drie dinge apart: wat {n} <strong>gedoen</strong> het, wat die antwoorde <strong>wys</strong>,
      en wat ons redelikerwys kan <strong>sê</strong>. Baie oefening is nie dieselfde as om te
      verstaan nie.
    </>
  ),
  onlyFractions: "Dit is vir eers net vir Graad 6-breuke.",
  otherJourneys: "Ander leerreise",
  backToReport: "Terug na die toets-jouself-verslag",

  how: {
    title: "Hoe ons besluit",
    items: (n, level) => [
      <>
        <strong>Sonder hulp</strong> beteken &apos;n eerste probeerslag, met geen wenk, geen
        voorbeeld en geen hulp nie, op &apos;n vraag wat {n} nog nie gesien het nie, en nie direk ná
        onderrig nie: &apos;n les (oopgemaak, al is dit nie klaargemaak nie), oefening met wenke of
        &apos;n begeleide les vroeër daardie dag (of in die laaste{" "}
        {BRAIN_RULES.afterTeaching.withinHours} uur), of hulp vroeër in dieselfde oefening. Alles
        anders is &quot;met hulp&quot;: ons hou dit, want dit wys dat daar geleer word, maar dit tel
        nooit as alleen gedoen nie, en &apos;n regte antwoord direk ná onderrig wys nooit dat
        &apos;n verwarring weg is nie.
      </>,
      <>
        <strong>{level.getting_it}:</strong> {BRAIN_RULES.gettingIt.differentRight} verskillende
        vrae reg (met of sonder hulp) op {BRAIN_RULES.gettingIt.days} verskillende dae.
      </>,
      <>
        <strong>{level.can_do_alone}:</strong> ten minste {RULES.strong.answers} antwoorde sonder
        hulp, op {RULES.strong.days} verskillende dae, uit {RULES.strong.categories} soorte vrae,
        met ten minste {Math.round(RULES.strongAtLeast * 10)} uit elke 10 van die laaste{" "}
        {RULES.recentWindow} reg, en geen waarskynlike verwarring meer oor nie.
      </>,
      <>
        <strong>{level.remembers_it}:</strong> {BRAIN_RULES.remembers.passRight} van die eerste{" "}
        {BRAIN_RULES.remembers.questions} antwoorde reg, ten minste{" "}
        {BRAIN_RULES.remembers.afterDays} dae later, met geen les, wenke of hulp tussenin nie.
        &apos;n Vlak kan weer afgaan as &apos;n latere toets nie goed gaan nie.
      </>,
      <>
        Een verkeerde antwoord, of een slegte dag, word nooit &apos;n swakheid genoem nie. Vir
        &apos;n patroon moet minder as die helfte reg wees oor ten minste{" "}
        {BRAIN_RULES.pattern.answers} antwoorde, op {BRAIN_RULES.pattern.days} dae en{" "}
        {BRAIN_RULES.pattern.kinds} soorte vrae.
      </>,
      <>
        Hierdie is vroeë reëls, nie vaste standaarde nie: ons gaan dit saam met onderwysers na en
        sal dit aanpas. Dit is &apos;n gids vir ouers, nie &apos;n diagnose nie.
      </>,
    ],
  },
};
