/** Afrikaanse woorde vir die "hoekom"-verduidelikings (KONSEP; 'n onderwyser moet dit nog nagaan). */
import type { WhyMessages } from "./why-en";

export const whyAf: WhyMessages = {
  countOn: (a, k, list) => `Begin by ${a}. Tel ${k} aan: ${list}.`,
  countBack: (a, k, list) => `Begin by ${a}. Tel ${k} terug: ${list}.`,
  biggerFirst: (a, b) => `Begin met die grootste getal. ${a} + ${b} is net so veel.`,
  addNothing: (n) => `0 is niks. Niks kom by nie, so ${n} bly ${n}.`,
  takeNothing: (n) => `0 is niks. Niks gaan weg nie, so ${n} bly ${n}.`,
  takeAll: (n) => `Al ${n} gaan weg. Daar bly niks oor nie: 0.`,
  tenFirst: (sum) => `Gaan eers na die volgende tien: ${sum}.`,
  addRest: (r, sum) => `Tel dan die ander ${r} by: ${sum}.`,
  backToTen: (sum) => `Gaan eers terug na die tien: ${sum}.`,
  takeRest: (r, sum) => `Neem dan die ander ${r} weg: ${sum}.`,
  close: (b, a, list, steps) =>
    `${b} en ${a} is naby mekaar. Tel aan van ${b} af: ${list}. Dit is ${steps} ${steps === 1 ? "tree" : "treë"}.`,
  samePlaces: (sums) => `Tel bymekaar wat op dieselfde plek staan: ${sums}.`,
  together: (sum) => `Sit die dele bymekaar: ${sum}.`,
  inParts: (n, sums) => `Neem ${n} in dele weg: ${sums}.`,
  stepsOf: (k, size, list, on) =>
    k === "1"
      ? `Gaan een ${size} ${on ? "aan" : "terug"}: ${list}.`
      : `Tel ${k} keer ${on ? "aan" : "terug"} in ${size}'s: ${list}.`,

  groupsMean: (a, b) => `${a} × ${b} beteken ${a} groepe van ${b}.`,
  noGroups: "0 groepe, of groepe van 0, maak niks: 0.",
  oneGroup: (n) => `Een groep van ${n} is net ${n}.`,
  onesEach: (n) => `${n} groepe met 1 in elkeen maak ${n}.`,
  countIn: (n, times, list) => `Tel ${times} keer in ${n}'s: ${list}.`,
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
    `Tel in ${d}'s: ${list}. Dit is ${q} ${q === 1 ? "groep" : "groepe"}.`,
  groupsMake: (q, sum) => `${q} groepe: ${sum}.`,
  stillLeft: (left) => `${left} is nog oor.`,
  leftFit: (sum) => `Daarin pas: ${sum}.`,
  groupsTogether: (sum) => `Al die groepe saam: ${sum}.`,
  leftOver: (r, d) => `${r} bly oor. Dit is te min vir nog 'n groep van ${d}.`,

  comesTogether: "Die hoeveelhede kom bymekaar, so ons tel op.",
  goesAway: "'n Deel gaan weg, so ons trek af.",
  equalGroups: (a, b) => `Daar is ${a} gelyke groepe van ${b}.`,
  sharedOut: (n, k) => `${n} word in ${k} gelyke dele verdeel.`,
  giveOut: (k, each, used) => `Gee elkeen 1 op 'n slag. ${k} keer ${each} elk gebruik ${used} op.`,
  leftInBox: (r) => `${r} bly oor. Dit is nie genoeg vir nog 'n rondte nie.`,
  allGone: "Nou bly daar niks oor nie.",
  bothPrices: (sum) => `Sit die pryse bymekaar: ${sum}.`,
  change: (sum) => `Jou kleingeld is wat jy te veel betaal het: ${sum}.`,
  newPriceUp: (sum) => `Die prys styg met soveel: ${sum}.`,
  newPriceDown: (sum) => `Die prys daal met soveel: ${sum}.`,

  comesAfter: (n, ans) => `Tel een aan van ${n} af: ${n}, ${ans}.`,
  comesBefore: (n, ans) => `Tel een terug van ${n} af: ${n}, ${ans}.`,
  inBetween: (a, ans, b) => `Tel van ${a} af: ${a}, ${ans}, ${b}. Net ${ans} is tussenin.`,
  countsFirst: (small, big) => `As jy tel, sê jy ${small} voor ${big}. So ${small} is minder.`,
  moreDigits: (big, x, small, y) =>
    `${big} het ${x} syfers. ${small} het net ${y}. So ${big} is meer.`,
  firstDifferent: (place, a, b) =>
    `Kyk van links af. Die ${place} is die eerste wat verskil: ${a} en ${b}.`,
  digitMore: (x, y, big) => `${x} is meer as ${y}, so ${big} is meer.`,
  sayInOrder: (list) => `As jy tel, sê jy hulle in hierdie volgorde: ${list}.`,
  otherWay: (list) => `Nou andersom: ${list}.`,
  fewDigits: (list, n) =>
    n === 1
      ? `${list} het die minste syfers, so dit is die kleinste.`
      : `${list} het die minste syfers, so hulle is die kleinste.`,
  lookFirst: (place, digits) => `Kyk van links af na die ${place}: ${digits}.`,
  startSame: (a, b, place, x, y) =>
    `${a} en ${b} begin dieselfde. By die ${place} is ${x} minder as ${y}.`,
  soLess: (n) => `So ${n} is minder.`,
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
  isCalled: (n, word) => `${n} is ${word}.`,
  countedWord: (n, words) => `Tel hardop tot by ${n}: ${words}.`,

  nextInYear: (list) => `Sê hulle in volgorde op: ${list}.`,
  startsAgain: (last, first) => `Ná ${last} begin dit weer by ${first}.`,
  daysOn: (day, k, list) => `Begin ná ${day} en tel ${k} dae: ${list}.`,
  findThen: (x, left, ans) =>
    `Sit jou vinger op ${x}. Gaan een prentjie na ${left ? "links" : "regs"}: ${ans}.`,
  countTo: (list) => `Tel van links af tot by die omkringde een: ${list}.`,

  round: "Dit het een ronde rand. Dit het geen reguit sye en geen hoeke nie.",
  square: "Dit het 4 reguit sye wat almal ewe lank is, en 4 regte hoeke.",
  rectangle: "Dit het 4 reguit sye en 4 regte hoeke. Sye oorkant mekaar is ewe lank.",
  thatIs: (name) => `So 'n vorm noem ons 'n ${name}.`,
  countEach: (list, corners) => `Tel elke ${corners ? "hoek" : "sy"} een keer: ${list}.`,
  lookSolid: (hint) => `Kyk mooi: ${hint}.`,
  noFold:
    "Maak nie saak hoe jy dit vou nie, die twee helftes pas nooit presies nie. So dit het 0 lyne.",
  folds: (n) =>
    n === 1
      ? "Daar is net 1 manier om dit te vou sodat die helftes presies pas."
      : `Daar is ${n} maniere om dit te vou sodat die helftes presies pas.`,
  rowsCount: (list) => `Tel die gekleurde blokkies in elke ry: ${list}.`,
  oneLayer: (sum) => `Die onderste laag: ${sum} kubusse.`,
  layers: (h, sum) => (h === "1" ? "Daar is net 1 laag." : `Daar is ${h} lae: ${sum}.`),
  boxLayer: (sum) => `Een laag, 1 cm hoog: ${sum} kubusse van 1 cm³.`,
  boxLayers: (h, sum) =>
    h === "1"
      ? "Die boks is net 1 cm hoog, so dit is al."
      : `Die boks is ${h} cm hoog, so ${h} lae: ${sum}.`,
  squaresFit: (l, b) => `${b} rye van ${l} vierkante van 1 cm² pas daarin.`,
  halfOf: (b, h, sum) => `Teken 'n reghoek van ${b} by ${h} daarom: ${sum}.`,
  triangleHalf: (sum) => `Die driehoek is presies die helfte daarvan: ${sum}.`,
  threeFaces: (sums) => `Drie vlakke: ${sums}.`,
  facePairs: (sum) => `Oorkant elke vlak is daar nog so een, so twee keer soveel: ${sum}.`,
  growSquares: (n, sum) =>
    `Lê 1 stokkie neer. Dan kry elke vierkant 3 by. Met ${n} vierkante: ${sum}.`,
  growTriangles: (n, sum) =>
    `Lê 1 stokkie neer. Dan kry elke driehoek 2 by. Met ${n} driehoeke: ${sum}.`,
  dotRows: (n, sum) => `Daar is ${n} rye met ${n} kolle in elk: ${sum}.`,

  longAt12: "Die lang wyser is by 12. So dit is presies op die uur.",
  shortAt: (h) => `Die kort wyser is by ${h}.`,
  longAt6: "Die lang wyser is by 6. Dit is halfpad om.",
  halfway: (a, b) => `Die kort wyser is halfpad tussen ${a} en ${b}.`,
  longAt3: "Die lang wyser is by 3. Dit is 'n kwart van die pad om.",
  longAt9: "Die lang wyser is by 9. Daar kort nog 'n kwart.",
  minutesFrom12: (n) => `Tel die minute van 12 tot by die lang wyser: ${n}.`,
  shortPast: (h) => `Die kort wyser is verby ${h}.`,
  shortNearly: (h) => `Die kort wyser is amper by ${h}.`,
  soTime: (t) => `So dit is ${t}.`,
  hoursOn: (chain) => `Tel die ure: ${chain}.`,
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
  manyUnits: (k, per, sum) => `So ${k} keer ${per}: ${sum}.`,
  sameHour: (a, b, sum) => `Net die minute verander, van ${a} na ${b}: ${sum}.`,
  restOfHour: (a, sum) => `'n Uur het 60 minute en ${a} is verby: ${sum}.`,
  remember: (fact) => `Hierdie een is goed om te onthou: ${fact}.`,
  dayParts: "'n Nuwe dag begin om 00:00. Middag is 12:00.",
  afterNoon: (h, sum) => `${h} nm. is ${h} uur ná die middag: ${sum}`,
  morning: (t) => `Dit is voor die middag, so die ure bly dieselfde: ${t}.`,
  midnight: (t) => `12 vm. is die begin van die dag. Ons skryf 0 ure: ${t}.`,
  noon: (t) => `12 nm. is die middag self. Die 12 bly: ${t}.`,

  cutInto: (n, d, sum) => `Verdeel ${n} in ${d} gelyke dele. Een deel: ${sum}.`,
  takeParts: (k, sum) => `Neem ${k} van die dele: ${sum}.`,
  takeOne: (one) => `Jy het net 1 deel nodig: ${one}.`,
  samePieces: (one) => `Die stukke is almal ewe groot: elke stuk is ${one}.`,
  soMore: (a, b, big) => `${a} stukke is meer as ${b}. So ${big} is groter.`,
  smallerParts: (k) => `Sny elke deel in ${k} gelyke kleiner dele.`,
  stillSame: (eq) => `Nou is daar meer dele, maar hulle is kleiner. Dit bly ewe veel: ${eq}.`,
  countThem: (list) => `Tel die klein dele: ${list}.`,
  joinParts: (k) => `Sit elke ${k} klein dele saam as 1 groter deel. Dan is daar minder dele.`,
  fewerParts: (sums, eq) => `${sums}. Dit bly ewe veel: ${eq}.`,
  asFractions: (eqs) => `Skryf alles as stukke: ${eqs}.`,
  makeSame: (eqs) => `Sny hulle in stukke wat ewe groot is: ${eqs}.`,
  countPieces: (sum, ans) => `Tel nou die stukke: ${sum}. Dit is ${ans}.`,
  sameAs: (a, b) => `${a} is net so veel as ${b}.`,
  shareEach: (d) => `Sny elkeen in ${d} gelyke stukke, 'n stuk vir elke maat.`,
  shareGet: (k, one, ans) =>
    k === "1" ? `Elkeen kry 1 stuk: ${ans}.` : `Elkeen kry ${k} stukke van ${one}: ${ans}.`,
  timesPieces: (k, fr, sum) => `${k} keer ${fr} is ${sum} stukke.`,
  everyPiece: (one, ans) => `Elke stuk is ${one}, so ${ans}.`,
  partOfPart: (a, b) => `${a} × ${b} beteken ${a} van ${b}.`,
  cutAgain: (d1, d2, all) =>
    `Sny die geheel in ${d2} dele en elke deel in ${d1}. Dit maak ${all} klein stukkies.`,
  takeSmall: (sum, ans) => `Jy neem ${sum} daarvan: ${ans}.`,

  outOf100: (p, fr) => `${p}% is ${p} uit elke 100. Dit is ${fr}.`,
  allOfIt: (n) => `100% is alles: ${n}.`,
  onePart: (d, sum) => `Verdeel die bedrag in ${d} gelyke dele: ${sum}.`,
  sameSoFar: (list) => `Voor is hulle dieselfde: ${list}.`,
  decimalPlaceDiffers: (place, x, y, big) =>
    `Kyk na die ${place}: ${x} is meer as ${y}. So ${big} is groter.`,
  wholeDiffers: (x, y, big) =>
    `Kyk eers na die heelgetalle: ${x} is meer as ${y}. So ${big} is groter.`,
  guess: (what, est) => `Skat eers: ${what} is omtrent ${est}.`,
  lessThan: (a, b) => `Skat eers: ${a} is minder as 1, so die antwoord is minder as ${b}.`,
  asPlaces: (place, sum) => `Tel alles in ${place}: ${sum}.`,
  backToComma: (n, place, ans) => `${n} ${place} is ${ans}.`,
  withoutCommas: (sum) => `Maal nou sonder die kommas: ${sum}.`,
  commaByGuess: (est, ans) => `Die antwoord moet naby ${est} wees. So die komma kom hier: ${ans}.`,
  commaByTens: (k, ans) =>
    `Sonder die kommas was die getalle saam ${k} keer te groot. Maak dit dus ${k} keer kleiner: ${ans}.`,
  digitsMove: (k, bigger, places, ans) =>
    `Elke syfer word ${k} keer ${bigger ? "meer" : "minder"} werd. So dit skuif ${places} ${places === 1 ? "plek" : "plekke"} na ${bigger ? "links" : "regs"}: ${ans}.`,
  liesBetween: (n, a, b) => `${n} lê tussen ${a} en ${b}.`,
  nextDigit: (d, up) =>
    d === "5"
      ? "Die volgende syfer is 5. Dit is presies in die middel, en dan rond ons op."
      : `Die volgende syfer is ${d}. So dit is nader aan die ${up ? "grootste" : "kleinste"} een.`,
  soRound: (ans) => `Afgerond is dit ${ans}.`,

  swapAdd: "Dit maak nie saak watter hoeveelheid jy eerste neersit nie. Saam bly dit ewe veel.",
  swapTimes: "Draai die rye kolletjies 'n kwartdraai. Dit bly dieselfde kolletjies.",
  regroupAdd:
    "Al drie getalle word bymekaargetel. So dit maak nie saak watter twee jy eerste optel nie.",
  regroupTimes:
    "Al drie getalle word met mekaar gemaal. So dit maak nie saak watter twee jy eerste maal nie.",
  splitTimes: (a, n, x, y) =>
    `${n} is ${x} + ${y}. So ${a} groepe van ${n} is ${a} groepe van ${x} en ${a} groepe van ${y}.`,
  brackets: (sum) => `Hakies hoort bymekaar, so doen hulle eerste: ${sum}.`,
  powersFirst: (sum) => `Magte en wortels is kort vir maal. Werk hulle uit: ${sum}.`,
  timesFirst: (sum) => `× en ÷ maak of verdeel groepe. Doen dit voor + en −: ${sum}.`,
  leftToRight: (sum) => `Werk van links na regs: ${sum}.`,
  then: (sum) => `Dan ${sum}.`,
  meansTimes: (term, times) => `${term} beteken ${times}.`,
  putIn: (x, term) => `Sit ${x} in die plek van x: ${term}.`,

  timesItself: (b, k, eq) =>
    `Tel hoeveel keer ${b} daar staan: ${k}. Dit is die klein getal bo: ${eq}.`,

  startOn: (a) => `Begin by ${a} op die getallelyn.`,
  goRight: (k, ans) => `Om ${k} by te tel, gaan jy ${k} na regs: ${ans}.`,
  goLeft: (k, ans) => `Om ${k} weg te neem, gaan jy ${k} na links: ${ans}.`,
  addNegative: (b, k, ans) => `As ${b} bykom, word dit ${k} minder. Gaan ${k} na links: ${ans}.`,
  takeNegative: (b, k, ans) =>
    `As 'n skuld van ${k} wegval, is jy ${k} ryker. So − ${b} gaan ${k} na regs: ${ans}.`,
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
  tallyOf: (label, sum) => `${label}: tel eers die bondels van 5, dan die los strepies. ${sum}.`,
  difference: (sum) => `Hoeveel meer, is die verskil: ${sum}.`,
  allTogether: (sum) => `Sit almal bymekaar: ${sum}.`,
  onePiece: (n, d, sum) => `Die sirkel het ${d} gelyke dele. Een deel is ${sum} leerders.`,
  piecesOf: (label, k, sum) =>
    k === "1" ? `${label} het 1 deel: ${sum}.` : `${label} het ${k} dele: ${sum}.`,
  modeCount: (n, k) => `${n} is ${k} keer daar. Elke ander getal is minder kere daar.`,
  sortFirst: (list) => `Sit hulle in volgorde: ${list}.`,
  middle: (each, ans) => `${ans} is in die middel: aan elke kant is ${each} getalle.`,
  addAll: (sum) => `Sit alles bymekaar: ${sum}.`,
  shareAll: (k, sum) => `Verdeel dit gelykop oor die ${k} getalle: ${sum}.`,
  biggestSmallest: (sum) =>
    `Die omvang is hoe ver dit van die kleinste tot by die grootste is: ${sum}.`,
  sides: { coin: "kop of stert", dice: "1, 2, 3, 4, 5 of 6" },
  canGet: (list, n) => `Jy kan ${list} kry: dit is ${n}.`,
  spinnerGets: (n) => `Die draaibord kan op elkeen van sy ${n} dele stop.`,
  eachWithEach: (a, b, sum) =>
    `Die eerste het ${a} uitslae. By elkeen daarvan kan die tweede nog ${b} gee: ${sum}.`,

  onePen: (k, sum) => `${k} penne kos ewe veel elk, so 1 pen: ${sum}.`,
  manyPens: (k, sum) => `${k} penne: ${sum}.`,
  allParts: (sum) => `Tel al die dele: ${sum}.`,
  onePartIs: (sum) => `Een deel: ${sum}.`,
  getsParts: (who, k, sum) => `${who} kry ${k} ${k === "1" ? "deel" : "dele"}: ${sum}.`,
  oneYear: (p, r, sum) => `1% van ${p} is ${p} ÷ 100. So ${r}% is ${sum}.`,
  moreYears: (y, sum) =>
    y === "1"
      ? "Dit word vir 1 jaar gespaar, so dit is al."
      : `Dit kom elke jaar by. ${y} jaar: ${sum}.`,

  smallPrimes: (sums) => `Deel oor en oor deur die kleinste priemgetal wat pas: ${sums}.`,
  allPrimes: (last, product) => `${last} is 'n priemgetal, so stop. Saam: ${product}.`,
  factorsOf: (n, list) => `Faktore van ${n}: ${list}.`,
  multiplesOf: (n, list) => `Veelvoude van ${n}: ${list}.`,
  inBothBiggest: (list, ans) => `In albei lyste: ${list}. Die grootste is ${ans}.`,
  inBothFirst: (ans) => `${ans} is die eerste getal in albei lyste.`,
  ruleFits: (rule) => `Die reël ${rule} pas by elke kolom.`,
  useRule: (x, sum) => `Vir ${x}: ${sum}.`,
};
