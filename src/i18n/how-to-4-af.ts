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
    tapColumns: "Tik op elke kolom, van regs af.",
    carry: "Tien van een soort maak 1 van die volgende soort. Daardie 1 gaan na links.",
    borrow: "Nie genoeg nie? Breek 1 van links oop. Hier is dit 10 werd.",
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
};
