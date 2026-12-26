/** DRAFT Afrikaans words for the fourth set of "Show me how" lessons (how-to-4-en.ts). */
import type { HowTo4Messages } from "./how-to-4-en";

export const howTo4Af: HowTo4Messages = {
  // ---------- Desimale getalle ----------
  decimals: {
    kinds: ["tiendes", "honderdstes", "duisendstes"],
    wholes: "heles",
    heads: ["td", "d", "h", "t", "E", "T", "H", "D"],
    altRounded: "Elke getal met die maklike getal naby hom.",
    altColumns: (a, op, b) => `${a} ${op} ${b}, komma onder komma. Kolomme klaar: {n}.`,
    altUnits: (kind) => `Die getalle in ${kind} getel.`,
    altLine: (from, to) => `'n Getallelyn van ${from} tot ${to}. Spronge gemaak: {n}.`,
    altTable: (n) => `'n Tabel van plekke met ${n} daarin. Die syfers het {n} plekke geskuif.`,
    altBetween: "Drie somme onder mekaar. Die middelste antwoord pas tussen die ander twee.",
    altParts: (n) => `Die dele van ${n}, elkeen op sy eie reël. Reëls klaar: {n}.`,
    altWhole: "Die som met en sonder die komma.",
    altPart: (b) => `'n Balk in tien gelyke dele. ${b} daarvan is gekleur.`,
    altChain: "Die som sonder kommas, reël vir reël.",
    altShare: (a, k) => `${a} gedeel deur ${k}, een plek op 'n slag. Reëls klaar: {n}.`,
    altRound: (lo, hi) => `'n Getallelyn van ${lo} tot ${hi} in tien klein treë. Treë: {n}.`,
    altCut: (n) => `Die getal ${n}, syfer vir syfer.`,

    sizeFirst: "Vra eers: omtrent hoe groot is die antwoord? Gebruik maklike getalle daar naby.",
    about: (sum) => `${sum}. Omtrent hoe groot is die antwoord?`,
    tenTooBig: "Dit is tien keer te groot. Werk die maklike som weer uit.",
    tenTooSmall: "Dit is tien keer te klein. Werk die maklike som weer uit.",
    near: (sum, right) => `${sum}. Ons antwoord moet dus naby ${right} wees.`,
    under: "Skryf komma onder komma.",
    sameKind:
      "Dan staan tiendes onder tiendes. Ons tel net dieselfde soort bymekaar of trek dit af.",
    fillNought: (from, to) => `${from} is dieselfde as ${to}, so skryf 'n 0 by.`,
    fillNoughts: (from, to) => `${from} is dieselfde as ${to}, so skryf die nulle by.`,
    tapColumns: "Tik op elke kolom, van regs af.",
    carry: "Tien van een soort maak 1 van die volgende soort. Daardie 1 gaan na links.",
    noChange: "Hier kan jy elke kolom op sy eie doen. Begin regs.",
    borrow: "Nie genoeg nie? Breek 1 van links oop. Hier is dit 10 werd.",
    close: (answer, near) => `${answer} is naby ${near}`,
    fits: (answer, near) => `${answer} is naby ${near}. Die komma is dus op die regte plek.`,
    yoursColumns:
      "Werk dit eers met maklike getalle uit. Skryf dan komma onder komma en begin regs.",
    countSmall: (kind) => `'n Ander manier: tel alles in ${kind}. Dan is daar nie 'n komma nie.`,
    tapUnits: (kind) => `Tik om elke getal in ${kind} te verander.`,
    wholeNow: (kind) => `Nou het ons by albei 'n heel aantal ${kind}.`,
    addWhole: (sum) => `Tel hulle soos gewone heelgetalle bymekaar: ${sum}.`,
    backAgain: (unit, kind, n, answer) =>
      `${unit} ${kind} maak 1 hele. So ${n} ${kind} is ${answer}.`,
    yoursUnits:
      "Gee albei getalle ewe veel syfers ná die komma. Tel sonder die komma op. Sit dit dan terug.",
    gap: (from, to) => `'n Ander manier: hoe ver is dit van ${from} tot by ${to}?`,
    tapJump: "Tik om te spring: na 'n heelgetal, oor die heles, dan die laaste stukkie.",
    jumped: (first) => `Eers na ${first}, want van 'n heelgetal af tel 'n mens maklik verder.`,
    addJumps: (sum) => `Al die spronge saam is die antwoord: ${sum}.`,
    yoursGap: "Begin by jou kleiner getal. Spring tot by die groter een. Tel jou spronge bymekaar.",

    places: "Kyk na die plekke. Elke plek is 10 keer soveel werd as die plek regs van hom.",
    tapLeft: "Tik om die syfers na links te skuif.",
    tapRight: "Tik om die syfers na regs te skuif.",
    moveLeft: (places, k) =>
      places === "1"
        ? `Maal ${k}: elke syfer is nou 10 keer soveel werd. Dit skuif dus 1 plek na links.`
        : `Maal ${k} is maal 10, ${places} keer. Elke syfer skuif dus ${places} plekke na links.`,
    moveRight: (places, k) =>
      places === "1"
        ? `Gedeel deur ${k}: elke syfer is nou 10 keer minder werd. Dit skuif dus 1 plek na regs.`
        : `Deel deur ${k} is deel deur 10, ${places} keer. Die syfers skuif dus ${places} plekke na regs.`,
    whichNow: "Die komma het stilgestaan. Watter getal is dit nou?",
    readNow: (answer) =>
      `Die komma het stilgestaan en die syfers het geskuif. Nou staan daar ${answer}.`,
    filled: (answer) => `'n 0 vul elke leë plek langs die komma. Nou staan daar ${answer}.`,
    noughtsBehind: (n) => `'n 0 heel agter verander niks nie. Dit is nog steeds ${n}.`,
    wrongWaySmall: "Dit het kleiner geword. As ons so maal, moet dit groter word.",
    wrongWayBig: "Dit het groter geword. As ons so deel, moet dit kleiner word.",
    onePlaceMore: "Dit het een plek te ver geskuif. Tel die plekke weer.",
    lies: (answer, lo, hi) => `Kontroleer: ${answer} lê tussen ${lo} en ${hi}. Dit pas dus.`,
    yoursLeft: "Jou syfers skuif na links: een plek vir elke 0 ná die 1.",
    yoursRight: "Jou syfers skuif na regs: een plek vir elke 0 ná die 1.",
    breakUp: (n, parts) => `'n Ander manier: breek die getal op. ${n} = ${parts}.`,
    tapParts: "Tik om een deel op 'n slag te doen.",
    eachTimes: (k) => `Ons maal elke deel met ${k}, sodat niks uitgelaat word nie.`,
    eachShared: (k) => `Ons deel elke deel deur ${k}, sodat niks uitgelaat word nie.`,
    together: (sum) => `Sit die dele bymekaar: ${sum}.`,
    yoursPartsTimes: "Breek jou getal in sy dele op. Maal elke deel. Tel hulle dan bymekaar.",
    yoursPartsShare: "Breek jou getal in sy dele op. Deel elke deel. Tel hulle dan bymekaar.",

    without: (n, units, kind, sum) => `${n} is ${units} ${kind}. Maal sonder die komma: ${sum}.`,
    whereComma: (near) => `Die antwoord moet naby ${near} wees. Waar kom die komma?`,
    whereCommaLess: (n) => `Die antwoord moet minder as ${n} wees. Waar kom die komma?`,
    tooFarFrom: (near) => `Dit is nie naby ${near} nie. Probeer die komma op 'n ander plek.`,
    stillKind: (n, kind, answer, near) => `${n} ${kind} is ${answer}. Dit is naby ${near}.`,
    yoursTimes:
      "Gebruik eers maklike getalle. Maal dan sonder die komma. Sit die komma waar die grootte reg is.",
    yoursLessThanOne:
      "Jou eerste getal is minder as 1 hele. Die antwoord is dus minder as die tweede getal.",
    yoursNoComma: "Joune het nie 'n komma nie. Werk dit dus net soos gewone heelgetalle uit.",
    noCommas: (sum) => `Laat die kommas eers weg: ${sum}.`,
    countPlaces: (all, small, smaller) =>
      `Hoekom ${all} syfers ná die komma? Want ${small} maal tiendes gee ${smaller}.`,
    lessThanOne: (b) => `${b} is minder as 1 hele. Ons neem dus net 'n deel.`,
    moreOrLess: (b, a) => `Ons neem ${b} van ${a}. Wat sal die antwoord wees?`,
    more: (n) => `Meer as ${n}`,
    less: (n) => `Minder as ${n}`,
    onlyPart: (b) => `Kyk na die gekleurde deel: ${b} is nie eens 1 hele nie.`,
    lessNow: (a) => `Net 'n deel van ${a}, so die antwoord is minder as ${a}.`,
    moreThan: (a) => `Dit is meer as ${a}. Ons neem net 'n deel daarvan.`,
    muchLess: (b) => `Dit is te min. ${b} is meer as 'n helfte.`,
    goodSize: (answer, a) => `${answer} is minder as ${a}, maar meer as die helfte daarvan.`,
    yoursLessDecimal:
      "Maal eers sonder die kommas. Een getal is minder as 1, so die antwoord is minder as die ander een.",
    makeWhole:
      "'n Ander manier: maak eers albei heelgetalle. Onthou hoeveel keer groter hulle word.",
    tapLines: "Tik om dit reël vir reël te doen.",
    tooBigNow: (a, b, both) => `${a} keer en ${b} keer te groot: saam ${both} keer.`,
    divideBack: (sum) => `Maak die antwoord dus weer soveel keer kleiner: ${sum}.`,
    yoursChain: "Maak jou getalle heel. Maal. Maak dan die antwoord net soveel keer kleiner.",

    easyToShare: (near, k) =>
      `Vra eers: omtrent hoe groot? Vat 'n getal daar naby waarin ${k} presies pas: ${near}.`,
    tapShare: "Tik om een plek op 'n slag te deel.",
    shareLine: (have, kind, k, each, left) =>
      `${have} ${kind} ÷ ${k} = ${each}${left ? `, ${left} oor` : ""}`,
    shareOn: "Wat oorbly, word verruil: 1 van 'n soort is 10 van die volgende soort. Deel weer.",
    shareMore: (from, to) =>
      `${from} is dieselfde as ${to}. Verruil dus wat oorbly en deel verder: 1 is 10 van die volgende soort.`,
    commaAfter: (answer, near) => `Die komma kom ná die heles: ${answer}. Dit is naby ${near}.`,
    yoursShare: "Deel eers die heles en skryf die komma. Verruil wat oorbly, en deel verder.",
    shareWhole: (kind) => `Deel die ${kind} soos heelgetalle. Die antwoord is ook in ${kind}.`,
    backShare: (unit, kind, answer) =>
      `${unit} ${kind} maak 1 hele. So kom die komma terug: ${answer}.`,
    yoursShareMore: "Is daar aan die einde nog iets oor? Skryf 'n 0 ná die komma en deel verder.",
    yoursShareUnits: "Laat die komma weg en deel. Jou antwoord het net soveel syfers ná die komma.",

    half: "halfpad",
    twoEnds: (n, lo, hi) => `Afrond vra: watter punt is nader? ${n} lê tussen ${lo} en ${hi}.`,
    tapSteps: "Tik om met klein treë daarheen te stap.",
    stepsPast: (steps, lo) => `${steps} klein treë verby ${lo}. Halfpad is 5 treë.`,
    whichEnd: (n) => `Watter punt is nader aan ${n}?`,
    lookHalf: "Kyk waar halfpad is. Aan watter kant daarvan staan jy?",
    closer: (n, answer) => `${n} is nader aan ${answer}.`,
    yoursRound: "Tussen watter twee punte lê joune? Presies halfpad? Gaan dan na die hoër punt.",
    nextDigit: (places) =>
      places === "1"
        ? "'n Ander manier: hou 1 syfer ná die komma. Die volgende syfer sê watter punt nader is."
        : `'n Ander manier: hou ${places} syfers ná die komma. Die volgende syfer sê watter punt nader is.`,
    tapCut: "Tik om die getal te sny, en dan om al die syfers te sien.",
    beforeHalf: (d) => `${d} is minder as 5: nog nie halfpad nie. Die syfer voor hom bly dus.`,
    pastHalf: (d) => `${d} is 5 of meer: verby halfpad. Die syfer voor hom word dus 1 meer.`,
    cutOff: (answer) => `Laat weg wat ná die snit kom. Ons kry ${answer}.`,
    yoursDigit: "Sny jou getal ná die syfers wat jy hou. Is die volgende syfer 5 of meer?",
    yoursPasses: "Sny jou getal. Die 9 voor die snit word 10: skryf 0 en gee 1 aan na links.",
  },

  // ---------- 'n Breuk van 'n hoeveelheid ----------
  fractionOf: {
    altBar: (whole, d) => `'n Balk wat ${whole} werd is, vir ${d} gelyke dele. Stappe klaar: {n}.`,
    altDeal: (whole, d) => `${whole} tellers uitgedeel in ${d} groepe. Rondtes klaar: {n}.`,
    altEasy: (whole, d) => `${whole} in ${d} dele verdeel, eers 'n maklike hoeveelheid.`,
    whole: (name, whole) => `Ons soek ${name} van ${whole}. Die hele balk is ${whole}.`,
    tapCut: (d) => `Tik om dit in ${d} gelyke dele te sny.`,
    cut: (d, unit) => `${d} gelyke dele maak die hele. Elke deel is dus ${unit}.`,
    askEach: (whole, d) => `Verdeel ${whole} in ${d} gelyke dele. Hoeveel is in elke deel?`,
    takenAway: (d) => `Dit is ${d} weggeneem. Ons verdeel in ${d} gelyke dele.`,
    sharedByTop: (n, d) => `Dit is in ${n} verdeel. Hoeveel dele het die balk? ${d}.`,
    tooMuch: (d, each, whole) => `Te veel: ${d} dele van ${each} is meer as ${whole}.`,
    each: (sum, one) => `${sum}. Elke deel is ${one} werd.`,
    tapTake: (n) => (n === "1" ? "Tik om 1 deel in te kleur." : `Tik om ${n} dele in te kleur.`),
    take: (n, sum) => `Ons soek ${n} van daardie dele: ${sum}.`,
    takeOne: (one) => `Ons soek net 1 van daardie dele. Dit is dus ${one}.`,
    yours:
      "Die onderste getal sê hoeveel gelyke dele. Verdeel eers. Vat dan soveel dele as die boonste getal.",
    yoursWords:
      "Hoeveel gelyke dele maak jou hele? Verdeel eers. Vat dan die dele wat jy nodig het.",
    deal: (whole, d) => `'n Ander manier: deel ${whole} tellers uit in ${d} groepe, elke keer een.`,
    tapDeal: "Tik om vir elke groep een te gee.",
    dealt: (one, unit) => `Niks is oor nie. Elke groep het ${one}. Een groep is ${unit}.`,
    tapRing: (n) => (n === "1" ? "Tik om 1 groep te vat." : `Tik om ${n} groepe saam te vat.`),
    groups: (n, sum) => `${n} groepe saam: ${sum}.`,
    oneGroup: (one) => `Ons het net 1 groep nodig. Dit is dus ${one}.`,
    yoursDeal: "Teken 'n groep vir elke deel. Deel uit tot niks oor is nie. Tel dan jou groepe.",
    tapEasyTake: (n) => (n === "1" ? "Tik om 1 deel te vat." : `Tik om ${n} dele te vat.`),
    left: (n) => `oor: ${n}`,
    easyFirst: (d) => `'n Ander manier: gee elkeen van die ${d} dele eers 'n maklike hoeveelheid.`,
    tapEasy: "Tik om elke deel iets te gee. Verdeel dan wat oorbly.",
    easyDone: (tens, sum, rest, ones) =>
      `Eers ${tens} elk: ${sum}. Dan bly ${rest} oor. Dit is nog ${ones} vir elkeen.`,
    easyTake: (n, sum) => `Vat nou ${n} dele: ${sum}.`,
    easyOne: (sum) => `Ons het 1 deel nodig: ${sum}.`,
    yoursEasy:
      "Gee elke deel 'n maklike hoeveelheid, soos 10. Verdeel wat oorbly. Vat dan jou dele.",
  },

  // ---------- Dieselfde breuk in kleiner dele ----------
  equivalent: {
    altStrips: (a, k) => `Twee stroke wat ewe lank is. ${a} is gekleur en dan in ${k} gesny.`,
    altCover: (a) => `'n Ronde vorm met ${a} gekleur. Stukke daarop gelê: {n}.`,
    altBeads: (n, d) => `Rye van ${d} krale. In elke ry is ${n} gekleur.`,
    sameLong: (a, dk) =>
      `Die stroke is ewe lank. Ons soek ewe veel as ${a}, maar in ${dk} klein dele.`,
    sameLongWords: (a, kind) =>
      `Die stroke is ewe lank. Ons soek ewe veel as ${a}, maar in ${kind}.`,
    tapCutWords: "Tik om elke deel in twee te sny.",
    cutWords: (dk, kind) => `Nou is daar ${dk} klein dele. Dit is ${kind}.`,
    askWords: (a, kind) => `Hoeveel ${kind} is net so lank as ${a}?`,
    smallNow: "Dit is die groot dele. Elke groot deel is nou twee kleintjies.",
    onlyColoured: "Dit is die hele strook. Stop waar die kleur bo ophou.",
    askCut: (d, dk) => `Die ${d} dele moet ${dk} kleintjies word. In hoeveel sny ons elke deel?`,
    howManyMore: (d) => `So baie kom by in al ${d} dele saam. Hoeveel is nou in een deel?`,
    allOfThem: (d) => `Dit is almal. Verdeel hulle tussen die ${d} groot dele.`,
    cutEach: (sum, k) => `${sum}. Elke deel word dus in ${k} kleintjies gesny.`,
    tapColoured: "Tik op elke gekleurde deel. Tel die kleintjies.",
    countTop: (n, sum) =>
      n === "1" ? `1 groot deel is gekleur: ${sum}.` : `${n} groot dele is gekleur: ${sum}.`,
    same: (equal, k) =>
      `${equal}. Daar is ${k} keer soveel dele, maar die gekleurde lengte bly dieselfde.`,
    sameWords: (equal) => `${equal}. Die dele is kleiner, so ons het meer van hulle nodig.`,
    yoursTop:
      "Hoeveel keer het jou onderste getal gegroei? Die boonste getal moet net soveel keer groei.",
    yoursBottom:
      "Hoeveel keer het jou boonste getal gegroei? Die onderste getal moet net soveel keer groei.",
    yoursWords: "Sny jou dele kleiner tot hulle by die naam pas. Tel dan die gekleurdes.",
    sameColour: (a, nk) => `Albei stroke wys ${a}. Onder het die gekleurde stuk ${nk} klein dele.`,
    askUnder: (n, nk) =>
      n === "1"
        ? `${nk} klein dele lê onder 1 groot deel. Hoeveel keer soveel is dit?`
        : `${nk} klein dele lê onder ${n} grotes. Hoeveel lê onder elke groot deel?`,
    countAgain: "Tel weer die klein dele onder die groot een.",
    under: (sum, k) => `${sum}. Elke groot deel het dus ${k} kleintjies.`,
    tapAll: "Tik op elke groot deel, ook die wittes. Tel die kleintjies.",
    countAll: (d, sum) => `Al ${d} groot dele saam: ${sum} kleintjies.`,
    cover: (a, kind) => `'n Ander manier: bedek ${a} van 'n ronde vorm met ${kind}.`,
    tapCover: (kind) => `Tik om ${kind} een vir een neer te sit.`,
    covered: (nk, a) => `${nk} van hulle bedek ${a}. Niks steek uit nie.`,
    yoursCover: "Dink aan 'n ronde vorm. Hoeveel van die klein stukke bedek jou deel?",
    coloured: "gekleur",
    all: "almal",
    beads: (n, d) => `'n Ander manier: maak 'n patroon. ${n} van elke ${d} krale is gekleur.`,
    tapRowsAll: (dk) => `Tik om rye by te sit, tot daar ${dk} krale is.`,
    tapRowsColoured: (nk) => `Tik om rye by te sit, tot ${nk} krale gekleur is.`,
    untilAll: (k, dk) => `${k} rye maak ${dk} krale. Elke ry het dieselfde patroon.`,
    untilColoured: (k, nk) => `${k} rye het ${nk} gekleurde krale. Elke ry is dieselfde.`,
    beadsSame: (nk, dk, equal) => `${nk} van die ${dk} krale is gekleur. So ${equal}.`,
    yoursBeadsTop:
      "Maak rye soos jou eerste breuk. Stop as die krale by die onderste getal pas. Tel die gekleurdes.",
    yoursBeadsBottom:
      "Maak rye soos jou eerste breuk. Stop as die gekleurdes by die boonste getal pas. Tel almal.",
  },

  // ---------- Watter breuk is groter? ----------
  compare: {
    prompt: (a, b) => `Wat is groter: ${a} of ${b}?`,
    altStrips: (a, b) => `Twee stroke wat ewe lank is, een vir ${a} en een vir ${b}.`,
    altLine: (a, b) => `'n Getallelyn van 0 tot 1, met plekke vir ${a} en ${b}.`,
    altPizzas: (a, b) => `Twee ewe groot pizzas, vir ${a} maats en vir ${b} maats.`,
    half: "halfpad",
    longer: "Watter gekleurde stuk is langer?",
    lookEnd: "Kyk waar die kleur op elke strook ophou.",
    equalParts: (d) => `Albei stroke het ${d} dele. Al die dele is dus ewe groot.`,
    tapColour: "Tik op elke strook om die dele in te kleur.",
    colour: (a, b) => `${a} is hier gekleur, en ${b} in die ander een.`,
    moreParts: (big) => `Die dele is ewe groot. Dus is meer dele ook meer: ${big}.`,
    yoursSame: "Is jou dele ewe groot? Kyk na die onderste getalle. Tel dan die dele.",
    lineSame: (d) => `'n Ander manier: 'n getallelyn. Van 0 tot 1 is daar ${d} gelyke treë.`,
    tapLine: "Tik om albei op die lyn te sit.",
    walked: (a, b) => `Tel die treë van 0 af: ${a} vir die een, en ${b} vir die ander een.`,
    further: (big) => `Verder van 0 af is meer. So ${big} is groter.`,
    yoursLine: "Sit albei joune op een lyn van 0 tot 1. Watter een is verder van 0 af?",
    sameStrips: "Twee stroke, ewe lank. Ons soek 1 deel van elkeen. Hoe groot is daardie deel?",
    tapCut: "Tik op elke strook om dit te sny en 1 deel in te kleur.",
    cutBoth: (a, b) => `Een is in ${a} dele gesny en die ander in ${b}.`,
    moreMeansSmaller: (d) => `${d} dele moet in dieselfde lengte pas. Elkeen is dus klein.`,
    fewerParts: (d, big) => `Net ${d} dele, so elke deel is groter: ${big}.`,
    yoursUnit: "Jy kry 1 deel van elkeen. In hoeveel dele is elke hele gesny?",
    sharePizza: (a, b) => `'n Ander manier: deel 'n pizza tussen ${a} maats, of tussen ${b}.`,
    friends: (n) => `${n} maats`,
    tapPizza: "Tik op elke pizza om dit regverdig te sny.",
    pieces: "Die blou stuk is joune. Die pizzas is ewe groot.",
    fewerFriends: (big) => `Minder maats, so elkeen kry 'n groter stuk: ${big} is groter.`,
    yoursPizza: "Jou onderste getalle is die maats. By hoeveel maats kry jy meer?",
    notEqual: "Die dele is nie ewe groot nie. Ons kan hulle dus nog nie net tel nie.",
    tapCutTop: "Tik om die groot dele kleiner te sny.",
    cutSmall: (k) => `Elke groot deel is nou ${k} kleintjies. Die gekleurde lengte bly dieselfde.`,
    askSmall: (a, d) => `Hoeveel is ${a} nou, in dele van 1/${d}?`,
    smallerParts: "Die dele het kleiner geword. Daar is dus meer van hulle. Tel die gekleurdes.",
    countColoured: "Tel weer die gekleurde klein dele van die boonste strook.",
    nowCount: (a, as) => `${a} is dieselfde as ${as}. Nou is al die dele ewe groot.`,
    sameNow: (more, big) => `Nou kan ons tel: ${more} het meer dele. So ${big} is groter.`,
    yoursRelated: "Maak eers die dele ewe groot: sny die grotes kleiner. Tel dan die dele.",
    halfFirst: "'n Ander manier: vra eers of elkeen meer of minder as 'n helfte is.",
    isHalf: (a) => `${a} is presies 'n helfte.`,
    overHalf: (a) => `${a} is meer as 'n helfte.`,
    underHalf: (a) => `${a} is minder as 'n helfte.`,
    yoursHalf:
      "Is een van joune meer as 'n helfte, en die ander nie? Wat is die helfte van die onderste getal?",
    lineBoth: "'n Ander manier: sit albei op dieselfde getallelyn van 0 tot 1.",
    lineMarks: (a, b) => `Hier is ${a}, bo die lyn. En ${b} is onder die lyn.`,
  },

  // ---------- Vermenigvuldig met breuke ----------
  times: {
    altBars: (k, one) => `${k} balke. In elkeen word ${one} gekleur. Balke klaar: {n}.`,
    altPushed: (all) => `Die gekleurde stukke teenaan mekaar geskuif: ${all}.`,
    altLine: (one) => `'n Getallelyn met spronge van ${one}. Spronge gemaak: {n}.`,
    altGrid: (a, b) => `'n Blok met ${b} gekleur, en dan ${a} van daardie deel.`,
    altStrip: (b) => `'n Balk met ${b} gekleur, in kleiner stukke gesny.`,
    lots: (k, one) => `${k} × ${one} beteken ${one}, ${k} keer. Hier is ${k} balke.`,
    tapColour: (one) => `Tik op elke balk om ${one} in te kleur.`,
    pieces: (sum, piece) => `Tel die stukke: ${sum}. Elke stuk is ${piece}.`,
    askPieces: (t, piece) => `${t} stukke van ${piece}. Hoeveel is dit?`,
    stillThatSize: (piece) => `Die stukke het nie kleiner geword nie. Elkeen is nog ${piece}.`,
    notPlus: (sum, k, n) => `Dit is ${sum}. Ons het ${n} stukke, ${k} keer.`,
    found: (t, piece, all) => `${t} stukke van ${piece} is ${all}. Ons skuif hulle teenaan mekaar.`,
    wholes: (d, all, mixed) => `${d} stukke vul 'n hele balk. So ${all} is ${mixed}.`,
    simpler: (from, to, answer) => `${from} is net soveel as ${to}. Ons skryf dus ${answer}.`,
    yoursWhole: "Hoeveel stukke het jy altesaam? Maak heles. Kan die res eenvoudiger geskryf word?",
    line: (piece) => `'n Ander manier: spring op 'n getallelyn. Elke klein tree is ${piece}.`,
    tapJump: (one) => `Tik om ${one} verder te spring.`,
    jumps: (k, one, t) => `${k} spronge van ${one} is ${t} klein treë.`,
    land: (d, mixed) => `${d} klein treë maak 1 hele. Ons land op ${mixed}.`,
    landUnder: (all) => `Ons is nog nie by 1 hele nie. Ons land op ${all}.`,
    yoursLine: "Teken 'n lyn. Jou onderste getal sê hoeveel klein treë 1 hele maak. Spring nou.",
    partOf: (a, b) => `${a} × ${b} beteken ${a} van ${b}. Hier is ${b} gekleur.`,
    tapRows: (a) =>
      a === "1" ? "Tik om rye te sny. Vat dan 1 ry." : `Tik om rye te sny. Vat dan ${a} rye.`,
    rows: (b, a, first) =>
      `Ons het ${b} gelyke rye gesny en ${a} van die gekleurde deel gevat. Dit is ${first} daarvan.`,
    askWhole: (taken) => `${taken} klein dele is gevat. Hoeveel is in die hele blok?`,
    whiteToo: "Dit is net die gekleurdes. Die wittes hoort ook by die hele.",
    rowsOf: (b, e) => `Daar is ${b} rye met ${e} in elke ry. Dit is nie plus nie.`,
    outOf: (all, taken, done) => `Hele blok: ${all}. Gevat: ${taken}. Dit is dus ${done}.`,
    divideBoth: (done, g, answer) =>
      `Vat elke keer ${g} klein dele saam. Dan is ${done} dieselfde as ${answer}.`,
    yoursPart:
      "Maal die onderstes: al die klein dele. Maal die boonstes: die dele wat jy vat. Eenvoudiger?",
    onePiece: (second, unit, b) =>
      `'n Ander manier: ${second} is gekleur. Sny elke ${unit} in ${b} klein stukke.`,
    tapCut: "Tik om al die dele kleiner te sny.",
    howSmall: (sum, piece) => `${sum} klein stukke vul die hele. Elkeen is dus ${piece}.`,
    tapFrom: (a) =>
      a === "1"
        ? "Tik op elke gekleurde deel. Vat 1 stuk."
        : `Tik op elke gekleurde deel. Vat ${a} stukke.`,
    fromEach: (c, a, sum, done) =>
      c === "1"
        ? `1 deel met ${a} stukke gevat: ${sum}. Dit is ${done}.`
        : `${c} dele met ${a} uit elkeen gevat: ${sum}. Dit is ${done}.`,
    yoursPiece: "Hoe klein word een stuk? En dan: hoeveel van daardie stukke vat jy?",
  },
};
