/**
 * DRAFT Afrikaans words for "Wys my hoe" lessons that teach HOW. Same shape as how-to-en.ts.
 * Needs a first-language Afrikaans reader and a teacher before any real child depends on it.
 */
import type { HowToMessages } from "./how-to-en";

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const howToAf: HowToMessages = {
  ones: "ene",
  onesLetter: "E",
  bigPlaces: ["tienmiljoene", "honderdmiljoene"],
  anotherWay: "Wys my 'n ander manier",
  firstWay: "Terug na die eerste manier",

  order: {
    count: "Tel die syfers in elke getal. Meer syfers beteken 'n groter getal.",
    shorter: (n, place) =>
      `Tel die syfers. ${n} het geen ${place} nie. Die ander twee het wel. Dus is ${n} die kleinste.`,
    left: (place, d) =>
      `Nou die ander twee. Die syfer links is die meeste werd. ${place}: ${d} en ${d}. Dieselfde.`,
    tie: (place, d) => `${place}: ${d} en ${d}. Dieselfde. Skuif een plek na regs.`,
    ask: (place, x, y, smaller) =>
      `${place}: ${x} en ${y}. Watter syfer is ${smaller ? "kleiner" : "groter"}?`,
    decide: (lowDigit, highDigit, place, n, smaller) =>
      smaller
        ? `${lowDigit} ${place} is minder as ${highDigit} ${place}. Dus is ${n} kleiner. Jy kan hier stop.`
        : `${highDigit} ${place} is meer as ${lowDigit} ${place}. Dus is ${n} groter. Jy kan hier stop.`,
    write: (up) => `Skryf hulle nou neer, die ${up ? "kleinste" : "grootste"} eerste.`,
    yoursFind: (up) => {
      const word = up ? "kleinste" : "grootste";
      return `Nou jou getalle. Soek eers die ${word}. Soek dan die ${word} van dié wat oorbly.`;
    },
    lineBetween: (from, to) =>
      `Albei die langer getalle lê tussen ${from} en ${to}. Teken daardie stuk van die getallelyn.`,
    walk: (from, digit, place, n) =>
      `Begin by ${from}. Gaan ${digit} ${place} verder, en dan nog 'n bietjie. Dit is ${n}.`,
    walkOnes: (from, digit, n) => `Begin by ${from}. Gaan ${digit} verder. Dit is ${n}.`,
    further: (n) => `${n} lê verder na regs. Dus is ${n} groter.`,
    farLeft: (n, from) => `${n} kom voor ${from}. Dus is ${n} die kleinste.`,
    yoursLine: (up) =>
      `Dink aan jou getalle op 'n lyn. Watter een lê die verste na ${up ? "links" : "regs"}?`,
    say: (a, b, c) => `Tel van 0 af. Wanneer sê jy ${a}, ${b} en ${c}?`,
    first: (n) => `Jy sê ${n} eerste. Dus is ${n} die kleinste.`,
    then: (n) => `Dan sê jy ${n}.`,
    last: (n) => `Jy sê ${n} laaste. Dus is ${n} die grootste.`,
    sayAll: "Tel van 0 af. Wanneer sê jy jou getalle?",
    pairDigits: (a, x, b, y, up) =>
      `${a} het ${x} ${x === 1 ? "syfer" : "syfers"} en ${b} het ${y}. Dus is ${a} ${up ? "kleiner" : "groter"}.`,
    pairPlace: (place, x, y, a, first, up) =>
      `${first ? "Ewe veel syfers. Begin links." : "Begin links. Gaan aan totdat die syfers verskil."} ${place}: ${x} en ${y}. Dus is ${a} ${up ? "kleiner" : "groter"}.`,
    yoursSay:
      "Probeer nou self. Tel tot by jou getalle. Die een wat jy laaste sê, is die grootste.",
    bars: "Maak 'n staaf vir elke getal. 'n Groter getal het 'n langer staaf.",
    shortest: (n) => `Die staaf vir ${n} is die kortste. Dus is ${n} die kleinste.`,
    longest: (n) => `Die staaf vir ${n} is die langste. Dus is ${n} die grootste.`,
    yoursBars: "Probeer nou self. Teken 'n staaf vir elkeen van jou getalle.",
  },

  near: {
    gapBetween: (a, b) => `Kyk na die lyn. Daar is 'n gaping tussen ${a} en ${b}.`,
    gapAfter: (n) => `Kyk na die lyn. Die gaping is net regs van ${n}.`,
    gapBefore: (n) => `Kyk na die lyn. Die gaping is net links van ${n}.`,
    stepRight: (n, a) => `Een tree na regs is een meer. Een meer as ${n} is ${a}.`,
    stepLeft: (n, a) => `Een tree na links is een minder. Een minder as ${n} is ${a}.`,
    stepCheck: (a, b) => `Kontroleer: een tree na regs van ${a} is ${b}. Dit pas.`,
    checkBack: (a, n) => `Kontroleer: een tree na links van ${a} is ${n}. Dit pas.`,
    yoursGap:
      "Probeer nou self. Teken 'n kort lyn met jou getal en 'n gaping. Aan watter kant is die gaping?",
    yoursGapBetween: "Probeer nou self. Teken 'n kort lyn. Los 'n gaping tussen jou twee getalle.",
    after: "Net ná beteken die volgende getal wat jy sê.",
    runAfter: (run, n) => `Begin 'n bietjie voor ${n}. Tel: ${run}.`,
    isAfter: (n, a) => `Wat sê jy volgende? ${a}. Dus kom ${a} net ná ${n}.`,
    yoursAfter: "Probeer nou self. Tel tot by jou getal. Wat sê jy net daarna?",
    before: "Net voor beteken een getal terug.",
    runBefore: (run, n) => `Tel tot by ${n} en stop: ${run}.`,
    isBefore: (n, a) => `Wat het jy net voor ${n} gesê? ${a}.`,
    yoursBefore: "Probeer nou self. Tel tot by jou getal. Wat het jy net daarvoor gesê?",
    between: "Tussen beteken ná die eerste getal en voor die tweede.",
    runBetween: (run) => `Begin by die eerste getal. Tel: ${run}.`,
    isBetween: (a, n, b) => `Wat sê jy tussen ${a} en ${b}? ${n}. Dus is ${n} tussenin.`,
    yoursBetween: "Probeer nou self. Begin by jou eerste getal. Wat sê jy volgende?",
    more: (n) => `Meer beteken tel aan. Sit jou vinger op ${n}.`,
    less: (n) => `Minder beteken tel terug. Sit jou vinger op ${n}.`,
    firstJump: (n, to) => `Moenie ${n} tel nie. Die eerste sprong land op ${to}.`,
    jumps: (k, run) => `Maak ${count(k, "sprong", "spronge")}: ${run}.`,
    isMore: (k, n, a) => `${k} meer as ${n} is dus ${a}.`,
    isLess: (k, n, a) => `${k} minder as ${n} is dus ${a}.`,
    yoursJump: "Probeer nou self. Begin by jou getal. Tel die spronge, nie die begin nie.",
    tensOnes: (t, o) =>
      t === 0
        ? count(o, "een", "ene")
        : o === 0
          ? count(t, "tien", "tiene")
          : `${count(t, "tien", "tiene")} en ${count(o, "een", "ene")}`,
    make: (n, parts) => `Maak ${n} met stokkies: ${parts}.`,
    addTens: (k, t) =>
      `${k} is ${count(t, "tien", "tiene")}. Sit ${t === 1 ? "dit" : "hulle"} by die tiene. Die ene bly dieselfde.`,
    takeTens: (k, t) =>
      `${k} is ${count(t, "tien", "tiene")}. Vat ${t === 1 ? "dit" : "hulle"} weg van die tiene. Die ene bly dieselfde.`,
    addOnes: (k) => `Sit nog ${count(k, "stokkie", "stokkies")} by die ene.`,
    newTen: "Nou is daar 10 los stokkies of meer. Bind 10 saam. Dit is 'n nuwe tien.",
    openTen: "Daar is nie genoeg los stokkies nie. Maak een tien los. Dit gee 10 ene.",
    takeOnes: (k) => `Vat ${count(k, "los stokkie", "los stokkies")} weg.`,
    now: (parts, a) => `Tel wat jy nou het: ${parts}. Dit is ${a}.`,
    yoursSticks: "Probeer nou self. Dink aan jou getal as tiene en ene.",
    yoursFingers: "Probeer nou self. Gebruik stokkies of jou vingers vir jou getal.",
    yoursParts:
      "Probeer nou self. Dink aan jou getal as honderde, tiene en ene. Watter deel verander?",
    tensIn: (n, parts) => `Tel al die tiene in ${n}: ${parts}.`,
    tensChange: (add, t, parts) =>
      `${add ? "Sit" : "Vat"} ${count(t, "tien", "tiene")} ${add ? "by" : "weg"}. Nou is daar ${parts}.`,
    tensAre: (a) => `10 tiene maak 1 honderd. Dit is dus ${a}.`,
    yoursAllTens: "Probeer nou self. Tel al die tiene in jou getal. Moenie by 9 tiene stop nie.",
    lineTens: (n) => `Begin by ${n}. Elke sprong is 10.`,
    runTens: (k, t, run) =>
      `${k} is ${count(t, "tien", "tiene")}. Maak dus ${count(t, "sprong", "spronge")}: ${run}.`,
  },

  sum: {
    bigFirst: (big) => `Begin by die groter getal, ${big}. Dan is daar minder om te tel.`,
    back: (n) => `As jy wegneem, gaan jy terug. Begin by ${n}.`,
    first: (n, to) => `Moenie ${n} tel nie. Die eerste sprong land op ${to}.`,
    jumps: (k, run) => `Maak ${count(k, "sprong", "spronge")}: ${run}.`,
    so: (s) => `Kyk waar jy geland het: ${s}.`,
    yoursJump: "Probeer nou self. Tel die spronge, nie die getal waar jy begin nie.",
    split: (b, parts, add) =>
      `${b} is ${parts}. ${add ? "Tel een deel op 'n slag by" : "Neem een deel op 'n slag weg"}.`,
    tensPart: (place, s) => `Doen eers die ${place}: ${s}.`,
    thenPart: (place, s) => `Dan die ${place}: ${s}.`,
    firstBit: (ones, k, left, s) => `${ones} is ${k} en ${left}. Spring eers ${k}: ${s}.`,
    otherBit: (left, s) => `Spring nou die ander ${left}: ${s}.`,
    swap: (big, small) =>
      `${big} is groter as ${small}. Begin by ${big}. Die antwoord bly dieselfde.`,
    yoursSwap: "Probeer nou self. Watter getal is groter? Begin daar. Tel dan die spronge.",
    yoursSwapSplit:
      "Probeer nou self. Watter getal is groter? Begin daar. Breek dan die ander een op.",
    close: (y, x) => `Hierdie getalle is naby mekaar. Begin by ${y}. Hoe ver is dit tot by ${x}?`,
    closeOnes: (k, run) => `Tel die spronge: ${run}. Dit is ${count(k, "sprong", "spronge")}.`,
    closeSo: (d, s) => `Die spronge maak ${d}. Dus is ${s}.`,
    yoursClose: "Probeer nou self. Begin by die kleiner getal. Spring tot by die groter een.",
    yoursOnly: (place, add) =>
      `Probeer nou self. Die tweede getal is net ${place}. Spring in ${place} ${add ? "vorentoe" : "terug"}.`,
    left: (d, s) => `Tel wat oorbly: ${d}. Dus is ${s}.`,
    makeBoth: (x, y) => `Maak ${x} en ${y} met stokkies. Sit tiene by tiene en ene by ene.`,
    yoursSplit: "Probeer nou self. Breek die tweede getal op. Doen eers die grootste deel.",
    make: (n, t, o) =>
      `Maak ${n} met stokkies: ${count(t, "tien", "tiene")} en ${count(o, "een", "ene")}.`,
    notEnough: (need, have) =>
      `Ons moet ${need} ${need === "1" ? "een" : "ene"} wegneem. Daar is ${have === "0" ? "geen ene nie" : `net ${have}`}.`,
    opened: (t, o, n) =>
      `Maak een tien los. Dit gee 10 ene. Nou is daar ${count(t, "tien", "tiene")} en ${o} ene. Dit is steeds ${n}.`,
    enoughOnes: (s) => `Begin by die ene. Daar is genoeg: ${s}.`,
    noTens: "Daar is ook geen tiene nie. Maak dus een honderd los. Dit gee 10 tiene.",
    openHundred: (need, have, now) =>
      `Ons moet ${need} wegneem. Daar is net ${have}. Maak een honderd los. Nou is die tiene saam ${now}.`,
    yoursEnough: "Probeer nou self. Begin by die ene. Dan die tiene. Sit dan die dele bymekaar.",
    yoursNoTens:
      "Probeer nou self. Nie genoeg ene nie, en geen tiene nie? Maak eers een honderd los.",
    yoursBig:
      "Probeer nou self. Begin regs. Nie genoeg op een plek nie? Maak een los van die plek links daarvan. Is dit 'n 0? Gaan nog 'n plek na links.",
    yoursRound: "Probeer nou self. Spring eers tot by 'n ronde getal. Spring dan die res.",
    takeOnes: (s) => `Nou is daar genoeg ene: ${s}.`,
    takeTens: (s) => `Dan die tiene: ${s}.`,
    together: (parts, a) => `Sit die dele bymekaar: ${parts} = ${a}.`,
    yoursOpen: "Probeer nou self. Begin by die ene. Nie genoeg nie? Maak een tien los.",
    apart: (x, y, hundreds) =>
      `Breek ${x} en ${y} op. Skryf die ${hundreds ? "honderde, " : ""}tiene en ene apart.`,
    fewOpen: (need, have, newTens, newOnes) =>
      `Ons soek ${need} ${need === "1" ? "een" : "ene"}. Daar is ${have === "0" ? "geen" : `net ${have}`}. Vat 10 van die tiene: ${newTens} bly oor. Nou is daar ${newOnes} ene.`,
    openLine: (newTens, newOnes) =>
      `Vat 10 van die tiene. Dan bly ${newTens} oor. Gee die 10 vir die ene. Nou is daar ${newOnes} ene.`,
    hundreds: (s) => `Doen laaste die honderde: ${s}.`,
    addOnes: (s) => `Begin by die ene: ${s}.`,
    makeTen: (s) => `Dit is meer as 9 ene. Ruil 10 ene vir een tien: ${s}.`,
    addTens: (s) => `Nou die tiene. Onthou die nuwe tien: ${s}.`,
    makeHundred: (s) => `Dit is 100 of meer. Ruil 10 tiene vir een honderd: ${s}.`,
    addBig:
      "Probeer nou self. Begin regs. 10 of meer op een plek? Ruil dit vir een op die plek links daarvan.",
    yoursAdd: "Probeer nou self. Begin by die ene. 10 of meer? Maak 'n nuwe tien.",
  },

  columns: {
    one: ["eenheid", "tien", "honderd", "duisend", "tienduisend"],
    splitWrite: (x, y) =>
      `Breek ${x} en ${y} op. Skryf die dele in kolomme: eenhede onder eenhede. Begin by die eenhede.`,
    place: (place, sum) => `${place}: ${sum}.`,
    so: (s) => `Dus is ${s}.`,
    put: (digit, places) => `Skryf ${digit} onder die ${places}.`,
    carry: (digit, places, next, nexts) =>
      `10 ${places} maak 1 ${next}. Skryf ${digit} hier en 1 bo die ${nexts}.`,
    open: (place, need, have, next, places, now) =>
      `${place}: ${have} is minder as ${need}. Maak 1 ${next} los. Dit gee 10 ${places}. Nou is daar ${now}.`,
    openMore: (place, need, have, next, now, none) =>
      `${place}: ${have} is minder as ${need}. ${none ? `Geen ${none} nie, maak dus 1 ${next} los` : `Maak ook 1 ${next} los`}. Nou ${now}.`,
    openZero: (place, need, have, zeros, far, next, places, now) =>
      `${place}: ${have} is minder as ${need}. Daar is geen ${zeros} nie. Maak 1 ${far} los: 10 ${zeros}. Maak 1 ${next} los: 10 ${places}. Nou is daar ${now}.`,
    yours:
      "Probeer nou self. Skryf jou getalle in kolomme. Begin by die eenhede. Gaan dan na links.",
    yoursAdd:
      "Probeer nou self. Skryf jou getalle in kolomme. 10 of meer in een? Ruil 10 vir 1 in die kolom links daarvan.",
    yoursOpen:
      "Probeer nou self. Skryf jou getalle in kolomme. Nie genoeg nie? Maak 1 los van die kolom links daarvan. Is dit 'n 0? Gaan nog een na links.",
  },

  fraction: {
    sameSize: (names) => `Die onderste getal sê hoe groot die stukke is. Albei is ${names}.`,
    colour: (a) => `Kleur ${a} in.`,
    moreSame: (b) => `Kleur nou nog ${b} in. Die stukke is ewe groot.`,
    takeSame: (b) => `Neem ${b} weg. Die stukke is ewe groot.`,
    countPieces: (total) => `Tel die ingekleurde stukke: ${total}.`,
    keep: (names, d) => `Die stukke is steeds ${names}. Dus bly die onderste getal ${d}.`,
    yoursSame: (add) =>
      `Probeer nou self. Dieselfde onderste getal? ${add ? "Tel net die boonste getalle bymekaar" : "Trek net die boonste getalle af"}.`,
    yoursWhole: "Joune het ook heelgetalle. Doen eers die stukke. Doen dan die heelgetalle.",
    different: (x, y, add) =>
      `${x} en ${y} is nie ewe groot nie. Ons kan nog nie ${add ? "bymekaartel" : "aftrek"} nie.`,
    cut: (piece, k, names) => `Sny elke ${piece} in ${k} gelyke stukke: ${names}.`,
    sameAmount: (x, y) => `Dus is ${x} net soveel soos ${y}, net kleiner gesny.`,
    addPieces: (x, y, t) => `Nou is die stukke ewe groot. ${x} en ${y} maak ${t}.`,
    takePieces: (x, y, t) => `Nou is die stukke ewe groot. ${x} min ${y} is ${t}.`,
    yoursCut: "Probeer nou self. Is die stukke ewe groot? Indien nie, sny tot hulle ewe groot is.",
    lists: (p, ps, q, qs, d) =>
      `Tel in ${p}'${p === "2" ? "s" : "e"}: ${ps}. Tel in ${q}'e: ${qs}. Albei kom by ${d} uit.`,
    times: (from, to, k) =>
      `${from} × ${k} = ${to}. Elke stuk word in ${k} gesny. Dus is daar ${k} keer soveel. Maal die boonste getal ook met ${k}.`,
    tops: (s, add) =>
      `Die onderste getalle is nou dieselfde. ${add ? "Tel net die boonstes bymekaar" : "Trek net die boonstes af"}: ${s}.`,
    yoursLists:
      "Probeer nou self. Tel in elke onderste getal. Stop as albei by dieselfde getal uitkom.",
    line: (d) => `Teken 'n lyn van 0 tot 1. Maak ${d} gelyke spronge daarop.`,
    walk: (a) => `Gaan ${a} vorentoe.`,
    walkMore: (b, t) => `Gaan nog ${b} verder. Jy land op ${t}.`,
    walkBack: (b, t) => `Gaan ${b} terug. Jy land op ${t}.`,
    yoursLine:
      "Probeer nou self. Jou onderste getal sê hoeveel gelyke spronge jy van 0 tot 1 maak.",
  },

  wholes: {
    addWholes: (s) => `Hou die heelgetalle en die breuke apart. Eers die heelgetalle: ${s}.`,
    addPieces: (x, y, t) => `Die stukke is ewe groot. ${x} en ${y} maak ${t}.`,
    makeWhole: (whole, t, rest) => `${whole} maak 1 hele. Dus is ${t} 1 hele en ${rest}.`,
    newWhole: (s, a) => `Tel die nuwe hele by: ${s}. Saam met die stukke is dit ${a}.`,
    answer: (a) => `Skryf dit as ${a}.`,
    yoursMake:
      "Probeer nou self. Tel die stukke bymekaar. Genoeg vir 'n hele? Ruil dit vir 1 hele.",
    line: (from, to, d) =>
      `Teken 'n lyn van ${from} tot ${to}. Maak ${d} gelyke spronge in elke hele.`,
    start: (a) => `Begin by ${a}.`,
    onWholes: (k, one, to) => `Gaan ${k} ${one ? "hele" : "heles"} verder. Jy land op ${to}.`,
    backWholes: (k, one, to) => `Gaan ${k} ${one ? "hele" : "heles"} terug. Jy land op ${to}.`,
    onPieces: (b, to) => `Gaan ${b} verder. Jy land op ${to}.`,
    backPieces: (b, to) => `Gaan ${b} terug. Jy land op ${to}.`,
    yoursApart: "Probeer nou self. Doen die heelgetalle. Doen die stukke. Skryf dit dan saam.",
    yoursWalk:
      "Probeer nou self. Teken 'n lyn. Begin by jou eerste getal. Doen die heles, dan die stukke.",
    past: (b, whole, to) => `Gaan ${b} verder. Jy gaan verby ${whole} en land op ${to}.`,
    yoursPast:
      "Probeer nou self. Teken die lyn tot verby die volgende hele. Tel jou stukke daarop.",
    notEnough: (need, have) => `Ons moet ${need} wegneem. Daar is net ${have}.`,
    openWhole: (whole, now) => `Maak 1 hele los. Dit gee ${whole}. Nou is daar ${now}.`,
    takePieces: (x, y, t) => `Nou is daar genoeg. ${x} min ${y} is ${t}.`,
    takeWholes: (s) => `Dan die heelgetalle: ${s}.`,
    yoursOpen: "Probeer nou self. Nie genoeg stukke nie? Maak eers 1 hele los.",
    upFrom: (b, a) => `Begin by die kleiner getal, ${b}. Hoe ver is dit tot by ${a}?`,
    toWhole: (k, whole) => `Spring ${k}. Jy land op ${whole}.`,
    lastJump: (k, a) => `Spring nog ${k}. Jy land op ${a}.`,
    jumpsMake: (s) => `Sit die spronge bymekaar: ${s}.`,
    yoursUp: "Probeer nou self. Begin by die kleiner getal. Spring eers tot by die volgende hele.",
  },

  picture: {
    lineFrom: (n) => `Getallelyn. Begin by ${n}.`,
    jumpTo: (ns) => `Spring na ${ns}.`,
    ruler: (a, b, marks) => `Getallelyn van ${a} tot ${b}.${marks ? ` Gemerk: ${marks}.` : ""}`,
    gap: "'n gaping",
    table: (rows) => `Tabel. ${rows}.`,
    lookAt: (place) => `Kyk na die ${place}.`,
    marked: (ns) => `Gemerk: ${ns}.`,
    rows: (r, c) => `Rye: ${r}. Kolletjies in elke ry: ${c}.`,
    groups: (g, size, left) => `Groepe: ${g}. In elke groep: ${size}. Oor: ${left}.`,
    bar: (d, a, b) => `Staaf met ${d} gelyke dele. Blou: ${a}. Oranje: ${b}.`,
  },

  story: {
    children: { one: "kind", many: "kinders" },
    friends: { one: "maat", many: "maats" },
    subKnow: (whole, part) => `Ons weet twee dinge: ${whole} aan die begin, en ${part} is weg.`,
    subPicture: (whole, part) =>
      `Die lang staaf is al ${whole}. Die blou deel is die ${part} wat weg is.`,
    subWhy: (s) => `Die ander deel is wat oorbly. Neem die blou deel van die geheel weg: ${s}.`,
    subCheck: (s) => `Kontroleer: sit dit terug. ${s}. Dit pas by die storie.`,
    addKnow: (a, b) => `Ons weet twee dele: ${a} aan die begin, en nog ${b}.`,
    addPicture: (a, b) =>
      `Die eerste deel is ${a}. Die tweede deel is ${b}. Ons soek die hele staaf.`,
    addWhy: (s) => `Die twee dele saam maak die geheel: ${s}.`,
    addCheck: (t, a) => `Kontroleer: ${t} is meer as ${a}. Dit moet, want daar het nog bygekom.`,
    yoursBar: "Nou jou storie. Teken 'n staaf. Moet jy die geheel vind, of 'n deel?",
    timesKnow: (a, b) => `Ons weet twee dinge: ${a} groepe, en ${b} in elke groep.`,
    timesPicture: (b) => `Teken 'n ry vir elke groep. Sit ${b} in elke ry.`,
    timesWhy: (b, s) => `Elke ry is dieselfde. Tel ${b} by vir elke ry: ${s}.`,
    timesSign: (s) => `Die kort manier om dit te skryf, is ${s}.`,
    yoursBig: (add) =>
      `Nou jou storie. ${add ? "Tel plek vir plek bymekaar" : "Trek plek vir plek af"}.`,
    yoursBigWhy: (add) =>
      `Nou jou storie. Die stappe is dieselfde. ${add ? "Tel plek vir plek bymekaar" : "Trek plek vir plek af"}.`,
    yoursTimes: "Nou jou storie. Hoeveel groepe? Hoeveel in elke groep?",
    shareKnow: (n, k, who) => `Ons weet twee dinge: ${n} om te deel, en ${k} ${who.many}.`,
    shareRound: (k, who) =>
      `Gee vir elke ${who.one} 1. Daardie rondte gebruik ${k}. Elke blokkie is een rondte.`,
    shareAgain: (r, n) => `Gaan weer rond totdat al ${n} op is. Dit is ${r} rondtes.`,
    shareWhy: (r, who, sum) =>
      sum ? `Elke ${who.one} kry dus ${r}: ${sum}.` : `Elke ${who.one} kry dus ${r}.`,
    shareUntil: (r, left) =>
      `Gaan weer rond: ${r} rondtes. Nou bly ${left} oor. Dit is te min vir nog 'n rondte.`,
    shareLeft: (dealt, r, left, who) =>
      `Ons het ${dealt} uitgedeel. Elke ${who.one} kry dus ${r}. Die ${left} wat oorbly, bly in die doos.`,
    shareNear: (k, n) =>
      `Een rondte is 'n sprong van ${k}. Hoeveel spronge voordat jy verby ${n} gaan?`,
    shareStop: (at, n, left) =>
      `Jy is by ${at}. Nog 'n sprong gaan verby ${n}. Daar bly dus ${left} oor.`,
    shareCheck: (s) => `Kontroleer: gee alles terug. ${s}.`,
    yoursShare: "Nou jou storie. Gee elkeen 1, oor en oor.",
    yoursLeft: "Nou jou storie. Deel uit in rondtes. Wat bly oor?",
    upFrom: (part, whole) => `Begin by die ${part} wat weg is. Hoe ver is dit tot by ${whole}?`,
    onFrom: (a, b) => `Begin by ${a}. Ons moet ${b} verder gaan.`,
    jumpTo: (k, to) => `Spring ${k}. Jy land op ${to}.`,
    jumpOn: (k, stops) => `Spring elke keer nog ${k}: ${stops}.`,
    jumpsMake: (s) => `Sit die spronge bymekaar: ${s}.`,
    otherJump: (all, first, rest, to) =>
      `${all} is ${first} en ${rest}. Spring die ander ${rest}. Jy land op ${to}.`,
    oneJump: (k) => `Die sprong is ${k}.`,
    left: (n) => `Daar bly dus ${n} oor.`,
    landedAll: (n) => `Jy het op ${n} geland. Daar is dus altesaam ${n}.`,
    penKnow: (a, b) => `Ons weet twee dinge: ${a} penne, en elke pen kos ${b}.`,
    penPicture: (b) => `Teken 'n ry vir elke pen. Sit ${b} in elke ry, een vir elke rand.`,
    penJumps: (b, a) => `Elke pen is een sprong van ${b}. Maak ${a} spronge.`,
    penLanded: (n) => `Jy het op ${n} geland. Dit is dus altesaam R${n}.`,
    yoursPens: "Nou jou storie. Hoeveel penne? Hoeveel kos elke pen?",
    moneyRound: (k) =>
      `Gee vir elke maat R1. Daardie rondte gebruik R${k}. Elke blokkie is een rondte.`,
    landed: (n) => `Jy het op ${n} geland. Dit is die geheel.`,
    yoursTen: "Nou jou storie. Teken 'n lyn. Spring eers tot by die volgende tien.",
    yoursFar: "Nou jou storie. Teken 'n lyn. Waar begin jy? Hoe ver moet jy gaan?",
    yoursPast:
      "Nou jou storie. Hoe groot is een sprong? Gaan die volgende verby jou getal? Stop: wat oorbly, is die res.",
    groupJumps: (b, a) => `Elke groep is een sprong van ${b}. Maak ${a} spronge.`,
    shareJumps: (k, n) => `Een rondte is 'n sprong van ${k}. Spring tot by ${n}.`,
    countJumps: (r, who) => `Tel die spronge: ${r}. Elke ${who.one} kry dus ${r}.`,
    yoursJumps: "Nou jou storie. Hoe groot is een sprong?",
  },
};
