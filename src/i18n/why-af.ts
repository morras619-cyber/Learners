/** Afrikaanse woorde vir die "hoekom"-verduidelikings (KONSEP; 'n onderwyser moet dit nog nagaan). */
import type { WhyMessages } from "./why-en";
import { inThe } from "./how-to-2-af";

export const whyAf: WhyMessages = {
  countOn: (a, k, list) => `Begin by ${a}. Tel ${k} aan: ${list}.`,
  countBack: (a, k, list) => `Begin by ${a}. Tel ${k} terug: ${list}.`,
  biggerFirst: (n) => `Begin by die groter getal, ${n}.`,
  countMore: (k, list) => `Tel ${k} aan: ${list}.`,
  addNothing: (n) => `0 is niks. Niks kom by nie. Dit bly dus ${n}.`,
  takeNothing: (n) => `0 is niks. Niks gaan weg nie. Dit bly dus ${n}.`,
  takeAll: (n) => `As jy ${n} van ${n} wegneem, bly niks oor nie: 0.`,
  tenFirst: (sum) => `Gaan eers na die volgende tien: ${sum}.`,
  addRest: (r, sum) => `Tel dan die ander ${r} by: ${sum}.`,
  backToTen: (sum) => `Gaan eers terug na die tien: ${sum}.`,
  takeRest: (r, sum) => `Neem dan die ander ${r} weg: ${sum}.`,
  close: (b, a, list, steps) =>
    `${b} en ${a} is naby mekaar. Tel aan van ${b} af: ${list}. Dit is ${steps} ${steps === 1 ? "tree" : "treë"}.`,
  samePlaces: (sums) => `Tel bymekaar wat op dieselfde plek staan: ${sums}.`,
  onlyOne: (all, many = all.length > 1, nums = all.join(" en ")) =>
    many
      ? `By ${nums} kom niks by nie: hulle bly net so.`
      : `By ${nums} kom niks by nie: dit bly net so.`,
  together: (sum) => `Sit die dele bymekaar: ${sum}.`,
  inParts: (n, sums) => `Neem ${n} in dele weg: ${sums}.`,
  stepsOf: (k, size, list, on) =>
    k === "1"
      ? `${on ? `Tel een keer ${size} by` : `Neem een keer ${size} weg`}: ${list}.`
      : `Tel ${k} keer ${on ? "aan" : "terug"} in ${inThe(size)}: ${list}.`,

  groupsMean: (a, b) => `${a} × ${b} beteken ${a} groepe van ${b}.`,
  noGroups: "0 groepe, of groepe van 0, maak niks: 0.",
  oneGroup: (n) => `Een groep van ${n} is net ${n}.`,
  onesEach: (n) => `${n} groepe met 1 in elkeen maak ${n}.`,
  countIn: (n, times, list) => `Tel ${times} keer in ${inThe(n)}: ${list}.`,
  turnRound: (a, b) => `${a} groepe van ${b} is net so veel as ${b} groepe van ${a}.`,
  tensMake: (n, ans) => `Tien groepe van ${n} is ${n} tiene: ${ans}.`,
  firstGroups: (sum) => `Begin met 5 groepe: ${sum}.`,
  moreGroups: (n, sum) => (n === "1" ? `Nog 1 groep: ${sum}.` : `Nog ${n} groepe: ${sum}.`),
  breakUp: (n, parts) => `Breek ${n} op: ${parts}.`,
  eachPart: (by, sums) => `Maal elke deel met ${by}: ${sums}.`,
  noZeros: (sum) => `Los eers die nulle uit: ${sum}.`,
  timesBig: (what, k, ans) => `${what} is ${k} keer soveel: ${ans}.`,
  howManyGroups: (d, n) => `Hoeveel groepe van ${d} pas in ${n}?`,
  exactlyOne: (n) => `Presies 1 groep van ${n} pas. Daar bly niks oor nie.`,
  groupsOfOne: (n) => `Met 1 in elke groep kry jy ${n} groepe.`,
  countGroups: (d, list, q) =>
    `Tel in ${inThe(d)}: ${list}. Dit is ${q} ${q === 1 ? "groep" : "groepe"}.`,
  groupsMake: (q, sum) => `${q} groepe: ${sum}.`,
  stillLeft: (left) => `${left} is nog oor.`,
  moreFit: (n, sum) => (n === "1" ? `Nog 1 groep pas: ${sum}.` : `Nog ${n} groepe pas: ${sum}.`),
  groupsTogether: (sum) => `Al die groepe saam: ${sum}.`,
  leftOver: (r, d) => `${r} bly oor. Dit is te min vir nog 'n groep van ${d}.`,

  comesTogether: "Dit kom bymekaar. Ons tel dus op.",
  goesAway: "'n Deel gaan weg. Ons trek dus af.",
  equalGroups: (a, b) => `Daar is ${a} gelyke groepe van ${b}.`,
  sharedOut: (n, k) => `${n} word gelykop tussen ${k} verdeel. Gee elke kind 1: dit gebruik ${k}.`,
  roundsEach: (q) =>
    q === "1"
      ? "Dit is 1 rondte, dus kry elke kind 1."
      : `Dit is ${q} rondtes, dus kry elke kind ${q}.`,
  cutUp: (n, k) => `Ons maak ${k} gelyke dele van ${n}. Sit 1 in elke deel: dit gebruik ${k}.`,
  eachPartHas: (q) => `Elke groep sit 1 in elke deel. Elke deel is dus ${q}.`,
  giveOut: (k, list, each) =>
    `Gee elkeen 1: daardie rondte gebruik ${k}. Tel die rondtes: ${list}. Dit is ${each} ${each === 1 ? "rondte" : "rondtes"}, dus kry elkeen ${each}.`,
  leftInBox: (r) => `${r} bly oor: te min vir nog 'n rondte.`,
  bothPrices: (sum) => `Die twee pryse saam: ${sum}.`,
  addPrices: "Ons tel die twee pryse op.",
  change: "Jou kleingeld is die geld wat jy te veel betaal het.",
  newPriceUp: (sum) => `Die prys styg met soveel: ${sum}.`,
  newPriceDown: (sum) => `Die prys daal met soveel: ${sum}.`,

  comesAfter: (n, ans) => `Tel een aan van ${n} af: ${n}, ${ans}.`,
  comesBefore: (n, ans) => `Tel een terug van ${n} af: ${n}, ${ans}.`,
  inBetween: (a, ans, b) => `Tel van ${a} af: ${a}, ${ans}, ${b}. Net ${ans} is tussenin.`,
  countsFirst: (small, big) => `As jy tel, sê jy ${small} voor ${big}. Dus is ${small} minder.`,
  moreDigits: (big, x, small, y) =>
    `${big} het ${x} syfers. ${small} het net ${y}. Dus is ${big} meer.`,
  firstDifferent: (place, a, b) =>
    `Kyk van links af. Die ${place} is die eerste wat verskil: ${a} en ${b}.`,
  digitMore: (x, y, big) => `${x} is meer as ${y}. Dus is ${big} meer.`,
  sayInOrder: (list) => `As jy tel, sê jy hulle in hierdie volgorde: ${list}.`,
  otherWay: (list) => `Nou andersom: ${list}.`,
  fewDigits: (list, n) =>
    n === 1
      ? `${list} het die minste syfers en is dus die kleinste.`
      : `${list} het die minste syfers en is dus die kleinste.`,
  lookFirst: (place, digits) => `Kyk van links af na die ${place}: ${digits}.`,
  startSame: (a, b, place, x, y) =>
    `${a} en ${b} begin dieselfde. By die ${place} is ${x} minder as ${y}.`,
  soLess: (n) => `${n} is dus minder.`,
  moreOf: (a, b) => `${a} is meer as ${b}.`,
  sameAmount: (a) => `Albei is ${a}. Dit is ewe veel.`,
  signOpens: (sentence) => `Die oop kant van die teken is by die groter getal: ${sentence}.`,
  equalSign: (sentence) => `Ewe veel kry die gelykaanteken: ${sentence}.`,
  touchEach: (list) => `Raak een keer aan elkeen: ${list}. Die laaste getal sê hoeveel daar is.`,
  bundles: (t, sum) =>
    t === "1" ? `1 bondel van tien is ${sum}.` : `${t} bondels van tien is ${sum}.`,
  bigBundles: (h, sum) =>
    h === "1" ? `1 groot bondel is ${sum}.` : `${h} groot bondels is ${sum}.`,
  loose: (n) => (n === "1" ? "Daar is 1 los stokkie." : `Daar is ${n} los stokkies.`),
  nameParts: (n, parts) => `Breek ${n} op: ${parts}.`,
  tensOnes: (n, t, o, ten) =>
    `${n} is ${t} ${t === "1" ? "tien" : "tiene"} en ${o} ${o === "1" ? "een" : "ene"}. ${t} ${t === "1" ? "tien" : "tiene"} is ${ten}: ${ten} + ${o} = ${n}.`,
  isCalled: (n, word) => `${n} is ${word}.`,
  zeroName: (word) => `0 beteken daar is niks. Ons sê ${word}.`,
  countedWord: (n, words) => `Tel hardop tot by ${n}: ${words}.`,

  nextInYear: (list) => `Sê hulle in volgorde op: ${list}.`,
  startsAgain: (last, first) => `Ná ${last} begin dit weer by ${first}.`,
  daysOn: (day, k, list) => `Begin ná ${day} en tel ${k} dae: ${list}.`,
  findThen: (x, left, ans) =>
    `Sit jou vinger op ${x}. Gaan een prentjie na ${left ? "links" : "regs"}: ${ans}.`,
  countTo: (list) => `Tel van links af tot by die omkringde een: ${list}.`,

  round: "Dit het een ronde rand. Dit het geen reguit sye en geen hoeke nie.",
  square: "Dit het 4 reguit sye wat almal ewe lank is, en 4 regte hoeke.",
  rectangle:
    "Dit het 4 reguit sye en 4 regte hoeke. Die lang sye en die kort sye is nie ewe lank nie.",
  parallelogram:
    "Albei pare teenoorstaande sye is ewewydig. Die sye is nie almal ewe lank nie, en die hoeke is nie regte hoeke nie.",
  rhombus: "Al 4 sye is ewe lank. Die hoeke is nie regte hoeke nie.",
  trapezium: "Dit het 4 sye. Net een paar teenoorstaande sye is ewewydig.",
  kite: "Dit het twee ewe lang sye langs mekaar, en twee ewe kort sye langs mekaar.",
  sidesName: (n, name) => `'n Vorm met ${n} reguit sye is 'n ${name}.`,
  fourSided:
    "Die sye is nie almal ewe lank nie en die hoeke is nie regte hoeke nie. Dit het dus nie 'n ander naam hier nie.",
  thatIs: (name) => `So 'n vorm noem ons 'n ${name}.`,
  countEach: (list, corners) => `Tel elke ${corners ? "hoek" : "sy"} een keer: ${list}.`,
  lookSolid: (hint) => `Kyk mooi: ${hint}.`,
  notCube: "Hulle is nie almal ewe groot nie, dus is dit nie 'n kubus nie.",
  solidEnds: (ends, round, sum) => `Die twee ente: ${ends}. Reg rondom: ${round}. ${sum}.`,
  solidEdges: (a, b, sum) => `Om elke ent: ${a} en ${a}. Van ent tot ent: ${b}. ${sum}.`,
  solidCorners: (a, sum) => `Elke ent het ${a} hoekpunte. ${sum}.`,
  pyramidFaces: (k, sum) => `Die basis: 1. Driehoeke rondom: ${k}. ${sum}.`,
  pyramidEdges: (k, sum) => `Om die basis: ${k}. Op na die punt: ${k}. ${sum}.`,
  pyramidCorners: (k, sum) => `Om die basis: ${k}. Die punt bo: 1. ${sum}.`,
  noFold:
    "Dit maak nie saak hoe jy dit vou nie: die twee helftes pas nooit presies nie. Daar is dus 0 simmetrielyne.",
  folds: (n) =>
    n === 1
      ? "Daar is net 1 manier om dit te vou sodat die helftes presies pas."
      : `Daar is ${n} maniere om dit te vou sodat die helftes presies pas.`,
  foldBoth: "Vou dit regop en plat deur die middel: 2. Vou dit van hoek tot hoek: nog 2.",
  foldFlat: "Vou dit regop en plat deur die middel. Van hoek tot hoek pas die helftes nie.",
  foldCorners: "Vou dit van hoek tot hoek, op albei maniere.",
  foldTop: "Vou dit van die boonste punt reguit af, sodat links op regs val.",
  foldOdd: (n) => `Vou van elke hoek tot by die middel van die sy oorkant. Daar is ${n} hoeke.`,
  foldEven: (half, sum) =>
    `Vou van hoek tot oorstaande hoek: ${half}. Vou van die middel van 'n sy tot die middel van die sy oorkant: ${half}. ${sum}.`,
  rowsCount: (list) => `Tel die gekleurde blokkies in elke ry: ${list}.`,
  oneLayer: (sum, one) => `Die onderste laag: ${sum} ${one ? "kubus" : "kubusse"}.`,
  layers: (h, sum) => (h === "1" ? "Daar is net 1 laag." : `Daar is ${h} lae: ${sum}.`),
  boxLayer: (sum, one) => `Een laag, 1 cm hoog: ${sum} ${one ? "kubus" : "kubusse"} van 1 cm³.`,
  boxLayers: (h, sum) =>
    h === "1"
      ? "Die boks is net 1 cm hoog, dus is daar net 1 laag."
      : `Die boks is ${h} cm hoog. Dit is dus ${h} lae: ${sum}.`,
  squaresFit: (l, b) =>
    `${b} ${b === "1" ? "ry" : "rye"} van ${l} ${l === "1" ? "vierkant" : "vierkante"} van 1 cm² pas daarin.`,
  halfOf: (b, h, sum) => `Teken 'n reghoek van ${b} by ${h} daarom: ${sum}.`,
  triangleHalf: (sum) => `Die driehoek is presies die helfte daarvan: ${sum}.`,
  threeFaces: (sums) => `Drie vlakke: ${sums}.`,
  facePairs: (sum) => `Oorkant elke vlak is daar nog so een. Dit is dus twee keer soveel: ${sum}.`,
  growSquares: (n, sum) =>
    `Lê 1 stokkie neer. Dan kry elke vierkant 3 by. Met ${n} vierkante: ${sum}.`,
  growTriangles: (n, sum) =>
    `Lê 1 stokkie neer. Dan kry elke driehoek 2 by. Met ${n} driehoeke: ${sum}.`,
  dotRows: (n, sum) => `Daar is ${n} rye met ${n} kolle in elk: ${sum}.`,
  enlarged: (k, sum) => `Vergroot met ${k}: elke sy word ${k} keer so lank. ${sum}.`,
  reduced: (k, sum) => `Verklein met ${k}: elke sy word deur ${k} gedeel. ${sum}.`,

  longAt12: "Die lang wyser is by 12. Dit is dus presies op die uur.",
  shortAt: (h) => `Die kort wyser is by ${h}.`,
  longAt6: "Die lang wyser is by 6. Dit is halfpad om.",
  halfway: (a, b) => `Die kort wyser is halfpad tussen ${a} en ${b}. Ons noem die uur wat kom.`,
  longAt3: "Die lang wyser is by 3. Dit is 'n kwart van die uur.",
  longAt9: "Die lang wyser is by 9. Daar is nog 'n kwart van die uur oor.",
  minutesFrom12: (n) => `Tel die minute van 12 tot by die lang wyser: ${n}.`,
  shortPast: (h) => `Die kort wyser is verby ${h}.`,
  shortNearly: (h) => `Die kort wyser is amper by ${h}.`,
  soTime: (t) => `Dit is dus ${t}.`,
  hoursOn: (from, list) => `Begin by ${from}. Tel elke uur wat verbygaan: ${list}.`,
  noFullHour: "Geen vol uur gaan verby nie. Dit is net 'n halfuur.",
  soLong: (length) => `Dit maak ${length}.`,
  toHour: (a, b, n) => `Van ${a} tot ${b} is ${n} minute.`,
  fullHours: (a, b, sum) => `Van ${a} tot ${b} is vol ure: ${sum} minute.`,
  allMinutes: (sum) => `Al die minute saam: ${sum}.`,
  unitOne: {
    seconds: "sekonde",
    minutes: "minuut",
    hours: "uur",
    days: "dag",
    weeks: "week",
    months: "maand",
    years: "jaar",
  },
  unitMany: {
    seconds: "sekondes",
    minutes: "minute",
    hours: "uur",
    days: "dae",
    weeks: "weke",
    months: "maande",
    years: "jaar",
  },
  oneUnit: (one, per, small) => `1 ${one} het ${per} ${small}.`,
  manyUnits: (k, per, sum) => `Dus ${k} keer ${per}: ${sum}.`,
  sameHour: (a, b, sum) => `Net die minute verander, van ${a} na ${b}: ${sum}.`,
  restOfHour: (a, sum) => `'n Uur het 60 minute en ${a} is verby: ${sum}.`,
  remember: (fact) => `Hierdie een is goed om te onthou: ${fact}.`,
  everyBig: (big, per, small) => `Elke ${big} is ${per} ${small}.`,
  soManyBig: (n, big, sum, small) => `${n} ${big} is ${n} keer soveel: ${sum} ${small}.`,
  partOfBig: (fr, big, d, one, all) =>
    `Vir ${fr} ${big}, verdeel 1 ${big} in ${d} gelyke dele: ${one}.${all}`,
  takeSome: (k, sum) => ` Neem ${k} daarvan: ${sum}.`,
  fillsBig: (per, small, big) => `${per} ${small} maak 1 ${big}.`,
  howOften: (per, n, sum) => `Kyk dus hoeveel keer ${per} in ${n} pas: ${sum}.`,
  dayParts: "'n Nuwe dag begin om 00:00. Middag is 12:00.",
  afterNoon: (h, sum) => `${h} nm. is ${h} uur ná die middag: ${sum}`,
  morning: (t) => `Dit is voor die middag. Die ure bly dus dieselfde: ${t}.`,
  midnight: (t) => `12 vm. is die begin van die dag. Ons skryf 0 ure: ${t}.`,
  midnightBack: (t) => `00 uur is die begin van die dag. Ons sê 12 vm.: ${t}.`,
  noon: (t) => `12 nm. is die middag self. Die 12 bly: ${t}.`,

  cutInto: (n, d, sum) => `Verdeel ${n} in ${d} gelyke dele. Een deel: ${sum}.`,
  takeParts: (k, sum) => `Neem ${k} van die dele: ${sum}.`,
  takeOne: (one) => `Jy het net 1 deel nodig: ${one}.`,
  samePieces: (one) => `Die stukke is almal ewe groot: elke stuk is ${one}.`,
  soMore: (a, b, big) => `${a} stukke is meer as ${b}. Dus is ${big} groter.`,
  smallerParts: (k) => `Sny elke deel in ${k} gelyke kleiner dele.`,
  whereFrom: (sum, k) => `${sum}. Sny dus elke deel in ${k} gelyke kleiner dele.`,
  stillSame: (eq) => `Nou is daar meer dele, maar hulle is kleiner. Dit bly ewe veel: ${eq}.`,
  countThem: (list) => `Tel die klein dele: ${list}.`,
  joinParts: (k) => `Sit elke ${k} klein dele saam as 1 groter deel. Dan is daar minder dele.`,
  dividesBoth: (k, n, d) => `${k} is die grootste getal wat in sowel ${n} as ${d} deel.`,
  fewerParts: (sums, eq) => `${sums}. Dit bly ewe veel: ${eq}.`,
  asFractions: (eqs) => `Skryf alles as stukke: ${eqs}.`,
  makeSame: (eqs) => `Sny hulle in stukke wat ewe groot is: ${eqs}.`,
  countPieces: (sum, ans) => `Tel nou die stukke: ${sum}. Dit is ${ans}.`,
  sameAs: (a, b) => `${a} is net so veel as ${b}.`,
  soItIs: (x) => `Dit is dus ${x}.`,
  tryPrimes: (list, n, many) =>
    many
      ? `Probeer die klein priemgetalle: ${list}. Nie een deel presies in ${n} nie.`
      : `Probeer ${list}. Dit deel nie presies in ${n} nie.`,
  enoughTried: (sum, n) => `${sum} is klaar meer as ${n}. Ons kan dus ophou.`,
  goesIn: (x, op) => `${x} gaan in. Die blokkie sê ${op}.`,
  nextBox: (x, op) => `${x} gaan in die volgende blokkie in. Dit sê ${op}.`,
  otherCircle: {
    centre: "Dit is een punt, nie 'n lyn nie. Elke punt op die rand is ewe ver daarvan.",
    radius: "Dit stop by die middelpunt. Dit is dus die helfte van 'n middellyn.",
    diameter: "Van die middelpunt af is dit na elke kant 'n radius.",
    circumference: "Dit gaan nie deur die sirkel nie: dit is die rand, heeltemal om.",
    chord: "'n Middellyn gaan wel deur die middelpunt.",
  },
  otherLines: {
    parallel: "Al trek jy hulle hoe ver, hulle kruis nie.",
    perpendicular: "Sit die hoek van 'n bladsy waar hulle ontmoet: dit pas.",
    segment: "Dit stop aan albei kante. Jy kan dus meet hoe lank dit is.",
    ray: "Soek die kant wat stop, en die kant wat aangaan.",
    line: "Dit het geen eindpunt nie. Jy kan dus nie meet hoe lank dit is nie.",
  },
  divideBoth: (k, eq) => `Deel bo en onder deur ${k}: ${eq}.`,
  wholes: (all, k, left) =>
    `${all} is ${k} ${k === 1 ? "heel" : "heles"}${left && `, en ${left} bly oor`}.`,
  shareEach: (d) => `Sny elkeen in ${d} gelyke stukke, 'n stuk vir elke maat.`,
  shareGet: (k, one, ans) =>
    k === "1" ? `Elkeen kry 1 stuk: ${ans}.` : `Elkeen kry ${k} stukke van ${one}: ${ans}.`,
  timesPieces: (k, fr, sum) => `${k} keer ${fr} is ${sum} stukke.`,
  everyPiece: (one, ans) => `Elke stuk is ${one}. Dit is dus ${ans}.`,
  partOfPart: (a, b) => `${a} × ${b} beteken ${a} van ${b}.`,
  cutAgain: (d1, d2, all) =>
    `Sny die geheel in ${d2} dele en elke deel in ${d1}. Dit maak ${all} klein stukkies.`,
  takeSmall: (sum, ans) => `Jy neem ${sum} daarvan: ${ans}.`,

  outOf100: (p, fr) => `${p}% is ${p} uit elke 100. Dit is ${fr}.`,
  allOfIt: (n) => `100% is alles: ${n}.`,
  asDecimal: (k, x) => `${k} honderdstes is ${x}.`,
  asPercent: (k, p) => `${k} uit 100 is ${p}.`,
  cutHundred: (eqs) => `Skryf dit met 100 stukke in die heel: ${eqs}.`,
  percentIs: (p, fr) => `${p} is ${p.replace("%", "")} uit 100: ${fr}.`,
  inHundredths: (x, fr) => `${x} is ${fr.split("/")[0]} honderdstes: ${fr}.`,
  onePart: (d, sum) => `Verdeel die bedrag in ${d} gelyke dele: ${sum}.`,
  sameSoFar: (list) => `Voor is hulle dieselfde: ${list}.`,
  fillPlaces: (eq) => `Gee albei ewe veel syfers ná die komma: ${eq}.`,
  decimalPlaceDiffers: (place, x, y, big) =>
    `Kyk na die ${place}: ${x} is meer as ${y}. Dus is ${big} groter.`,
  wholeDiffers: (x, y, big) =>
    `Kyk eers na die heelgetalle: ${x} is meer as ${y}. Dus is ${big} groter.`,
  guess: (what, est) => `Skat eers: ${what} is omtrent ${est}.`,
  lessThan: (a, b) => `Skat eers: ${a} is minder as 1. Die antwoord is dus minder as ${b}.`,
  asPlaces: (place, sum) => `Tel alles in ${place}: ${sum}.`,
  backToComma: (n, place, ans) => `${n} ${place} is ${ans}.`,
  withoutCommas: (sum) => `Maal nou sonder die kommas: ${sum}.`,
  commaByGuess: (est, ans) => `Die antwoord moet naby ${est} wees. Die komma kom dus hier: ${ans}.`,
  commaByTens: (k, ans) =>
    `Sonder die kommas was die getalle saam ${k} keer te groot. Maak dit dus ${k} keer kleiner: ${ans}.`,
  digitsMove: (k, bigger, places, ans) =>
    `Elke syfer word ${k} keer ${bigger ? "meer" : "minder"} werd. Dit skuif dus ${places} ${places === 1 ? "plek" : "plekke"} na ${bigger ? "links" : "regs"}: ${ans}.`,
  liesBetween: (n, a, b) => `${n} lê tussen ${a} en ${b}.`,
  middleOf: (mid) => `Halfpad is ${mid}.`,
  pastMiddle: (n, past, ans) =>
    `${n} is ${past ? "verby" : "voor"} halfpad. Dit is dus nader aan ${ans}.`,
  onMiddle: (n, ans) => `${n} is presies halfpad. Dan rond ons altyd op: ${ans}.`,
  nextDigit: (d, up) =>
    d === "5"
      ? "Die volgende syfer is 5. Dit is presies in die middel, en dan rond ons op."
      : `Die volgende syfer is ${d}. Dit is dus nader aan die ${up ? "groter" : "kleiner"} een.`,
  soRound: (ans) => `Afgerond is dit ${ans}.`,

  swapAdd: "Dit maak nie saak watter hoeveelheid jy eerste neersit nie. Saam bly dit ewe veel.",
  swapTimes: "Draai die rye kolletjies 'n kwartdraai. Dit bly dieselfde kolletjies.",
  regroupAdd:
    "Al drie getalle word bymekaargetel. Dit maak dus nie saak watter twee jy eerste optel nie.",
  regroupTimes:
    "Al drie getalle word met mekaar gemaal. Dit maak dus nie saak watter twee jy eerste maal nie.",
  splitTimes: (a, n, x, y) =>
    `${n} is ${x} + ${y}. ${a} groepe van ${n} is dus net so veel as ${a} groepe van ${x} en ${a} groepe van ${y}.`,
  brackets: (sum) => `Hakies hoort bymekaar. Doen hulle dus eerste: ${sum}.`,
  powersFirst: (sums) => `Doen eers magte en wortels. ${sums}.`,
  powersThen: (sums) => `Doen dan die magte en wortels: ${sums}.`,
  because: (eq, why) => `${eq}, want ${why}`,
  timesFirst: (sum) => `× en ÷ maak of verdeel groepe. Doen dit voor + en −: ${sum}.`,
  leftToRight: (sum) => `Werk van links na regs: ${sum}.`,
  then: (sum) => `Dan ${sum}.`,
  meansTimes: (term, times) => `${term} beteken ${times}.`,
  putIn: (x, term) => `Sit ${x} in die plek van x: ${term}.`,

  timesItself: (b, k, eq) =>
    `Tel hoeveel keer ${b} daar staan: ${k}. Dit is die klein getal bo: ${eq}.`,
  powerSays: (b, e, times, eq) =>
    `Die klein ${e} sê: skryf ${b} ${times} keer neer en maal. ${eq}.`,
  squareMeans: (p, b, eq) => `${p} beteken ${b} rye van ${b}: ${eq}.`,
  cubeMeans: (p, b, eq) => `${p} beteken ${b} word drie keer geskryf en gemaal: ${eq}.`,
  rootAsks: (n, three, eq) =>
    `Watter getal, ${three ? "drie" : "twee"} keer geskryf en gemaal, gee ${n}? ${eq}.`,

  startOn: (a) => `Begin by ${a} op die getallelyn.`,
  goRight: (k, ans) => `As jy ${k} bytel, skuif jy ${k} na regs: ${ans}.`,
  goLeft: (k, ans) => `As jy ${k} wegneem, skuif jy ${k} na links: ${ans}.`,
  addNegative: (b, k, ans) => `As ${b} bykom, word dit ${k} minder. Gaan ${k} na links: ${ans}.`,
  takeNegative: (b, k, ans) =>
    `As 'n skuld van ${k} wegval, is jy ${k} ryker. Dus gaan − ${b} ${k} na regs: ${ans}.`,
  furtherRight: (big, small) =>
    `Op die getallelyn is ${big} regs van ${small}. Verder regs is altyd groter.`,

  partOf: (whole, part) =>
    `${whole} is die geheel en ${part} is een deel. Die ander deel is wat oorbly.`,
  putBack: (part, left) => `${part} is weggeneem en ${left} het oorgebly. Sit hulle weer bymekaar.`,
  groupsBack: (q, d) => `As ${d} presies ${q} keer daarin pas, was dit ${q} groepe van ${d}.`,
  shareBack: (n, q) => `Hoeveel keer pas ${q} in ${n}? Dit is die getal wat jy soek.`,
  check: (sentence) => `Dit pas: ${sentence}.`,

  topOfBar: (label, n) =>
    `Gaan van die bopunt van die staaf vir ${label} reguit na die kant: ${n}.`,
  picturesOf: (label, k, per, sum) =>
    `${label} het ${k} ${k === 1 ? "prentjie" : "prentjies"}, en elkeen is ${per} werd: ${sum}.`,
  tallyLoose: (label, k) => `${label}: daar is geen vol bondel van 5 nie. Tel die strepies: ${k}.`,
  oneEach: (label, k) =>
    `${label} het ${k === "1" ? "1 prentjie" : `${k} prentjies`}. Elkeen is 1. Dus ${k}.`,
  tallyOf: (label, sum) => `${label}: tel eers die bondels van 5, dan die los strepies. ${sum}.`,
  difference: (sum) => `Die verskil sê hoeveel meer: ${sum}.`,
  allTogether: (sum) => `Sit almal bymekaar: ${sum}.`,
  onePiece: (n, d, sum, one) =>
    `Die sirkel het ${d} gelyke dele. Een deel is ${sum} ${one ? "leerder" : "leerders"}.`,
  piecesOf: (label, k, sum) =>
    k === "1" ? `${label} het 1 deel: ${sum}.` : `${label} het ${k} dele: ${sum}.`,
  modeCount: (n, k) => `${n} kom ${k} keer voor. Elke ander getal kom minder kere voor.`,
  modeIs: "Die modus is die getal wat die meeste voorkom.",
  medianIs: "Die mediaan is die middelste getal wanneer hulle in volgorde is.",
  sortFirst: (list) => `Sit hulle in volgorde: ${list}.`,
  middle: (each, ans) => `${ans} is in die middel: aan elke kant is ${each} getalle.`,
  addAll: (sum) => `Sit alles bymekaar: ${sum}.`,
  shareAll: (k, sum) => `Verdeel dit gelykop oor die ${k} getalle: ${sum}.`,
  biggestSmallest: (sum) =>
    `Die omvang is hoe ver dit van die kleinste tot by die grootste is: ${sum}.`,
  sides: { coin: "kop of stert", dice: "1, 2, 3, 4, 5 of 6" },
  canGet: (list, n) => `Jy kan ${list} kry: dit is ${n}.`,
  spinnerGets: (n) => `Die tolletjie kan op elkeen van sy ${n} dele stop.`,
  eachWithEach: (a, b, sum) =>
    `Die eerste het ${a} uitkomste. By elkeen daarvan kan die tweede nog ${b} gee: ${sum}.`,

  onePen: (_k, sum) => `Elke pen kos ewe veel. 1 pen: ${sum}.`,
  manyPens: (k, sum) => `${k} penne: ${sum}.`,
  allParts: (sum) => `Tel al die dele: ${sum}.`,
  onePartIs: (sum) => `Een deel: ${sum}.`,
  getsParts: (who, k, sum) => `${who} kry ${k} ${k === "1" ? "deel" : "dele"}: ${sum}.`,
  oneYear: (p, r, sum) => `1% van ${p} is ${p} ÷ 100. Dus is ${r}%: ${sum}.`,
  moreYears: (y, sum) =>
    y === "1"
      ? "Die geld word net 1 jaar gespaar. Dit is dus al die rente."
      : `Dit kom elke jaar by. ${y} jaar: ${sum}.`,

  smallPrimes: (sums) => `Deel oor en oor deur die kleinste priemgetal wat pas: ${sums}.`,
  allPrimes: (last, product) => `${last} is 'n priemgetal. Hou dus op. Saam: ${product}.`,
  factorsOf: (n, list) => `Faktore van ${n}: ${list}.`,
  multiplesOf: (n, list) => `Veelvoude van ${n}: ${list}.`,
  inBothBiggest: (list, ans) => `In albei lyste: ${list}. Die grootste is ${ans}.`,
  inBothFirst: (ans) => `${ans} is die eerste getal in albei lyste.`,
  ruleFits: (rule) => `Die reël ${rule} pas by elke kolom.`,
  goesUpBy: (d) => `Die onderste ry word elke keer ${d} meer, dus × ${d}.`,
  goesDownNot: (sum, need, more) => `${sum}, maar ons soek ${need}. Dus ook ${more}.`,
  fitsToo: (sum) => `Toets dit: ${sum}. Dit pas.`,
  eachTime: (op, k, sum) =>
    `${{ "+": `Tel elke keer ${k} by`, "−": `Neem elke keer ${k} weg`, "×": `Maal elke keer met ${k}`, "÷": `Deel elke keer deur ${k}` }[op]}: ${sum}.`,
  jumpGrows: (d, up, next, sum) =>
    `Elke sprong is ${d} ${up ? "groter" : "kleiner"} as die vorige een. Hierdie sprong is ${next}: ${sum}.`,
  goBack: (op, k, sum) =>
    `${{ "+": `Tel elke keer ${k} by`, "−": `Neem elke keer ${k} weg`, "×": `Maal elke keer met ${k}`, "÷": `Deel elke keer deur ${k}` }[op]}. Hier gaan ons terug: ${sum}.`,
  shapesMake: (k, x, n, sum) => `${k} ${x} maak ${n}. Een ${x} is dus ${sum}.`,
  thenShape: (x, sum) => `Vir ${x} bly dan oor: ${sum}.`,
  inPairs: "Maak pare. As niks oorbly nie, is dit ewe. As 1 oorbly, is dit onewe.",
  tensPair: "Tiene maak altyd pare. Kyk dus net na die ene.",
  onesPair: (d, k, left) =>
    d === "0"
      ? "Daar is 0 ene. Niks bly dus oor nie."
      : `${d} maak ${k} ${k === 1 ? "paar" : "pare"}, en ${left ? "1" : "niks"} bly oor.`,
  useRule: (x, sum) => `Vir ${x}: ${sum}.`,
};
