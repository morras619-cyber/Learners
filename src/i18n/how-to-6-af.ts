/** DRAFT Afrikaans words for the sixth set of "how to" lessons. AI-written and AI-checked only. */
import type { HowTo6Messages } from "./how-to-6-en";

export const howTo6Af: HowTo6Messages = {
  one: ["eenheid", "tien", "honderd", "duisend", "tienduisend", "honderdduisend"],

  trade: {
    alt: (x, op, y) => `'n Plekwaardetabel met tellers vir ${x} ${op} ${y}.`,
    addStart: (x, y) => `Hier is ${x} en ${y}. 'n Teller is werd wat sy kolom sê.`,
    takeStart: (x, y) =>
      `Hier is ${x}. Ons neem ${y} weg, een plek op 'n slag. Begin by die eenhede.`,
    askStay: (sum, places) => `${sum} ${places}. Watter syfer skryf ons hier?`,
    allStay: (one, next) =>
      `Hier is plek vir net een syfer. Tien van hulle is 1 ${next} werd, nie 1 ${one} nie.`,
    carryStays: (next) => `Daardie 1 is die nuwe ${next}. Dit gaan na die volgende kolom.`,
    stay: (digit, places, next) =>
      `Net ${digit} bly hier. Die ander 10 ${places} is 1 ${next} werd.`,
    tapSwap: (places, next) => `Tik om 10 ${places} vir 1 ${next} te ruil.`,
    tapAdd: (places) => `Tik om die ${places} saam te tel.`,
    swapped: (places, next, digit, place) =>
      `10 ${places} het 1 ${next} geword. Skryf ${digit} onder die ${place}.`,
    added: (place, sum, digit) => `${place}: ${sum}. Skryf ${digit}.`,
    addedSwap: (place, sum, next, digit) =>
      `${place}: ${sum}. Ruil 10 vir 1 ${next}. Skryf ${digit}.`,
    withNew: (place, sum, digit) => `${place}, met die nuwe een by: ${sum}. Skryf ${digit}.`,
    withNewSwap: (place, sum, next, digit) =>
      `${place}, met die nuwe een by: ${sum}. Ruil 10 vir 1 ${next}. Skryf ${digit}.`,
    askEnough: (place, need) => `${place}: ons moet ${need} wegneem. Is daar genoeg?`,
    yes: "Ja",
    no: "Nee",
    count: (places, have) =>
      `Tel die ${places} in die prent. Daar is ${have === "0" ? "niks nie" : `net ${have}`}.`,
    notEnough: (have, need, next) =>
      `${have} is minder as ${need}. Ons maak dus eers 1 ${next} los.`,
    askSwap: (place, sum) => `${place}: ${sum}. Moet ons hier ruil?`,
    onlyTen: (sum) => `Ons ruil net as daar 10 of meer is. Hier is ${sum}.`,
    seeEnough: (places, have) => `Tel die ${places} in die prent: ${have}.`,
    askTen: (sum, places) => `${sum} ${places}. Is dit genoeg vir 'n nuwe tien?`,
    tenNeeds: (sum) => `'n Tien het 10 nodig. Hier is ${sum}.`,
    askLand: (sum) => `Waar land ons? ${sum}`,
    wrongWay: "Dit is die verkeerde kant toe. Kyk na die lyn: word die getalle meer of minder?",
    place: (n, d, places) => `${n} is ${d} ${places}. Kyk weer na daardie plek.`,
    tapOpen: (next) => `Tik om 1 ${next} los te maak. Neem dan weg.`,
    tapTake: (need, places) => `Tik om ${need} ${places} weg te neem.`,
    opened: (next, places, sum) => `1 ${next} het 10 ${places} geword. Nou ${sum}.`,
    openedZero: (nexts, far, next, places, sum) =>
      `Geen ${nexts} nie? Maak 1 ${far} los: 10 ${nexts}. Maak dan 1 ${next} los: 10 ${places}. ${sum}.`,
    openedFar: (far, sum) =>
      `Daar is nulle tussenin. Maak 1 ${far} los, en gaan plek vir plek aan. ${sum}.`,
    took: (place, sum) => `${place}: ${sum}.`,
    nothing: (place, digit) => `${place}: niks om weg te neem nie. ${digit} bly.`,
    so: (sum) => `Dus is ${sum}.`,
    yoursAdd:
      "Nou jy. Begin by die eenhede. Tien of meer in een plek? Ruil 10 vir 1 in die volgende plek.",
    yoursTake:
      "Nou jy. Begin by die eenhede. Te min? Maak 1 van die volgende plek los. Is dit 'n 0? Gaan een plek verder.",
    yoursPlain:
      "Nou jy. Skryf eenhede onder eenhede. Werk van die eenhede af na links, een plek op 'n slag.",
  },

  story: {
    times: (a, b, sum) => `${a} gelyke groepe van ${b}. Dit is ${sum}.`,
    share: (n, k, who, sum) => `${n} gelykop tussen ${k} ${who} gedeel. Dit is ${sum}.`,
    yours: "Jou storie: watter som is dit? Skryf dit neer. Werk dan in maklike dele.",
  },

  multiply: {
    altGrid: (a, b) => `'n Blok vir ${a} × ${b}, in kleiner blokke gesny.`,
    split: (a, as, b) =>
      `${a} is ${as}. Nou word ${a} × ${b} klein, maklike somme. Elkeen kry 'n blok.`,
    splitBoth: (as, bs) =>
      `Breek albei getalle op: ${as} en ${bs}. Elke blok is 'n maklike maalsom.`,
    zeros: (small) => `Eers ${small}. Tel dan al die nulle in die som. Skryf hulle agteraan.`,
    noPlus: "Dit is plus. 'n Blok vra maal: soveel rye van dieselfde grootte.",
    first: (small, zeros, sum) =>
      `${small}, en nog ${zeros === 1 ? "1 nul" : `${zeros} nulle`}. Dus is ${sum}.`,
    tapBlocks: "Tik op elke oop blok om dit te vul.",
    other: (sum) => `Die ander blok: ${sum}.`,
    others: "Elke deel van die een getal maal elke deel van die ander. Geen blok mag oop bly nie.",
    tapRows: "Tik om elke ry op te tel.",
    rows: (n) => `Tel elke ry op. Dan is net ${n} getalle oor.`,
    tapTotal: "Tik om hulle op te tel.",
    total: (sum, whole) => `Tel hulle op: ${sum}. Dus is ${whole}.`,
    yours: "Breek jou getalle in maklike dele op. Hoeveel blokke kry jy? Vul almal in. Tel dan op.",

    altTens: (rows, tens) => `${rows} rye met ${tens} tiene in elke ry.`,
    tens: (a, t) => `${a} is ${t} tiene. Hier is een ry van ${a}.`,
    tapRow: "Tik om nog 'n ry neer te sit.",
    tensRows: (sum) => `Tel nou in tiene: ${sum} tiene.`,
    askTens: (n) => `${n} tiene. Hoeveel is dit?`,
    onlyTens: (n) => `${n} is hoeveel tiene daar is. Elkeen is 10 werd.`,
    tooMuch: "Dan sou dit honderde wees. Ons het tiene.",
    tensAre: (n, all) => `${n} tiene is ${all}.`,
    so: (sum) => `Dus is ${sum}.`,
    tensTens: (b, n, sum) => `${b} is ${n} × 10. Dus eers ${sum}, en dan 10 keer soveel.`,
    tensMore: (last, whole) => `Nou 10 keer soveel: ${last}. Dus ${whole}.`,
    tensTable: (table, sum) => `Nog 'n manier: ${table}. Dus ${sum}, en dit moet nog × 10.`,
    yoursTensTens: "Nou jy. Gebruik eers jou tafel. Hoeveel keer moet dit daarna nog × 10?",
    yoursTens:
      "Hoeveel tiene is in jou getal? Gebruik die maaltafel daarmee. Sê dit dan weer as tiene.",

    altDouble: (a) => `'n Lys maalsomme met ${a}, elkeen uit 'n makliker een gemaak.`,
    double: (a) => `'n Ander manier: maak 'n lys vir ${a}. Verdubbel is maklik.`,
    tapDouble: "Tik vir die volgende reël.",
    lines: (half, tens) =>
      `Twee keer soveel is dubbel.${tens ? " 10 keer is ook maklik." : ""}${half ? " 5 keer is die helfte daarvan." : ""}`,
    pick: (b, parts) => `${b} is ${parts}. Ons het dus net daardie reëls nodig.`,
    askPick: (b) => `Watter van hierdie reëls maak saam ${b}?`,
    together: (b, wrong) => `Daardie reëls maak ${wrong}, nie ${b} nie.`,
    askLast: (known, next) => `${known}. Hoeveel is ${next}?`,
    doubleAll: "Verdubbel is die hele reël twee keer, nie net een groep meer nie.",
    halfOfTen: "5 is die helfte van 10. Vat dus die helfte van daardie reël, nie dubbel nie.",
    lastLine: (sum) => `Die laaste reël is dus ${sum}.`,
    askWorth: (d, b) => `Hoeveel is die ${d} in ${b} werd?`,
    looksOnly: (d) => `Kyk na die plek waar die ${d} staan. Dit is meer as ${d} werd.`,
    tooBig: (d) => `Kyk na die plek waar die ${d} staan. Dit is te veel.`,
    askWrite: (sum) => `${sum}. Watter syfer skryf ons onder die eenhede?`,
    oneDigit: "Net een syfer pas in 'n kolom. Die tiene gaan bo die volgende syfer.",
    thoseTens: "Dit is die tiene. Hulle gaan bo die volgende syfer.",
    pickOne: (b) => `Die reël vir ${b} staan klaar in die lys.`,
    tapPick: "Tik op die reëls wat ons nodig het.",
    yoursDouble:
      "Maak 'n lys vir jou eerste getal: 1 ×, 2 ×, 4 ×, 10 ×. Watter reëls maak jou tweede getal?",

    altColumns: (a, b) => `${a} × ${b}, in kolomme geskryf.`,
    under: (b) => `'n Ander manier: in kolomme. Maal met een syfer van ${b} op 'n slag.`,
    tapDigits: "Tik om syfer vir syfer te maal.",
    firstRow: (d, sum) =>
      `Eers met die ${d} eenhede: ${sum}. Tien of meer? Hou die tiene bo die volgende syfer.`,
    firstRowPlain: (d, sum) => `Eers met die ${d} eenhede, van regs na links: ${sum}.`,
    tapNext: "Tik vir die volgende ry.",
    tensRow: (d, worth, sum) =>
      `Die ${d} is ${worth} werd. Eers kom 'n 0, vir × 10. Dan × ${d}: ${sum}.`,
    hundredsRow: (d, worth, sum) =>
      `Hierdie ${d} is ${worth} werd. Eers kom twee nulle, vir × 100. Dan × ${d}: ${sum}.`,
    addRows: (whole) => `Tel die rye op. Dus is ${whole}.`,
    yoursColumnsOne:
      "Skryf jou getalle in kolomme. Maal syfer vir syfer, van regs na links. Hou die tiene bo.",
    yoursColumns:
      "Maal eers met jou eenhede. Wat is die volgende syfer werd? Hoeveel nulle skryf jy dan eers?",
  },

  moving: {
    which: "Watter getal is dit nou?",
    filled: (n) => `'n 0 vul elke leë plek. Nou staan daar ${n}.`,
    gone: (n) => `Die nulle het verby die eenhede uitgeskuif. Nou staan daar ${n}.`,
    needZeros: "Sonder 'n 0 in elke leë plek sien niemand dat die syfers geskuif het nie.",
    countZeros: "Kyk weer na die tabel. In watter kolom staan elke syfer?",
  },

  divide: {
    altBar: (n, d) => `'n Staaf van ${n}. Ons haal groepe van ${d} daaruit.`,
    asks: (n, d) => `${n} ÷ ${d} vra: hoeveel groepe van ${d} pas in ${n}?`,
    askFirst: (n) => `Watter een van hierdie is die grootste wat nog in ${n} pas?`,
    tooMany: (sum, n) => `${sum}. Dit is meer as ${n}.`,
    tooFew: (sum) => `${sum}. Dit pas, maar meer groepe pas in een slag.`,
    first: (sum, left) => `${sum} pas. Haal dit af: ${left} oor.`,
    tapGroups: (d) => `Tik om nog groepe van ${d} uit te haal.`,
    next: (sum, left) => `Nou ${sum}. Dan is daar ${left} oor.`,
    none: (sum) => `Nou ${sum}. Niks is oor nie.`,
    askMore: (r, d) => `${r} oor. Pas nog 'n groep van ${d}?`,
    yes: "Ja",
    no: "Nee",
    lookLeft: (r, d) => `'n Groep moet ${d} hê. Daar is net ${r}.`,
    rest: (r, d) => `${r} is minder as ${d}. Dus bly ${r} oor. Dit is die res.`,
    groups: (sum, whole) => `Tel die groepe: ${sum}. Dus is ${whole}.`,
    oneChunk: (whole) => `Dus is ${whole}.`,
    yours: "Hoeveel tiene groepe pas in jou getal? Haal hulle af. Hoeveel groepe pas dan nog?",
    yoursSmall: "Hoeveel groepe pas in jou getal? Probeer 'n paar. Moenie verbygaan nie.",
    yoursRest: "Haal soveel groepe uit as wat jy kan. Wat is te min vir nog 'n groep?",

    altShare: (n, d) => `Tellers vir ${n}, in ${d} gelyke dele verdeel.`,
    share: (n, d) =>
      `'n Ander manier: verdeel ${n} in ${d} gelyke dele. Begin by die grootste tellers.`,
    each: "elk",
    tapShare: (places) => `Tik om die ${places} te verdeel.`,
    shared: (all, places, each) => `${all} ${places}: elke deel kry ${each}.`,
    sharedOpen: (all, places, each, left, made) =>
      `${all} ${places}: elke deel kry ${each}. ${left} bly oor: maak los in ${made}.`,
    tooFewOpen: (all, places, d, made) =>
      `${all} ${places}: te min vir ${d} dele. Maak dus los in ${made}.`,
    askEach: (all, places, d) => `${all} ${places} vir ${d} dele. Hoeveel kry elke deel?`,
    eachMuch: (sum, all) => `${sum}. Dit is meer as ${all}.`,
    eachFew: (left, d) => `Dan bly ${left} oor. Dit is weer genoeg vir ${d} dele.`,
    sharedRest: (all, places, each, r) =>
      `${all} ${places}: elke deel kry ${each}. ${r} kan nie verdeel word nie.`,
    yoursShare:
      "Verdeel eers jou grootste plek. Bly iets oor? Maak dit los in die volgende plek. Gaan dan aan.",

    altTry: (d, n) => `'n Getallelyn met ${n} daarop, en getalle maal ${d}.`,
    turn: (d, n) => `'n Ander manier: × maak ÷ ongedaan. Vra dus: hoeveel keer ${d} maak ${n}?`,
    turnRest: (d, n) =>
      `'n Ander manier: × maak ÷ ongedaan. Hoeveel keer ${d} kom die naaste aan ${n}, maar nie verby nie?`,
    tapTry: (k) => `Tik om ${k} keer te probeer.`,
    little: (sum) => `${sum}. Dit is te min.`,
    much: (sum) => `${sum}. Dit is te veel.`,
    fits: (lo, hi, sum) => `Dit is dus tussen ${lo} en ${hi}. ${sum}: dit pas.`,
    askBetween: (lo, hi) => `${lo} is te min, ${hi} is te veel. Wat probeer ons nou?`,
    stillLess: (lo) => `${lo} was klaar te min.`,
    stillMore: (hi) => `${hi} was klaar te veel.`,
    fitsRest: (lo, hi, sum, left) => `Dit is dus tussen ${lo} en ${hi}. ${sum}. ${left} bly oor.`,
    yoursTry:
      "Draai jou som om in 'n maalsom. Probeer 'n maklike getal. Te min of te veel? Probeer weer.",

    altLong: (n, d) => `Langdeling van ${n} deur ${d}.`,
    long: (d) => `'n Ander manier: langdeling. Ons deel een plek op 'n slag deur ${d}.`,
    askFits: (d, all) => `Hoeveel keer pas ${d} in ${all}?`,
    tapDigit: "Tik vir die volgende syfer van die antwoord.",
    longFirst: (all, places, d, k, left) =>
      `${all} ${places}: ${d} pas ${k} keer. Dan is ${left} oor.`,
    bringDown: (digit, all, d, k, left) =>
      `Bring die ${digit} af: ${all}. ${d} pas ${k} keer. ${left} oor.`,
    yoursLong:
      "Neem genoeg syfers van links af. Hoeveel keer pas dit? Maal, trek af, bring die volgende syfer af.",
  },

  unlike: {
    piece: {
      2: ["helfte", "helftes"],
      3: ["derde", "derdes"],
      4: ["kwart", "kwarte"],
      5: ["vyfde", "vyfdes"],
      6: ["sesde", "sesdes"],
      7: ["sewende", "sewendes"],
      8: ["agtste", "agtstes"],
      9: ["negende", "negendes"],
      10: ["tiende", "tiendes"],
      12: ["twaalfde", "twaalfdes"],
      15: ["vyftiende", "vyftiendes"],
    },
    alt: (sum) => `'n Prent vir ${sum}: heel stawe bo, en die stukke onder hulle.`,
    start: (x, y) => `${x} en ${y} is nie ewe groot nie. Jy kan net stukke tel wat ewe groot is.`,
    askCut: (x, y) => `In watter stukke kan ons ${x} en ${y} albei sny?`,
    noCut: (x, no) =>
      `${x[0].toUpperCase()}${x.slice(1)} kan nie in gelyke ${no} gesny word nie. Watter getal is in albei maaltafels?`,
    noGlue: (no) => `Nie alles hier pas in ${no} nie. Sny in kleiner stukke.`,
    cut: (changes) => `Nou is al die stukke ewe groot: ${changes}.`,
    askEnough: (need, have) => `Neem ${need} weg. Ons het ${have}. Is dit genoeg?`,
    yes: "Ja",
    no: "Nee",
    lookEnough: (have, need) => `Kyk na die boonste getalle: ${have} is minder as ${need}.`,
    short: (have, need) => `${have} is minder as ${need}. Dus sny ons 1 hele op.`,
    tapOpen: (many) => `Tik om 1 hele in ${many} te sny.`,
    opened: (sum, many) => `1 hele het ook stukke geword. Nou is daar meer: ${sum} ${many}.`,
    tapTake: "Tik om weg te neem.",
    take: (pieces, wholes) =>
      `Die stukke: ${pieces}.${wholes ? ` Die heles: ${wholes}.` : " Die heles bly."}`,
    tapAdd: "Tik om die stukke bymekaar te sit.",
    add: (sum, many) => `Tel die stukke: ${sum} ${many}.`,
    tapSwap: "Tik om 1 hele te maak.",
    swap: (d, many, left) => `${d} ${many} maak 1 hele. ${left} bly oor.`,
    wholes: (sum, answer) => `Dan die heles: ${sum}. Dit is dus ${answer}.`,
    so: (sum) => `Dus is ${sum}.`,
    yoursTake:
      "Sny jou stukke ewe groot. Is daar genoeg om weg te neem? Indien nie, sny 1 hele op.",
    yoursAdd: "Sny jou stukke ewe groot. Tel dan op. Is daar genoeg vir nog 1 hele?",

    altLine: (x, y) => `'n Getallelyn met spronge van ${x} tot by ${y}.`,
    up: (x, y) => `'n Ander manier: tel aan. Hoe ver is dit van ${x} tot by ${y}?`,
    tapJump: "Tik om te spring: eers tot by die volgende heelgetal.",
    jumped: (jumps) =>
      `Die spronge is ${jumps.slice(0, -1).join(", ")} en ${jumps.at(-1)}. Ons hoef geen hele op te sny nie.`,
    match: (x, y, sum) => `Sny ${x} en ${y} ewe groot: ${sum}.`,
    together: (answer) => `Al die spronge saam maak ${answer}.`,
    yoursUp:
      "Begin by jou kleiner getal. Hoe ver tot by die volgende heelgetal? Hoe ver van daar af?",

    altCount: (many) => `Die som, stap vir stap, met alles in ${many}.`,
    count: (many, d) => `'n Ander manier: verander alles in ${many}. 1 hele is ${d} ${many}.`,
    tapChange: "Tik om 'n getal te verander.",
    changed: (x, y, many) => `Die heles is nou bygetel: ${x} en ${y} ${many}.`,
    tops: (sum, many) =>
      `Die stukke is ewe groot. Werk dus net met die boonste getalle: ${sum} ${many}.`,
    back: (d, wholes, left) => `Maak weer heles van ${d}: ${wholes}, en ${left} bly oor.`,
    less: (x) => `Dit is minder as 1 hele. Dit bly dus ${x}.`,
    wholesOf: (n) => (n === "1" ? "1 hele" : `${n} heles`),
    yoursCount:
      "Verander albei getalle in stukke van een grootte, ook die heles. Maak aan die einde weer heles.",
  },
};
