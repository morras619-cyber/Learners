/**
 * OQ346: the Afrikaans words of the parent's teaching-journey boxes, the same parts as
 * PARENT_WORDS_EN in parent-words.ts (TypeScript checks it). Which sentence is used is decided
 * there, once, for both languages.
 *
 * DRAFT: a first Afrikaans version, NOT yet checked by a first-language speaker. Kept out of
 * src/i18n/af.ts on purpose until that language review. Words already in use are kept: "wenk"
 * (hint), "verwarring" (mix-up), "latere toets" (later check), "gevat" (clicked), "u" for the
 * parent. The rules of parent-words.ts hold here too: no "sukkel", "swak", "bemeester",
 * "vergeet", "misluk", no percentages, and "ons weet nog nie" when the evidence is thin.
 */
import type { ParentWords } from "./parent-words";

export const PARENT_WORDS_AF: ParentWords = {
  months: ["Jan", "Feb", "Mrt", "Apr", "Mei", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Des"],
  check: {
    later: "latere toets",
    oneWeek: "toets ná een week",
    threeWeeks: "toets ná drie weke",
  },

  referral: {
    followsExample: (n) =>
      `${n} kan 'n uitgewerkte voorbeeld volg, maar kan nog nie 'n nuwe vraag sonder hulp doen nie.`,
    notWithHints: (n) =>
      `Ná baie sessies kan ${n} dit nog nie regkry nie, selfs nie met wenke nie.`,
    noProgress: (n) =>
      `Ná baie sessies vorder ${n} nog nie met die vrae wat sonder hulp gedoen word nie.`,
    twoLaterChecks: (n) =>
      `${n} kon dit nou al twee keer by 'n latere toets nog nie sonder hulp doen nie. Gereelde hersiening saam met u of die onderwyser kan help.`,
    abThenStepBack: (n) =>
      `Ons het dit op twee verskillende maniere verduidelik en na 'n vroeëre stap teruggegaan, en ${n} kan dit nog nie sonder hulp doen nie. Ons wag eers hier, eerder as om dieselfde lesse te herhaal. 'n Gesprek met die onderwyser, of om dit saam te doen, kan help.`,
    stepBackThenAb: (n) =>
      `Ons het na 'n vroeëre stap teruggegaan en dit op twee verskillende maniere verduidelik, en ${n} kan dit nog nie sonder hulp doen nie. Ons wag eers hier, eerder as om dieselfde lesse te herhaal. 'n Gesprek met die onderwyser, of om dit saam te doen, kan help.`,
    ab: (n) =>
      `Ons het dit op twee verskillende maniere verduidelik, en ${n} kan dit nog nie sonder hulp doen nie. Ons wag eers hier, eerder as om dieselfde lesse te herhaal. 'n Gesprek met die onderwyser, of om dit saam te doen, kan help.`,
    stillAfterRevision: (n) =>
      `Selfs nadat ons dit met ekstra hulp weer deurgegaan het, kan ${n} dit by 'n latere toets nog nie sonder hulp doen nie. Gereelde hersiening saam met u of die onderwyser kan help.`,
    other: (n) => `Wraggies alleen kan ${n} nog nie genoeg hiermee help nie.`,
  },

  decision: {
    explanationWorked: (n) =>
      `Ná die les het ${n} die volgende paar vrae sonder hulp reg beantwoord. Dit is 'n goeie begin; ons kyk oor 'n paar dae weer.`,
    bHelped: (n) =>
      `Ná die tweede verduideliking het ${n} meer van die volgende vrae reg beantwoord.`,
    bNotShown: (n) =>
      `${n} het verbeter. Ons kan nie sê watter verduideliking die verskil gemaak het nie.`,
    alone: (n, right, of, days) =>
      `${n} het dit sonder hulp gedoen: ${right} uit ${of} nuwe vrae reg, op ${days} ${days === 1 ? "dag" : "dae"}, ook 'n woordsom.`,
    remembered: (n, check) =>
      `By die ${check}, nadat dit 'n ruk nie geoefen is nie, kon ${n} dit nog steeds sonder hulp doen.`,
    aloneWhilePractising: (n, check) =>
      `By die ${check} het ${n} dit sonder hulp gedoen. ${n} het ook in die dae daarvoor geoefen. Dit wys dus dat dit met oefening nog daar is, maar nog nie dat dit sonder oefening bly nie.`,
    forgotten: (n, check) =>
      `By die ${check}, ná 'n tyd sonder oefening, kon ${n} dit nog nie sonder hulp doen nie. Dit is normaal; ons sal dit weer leer.`,
    notShownWhilePractising: (n, check) =>
      `By die ${check} kon ${n} dit nog nie sonder hulp doen nie, al het ${n} geoefen. Dit kan gebeur wanneer daar nog hulp by die oefening is. Ons oefen dit nog 'n bietjie, en toets dan weer sonder hulp voordat ons besluit wat volgende kom.`,
    notShownPractisedElsewhere: (n, check) =>
      `By die ${check} kon ${n} dit nog nie sonder hulp doen nie, al het ${n} geoefen.`,
    practiseAgain: (n) =>
      `${n} doen dit steeds die beste met 'n bietjie hulp. Ons oefen dit met al hoe minder hulp, en toets dan weer sonder hulp.`,
    revisionPractice: (n) =>
      `${n} kon dit nog nie alleen by die toets doen nie, dus oefen ons dit weer, en toets dan weer sonder hulp.`,
    revisionLesson: (n) =>
      `${n} kon dit nog nie alleen by die toets doen nie, dus gaan ons dit weer deur met 'n kort les en oefening, en toets dan weer sonder hulp.`,
    retaughtMixUp: () =>
      "Dieselfde verwarring het teruggekom, dus leer ons dit weer en begin by die verduideliking wat voorheen gehelp het.",
    retaught: () => "Ons leer dit weer en begin by die verduideliking wat voorheen gehelp het.",
    lateCheckPassed: (n) =>
      `${n} het dit sonder hulp gedoen by 'n latere toets wat laat gedoen is. Omdat dit laat was, weet ons nog nie of ${n} dit met verloop van tyd onthou nie.`,
    lateCheckFailed: () =>
      "'n Latere toets, wat laat gedoen is, het nog nie goed gegaan nie. Ons leer dit weer.",
    notYetConfirmed: (n) =>
      `${n} verbeter nog. Ons weet nog nie of ${n} dit sonder hulp kan doen nie, dus gaan die oefening aan.`,
    notEnoughRecent: () =>
      "Daar was nie genoeg onlangse oefening om iets hieroor te sê nie. Ons weet nog nie.",
    copying: (n) =>
      `${n} volg die uitgewerkte voorbeeld noukeurig, maar kan nog nie nuwe vrae daarsonder doen nie.`,
    switchedUnsure: (n) =>
      `${n} was ná die eerste verduideliking nog nie seker nie, en dit is heeltemal normaal. Ons weet nog nie of dit gehelp het nie; volgende keer verduidelik ons dit ook op 'n ander manier.`,
    switchedConfused: (n) =>
      `Die eerste verduideliking het nie vir ${n} gewerk nie. Ons het dus nie vir meer oefening gewag nie, maar dit dadelik op 'n ander manier verduidelik.`,
    switchedMixUpBack: () =>
      "Dieselfde verwarring het teruggekom, dus verduidelik ons dit nou op 'n ander manier.",
    switched: () =>
      "Die eerste verduideliking het nie genoeg gehelp nie, dus leer ons dit op 'n ander manier.",
    steppedBack: (n) =>
      `Dit het gelyk of ${n} 'n vroeëre stap ook moeilik vind, dus het ons teruggegaan om dit eers te oefen.`,
    stepBackNotNeeded: () =>
      "Ons het 'n vroeëre stap nagegaan, en dit lyk nie of dit die rede is hoekom dit moeilik is nie. Ons werk dus verder aan hierdie vaardigheid.",
    readyToResume: (n) =>
      `Nadat ons na die vroeëre stap teruggegaan het, was ${n} gereed om met hierdie vaardigheid aan te gaan. Dit beteken nog nie dat die vroeëre stap ten volle geleer is nie; ons hou dop hoe dit gaan.`,
    transferNotAvailable: (n) =>
      `Ons het nog nie vrae van 'n nuwe soort hiervoor nie, dus kan ons nog nie sê of ${n} dit in 'n nuwe situasie kan gebruik nie.`,
    transferShown: (n) =>
      `${n} het dit ook sonder hulp gebruik by vrae van 'n nuwe soort, in 'n nuwe situasie.`,
    transferNotEnough: (n) =>
      `Ons het vir ${n} vrae van 'n nuwe soort gegee, maar te min daarvan was regtig nuut vir ${n} om al iets te kan sê. Ons weet nog nie of ${n} dit in 'n nuwe situasie kan gebruik nie.`,
    transferNotShown: (n) =>
      `By vrae van 'n nuwe soort, in 'n nuwe situasie, kon ${n} dit nog nie sonder hulp gebruik nie. Dit is 'n moeiliker stap; dit verander niks aan wat ${n} reeds kan doen nie.`,
    unknown: (n) =>
      `Wraggies het hier 'n stap in ${n} se leerwerk aangeteken. Ons kan dit nog nie in hierdie verslag beskryf nie.`,
  },

  skillGapFocus: (skill) => `Oefen ${skill}; die presiese oorsaak is nog nie bekend nie.`,

  journey: {
    closed: {
      status: (n) =>
        `Ons het die vrae hiervoor bygewerk, dus het hierdie rondte gestop voordat ons iets kon sê. Niks wat ${n} gedoen het, is verlore nie.`,
      next: (n) => `${n} begin weer met die nuwe vrae, van die eerste les af.`,
    },
    learning: {
      status: (n) =>
        `${n} leer dit nou: 'n kort les, dan 'n paar vrae om alleen te probeer. As een manier nie help nie, probeer ons 'n ander een.`,
      next: "Nog vrae oor die volgende paar dae, om te sien wat geleer is.",
    },
    practising: {
      status: (n) => `${n} oefen dit met hulp, elke keer 'n bietjie minder hulp.`,
      next: "Wanneer die hulp nie meer nodig is nie, 'n paar nuwe vrae sonder hulp.",
    },
    checking: {
      status: (n) =>
        `${n} beantwoord nuwe vrae sonder hulp, sodat ons kan sien wat ${n} alleen kan doen.`,
      next: "As dit oor 'n paar dae goed gaan, sê ons dit hier. Indien nie, eers nog oefening.",
    },
    waiting: {
      status: (n) => `${n} het dit sonder hulp gewys. Nou wag ons om te sien of dit bly.`,
      doubted: (n) =>
        `${n} het dit sonder hulp gewys, maar nie elke antwoord was reg nie. Dit is dus nog nie seker nie.`,
      nextFrom: (due) => `'n Kort toets vanaf ${due}, sonder wenke.`,
      nextNow: "Dit is nou tyd vir 'n kort toets, sonder wenke.",
    },
    revising: {
      status: (n) => `Ons gaan dit weer saam met ${n} deur.`,
      next: "Dan 'n paar nuwe vrae sonder hulp.",
    },
    closedAtRequest: {
      status: (n) =>
        `Ons laat hierdie deel eers rus: 'n grootmens is gevra om met hierdie vaardigheid te help (sien die ander nota daaroor). Niks wat ${n} hier gedoen het, is verlore nie.`,
      next: "Vir nou geen nuwe lesse oor hierdie deel nie.",
    },
    finished: {
      pausedAfterAb: "Ons laat dit eers rus, eerder as om dieselfde lesse te herhaal.",
      asked: "Wraggies het vir nou gedoen wat dit hiermee kan.",
      remembered: (n) => `${n} kan dit sonder hulp doen, en dit was by die latere toetse nog daar.`,
      aloneWhilePractising: (n) =>
        `${n} kan dit sonder hulp doen terwyl ${n} dit oefen. Ons weet nog nie of dit sonder oefening bly nie.`,
      lateCheckPassed: (n) =>
        `${n} het dit by 'n laat toets sonder hulp gedoen. Ons weet nog nie of dit bly nie.`,
      doubted: (n) =>
        `${n} het dit sonder hulp gedoen, maar 'n latere antwoord was nie reg nie. Dit is dus nie meer seker nie.`,
      nextDoubted: "As dit moeilik bly, begin ons weer by wat gehelp het.",
      notEnoughRecent: "Ons weet nog nie: daar was nie genoeg onlangse oefening om te kan sê nie.",
      notYetConfirmed: (n) =>
        `${n} verbeter, maar ons weet nog nie of ${n} dit sonder hulp kan doen nie.`,
      ended: "Ons het klaar hieraan gewerk.",
      nextAsked: "Sien hieronder hoe u kan help.",
      nextNotYet: "Nog oefening sal help; ons begin weer by wat gehelp het.",
      nextSkillGap:
        "Vir nou niks meer nie. As dit weer moeilik raak, begin ons weer by wat gehelp het.",
      nextMixUp:
        "Vir nou niks meer nie. As die verwarring weer wys, begin ons weer by wat gehelp het.",
    },
  },

  practiceNone: "Nog geen vrae in hierdie leerreis beantwoord nie.",
  practice: (days, from, last) =>
    `Op ${days} ${days === 1 ? "dag" : "dae"} hieraan gewerk sedert ${from}; laas op ${last}.`,
  seenElsewhere: (on, n) =>
    `${on}: hierdie verwarring het ook gewys terwyl ${n} aan 'n ander verwarring gewerk het. Ons het dit aangeteken, maar dit verander niks hier nie.`,

  headsUp: {
    withHelp: {
      title: "Dit gaan beter, met hulp",
      text: (n, thing) =>
        `${n} se werk aan ${thing} gaan beter met 'n wenk, 'n voorbeeld of 'n nuwe verduideliking. Dit is ware vordering.`,
      doing: (n) =>
        `Volgende vra Wraggies 'n paar vrae sonder hulp, om te sien of ${n} dit nou alleen kan doen.`,
      after: (n) =>
        `Hierdie nota verdwyn sodra dit in twee sessies goed gaan met vrae sonder hulp, of sodra Wraggies sien dat ${n} dit alleen kan doen.`,
    },
    gentle: {
      title: "Net om u te laat weet",
      text: (n, thing) =>
        `${n} het al 'n paar keer op verskillende dae aan ${thing} gewerk, en dit is nog nie duidelik nie. Dit is 'n normale deel van leer.`,
      doingAnotherWay:
        "Wraggies verduidelik dit nou op 'n ander manier, met nuwe prente, en hou dop hoe die volgende vrae gaan.",
      doingAgain:
        "Wraggies gaan dit weer in klein stappe deur, en hou dop hoe die volgende vrae gaan.",
      optional: (n) => `As u wil, vra vir ${n} om u die prente van die nuwe verduideliking te wys.`,
      after: "Ons werk hierdie nota by soos die volgende sessies verloop.",
    },
  },
};
