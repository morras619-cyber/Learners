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
    // ---- Stage 24c: herkontrole-vrae ----
    whichSign: (a: S, b: S) => `Watter teken pas in die blokkie?\n${a} □ ${b}`,
    whichBiggest: "Watter breuk is die grootste?",
    walkedFurther: (p: S, a: S, q: S, b: S) =>
      `${p} het ${a} km skool toe geloop. ${q} het ${b} km skool toe geloop. Wie het verder geloop?`,
    sameDistance: "Hulle het ewe ver geloop",
    notSameAs: (a: S) => `Watter breuk is NIE dieselfde as ${a} nie?`,
    simplest: (a: S) => `Skryf ${a} in sy eenvoudigste vorm.`,
    cakePieces: (p: S, d: S, n: S, q: S, dk: S) =>
      `${p} het 'n koek in ${d} gelyke stukke gesny en ${n} daarvan geëet. ${q} het 'n ewe groot koek in ${dk} gelyke stukke gesny. Hoeveel stukke moet ${q} eet om ewe veel te eet?`,
    missingPart: (a: S, t: S) => `Wat ontbreek?\n${a} + ? = ${t}`,
    moreOrLessOne: (a: S, b: S) => `Is ${a} + ${b} meer as 1, minder as 1, of presies 1?`,
    moreThanOne: "Meer as 1",
    lessThanOne: "Minder as 1",
    exactlyOne: "Presies 1",
    howMuchFurther: (p: S, a: S, q: S, b: S) =>
      `${p} het ${a} km geloop. ${q} het ${b} km geloop. Hoeveel km verder as ${q} het ${p} geloop?`,
    noWhole: (a: S) => `Skryf ${a} as 'n breuk sonder 'n heelgetal.`,
    mixedSameAs: (a: S) => `Watter gemengde getal is dieselfde as ${a}?`,
    whichMore: "Watter een is meer?",
    sameSize: "Hulle is ewe veel",
    ofWhatNumber: (a: S, x: S) => `${a} van 'n getal is ${x}. Wat is die getal?`,
    ofDots: (n: S, d: S, a: S) =>
      `Daar is ${n} kolletjies in ${d} gelyke rye. Wat is ${a} van ${n}?`,
    ofLabel: (a: S, n: S) => `${a} van ${n}`,
    percentLabel: (p: S, n: S) => `${p}% van ${n}`,
    fractionForPercent: (p: S) => `Watter breuk is dieselfde as ${p}%?`,
    percentWhatNumber: (p: S, x: S) => `${p}% van 'n getal is ${x}. Wat is die getal?`,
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
    addSameBottom: (a: S, a2: S, left: S, op: S, right: S, ans: S) =>
      `Maak eers die onderste getalle dieselfde: ${a} = ${a2}. Dan is ${left} ${op} ${right} = ${ans}. Die onderste getal bly dieselfde.`,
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
      `Elke heel het ${d} dele: ${w} × ${d} = ${wd}. Tel die ${n} ekstra ${n === "1" ? "deel" : "dele"} by: ${total}.`,
    countPartsHint: "Hoeveel dele is in EEN heel? Tel dan al die hele.",
    ofWhole: (n: S, d: S, each: S, k: S, ans: S) =>
      k === "1"
        ? `${n} ÷ ${d} = ${each} in elke deel. Een deel is ${ans}.`
        : `${n} ÷ ${d} = ${each} in elke deel. ${k} dele: ${k} × ${each} = ${ans}.`,
    ofWholeHint:
      "Deel in gelyke dele met die onderste getal, en neem dan soveel dele as die boonste getal.",
    percent: (a: S, b: S, p: S) => `Persent beteken "uit 100": ${a} = ${b}, dit is ${p}%.`,
    percentHint: "Maak die onderste getal 100.",
    percentOf: (p: S, n: S, ans: S) => `${p}% van ${n} = ${p}/100 van ${n} = ${ans}.`,
    percentOfHint:
      "Skryf die persentasie eers as 'n breuk (25% = 1/4), en kry dan daardie breuk van die getal.",
    secondStep: (first: S, ans: S) => `Eers ${first.replace(/\.$/, "")}, dan die antwoord: ${ans}.`,
    shaded: (n: S, d: S) => `${n} van die ${d} gelyke dele is ingekleur: ${n}/${d}.`,
    shadedHint: "Die onderste getal is AL die dele. Die boonste getal is die ingekleurde dele.",
    claimHint: "Dink aan 'n prentjie, of probeer dit met regte goed, voor jy besluit.",
    claimRight: "Ja, dis reg.",
    claimWrong: (why: S) => `Nee. ${why}`,
    // ---- Stage 24c ----
    signIs: (a: S, s: S, b: S) => `${a} ${s} ${b}`,
    biggestCommon: (list: S, big: S) =>
      `Maak al die onderste getalle dieselfde: ${list}. Vergelyk nou die boonste getalle: ${big} is die grootste.`,
    simplest: (a: S, k: S, b: S) =>
      `Deel die boonste EN die onderste getal deur ${k}: ${a} = ${b}. Nou deel net 1 die boonste en die onderste getal van ${b}, so ${b} is die eenvoudigste vorm.`,
    simplestHint: "Soek 'n getal wat die boonste en die onderste getal presies deel.",
    cakePieces: (a: S, k: S, b: S) =>
      `Die stukke is ${k} keer kleiner, so eet ${k} keer soveel: ${a} = ${b}.`,
    missingPart: (t: S, a: S, ans: S) =>
      `Trek af om die deel te kry wat ontbreek: ${t} − ${a} = ${ans}.`,
    missingPartHint: "Deel wat ontbreek = die totaal min die deel wat jy ken.",
    compareToOne: (sum: S, answer: S) => `Werk dit uit: ${sum}. ${answer}.`,
    compareToOneHint: "Is elke breuk meer of minder as 'n half?",
    toImproper: (a: S, d: S, wd: S, total: S, ans: S) =>
      `Elke heel het ${d} dele, so die hele gee ${wd} dele. Met die ekstra dele is dit ${total}: ${a} = ${ans}.`,
    toMixed: (a: S, q: S, r: S, ans: S) =>
      `Hoeveel hele pas in? ${q}, met ${r} ${r === "1" ? "deel" : "dele"} oor. So ${a} = ${ans}.`,
    toMixedHint: "Hoeveel keer pas die onderste getal in die boonste getal?",
    compareMixed: (a: S, a2: S, verdict: S) => `${a} = ${a2}. ${verdict}`,
    ofWhatNumber: (a: S, x: S, d: S, one: S, n: S) =>
      `${a} is ${x}, so een deel is ${one}. Al ${d} dele: ${d} × ${one} = ${n}.`,
    ofWhatNumberHint: "Kry eers EEN deel. Hoeveel dele maak dan die heel?",
    ofCompare: (a: S, x: S, b: S, y: S, verdict: S) => `${a} = ${x} en ${b} = ${y}. ${verdict}`,
    percentFraction: (p: S, f100: S, f: S) => `${p}% = ${f100} = ${f}.`,
    percentWhatNumber: (p: S, x: S, n: S) =>
      `${p}% is ${x}. 100% is ${n} (100% is die hele getal).`,
  },

  /** Vir die kind ná 'n verkeerde antwoord wat by 'n algemene verwarring pas (oefen met wenke). */
  mixUp: {
    WHOLE_NUMBER_THINKING:
      "'n Groter onderste getal beteken die heel is in MEER stukke gesny, so elke stuk is KLEINER. 1/8 is minder as 1/4.",
    EQUIV_ADDS_SAME_NUMBER:
      "As jy dieselfde getal by die boonste en onderste getal tel, verander die hoeveelheid. Om ewe veel te hou, maal (of deel) albei met dieselfde getal.",
    EQUIV_CHANGES_ONE_PART:
      "As die stukke kleiner gesny word, is daar ook meer ingekleurde stukke. Verander die boonste EN die onderste getal, met dieselfde getal.",
    ADDS_TOPS_AND_BOTTOMS:
      "Moenie die onderste getalle bymekaartel nie: hulle sê hoe groot die stukke is. Maak die stukke ewe groot, en tel dan net die boonste getalle bymekaar.",
    NO_COMMON_DENOMINATOR:
      "Die stukke is nie ewe groot nie, so hulle kan nog nie bymekaargetel word nie. Maak eers die onderste getalle dieselfde.",
    MIXED_DROPS_WHOLE:
      "Moenie die heelgetalle vergeet nie! Werk die heles en die breuke uit, en sit hulle dan saam.",
    MIXED_SUBTRACTS_BACKWARDS:
      "Jy kan nie die breuke omruil om dit makliker te maak nie. As die boonste breuk te klein is, breek eers een heel op in stukke.",
    MIXED_CONVERSION:
      "Elke heel bestaan ook uit stukke. By kwarte is elke heel 4 kwarte: tel dié, en tel dan die ekstra stukke by.",
    OF_DIVIDES_ONLY:
      "Amper! As jy deur die onderste getal deel, kry jy EEN deel. Maal nou met die boonste getal om al die dele te kry wat jy nodig het.",
    OF_MULTIPLIES_BY_BOTTOM:
      "'n Breuk van 'n hoeveelheid is kleiner as die hoeveelheid. Deel deur die onderste getal, moenie maal nie.",
    OF_SWAPS_NUMBERS:
      "Deel deur die onderste getal (hoeveel dele), en maal dan met die boonste getal (hoeveel dele jy neem).",
    PERCENT_FROM_DIGITS:
      "Persent beteken 'uit 100'. Maak eers die onderste getal 100: 1/4 = 25/100 = 25%.",
    PERCENT_AS_PLAIN_NUMBER:
      "'n Persentasie is 'n deel van die bedrag, nie 'n bedrag in rand nie. 25% van iets is 'n kwart daarvan.",
    PART_TO_PART: "Die onderste getal tel AL die dele, ingekleur en nie ingekleur nie.",
    FRACTION_UPSIDE_DOWN:
      "Die boonste getal is die dele wat jy het; die onderste getal is al die dele. Ruil hulle om.",
    STOPS_AFTER_FIRST_STEP:
      "Goeie begin! Dit was die eerste stap. Lees die vraag weer: waarna vra dit op die ou end?",
    ANSWERS_A_DIFFERENT_QUESTION:
      "Jou som is reg, maar vir 'n ander vraag. Lees weer waarna die vraag vra.",
    WRONG_OPERATION: "Lees die storie weer: word iets meer (plus) of minder (minus)?",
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
    mixUpTitle: "Kyk weer:",
    learnOtherWay: "Leer dit op 'n ander manier",
    backToTopic: "Terug",
    // Stage 24d: why this round (a short note above the steps), and the end of "show what you learnt".
    whyOnceMore: "Amper daar! Oefen nog een keer op jou eie, en wys dan wat jy geleer het.",
    whyAnotherWay: "Kom ons leer dit hierdie keer op 'n ander manier.",
    whyFellBack: "Kom ons oefen hierdie een weer sodat dit sterk bly.",
    whyGoBack: (name: string) => `Eers 'n tree terug. Dit help met: ${name}`,
    retestLearnt: "Jy het dit geleer! Mooi so.",
    retestTitleNotYet: "Mooi probeer!",
    retestNearly: "Amper daar! Nog 'n bietjie oefen en jy het dit.",
    retestAnotherWay: "Nog nie, en dis reg so. Volgende keer leer ons dit op 'n ander manier.",
    retestGoBack: "Nog nie, en dis reg so. Eers oefen ons iets wat help.",
    retestBreak: "Kom ons laat hierdie een eers rus en kom later terug.",
  },
};
