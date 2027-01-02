/** Konsep: die Afrikaans by how-to-8-en.ts, in dieselfde vorm. Nog deur geen onderwyser nagegaan nie. */
import type { HowTo8Messages } from "./how-to-8-en";

export const howTo8Af: HowTo8Messages = {
  common: {
    altBlocks: (a, b) => `'n Ry blokke van ${a}. Daaronder 'n ry blokke van ${b}.`,
    start: (a, b) =>
      `Bo lê blokke van ${a}, onder lê blokke van ${b}. Albei rye begin saam. Waar sal albei saam eindig?`,
    tapLay: "Tik om die blokke neer te sit.",
    laid: (a, as, b, bs) =>
      `Die blokke van ${a} eindig by ${as}. Die blokke van ${b} eindig by ${bs}. Dit is die veelvoude.`,
    askMeet: "Waar eindig albei rye die eerste keer saam?",
    tooLate: (n, low) => `By ${n} eindig albei ook, maar by ${low} was hulle al gelyk.`,
    onlyOne: (n, a) => `Net een ry eindig by ${n}. Geen blok van ${a} eindig daar nie.`,
    meet: (n) => `Albei eindig by ${n}. ${n} is dus 'n veelvoud van albei: 'n gemene veelvoud.`,
    lowest: (n, next) =>
      `By ${next} is hulle weer gelyk, en so gaan dit aan. ${n} is die eerste, dus die kleinste: KGV = ${n}.`,
    lowestSelf: (b, a, n) =>
      `${b} is self 'n veelvoud van ${a}. Die KGV is dus die groter getal: KGV = ${n}.`,
    yoursLcm: "Nou jy. Tel in jou groter getal. Waar pas die kleiner een die eerste keer presies?",

    altRibbons: (a, b) => `Twee linte: een is ${a} lank, die ander is ${b} lank.`,
    ribbons: (a, b) =>
      `Twee linte: ${a} cm en ${b} cm. Ons sny albei in stukke wat ewe lank is. Niks mag oorbly nie.`,
    tapCut: (p) => `Tik om stukke van ${p} cm te sny.`,
    cut: (p, x, y) => `Stukke van ${p} pas: ${x} en ${y}. ${p} is dus 'n faktor van albei.`,
    askLongest: "Hoe lank kan die stukke hoogstens wees?",
    longerFits: (n) => `Stukke van ${n} pas in albei, maar 'n langer stuk pas ook.`,
    fitsOne: (n, one, other, rest) => `${n} pas in ${one}. Maar ${other} ÷ ${n} laat ${rest} oor.`,
    tooLong: (n, one) => `'n Stuk van ${n} is langer as die lint van ${one}.`,
    longest: (h, x, y) => `Stukke van ${h} pas in albei: ${x} en ${y}. Niks langer pas nie.`,
    highest: (h) => `'n Faktor van albei is 'n gemene deler. ${h} is die grootste een: GGD = ${h}.`,
    highestSelf: (a, b, h) =>
      `${a} pas in homself en in ${b}. Die GGD is dus die kleiner getal: GGD = ${h}.`,
    yoursHcf:
      "Nou jy. Probeer faktore van die kleiner getal, grootste eerste. Watter pas in albei?",

    altPrimes: (a, b) => `Die priemfaktore van ${a} en van ${b}, op kaartjies.`,
    apart: (x, y) => `Breek albei getalle op in priemgetalle. ${x}. ${y}.`,
    tapMatch: "Tik om dieselfde priemgetalle onder mekaar te sit.",
    matched: (shared) => `Albei het ${shared}. Die ander kaartjies hoort net by een getal.`,
    askAlso: "Watter een is ook 'n gemene veelvoud, maar nie die kleinste nie?",
    lowestItself: (n) => `${n} is self die kleinste een.`,
    askLcm: "Watter kaartjies vermenigvuldig ons vir die KGV?",
    sharedTwice:
      "Wat albei het, is net een keer nodig. Twee keer gee nie die kleinste veelvoud nie.",
    onlyShared: "Dit is net wat albei het. Die groter getal pas nie daarin nie.",
    yoursLong:
      "Nou jy. Om in blokke te tel, vat lank met jou getalle. Watter priemgetalle het albei?",
    askHcf: "Watter kaartjies vermenigvuldig ons vir die GGD?",
    tooMany: "'n Faktor van albei mag net die kaartjies gebruik wat albei getalle het.",
    shareMore: "Dit is 'n gemene deler, maar albei het nog meer dieselfde kaartjies.",
    lcmIs: (all) =>
      `Elke kolom een keer: ${all}. Albei getalle pas daarin, en geen kaartjie is te veel nie.`,
    hcfIs: (all) =>
      `Net die kolomme wat albei het: ${all}. Dit is in albei getalle, en niks meer nie.`,
    yoursPrimesLcm:
      "Nou jy. Breek albei op in priemgetalle. Dieselfde onder mekaar. Elke kolom een keer.",
    yoursPrimesHcf:
      "Nou jy. Breek albei op in priemgetalle. Dieselfde onder mekaar. Net dié wat albei het.",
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
    yoursZero: "Nou jy. Wat gebeur met jou getal as daar niks bykom nie? Soek daardie keuse.",
    yoursZeroBox: "Nou jy. Wat gebeur met jou getal as daar niks bykom nie?",
    altLine: (n) => `'n Getallelyn rondom ${n}.`,
    lineStart: (n) => `'n Ander manier: 'n getallelyn. Staan op ${n}.`,
    tapJump: "Tik om 0 plekke te spring.",
    askStay: "Ná watter sprong staan jy nog op dieselfde getal?",
    goesTo: (n) => `Daardie sprong bring jou by ${n}.`,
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
    askTurned: "Is dit net soveel tellers as tevore?",
    turnedTip: "Een bord, maar al die tellers is daarop. Tel die tellers, nie die borde nie.",
    turnedMany: "Baie borde, maar net 1 teller op elkeen. Tel die tellers, nie die borde nie.",
    groupDone: "Die bord is vol, en daar is net daardie 1 bord.",
    askAll: "Hoeveel tellers is daar altesaam?",
    addedOne: "Dit is + 1: een teller meer. Hier vermenigvuldig ons.",
    justOne: "Tel al die tellers, nie net een nie.",
    oneIs: (sum) => `${sum}. As jy 'n getal een keer neem, kry jy daardie getal.`,
    yoursOne: "Nou jy. Jou getal, een keer geneem: hoeveel is dit?",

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
    yoursTurn: "Nou jy. Soek dieselfde twee getalle met dieselfde teken, net omgedraai.",
    altWalks: (x, y) => `Twee keer gestap op 'n getallelyn: ${x} en ${y}.`,
    walkStart: (a, b, n) => `'n Ander manier: stap. Eers ${a} treë, dan ${b}. Jy stop by ${n}.`,
    askEnd: "Sal jy by dieselfde getal stop as jy hulle andersom stap?",
    yes: "Ja",
    no: "Nee",
    sameSteps: "Tel die treë: dit is dieselfde treë. Niks kom by nie en niks raak weg nie.",
    tapWalk: "Tik om dit andersom te stap.",
    walkSame: (b, a, n) =>
      `Eers ${b} treë, dan ${a}. Jy stop weer by ${n}: dieselfde treë, in 'n ander volgorde.`,
    askAdding: (k, n) => `Hoe skryf ons ${k} groepe van ${n} as optel?`,
    otherAdding: (k, n) => `Dit is ${k} groepe van ${n}. Hoe groot is een groep nou?`,
    onlyOnce: "Dit tel die twee getalle net een keer bymekaar. × beteken gelyke groepe.",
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
    ringIs: (x, y) => `${x} en ${y} het dieselfde antwoord. Kies die makliker een.`,
    yoursRing: "Nou jy. Soek dieselfde drie getalle en dieselfde tekens. Net die hakies mag skuif.",
    altWork: "Twee somme, stap vir stap uitgewerk.",
    workStart: (x) => `'n Ander manier: werk dit uit. ${x}.`,
    askWhyTotal: "Hoekom bly die totaal dieselfde?",
    onlySign: (plus) => (plus ? "Net plustekens" : "Net maaltekens"),
    bracketsNothing: "Nou geen hakies nie",
    bracketsTip: "Hulle is nog daar, om 'n ander deel. Hulle sê net wat eerste kom.",
    workWhy: (sum, plus) =>
      `${sum}. Met net ${plus ? "plustekens" : "maaltekens"} mag enige paar eerste kom.`,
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
      "Nou jy. Breek jou groot getal op. Elke deel moet vermenigvuldig word, nie net die eerste nie.",
    altBags: (a) => `${a} sakkies, elkeen met blou en geel albasters.`,
    bags: (a, t, u) =>
      `'n Ander manier: ${a} sakkies. In elke sakkie is ${t} blou albasters en ${u} geles.`,
    tapBags: "Tik om elke kleur te tel.",
    askForgot: (x) => `Iemand skryf ${x}. Wat is vergeet?`,
    forgot: "Geles in ander sakkies",
    nothing: "Niks",
    forgotTip: (wrong, right) => `Dit gee ${wrong}, maar in die sakkies is ${right} albasters.`,
    counted: (x, y) => `Blou: ${x}. Geel: ${y}.`,
    forgotIs: (wrong, sum) => `${wrong} vergeet die geles in die ander sakkies. Dus ${sum}.`,
  },

  table: {
    look: "Hier is die tabel. Wat gebeur in die onderste ry?",
    askStep: "Met hoeveel gaan die onderste ry elke keer op?",
    firstOne: "Dit is net die eerste getal. Hoe ver is dit tot by die volgende een?",
    topRow: "Dit is die boonste ry. Kyk na die onderste ry.",
    twoJumps: "Dit is twee spronge. Gaan net tot by die volgende getal.",
    stepIs: (from, to, a) => `Van ${from} tot ${to} is ${a} meer. Is dit elke keer so?`,
    addsOnly: (a) => `Dit tel ${a} by. Die reël is × ${a}.`,
    askRule: "Watter reël pas by 1 en ook by 2?",
    onlyFirst: (sum, out) => `Dit pas by 1. Maar ${sum}, en die tabel sê ${out}.`,
    askFar: (k) => `Daar gaan ${k} meer in as by 4. Hoeveel meer kom uit as by 4?`,
    addNotTimes: (a) => `Elke 1 meer gee ${a} meer. Vermenigvuldig dus, moenie optel nie.`,
    fromStart: (x, k) => `${x} kolomme is te veel. Ons staan al by 4, dus nog ${k}.`,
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
      `${w} ${big} is vol: daarvoor is ${used} gebruik. Nou bly ${rest} oor vir die laaste blok.`,
    askPart: (rest, big) => `Hoeveel van 1 ${big} is ${rest}?`,
    tooMuch: (big) => `Dit is meer as 1 ${big}. Die laaste blok is nie eens vol nie.`,
    tooLittle: (tenth) => `Dit is minder as een deel, en een deel is ${tenth}.`,
    tenths: (tenth, t, dec) => `Een deel is ${tenth}. ${t} van die 10 dele is vol: ${dec}.`,
    tenthsMore: (t, dec, more, hundredths, big, all) =>
      `${t} dele is vol: ${dec}. En ${more} is ${hundredths} ${hundredths === "1" ? "honderdste" : "honderdstes"} van 1 ${big}. Dus ${all}.`,
    noTenth: (rest, hundredths, big, dec) =>
      `${rest} vul nie een hele deel nie: 0 tiendes. Dit is ${hundredths} ${hundredths === "1" ? "honderdste" : "honderdstes"} van 1 ${big}. Dus ${dec}.`,
    fullParts: (n, amount) => `Dit is ${n} vol dele: ${amount}.`,
    together: (sum, big) => `${sum}. Die getal is kleiner, want 1 ${big} is 'n groot eenheid.`,
    yours:
      "Nou jy. Hoeveel heles? Hoeveel tiendes? En honderdstes? Is daar nie een nie? Daardie plek kry 'n nul.",
    altTable: (n) => `'n Plekwaardetabel met ${n}.`,
    table: (per, big, K) =>
      `'n Ander manier: ${per} maak 1 ${big}. Ons deel dus deur ${K}. Skryf die getal in die tabel.`,
    tapMove: "Tik om die syfers te skuif.",
    moved: (K, places) =>
      `As ons deur ${K} deel, word elke syfer minder werd. Almal skuif ${places} na regs.`,
    askMore: (big) => `1 ${big} is 'n groter eenheid. Het ons meer daarvan nodig, of minder?`,
    more: "Meer",
    fewer: "Minder",
    fewerTip: "In 'n groter eenheid pas meer. Jy het dus minder daarvan nodig.",
    worthLess: "Minder. Elke syfer moet dus minder werd word: dit skuif na regs.",
    dropZero: "'n 0 heel aan die einde ná die komma voeg niks by nie. Laat dit weg.",
    places: (n) => (n === 1 ? "1 plek" : `${n} plekke`),
    reads: (ans, a, b) => `${ans}. Dit lê tussen ${a} en ${b}: dit pas.`,
    yoursTable:
      "Nou jy. Hoeveel maak een groot eenheid? Deel daardeur: vir elke nul een plek na regs.",
  },
};
