/** Konsep: die Afrikaans by how-to-8-en.ts, in dieselfde vorm. Nog deur geen onderwyser nagegaan nie. */
import type { HowTo8Messages } from "./how-to-8-en";

export const howTo8Af: HowTo8Messages = {
  common: {
    altBlocks: (a, b) => `'n Ry blokke van ${a}. Daaronder 'n ry blokke van ${b}.`,
    start: (a, b) =>
      `Bo lê blokke van ${a}, onder lê blokke van ${b}. Albei rye begin saam. Waar eindig hulle saam?`,
    tapLay: "Tik om die blokke te lê.",
    laid: (a, as, b, bs) =>
      `Die blokke van ${a} eindig by ${as}. Die blokke van ${b} eindig by ${bs}. Dit is die veelvoude.`,
    askMeet: "Waar eindig albei rye die eerste keer saam?",
    tooLate: (n, low) => `By ${n} eindig albei ook, maar by ${low} was hulle al gelyk.`,
    onlyOne: (n, a) => `Net een ry eindig by ${n}. Geen blok van ${a} eindig daar nie.`,
    meet: (n) => `Albei eindig by ${n}. ${n} is dus 'n veelvoud van albei: 'n gemene veelvoud.`,
    lowest: (n, next) =>
      `By ${next} is hulle weer gelyk, en so gaan dit aan. ${n} is die eerste, dus die kleinste: KGV = ${n}.`,
    yoursLcm:
      "Nou joune. Tel in jou groter getal. Waar pas die kleiner een die eerste keer presies?",

    altRibbons: (a, b) => `Twee linte: een is ${a} lank, die ander is ${b} lank.`,
    ribbons: (a, b) =>
      `Twee linte: ${a} cm en ${b} cm. Ons sny albei in stukke wat ewe lank is. Niks mag oorbly nie.`,
    tapCut: (p) => `Tik om stukke van ${p} cm te sny.`,
    cut: (p, x, y) => `Stukke van ${p} pas: ${x} en ${y}. ${p} is dus 'n faktor van albei.`,
    askLongest: "Hoe lank kan die stukke op die meeste wees?",
    longerFits: (n) => `Stukke van ${n} pas in albei, maar 'n langer stuk pas ook.`,
    fitsOne: (n, one, other, rest) => `${n} pas in ${one}. Maar ${other} ÷ ${n} laat ${rest} oor.`,
    longest: (h, x, y) => `Stukke van ${h} pas in albei: ${x} en ${y}. Niks langer pas nie.`,
    highest: (h) =>
      `'n Faktor van albei is 'n gemene faktor. ${h} is die grootste een: GGF = ${h}.`,
    yoursHcf:
      "Nou joune. Probeer faktore van die kleiner getal, grootste eerste. Watter pas in albei?",

    altPrimes: (a, b) => `Die priemfaktore van ${a} en van ${b}, op kaartjies.`,
    apart: (x, y) => `Breek albei getalle op in priemgetalle. ${x}. ${y}.`,
    tapMatch: "Tik om dieselfde priemgetalle onder mekaar te sit.",
    matched: (shared) => `Hulle deel ${shared}. Die ander kaartjies hoort net by een getal.`,
    askLcm: "Watter kaartjies vermenigvuldig ons vir die KGV?",
    sharedTwice:
      "Wat hulle deel, is net een keer nodig. Met albei is die veelvoud nie die kleinste nie.",
    onlyShared: "Dit is net wat hulle deel. Die groter getal pas nie daarin nie.",
    yoursLong:
      "Nou joune. Om in blokke te tel, vat lank met jou getalle. Watter priemgetalle deel hulle?",
    tapAll: "Tik om 'n ring om elke kolom te sit.",
    tapShared: "Tik om 'n ring te sit om wat hulle deel.",
    lcmIs: (all) =>
      `Elke kolom een keer: ${all}. Albei getalle pas daarin, en geen kaartjie is te veel nie.`,
    hcfIs: (all) => `Net die gedeelde kolomme: ${all}. Dit is in albei getalle, en niks meer nie.`,
    yoursPrimesLcm:
      "Nou joune. Breek albei op in priemgetalle. Dieselfde onder mekaar. Elke kolom een keer.",
    yoursPrimesHcf:
      "Nou joune. Breek albei op in priemgetalle. Dieselfde onder mekaar. Net dié wat hulle deel.",
  },

  laws: {
    altPlates: (n) => `'n Boks met ${n} tellers en 'n leë boks.`,
    zeroStart: (n) => `Een boks het ${n} tellers. Die ander boks is leeg: dit is 0.`,
    tapEmpty: "Tik om die leë boks bo die ander een om te keer.",
    zeroDone: "Niks het uit die leë boks gekom nie. Daar het dus niks verander nie.",
    askNow: "Hoeveel tellers is daar nou?",
    notGone:
      "0 sou beteken al die tellers is weg. Ons het niks bygetel nie. Ons het ook niks weggevat nie.",
    notTen: "'n 0 agter die getal maak dit tien keer so groot. Hier tel ons net niks by nie.",
    zeroIs: (sum) => `${sum}. Dit werk vir elke getal: daar kom niks by nie.`,
    yoursZero: "Nou joune. Wat gebeur met jou getal as daar niks bykom nie? Soek daardie keuse.",
    yoursZeroBox: "Nou joune. Wat gebeur met jou getal as daar niks bykom nie?",
    altLine: (n) => `'n Getallelyn rondom ${n}.`,
    lineStart: (n) => `'n Ander manier: 'n getallelyn. Staan op ${n}.`,
    tapJump: "Tik om 0 plekke te spring.",
    lineStay: "Jy het glad nie beweeg nie. Jy staan nog op dieselfde getal.",
    lineIs: (sum) => `${sum}. 'n Sprong van 0 laat jou altyd staan waar jy is.`,

    altOnes: (n) => `${n} borde, vir een teller elk.`,
    onesStart: (n) => `${n} × 1 beteken ${n} borde met 1 teller op elkeen.`,
    tapOne: "Tik om 1 teller op 'n bord te sit.",
    onesDone: "Nou het elke bord sy 1 teller.",
    turnFirst: "'n Ander manier: draai dit om.",
    altGroup: (n) => `1 bord, vir ${n} tellers.`,
    groupStart: (n) => `1 × ${n} beteken 1 bord met ${n} tellers daarop.`,
    tapGroup: "Tik om die bord vol te maak.",
    groupDone: "Die bord is vol, en daar is net daardie 1 bord.",
    askAll: "Hoeveel tellers is daar altesaam?",
    addedOne: "Dit is + 1: een teller meer. Hier vermenigvuldig ons.",
    justOne: "Tel al die tellers, nie net een nie.",
    oneIs: (sum) => `${sum}. As jy 'n getal een keer neem, kry jy daardie getal.`,
    yoursOne: "Nou joune. Jou getal, een keer geneem: hoeveel is dit?",

    altRow: (x) => `Tellers in twee kleure: ${x}.`,
    altDots: (x) => `Kolle in rye: ${x}.`,
    plusStart: (a, b) => `${a} blou tellers en ${b} geles: ${a} + ${b}.`,
    tapTurn: "Tik om dit om te draai.",
    plusTurned: "Niks het bygekom of weggegaan nie. Net die volgorde is anders.",
    timesStart: (a, b) => `${a} rye met ${b} kolle in elkeen: ${a} × ${b}.`,
    timesTurned: "Ons het net die bladsy gedraai. Daar is net soveel kolle.",
    askSame: (x) => `Watter een het dieselfde antwoord as ${x}?`,
    otherSign: (x, n) => `Dit het 'n ander teken: ${x} = ${n}.`,
    turnIs: (x, y, n) => `${x} = ${n} en ${y} = ${n}. Die volgorde mag verander.`,
    yoursTurn: "Nou joune. Soek dieselfde twee getalle met dieselfde teken, net omgedraai.",
    altWalks: (x, y) => `Twee stappies op 'n getallelyn: ${x} en ${y}.`,
    walkStart: (a, b, n) => `'n Ander manier: stap. Eers ${a} treë, dan ${b}. Jy stop by ${n}.`,
    tapWalk: "Tik om dit andersom te stap.",
    walkSame: (b, a, n) =>
      `Eers ${b} treë, dan ${a}. Jy stop weer by ${n}: dieselfde treë, in 'n ander volgorde.`,
    altSums: (x) => `${x}, geskryf as optel.`,
    addStart: (x, sum) => `'n Ander manier: skryf ${x} as optel. ${sum}.`,
    tapSum: "Tik om die ander een te skryf.",
    addSame: (y, sum) => `Nou ${y}: ${sum}. Dieselfde totaal.`,
    notMinus: (x, y, n) => `${x} = ${n}, maar ${y} is nie ${n} nie. Net + en × mag jy omdraai.`,

    altRing: (x) => `Tellers in drie kleure, met 'n ring om die deel in hakies: ${x}.`,
    ringStart: (x) => `${x}. Die ring is die hakies: daardie deel kom eerste.`,
    tapRing: "Tik om die ring te skuif.",
    ringMoved: "Die ring is nou om 'n ander deel. Die tellers is nog dieselfde.",
    altBlocks: (x) => `Blokke met kolle: ${x}.`,
    blockStart: (x, a, b, c) =>
      `${x}. Die ring is een blok: ${a} rye van ${b}. Daar is ${c} blokke.`,
    blockMoved: (a, b, c) =>
      `Nou is die ring een lang ry: ${b} × ${c}. Daar is ${a} rye. Die kolle het nie verander nie.`,
    signChanged: "Een van die tekens het verander. Net die hakies mag skuif.",
    oneGone: (n) => `Waar is die ${n}? Al drie getalle moet bly.`,
    ringIs: (x, y) => `${x} en ${y} het dieselfde antwoord. Kies die maklikste een.`,
    yoursRing:
      "Nou joune. Soek dieselfde drie getalle en dieselfde tekens. Net die hakies mag skuif.",
    altWork: "Twee somme, stap vir stap uitgewerk.",
    workStart: (x) => `'n Ander manier: werk dit uit. ${x}.`,
    tapWork: "Tik om die ander een uit te werk.",
    workSame: (y) => `${y}. Dieselfde, en dié een was makliker.`,

    altSplit: (x) => `Kolle in rye: ${x}.`,
    splitStart: (a, n) => `${a} rye met ${n} kolle in elkeen: ${a} × ${n}.`,
    tapSplit: (t, u) => `Tik om elke ry in ${t} en ${u} te sny.`,
    splitDone: (a, t, u) => `Elke ry is gesny. Nou is daar ${a} rye van ${t} en ${a} rye van ${u}.`,
    onlyOneRow: (u) => `Dit tel die ${u} in net een ry. Elke ry het hulle.`,
    allTimes: "Die twee dele lê langs mekaar: tel hulle bymekaar, moenie hulle vermenigvuldig nie.",
    splitIs: (x, y, sum) => `${x} en ${y}. Saam ${sum}.`,
    yoursSplit:
      "Nou joune. Breek jou groot getal op. Elke deel moet vermenigvuldig word, nie net die eerste nie.",
    altBags: (a) => `${a} sakkies, elkeen met blou en geel albasters.`,
    bags: (a, t, u) =>
      `'n Ander manier: ${a} sakkies. In elke sakkie is ${t} blou albasters en ${u} geles.`,
    tapBags: "Tik om elke kleur te tel.",
    counted: (x, y) => `Blou: ${x}. Geel: ${y}.`,
    forgotIs: (wrong, sum) => `${wrong} vergeet die geles in die ander sakkies. Dus ${sum}.`,
  },

  table: {
    look: "Hier is die tabel. Wat gebeur in die onderste ry?",
    askOut: (x) => `Wat kom uit vir ${x}?`,
    onlyOne: (a) => `Dit is net 1 meer. Elke sprong is ${a}.`,
    tooFar: "Dit is een sprong te veel. Kyk na die boonste ry.",
    tooSoon: (n, x) => `${n} kom uit vir 5. Ons soek ${x}.`,
    noAdd: (part, b) => `Dit is ${part}. Die + ${b} van die reël kort nog.`,
  },

  unit: {
    altBoxes: (big) => `Blokke van 1 ${big}. Die laaste een het tien gelyke dele.`,
    start: (big, per) =>
      `Elke blok is 1 ${big}: dit is ${per}. Die laaste blok is in 10 gelyke dele gesny.`,
    tapFill: "Tik om 'n hele blok vol te maak.",
    whole: (w, big, used, rest) =>
      `${w} ${big} is vol: dit het ${used} gebruik. Nou bly ${rest} oor vir die laaste blok.`,
    askPart: (rest, big) => `Hoeveel van 1 ${big} is ${rest}?`,
    tooMuch: (big) => `Dit is meer as 1 ${big}. Die laaste blok is nie eers vol nie.`,
    tooLittle: (tenth) => `Dit is minder as een deel, en een deel is ${tenth}.`,
    tenths: (tenth, t, dec) => `Een deel is ${tenth}. ${t} van die 10 dele is vol: ${dec}.`,
    tenthsMore: (tenth, t, more, dec) =>
      `Een deel is ${tenth}. ${t} dele is vol, en nog ${more}: ${dec}.`,
    noTenth: (rest, dec) =>
      `${rest} vul nie eers een deel nie. Dus 0 tiendes, en dan die honderdstes: ${dec}.`,
    fullParts: (n, amount) => `Dit is ${n} vol dele: ${amount}.`,
    together: (sum, big) => `${sum}. Die getal is kleiner, want 1 ${big} is 'n groot eenheid.`,
    yours: "Nou joune. Hoeveel heles pas daarin? Hoeveel tiendes vul die res? Geen is 0.",
    altTable: (n) => `'n Plekwaardetabel met ${n}.`,
    table: (per, big, K) =>
      `'n Ander manier: ${per} maak 1 ${big}. Ons deel dus deur ${K}. Skryf die getal in die tabel.`,
    tapMove: "Tik om die syfers te skuif.",
    moved: (K, places) =>
      `As ons deur ${K} deel, word elke syfer minder werd. Almal skuif ${places} na regs.`,
    tapRead: "Tik om die getal te lees.",
    dropZero: "'n 0 heel aan die einde ná die komma voeg niks by nie. Laat dit weg.",
    places: (n) => (n === 1 ? "1 plek" : `${n} plekke`),
    reads: (ans, a, b) => `${ans}. Dit lê tussen ${a} en ${b}: dit pas.`,
    yoursTable:
      "Nou joune. Hoeveel maak een groot eenheid? Deel daardeur: vir elke nul een plek na regs.",
  },
};
