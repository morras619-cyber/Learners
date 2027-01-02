/** Afrikaanse woorde vir die "hoekom"-verduidelikings (KONSEP; 'n onderwyser moet dit nog nagaan). */
import type { WhyMessages } from "./why-en";
import { capital } from "./why-en";
import { inThe } from "./how-to-2-af";

export const whyAf: WhyMessages = {
  and: "en",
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
  samePlacesOn: (sums) => `Dan die kleiner plekke: ${sums}.`,
  onlyOne: (all, many = all.length > 1, nums = all.join(" en ")) =>
    many
      ? `By ${nums} kom niks by nie: hulle bly net so.`
      : `By ${nums} kom niks by nie: dit bly net so.`,
  together: (sum) => `Sit die dele bymekaar: ${sum}.`,
  inPartsOn: (sums) => `Dan die kleiner dele: ${sums}.`,
  inParts: (n, sums) => `Neem ${n} in dele weg: ${sums}.`,
  stepsOf: (a, b, k, size, list, on) =>
    k === "1"
      ? `${on ? `Tel een keer ${size} by` : `Neem een keer ${size} weg`}: ${list}.`
      : `Begin by ${a}. Om ${b} ${on ? "by te tel" : "weg te neem"}, tel ${k} keer ${on ? "aan" : "terug"} in ${inThe(size)}: ${list}.`,

  groupsMean: (a, b) => `${a} × ${b} beteken ${a} groepe van ${b}.`,
  noGroups: "0 groepe, of groepe van 0, maak niks: 0.",
  oneGroup: (n) => `Een groep van ${n} is net ${n}.`,
  onesEach: (n) => `${n} groepe met 1 in elkeen maak ${n}.`,
  countIn: (n, times, list) => `Tel ${times} keer in ${inThe(n)}: ${list}.`,
  turnRound: (a, b) => `${a} groepe van ${b} is net soveel soos ${b} groepe van ${a}.`,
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
  groupsMake: (q, sum) => `${q} ${q === "1" ? "groep" : "groepe"}: ${sum}.`,
  stillLeft: (left) => `${left} is nog oor.`,
  moreFit: (n, sum) => (n === "1" ? `Nog 1 groep pas: ${sum}.` : `Nog ${n} groepe pas: ${sum}.`),
  groupsTogether: (sum) => `Al die groepe saam: ${sum}.`,
  leftOver: (r, d) => `${r} bly oor. Dit is te min vir nog 'n groep van ${d}.`,

  comesTogether: "Dit kom bymekaar. Ons tel dus op.",
  goesAway: "'n Deel gaan weg. Ons trek dus af.",
  equalGroups: (a, b) => `Daar is ${a} gelyke groepe van ${b}.`,
  sharedOut: (n, k) =>
    `${n} word gelykop tussen ${k} verdeel. Gee elke kind 1: daarvoor het jy ${k} nodig.`,
  roundsEach: (q) =>
    q === "1"
      ? "Dit is 1 rondte, dus kry elke kind 1."
      : `Dit is ${q} rondtes, dus kry elke kind ${q}.`,
  cutUp: (n, k) =>
    `Ons maak ${k} gelyke dele van ${n}. Sit 1 in elke deel: daarvoor het jy ${k} nodig.`,
  eachPartHas: (q) => `Elke groep sit 1 in elke deel. Elke deel is dus ${q}.`,
  giveOut: (k, list, each) =>
    `Een rondte is ${k}: elke kind kry 1. Tel: ${list}. Dit is ${each} ${each === 1 ? "rondte" : "rondtes"}. Elke kind kry dus ${each}.`,
  leftInBox: (r) => `${r} bly oor: te min vir nog 'n rondte.`,
  bothPrices: (sum) => `Die twee pryse saam: ${sum}.`,
  addPrices: "Ons tel die twee pryse op.",
  change: "Jou kleingeld is die geld wat jy te veel betaal het.",
  newPriceUp: (sum) => `Die prys styg met soveel: ${sum}.`,
  newPriceDown: (sum) => `Die prys daal met soveel: ${sum}.`,

  countRows: (rows) => `Tel elke ry: ${rows}.`,
  isMost: (n, most, two, name) =>
    `${n} is ${two ? (most ? "meer" : "minder") : most ? "die meeste" : "die minste"}. Dit is ${name} se ry.`,
  sameRows: (n) => `Twee rye het ${n}. Daardie twee het ewe veel.`,
  rowsInOrder: (nums, down) =>
    `Begin by die ${down ? "meeste" : "minste"}: ${nums.join(", dan ")}. Lees die name by daardie rye.`,
  comesAfter: (n, ans) => `Tel een aan van ${n} af: ${n}, ${ans}.`,
  comesBefore: (n, ans) => `Tel een terug van ${n} af: ${n}, ${ans}.`,
  inBetween: (a, ans, b) => `Tel van ${a} af: ${a}, ${ans}, ${b}. Net ${ans} is tussenin.`,
  countsFirst: (small, big) => `As jy tel, sê jy ${small} voor ${big}. Dus is ${small} minder.`,
  moreDigits: (big, x, small, y) =>
    `${big} het ${x} syfers. ${small} het net ${y}. Dus is ${big} meer.`,
  firstDifferent: (place, a, b) =>
    `Kyk van links af. Die ${place} is die eerste wat verskil: ${a} en ${b}.`,
  digitMore: (x, y, big) => `${x} is meer as ${y}. Dus is ${big} meer.`,
  sayInOrder: (all) =>
    `As jy tel, sê jy ${all[0]} eerste${all.length > 2 ? `, dan ${all.slice(1, -1).join(", ")}` : ""}, en ${all.at(-1)} laaste.`,
  otherWay: "Die laaste een wat jy sê, is die grootste. Dit kom dus eerste.",
  checkPairs: (up) => `Kontroleer elke paar: die een voor is altyd ${up ? "kleiner" : "groter"}.`,
  fewDigits: (list) => `${list} het die minste syfers en is dus die kleinste.`,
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
  countTo: (list) => `Begin links. Raak aan elkeen: ${list}.`,
  stopAt: (ans) => `Stop by die sirkel. Dit is ${ans}.`,

  round: "Dit het een ronde rand. Dit het geen reguit sye en geen hoeke nie.",
  square: "Al 4 sye is ewe lank. Dit het 4 regte hoeke.",
  rectangle: "Dit het 4 reguit sye en 4 regte hoeke. Twee sye is langer as die ander twee.",
  parallelogram:
    "Albei pare teenoorstaande sye is ewewydig. Die sye is nie almal ewe lank nie, en die hoeke is nie regte hoeke nie.",
  rhombus: "Al 4 sye is ewe lank. Die hoeke is nie regte hoeke nie.",
  trapezium: "Dit het 4 sye. Net een paar teenoorstaande sye is ewewydig.",
  kite: "Twee lang sye langs mekaar is ewe lank. Twee kort sye langs mekaar is ook ewe lank.",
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
  pyramidEdges: (k, sum) => `Om die basis: ${k}. Boontoe na die punt: ${k}. ${sum}.`,
  pyramidCorners: (k, sum) => `Om die basis: ${k}. Die punt bo: 1. ${sum}.`,
  noFold:
    "Dit maak nie saak hoe jy dit vou nie: die twee helftes pas nooit presies nie. Daar is dus 0 simmetrielyne.",
  folds: (n) =>
    n === 1
      ? "Daar is net 1 manier om dit te vou sodat die helftes presies pas."
      : `Daar is ${n} maniere om dit te vou sodat die helftes presies pas.`,
  foldBoth:
    "Vou van die middel van 'n sy tot die middel van die sy oorkant: 2 maniere. Vou van hoek tot hoek: nog 2.",
  foldFlat:
    "Vou van die middel van 'n sy tot die middel van die sy oorkant, op albei maniere. Van hoek tot hoek pas die helftes nie.",
  foldCorners: "Vou dit van hoek tot hoek, op albei maniere.",
  foldTip: "Vou van die hoek tussen die twee gelyke sye tot by die middel van die derde sy.",
  foldKite: "Vou van die hoek tussen die twee kort sye tot by die hoek tussen die twee lang sye.",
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
  noFullHour: "Geen volle uur gaan verby nie. Dit is net 'n halfuur.",
  soLong: (length) => `Dit maak ${length}.`,
  toHour: (a, b, n) => `Van ${a} tot ${b} is ${n} minute.`,
  fullHours: (a, b, sum) => `Van ${a} tot ${b} is volle ure: ${sum} minute.`,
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
  afterNoon: (h, sum) => `${sum}. Dit is dus ${h} uur ná die middag.`,
  morning: (t) => `Dit is voor die middag. Die ure bly dus dieselfde: ${t}.`,
  midnight: (t) => `12 vm. is die begin van die dag. Ons skryf 0 ure: ${t}.`,
  midnightBack: (t) => `00 uur is die begin van die dag. Ons sê 12 vm.: ${t}.`,
  noon: (t) => `12 nm. is die middag self. Die 12 bly: ${t}.`,

  cutInto: (n, d, sum) => `Verdeel ${n} in ${d} gelyke dele. Een deel: ${sum}.`,
  takeParts: (k, sum) => `Neem ${k} van die dele: ${sum}.`,
  takeOne: "Jy het net 1 deel nodig. Jy kan dus hier ophou.",
  samePieces: (one) => `Die stukke is almal ewe groot: elke stuk is ${one}.`,
  soMore: (a, b, big) => `${a} stukke is meer as ${b}. Dus is ${big} groter.`,
  smallerParts: (k) => `Sny elke deel in ${k} gelyke kleiner dele.`,
  whereFrom: (from, to, sum, k, top) =>
    `Daar was ${from} ${top ? "ingekleurde dele" : "dele"}. Nou is daar ${to}: ${sum}. Elke deel is dus in ${k} gesny.`,
  stillSame: (eq) => `Nou is daar meer dele, maar hulle is kleiner. Dit bly ewe veel: ${eq}.`,
  countThem: (list) => `Tel die klein dele: ${list}.`,
  joinParts: (k) => `Sit elke ${k} klein dele saam as 1 groter deel. Dan is daar minder dele.`,
  dividesBoth: (k, n, d) => `${k} is die grootste getal wat in sowel ${n} as ${d} deel.`,
  fewerParts: (sums, eq) => `${sums}. Dit bly ewe veel: ${eq}.`,
  asFractions: (eqs) => `Skryf alles as stukke: ${eqs}.`,
  makeSame: (eqs) => `Sny hulle in stukke wat ewe groot is: ${eqs}.`,
  countPieces: (sum, ans) => `Tel nou die stukke: ${sum}. Dit is ${ans}.`,
  sameAs: (a, b) => `${a} is net soveel soos ${b}.`,
  soItIs: (x) => `Dit is dus ${x}.`,
  tryPrimes: (list, n, many) =>
    many
      ? `Probeer die klein priemgetalle: ${list}. Nie een deel presies in ${n} nie.`
      : `Probeer ${list}. Dit deel nie presies in ${n} nie.`,
  enoughTried: (sum, n) => `${sum} is reeds meer as ${n}. Ons kan dus ophou.`,
  goesIn: (x, op) => `${x} gaan in. Die blokkie sê ${op}.`,
  nextBox: (x, op) => `${x} gaan in die volgende blokkie in. Dit sê ${op}.`,
  otherCircle: {
    centre: "Dit is een punt, nie 'n lyn nie. Elke punt op die rand is ewe ver daarvan.",
    radius: "Dit stop by die middelpunt. Dit is dus die helfte van 'n middellyn.",
    diameter: "Van die middelpunt af is dit na elke kant 'n radius.",
    circumference: "Gaan een keer met jou vinger om die rand: dit is die omtrek.",
    chord: "'n Middellyn gaan wel deur die middelpunt.",
  },
  otherLines: {
    parallel: "Hoe ver jy hulle ook al trek, hulle kruis nooit nie.",
    perpendicular: "Sit die hoek van 'n bladsy waar hulle ontmoet: dit pas.",
    segment: "Dit stop aan albei kante. Jy kan dus meet hoe lank dit is.",
    ray: "Soek die kant wat stop, en die kant wat aangaan.",
    line: "Dit het geen eindpunt nie. Jy kan dus nie meet hoe lank dit is nie.",
  },
  divideBoth: (k, eq) => `Deel bo en onder deur ${k}: ${eq}.`,
  wholes: (all, k, left) =>
    `${all} is ${k} ${k === 1 ? "hele" : "heles"}${left && `, en ${left} bly oor`}.`,
  shareEach: (d) => `Sny elkeen in ${d} gelyke stukke, 'n stuk vir elke maat.`,
  shareGet: (k, one, ans) =>
    k === "1" ? `Elkeen kry 1 stuk: ${ans}.` : `Elkeen kry ${k} stukke van ${one}: ${ans}.`,
  timesPieces: (k, fr, sum) => `${k} keer ${fr} is ${sum} stukke.`,
  everyPiece: (one, ans) => `Elke stuk is ${one}. Dit is dus ${ans}.`,
  partOfPart: (a, b) => `${a} × ${b} beteken ${a} van ${b}.`,
  cutAgain: (d1, d2, all) =>
    `Sny die geheel in ${d2} dele en elke deel in ${d1}. Dit maak ${all} klein stukkies.`,
  takeSmall: (sum, ans) => `Jy neem ${sum} daarvan: ${ans}.`,

  outOf100: (p, fr, k) => {
    const [n, d] = fr.split("/");
    return n === "1"
      ? `${p}% is ${p} uit elke 100. 100 ÷ ${p} = ${d}, dus is dit ${fr}.`
      : k === "1"
        ? `${p}% is ${p} uit elke 100: ${fr}.`
        : `${p}% is ${p} uit elke 100. Deel albei deur ${k}: ${p} ÷ ${k} = ${n}, 100 ÷ ${k} = ${d}. Dit is ${fr}.`;
  },
  allOfIt: (n) => `100% is alles: ${n}.`,
  asDecimal: (k, x) => `${k} ${k === "1" ? "honderdste" : "honderdstes"} is ${x}.`,
  asPercent: (k, p) => `${k} uit 100 is ${p}.`,
  cutHundred: (n, d, each, all) =>
    `Sny die geheel in 100 stukke. Elke deel kry 100 ÷ ${d} = ${each}. ${n === "1" ? "" : `${n} dele: ${n} × ${each} = ${all}. `}Dus is ${n}/${d} = ${all}/100.`,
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
  withoutCommas: (sum) => `Vermenigvuldig nou sonder die kommas: ${sum}.`,
  commaByGuess: (est, ans) => `Die antwoord moet naby ${est} wees. Die komma kom dus hier: ${ans}.`,
  commaByTens: (k, ans) =>
    `Sonder die kommas was die getalle saam ${k} keer te groot. Maak dit dus ${k} keer kleiner: ${ans}.`,
  digitsMove: (k, bigger, places, ans) =>
    `Elke syfer word ${bigger ? `${k} keer soveel` : `${k} keer minder`} werd. Dit skuif dus ${places} ${places === 1 ? "plek" : "plekke"} na ${bigger ? "links" : "regs"}: ${ans}.`,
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
    "Al drie getalle word met mekaar vermenigvuldig. Dit maak dus nie saak watter twee jy eerste vermenigvuldig nie.",
  splitTimes: (a, n, x, y) =>
    `${n} is ${x} + ${y}. ${a} groepe van ${n} is dus net soveel soos ${a} groepe van ${x} en ${a} groepe van ${y}.`,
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
    `Die klein ${e} sê: skryf ${b} ${times} keer neer en vermenigvuldig. ${eq}.`,
  squareMeans: (p, b, eq) => `${p} beteken ${b} rye van ${b}: ${eq}.`,
  cubeMeans: (p, b, eq) => `${p} beteken: skryf ${b} drie keer neer en vermenigvuldig. ${eq}.`,
  rootAsks: (n, three, eq) =>
    `Skryf 'n getal ${three ? "drie" : "twee"} keer neer en vermenigvuldig. Watter getal gee ${n}? ${eq}.`,

  startOn: (a) => `Begin by ${a} op die getallelyn.`,
  goRight: (k) => `As jy ${k} bytel, skuif jy ${k} na regs.`,
  goLeft: (k) => `As jy ${k} wegneem, skuif jy ${k} na links.`,
  addNegative: (b, k) => `As ${b} bykom, word dit ${k} minder. Gaan ${k} na links.`,
  takeNegative: (b, k) =>
    `As 'n skuld van ${k} wegval, is jy ${k} ryker. Dus gaan − ${b} ${k} na regs.`,
  overZero: (a, rest, sum, ans) =>
    `Dit is ${a} tot by 0. Dan nog ${rest}, want ${sum}. Jy land op ${ans}.`,
  toZero: (a) => `Dit is presies ${a} tot by 0. Jy land op 0.`,
  fromZero: (away, sum, ans) =>
    `Jy gaan ${away ? "verder weg van" : "nader aan"} 0: ${sum}. Jy land op ${ans}.`,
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
  tallyLoose: (label, k) =>
    `${capital(label)}: daar is geen vol bondel van 5 nie. Tel die strepies: ${k}.`,
  oneEach: (label, k) =>
    `${label} het ${k === "1" ? "1 prentjie" : `${k} prentjies`}. Elkeen is 1. Dus ${k}.`,
  tallyOf: (label, sum) =>
    `${capital(label)}: tel eers die bondels van 5, dan die los strepies. ${sum}.`,
  difference: (sum) => `Die verskil sê hoeveel meer: ${sum}.`,
  allTogether: (sum) => `Sit almal bymekaar: ${sum}.`,
  onePiece: (n, d, sum, one) =>
    `Die sirkel het ${d} gelyke dele. Een deel is ${sum} ${one ? "leerder" : "leerders"}.`,
  piecesOf: (label, k, sum) =>
    k === "1" ? `${label} het 1 deel: ${sum}.` : `${label} het ${k} dele: ${sum}.`,
  modeCount: (n, k) => `${n} kom ${k} keer voor. Elke ander getal kom minder dikwels voor.`,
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
  oneYear: (one, r, sum) => `Een jaar. 1%: ${one}. ${r}%: ${sum}.`,
  moreYears: (y, sum) =>
    y === "1"
      ? "Die geld word net 1 jaar gespaar. Dit is dus al die rente."
      : `Dit kom elke jaar by. ${y} jaar: ${sum}.`,

  smallPrimes: (sums) => `Deel aanhoudend deur die kleinste priemgetal wat pas: ${sums}.`,
  allPrimes: (last, product, tried, square) =>
    tried.length > 1
      ? `${last} is 'n priemgetal: ${tried.slice(0, -1).join(", ")} en ${tried.at(-1)} pas nie daarin nie. Ons kan daar ophou, want ${square} is meer as ${last}. Saam: ${product}.`
      : `${last} is 'n priemgetal: net 1 en ${last} pas daarin. Saam: ${product}.`,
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
      : `${d} maak ${k} ${k === 1 ? "paar" : "pare"}, en ${left ? "1 bly oor" : "niks bly oor nie"}.`,
  useRule: (x, sum) => `Vir ${x}: ${sum}.`,

  bigInSmall: (big, per, small, n, all) =>
    n === "1"
      ? `1 ${big} is ${per} ${small}.`
      : `1 ${big} is ${per} ${small}. Dus is ${n} ${big} gelyk aan ${all} ${small}.`,
  addSmall: (sum) => `Tel die res by: ${sum}.`,
  wins: (x, asked) =>
    /swaarder/.test(asked)
      ? `Dus is ${x} swaarder.`
      : /langer/.test(asked)
        ? `Dus is ${x} langer.`
        : `${x} hou dus meer.`,
  moved: {
    translation: "Dit wys nog na dieselfde kant. Dit het net geskuif: 'n translasie.",
    reflection: "Dit is andersom, soos 'n prentjie in 'n spieël. Dit het omgeslaan: 'n refleksie.",
    rotation:
      "Dit wys nou na 'n ander kant, maar dit is nie 'n spieëlbeeld nie. Dit het gedraai: 'n rotasie.",
  },
  balance: (k, n, sum) =>
    `Albei kante weeg ewe veel: ${k} bokse is so swaar soos ${n} albasters. Verdeel die albasters gelykop tussen die bokse: ${sum}.`,

  young: {
    ones: "ene",
    add: "Ons tel op.",
    firstPlace: (place, sum) => `Eers die ${place}: ${sum}.`,
    thenPlace: (place, sum) => `Dan die ${place}: ${sum}.`,
    allSame: (all) => `Die ${all.join(" en die ")} is dieselfde.`,
    lookAt: (place, x, y) => `Kyk na die ${place}: ${x} en ${y}.`,
    isMore: (x, y) => `${x} is meer as ${y}.`,
    so: (sentence) => `Dus: ${sentence}.`,
    left: (r) => `${r} bly oor.`,
    childGets: (q) => `Elke kind kry dus ${q}.`,
    partIs: (q) => `Elke deel is dus ${q}.`,
    partOf: (whole, part) => `${whole} is alles. ${part} is een deel.`,
    count: (label, sum) => `${label}: ${sum}.`,
    more: (sum, n) => `${sum}. Dit is ${n} meer.`,
    foldOdd: (n) =>
      `Vou van elke hoek tot by die middel van die sy oorkant. Daar is ${n} hoeke, dus ${n} simmetrielyne.`,
    noMore: "Albei is ewe veel. Dit is dus 0 meer.",
    lines: (n) => `Dit is ${n} ${n === 1 ? "simmetrielyn" : "simmetrielyne"}.`,
  },
  allStartSame: (all, place, digits) =>
    `${all.slice(0, -1).join(", ")} en ${all.at(-1)} begin dieselfde. Kyk na die ${place}: ${digits}.`,

  both: {
    this: (n, text) => `${n}: ${text}`,
    prime: (n, tried, stop) =>
      `Is ${n} 'n priemgetal? ${tried ? `${n} kan nie presies deur ${tried.replace(" en ", " of ")} gedeel word nie. ` : ""}${stop} is reeds meer as ${n}. Dus is ${n} 'n priemgetal.`,
    composite: (n, sum) =>
      `Is ${n} 'n priemgetal? ${sum}. Dit het dus meer faktore as 1 en homself: dit is saamgestel.`,
    primeMeans:
      "Priemgetal: presies twee faktore, 1 en homself. Saamgestelde getal: meer as twee faktore.",
  },
  yours: {
    both: "Nou jy. Watter een van die twee is dit? Sê hoekom.",
    "+": "Nou jou som. Doen dieselfde stappe. Kontroleer: trek een getal af. Bly die ander een oor?",
    "−": "Nou jou som. Doen dieselfde stappe. Kontroleer: tel terug by. Kry jy die eerste getal?",
    "×": "Nou jou som. Doen dieselfde stappe. Kontroleer: rond die getalle af. Is jou antwoord naby?",
    table: "Nou jou som. Doen dieselfde stappe. Kontroleer: draai die rye om. Is dit nog ewe veel?",
    exact:
      "Nou jou som. Doen dieselfde stappe. Kontroleer: vermenigvuldig terug. Kry jy die eerste getal?",
    "÷": "Nou jou som. Doen dieselfde stappe. Kontroleer: vermenigvuldig terug, en tel by wat oorgebly het.",
  },
};
