/**
 * Afrikaans words for the check-up (diagnosis) questions, lessons and screens. Same shape as
 * dx-en.ts (TypeScript checks it).
 *
 * DRAFT: written by Claude Code, NOT yet checked by a fluent Afrikaans maths teacher (open
 * question 22). "Boonste getal / onderste getal" is used for children instead of "teller /
 * noemer"; a teacher should say which the class uses.
 */
import type { DxMessages } from "./dx-en";

type S = string;

export const dxAf: DxMessages = {
  q: {
    whichBigger: "Watter een is groter?",
    whichOrder: "Watter lys gaan van kleinste na grootste?",
    sameAs: (a: S) => `Watter breuk is dieselfde as ${a}?`,
    missingTop: (a: S, d: S) => `Vul die boonste getal in wat ontbreek:\n${a} = ?/${d}`,
    missingBottom: (a: S, n: S) => `Vul die onderste getal in wat ontbreek:\n${a} = ${n}/?`,
    whoAteMore: (p: S, a: S, q: S, b: S) =>
      `${p} het ${a} van 'n pizza geëet. ${q} het ${b} van 'n ewe groot pizza geëet. Wie het meer geëet?`,
    ateSame: "Hulle het ewe veel geëet",
    sameSum: (a: S, op: S, b: S) => `Watter som het dieselfde antwoord as ${a} ${op} ${b}?`,
    sum: (a: S, op: S, b: S) => `${a} ${op} ${b} = ?`,
    juice: (p: S, a: S, b: S) =>
      `${p} het soggens ${a} liter sap gedrink en smiddags ${b} liter. Hoeveel sap is dit altesaam?`,
    cake: (a: S, b: S) =>
      `Daar was ${a} van 'n koek op die tafel. Die gesin het ${b} van die hele koek geëet. Hoeveel van die koek is oor?`,
    planks: (a: S, b: S) =>
      `Een plank is ${a} meter lank. Nog 'n plank is ${b} meter lank. Hoe lank is hulle saam, in meter?`,
    rope: (a: S, b: S) =>
      `'n Tou is ${a} meter lank. ${b} meter word afgesny. Hoeveel meter tou is oor?`,
    howManyParts: (parts: S, a: S) => `Hoeveel ${parts} is daar in ${a}?`,
    fractionOf: (a: S, n: S) => `Wat is ${a} van ${n}?`,
    whichWay: (a: S, n: S) => `Watter manier gee ${a} van ${n}?`,
    spends: (p: S, n: S, a: S) =>
      `${p} het R${n} en spandeer ${a} daarvan. Hoeveel rand spandeer ${p}?`,
    spendsLeft: (p: S, n: S, a: S) =>
      `${p} het R${n} en spandeer ${a} daarvan. Hoeveel rand is oor?`,
    asPercent: (a: S) => `${a} is dieselfde as watter persentasie?`,
    percentOf: (p: S, n: S) => `Wat is ${p}% van ${n}?`,
    discount: (n: S, p: S) =>
      `'n Hemp kos R${n}. Die winkel haal ${p}% van die prys af. Hoeveel rand word afgehaal?`,
    discountPay: (n: S, p: S) =>
      `'n Hemp kos R${n}. Die winkel haal ${p}% van die prys af. Hoeveel rand betaal jy nou?`,
    shaded: "Watter breuk van die strook is ingekleur?",
    claim: (p: S, said: S) => `${p} sê:\n"${said}"\nIs dit reg?`,
    claimBigger: (a: S, b: S) => `${a} is groter as ${b}.`,
    claimSame: (a: S, b: S) => `${a} is dieselfde as ${b}.`,
    claimSum: (a: S, op: S, b: S, c: S) => `${a} ${op} ${b} = ${c}`,
    claimPercent: (a: S, p: S) => `${a} is dieselfde as ${p}%.`,
    yes: "Ja, dis reg",
    no: "Nee, dis nie reg nie",
  },

  step: {
    morePieces: (big: S) =>
      `${big} is groter. Sny 'n heel in meer stukke en elke stuk word kleiner.`,
    morePiecesHint: "Dink aan twee ewe groot stroke. Watter een is in groter stukke gesny?",
    sameBottom: (a: S, a2: S, big: S) =>
      `Maak die onderste getalle dieselfde: ${a} = ${a2}. Vergelyk nou die boonste getalle: ${big} is groter.`,
    sameBottomHint: "Verander een breuk sodat albei dieselfde onderste getal het, en vergelyk dan.",
    order: (list: S) => `Van kleinste na grootste: ${list}.`,
    timesBoth: (a: S, k: S, b: S) =>
      `Maal die boonste EN die onderste getal met dieselfde getal: ${a} = ${b} (albei × ${k}).`,
    timesBothHint: "Met watter getal is die onderste getal gemaal? Doen dieselfde met die boonste.",
    sameAmount: (a: S, b: S) => `${a} en ${b} is ewe veel: ${b} is ${a} in kleiner stukke gesny.`,
    addSameBottom: (a: S, op: S, b: S, a2: S, ans: S) =>
      `Maak eers die onderste getalle dieselfde: ${a} = ${a2}. Dan is ${a2} ${op} ${b} = ${ans}. Die onderste getal bly dieselfde.`,
    addSameBottomHint:
      "Tel net die boonste getalle bymekaar (of trek hulle af) wanneer die onderste getalle dieselfde is.",
    sameBottomAlready: (a: S, op: S, b: S, ans: S) =>
      `Die onderste getalle is klaar dieselfde, so ${a} ${op} ${b} = ${ans}. Die onderste getal bly dieselfde.`,
    mixedAdd: (ans: S) => `Tel die heelgetalle bymekaar, dan die breuke: ${ans}.`,
    mixedAddHint: "Hele by hele, breuke by breuke.",
    mixedTake: (a: S, a2: S, ans: S) =>
      `Die breukdeel is te klein om van af te trek, so ruil een heel vir dele: ${a} = ${a2}. Die antwoord is ${ans}.`,
    mixedTakeHint: "Kan jy die breuk aftrek? Indien nie, breek een heel in dele.",
    countParts: (w: S, d: S, wd: S, n: S, total: S) =>
      `Elke heel het ${d} dele: ${w} × ${d} = ${wd}. Tel die ${n} ekstra dele by: ${total}.`,
    countPartsHint: "Hoeveel dele is in EEN heel? Tel dan al die hele.",
    ofWhole: (n: S, d: S, each: S, k: S, ans: S) =>
      `${n} ÷ ${d} = ${each} in elke deel. ${k} dele: ${k} × ${each} = ${ans}.`,
    ofWholeHint:
      "Deel in gelyke dele met die onderste getal, en neem dan soveel dele as die boonste getal.",
    percent: (a: S, b: S, p: S) => `Persent beteken "uit 100": ${a} = ${b}, dit is ${p}%.`,
    percentHint: "Maak die onderste getal 100.",
    percentOf: (p: S, n: S, ans: S) => `${p}% van ${n} = ${p}/100 van ${n} = ${ans}.`,
    percentOfHint: "Kry eers 1% of 10%, en bou dan op.",
    secondStep: (first: S, ans: S) => `Eers ${first}, dan die antwoord: ${ans}.`,
    shaded: (n: S, d: S) => `${n} van die ${d} gelyke dele is ingekleur: ${n}/${d}.`,
    shadedHint: "Die onderste getal is AL die dele. Die boonste getal is die ingekleurde dele.",
    claimHint: "Dink aan 'n prentjie, of probeer dit met regte goed, voor jy besluit.",
    claimRight: "Ja, dis reg.",
    claimWrong: (why: S) => `Nee. ${why}`,
  },

  ui: {
    checkupTitle: "Toets-jouself",
    checkupIntro:
      "'n Toets-jouself wys wat jy goed ken en wat jy volgende moet oefen. Geen punte en geen sterre nie. Doen net jou bes.",
    notSure: "Ek is nog nie seker nie",
    saved: "Dankie! Op na die volgende een.",
    savedNotSure: "Dis reg so. As jy sê jy is nie seker nie, help dit ons om jou te help.",
    startCheckup: "Begin die toets-jouself",
    continueCheckup: "Gaan aan met die toets-jouself",
    checkupDoneToday: "Klaar vir vandag. Kom môre terug vir die volgende een.",
    checkupFinished: "Klaar! Mooi so!",
    checkupThanks: "Jou grootmens kan sien wat jy volgende moet oefen.",
    nextSteps: "My volgende stappe",
    stepLesson: "Leer dit",
    stepGuided: "Oefen met wenke",
    stepIndependent: "Oefen op my eie",
    stepRetest: "Wys wat jy geleer het",
    stepRetestTomorrow: "Wys wat jy geleer het (môre)",
    hint: "Wenk",
    lessonNext: "Volgende",
    lessonDone: "Ek verstaan dit!",
    lessonOf: (i: number, n: number) => `${i} van ${n}`,
    wholeBox: "heel",
    topBox: "boonste getal",
    bottomBox: "onderste getal",
    typeAFraction: "Vul die boonste en onderste getalle in.",
    fractionHelp: "Boonste getal eerste. Tik ⬇ vir die onderste getal.",
    nextBox: "Volgende blokkie",
    addWhole: "+ heelgetal",
    removeWhole: "Verwyder",
    backToTopic: "Terug",
  },
};
