/**
 * Afrikaans words for the Stage 23 maths questions. Same shape as maths-en.ts (TypeScript
 * checks it).
 *
 * DRAFT: written by Claude Code, NOT yet checked by a fluent Afrikaans maths teacher (open
 * question 22). Number names follow common school spelling ("sewe-en-veertig", "driehonderd en
 * vyf"); a teacher should confirm them, and the terms (priemgetal, saamgestelde getal, KGV, GGF).
 */
import type { MathsMessages } from "./maths-en";

type S = string;

const ONES = [
  "nul",
  "een",
  "twee",
  "drie",
  "vier",
  "vyf",
  "ses",
  "sewe",
  "agt",
  "nege",
  "tien",
  "elf",
  "twaalf",
  "dertien",
  "veertien",
  "vyftien",
  "sestien",
  "sewentien",
  "agttien",
  "negentien",
];
const TENS = [
  "",
  "",
  "twintig",
  "dertig",
  "veertig",
  "vyftig",
  "sestig",
  "sewentig",
  "tagtig",
  "negentig",
];

/** Below 100, as one word ("sewe-en-veertig"). */
function below100(n: number): string {
  if (n < 20) return ONES[n];
  const t = TENS[Math.floor(n / 10)];
  return n % 10 ? `${ONES[n % 10]}-en-${t}` : t;
}

/** "en" comes before a last part that is a single word (305: driehonderd en vyf). */
function join(head: string, rest: number, restWords: string): string {
  if (rest === 0) return head;
  const single = rest < 20 || rest % 10 === 0 ? rest < 100 : false;
  return single ? `${head} en ${restWords}` : `${head} ${restWords}`;
}

function below1000(n: number): string {
  if (n < 100) return below100(n);
  const h = Math.floor(n / 100);
  return join(`${h === 1 ? "een" : ONES[h]}honderd`, n % 100, below100(n % 100));
}

/** Breukdele in woorde, soos die KABV GF dit skryf ("een helfte", "twee kwarte", "drie derdes"). */
const DELE: Record<number, [string, string]> = {
  2: ["helfte", "helftes"],
  3: ["derde", "derdes"],
  4: ["kwart", "kwarte"],
  5: ["vyfde", "vyfdes"],
  6: ["sesde", "sesdes"],
  8: ["agtste", "agtstes"],
  10: ["tiende", "tiendes"],
};

export function afrikaansFractionName(n: number, d: number): string {
  const deel = DELE[d];
  if (!deel) throw new Error(`No fraction word for ${d} parts`);
  return `${afrikaansNumberName(n)} ${n === 1 ? deel[0] : deel[1]}`;
}

export function afrikaansNumberName(n: number): string {
  if (n < 1000) return below1000(n);
  if (n < 1_000_000) {
    const k = Math.floor(n / 1000);
    return join(`${k === 1 ? "een" : below1000(k)}duisend`, n % 1000, below1000(n % 1000));
  }
  const mil = Math.floor(n / 1_000_000);
  const rest = n % 1_000_000;
  const head = `${below1000(mil)} miljoen`;
  return rest === 0 ? head : join(head, rest, afrikaansNumberName(rest));
}

function afrikaansOrdinal(n: number): string {
  return `${n}${n === 1 || n === 8 || n >= 20 ? "ste" : "de"}`;
}

/** Afrikaans capitalises the word after a sentence-opening 'n ("'n Vlieër"). */
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

export const mathsAf: MathsMessages = {
  names: ["Sipho", "Lerato", "Ayesha", "Johan", "Thandi", "Pieter", "Zanele", "Kagiso"],
  storyThings: ["lekkers", "albasters", "plakkers", "lemoene", "potlode", "krale"],

  isAnswer: (a: S) => `Die antwoord is dus ${a}.`,
  thenNext: "Dan die volgende een.",
  fillBox: (sentence: S) => `Watter getal kom in die blokkie?\n${sentence}`,

  howMany: "Hoeveel is daar?",
  howManySticks: "Hoeveel stokkies is daar? Elke bondel het 10 stokkies; 'n groot bondel het 100.",
  countOneByOne: "Raak elkeen aan en tel.",
  countedOne: (n: S) => `Daar is ${n}.`,
  bundlesStep: (h: S, t: S, o: S, n: S) => `${h} honderde, ${t} tiene en ${o} ene maak ${n}.`,
  addParts: "Tel die dele bymekaar.",

  after: (n: S) => `Watter getal kom net na ${n}?`,
  before: (n: S) => `Watter getal kom net voor ${n}?`,
  between: (a: S, b: S) => `Watter getal is tussen ${a} en ${b}?`,
  more: (k: S, n: S) => `Wat is ${k} meer as ${n}?`,
  less: (k: S, n: S) => `Wat is ${k} minder as ${n}?`,
  lookAtLine: "Kyk na die getalle in volgorde.",
  neighboursStep: (line: S, ans: S) => `Tel in volgorde: ${line}. Die antwoord is ${ans}.`,

  orderUp: "Watter lys gaan van kleinste na grootste?",
  orderDown: "Watter lys gaan van grootste na kleinste?",
  findSmallest: "Kry eers die kleinste getal.",
  findBiggest: "Kry eers die grootste getal.",
  orderStep: (up: boolean, list: S) =>
    `Van ${up ? "kleinste na grootste" : "grootste na kleinste"}: ${list}.`,
  whichSign: (a: S, b: S) => `Watter teken kom in die blokkie?\n${a} □ ${b}`,
  signMeaning: "< beteken kleiner as, > beteken groter as, = beteken dieselfde as.",
  signStep: (a: S, sign: S, b: S) =>
    `${a} is ${sign === "<" ? "kleiner as" : sign === ">" ? "groter as" : "dieselfde as"} ${b}.`,
  compareWordsPrompt: (a: S, b: S) => `Watter woorde pas?\n${a} is ____ ${b}.`,
  compareWord: { more: "groter as", less: "kleiner as", equal: "gelyk aan" },
  compareWordsMeaning:
    "Groter as beteken meer. Kleiner as beteken minder. Gelyk aan beteken dieselfde.",
  compareWordsStep: (a: S, words: S, b: S) => `${a} is ${words} ${b}.`,

  numberName: afrikaansNumberName,
  nameOf: (n: S) => `Hoe skryf ons ${n} in woorde?`,
  numberFor: (words: S) => `Watter getal is "${words}"?`,
  nameStep: (n: S, words: S) => `${n} is "${words}".`,

  expandStep: (n: S, parts: S) => `Breek ${n} op volgens plekwaarde: ${parts}.`,
  whichPosition: "In watter plek is die omkringde een in die ry?",
  countFromLeft: "Tel van links af: 1ste, 2de, 3de...",
  ordinal: afrikaansOrdinal,
  ordinalStep: (o: S) => `Dit is ${o} in die ry.`,

  countOnFrom: (a: S, b: S) => `Begin by ${a} en tel ${b} aan.`,
  countBackFrom: (a: S, b: S) => `Begin by ${a} en tel ${b} terug.`,
  checkInverse: "Kontroleer met die teenoorgestelde bewerking.",
  opStep: (a: S, op: S, b: S, ans: S) => `${a} ${op} ${b} = ${ans}.`,
  countInGroups: (t: S) => `Tel in ${t}'e.`,
  groupsOf: (k: S, t: S, p: S) => `${k} groepe van ${t} maak ${p}.`,
  divideFact: (t: S, k: S, p: S) => `${t} × ${k} = ${p}, dus ${p} ÷ ${t} = ${k}.`,
  remainder: (q: S, r: S) => `${q} res ${r}`,
  howManyFit: (d: S, n: S) => `Hoeveel ${d}'e pas in ${n}?`,
  leftOver: "Wat oorbly, is die res.",
  remainderStep: (d: S, q: S, dq: S, n: S, r: S) =>
    `${d} × ${q} = ${dq}. ${n} − ${dq} = ${r} bly oor.`,

  storyAdd: (who: S, a: S, b: S, things: S) =>
    `${who} het ${a} ${things}. ${who} kry nog ${b}. Hoeveel ${things} het ${who} nou?`,
  storySub: (who: S, a: S, b: S, things: S) =>
    `${who} het ${a} ${things} en gee ${b} weg. Hoeveel ${things} bly oor?`,
  storyTimes: (a: S, b: S, things: S) =>
    `Daar is ${a} sakkies met ${b} ${things} in elke sakkie. Hoeveel ${things} is daar altesaam?`,
  storyShare: (n: S, things: S, k: S) =>
    `${n} ${things} word gelykop tussen ${k} kinders gedeel. Hoeveel kry elke kind?`,
  storyShareLeft: (n: S, things: S, k: S) =>
    `${n} ${things} word gelykop tussen ${k} kinders gedeel. Elke kind kry ewe veel, en wat oorbly, bly in die doos. Hoeveel kry elke kind?`,
  leftOverWords: (each: S, left: S) => `${each}, en ${left} bly oor`,
  whatHappensWords: (op) =>
    op === "×"
      ? "Gelyke groepe, so ons tel dieselfde getal oor en oor bymekaar."
      : "Gelykop gedeel: gee elkeen ewe veel totdat daar nie genoeg oorbly om rond te gaan nie.",
  storyAddMoney: (who: S, a: S, b: S) =>
    `${who} het R${a} en kry nog R${b}. Hoeveel rand het ${who} nou?`,
  storySubMoney: (who: S, a: S, b: S) =>
    `${who} het R${a} en spandeer R${b}. Hoeveel rand bly oor?`,
  storyTimesMoney: (who: S, a: S, b: S) =>
    `${who} koop ${a} penne teen R${b} elk. Hoeveel rand is dit altesaam?`,
  storyShareMoney: (n: S, k: S) =>
    `R${n} word gelykop tussen ${k} maats gedeel. Hoeveel rand kry elke maat?`,
  whatHappens: (op) =>
    ({
      "+": "Nog word bygevoeg, dus tel ons bymekaar.",
      "−": "Sommige word weggeneem, dus trek ons af.",
      "×": "Gelyke groepe, dus maal ons.",
      "÷": "Gelykop gedeel, dus deel ons.",
    })[op],
  storyStep: (sum: S) => `Skryf dit as 'n getallesin: ${sum}.`,

  useInverse: "Gebruik die teenoorgestelde bewerking om die ontbrekende getal te kry.",
  checkSentence: (s: S) => `Kontroleer: ${s}.`,
  sameAnswer: (given: S) => `Watter een het dieselfde antwoord as ${given}?`,
  law: (law, given: S, right: S) =>
    ({
      commutative: `As jy die volgorde omruil, verander die antwoord nie: ${given} = ${right}.`,
      associative: `As jy die getalle anders groepeer, verander die antwoord nie: ${given} = ${right}.`,
      distributive: `Breek die getal op en maal elke deel: ${given} = ${right}.`,
      zero: `Om 0 by te tel, verander 'n getal nie: ${given} = ${right}.`,
      one: `Om met 1 te maal, verander 'n getal nie: ${given} = ${right}.`,
    })[law],
  orderOpsRule: "Hakies eerste, dan × en ÷, dan + en −.",
  doFirst: "Doen hierdie deel eerste:",
  orderPowersRule: "Hakies eerste, dan magte en wortels, dan × en ÷, dan + en −.",
  decimalTimesDecimal: (a: S, b: S, ab: S, places: S) =>
    `Maal sonder die kommas: ${a} × ${b} = ${ab}. Tel die desimale plekke in albei getalle saam (${places}) en sit hulle terug.`,
  orderOpsStep: (first: S, ans: S) => `Eers ${first}. Maak dan klaar: die antwoord is ${ans}.`,

  prime: "Priemgetal",
  composite: "Saamgestelde getal",
  primeOrComposite: (n: S) => `Is ${n} 'n priemgetal of 'n saamgestelde getal?`,
  primeMeaning: "'n Priemgetal het presies twee faktore: 1 en homself.",
  isPrimeStep: (n: S) => `Net 1 en ${n} deel in ${n}, dus is dit 'n priemgetal.`,
  isCompositeStep: (n: S, a: S, b: S) =>
    `${a} × ${b} = ${n}, dus het ${n} meer as twee faktore: dit is saamgestel.`,
  primeFactorsOf: (n: S) => `Watter een wys ${n} as 'n produk van priemfaktore?`,
  divideByPrimes: "Deel aanhoudend deur die kleinste priemgetal wat pas (2, 3, 5, 7...).",
  primeFactorsStep: (n: S, fs: S) => `${n} = ${fs}.`,
  hcfOf: (a: S, b: S) => `Wat is die grootste gemene faktor (GGF) van ${a} en ${b}?`,
  lcmOf: (a: S, b: S) => `Wat is die kleinste gemene veelvoud (KGV) van ${a} en ${b}?`,
  listFactors: (n: S) => `Faktore van ${n}:`,
  listMultiples: (n: S) => `Veelvoude van ${n}:`,
  lcmHcfStep: (hcf: boolean, ans: S) =>
    hcf
      ? `Die grootste faktor in albei lyste is ${ans}.`
      : `Die kleinste veelvoud in albei lyste is ${ans}.`,

  nextInPattern: (shown: S) => `Watter getal kom volgende?\n${shown}`,
  lookBetween: "Kyk hoe die getalle verander.",
  ruleAdd: (d: S) => `Tel elke keer ${d} by.`,
  ruleSubtract: (d: S) => `Trek elke keer ${d} af.`,
  ruleTimes: (r: S) => `Maal elke keer met ${r}.`,
  ruleGrowing: (d: S) => `Die spronge word elke keer 1 groter, en begin by ${d}.`,
  patternStep: (rule: S, ans: S) => `${rule} Die volgende getal is ${ans}.`,
  flowOutput: "Watter getal kom uit die vloeidiagram?",
  flowStart: (n: S) => `Begin met ${n}.`,
  flowStep: (lines: S) => `${lines}.`,
  input: "Invoer",
  output: "Uitvoer",
  tableMissing: "Kry die reël. Watter getal kom in die oop spasie?",
  findRule: "Kry die reël wat vir elke kolom werk:",
  tableStep: (rule: S, x: S, ans: S) => `Die reël is ${rule}. Vir ${x}: ${ans}.`,
  stageCount: (n: S) => `Hoeveel stokkies (of kolle) is in stap ${n}?`,
  stageStep: (p, n: S, ans: S) =>
    ({
      squares: `Elke nuwe vierkant het 3 stokkies meer nodig: stap ${n} het 3 × ${n} + 1 = ${ans}.`,
      triangles: `Elke nuwe driehoek het 2 stokkies meer nodig: stap ${n} het 2 × ${n} + 1 = ${ans}.`,
      dotSquares: `Stap ${n} is 'n vierkant van ${n} by ${n} kolle: ${ans}.`,
    })[p],

  whatFractionShaded: "Watter breuk is ingekleur?",
  fractionName: afrikaansFractionName,
  equivalentWordsIdea: "Sny elke deel in dieselfde aantal kleiner gelyke dele.",
  equivalentWordsStep: (k: S, part: S, eq: S) => `Sny elke ${part} in ${k} gelyke dele: ${eq}.`,
  fractionPartName: (d: number) => afrikaansFractionName(1, d).replace(/^een /, ""),
  fractionPlural: (d: number) => afrikaansFractionName(2, d).replace(/^twee /, ""),
  countParts: (d: S) => `Die geheel is in ${d} gelyke dele gesny.`,
  nameFractionStep: (d: S, n: S, ans: S) => `${n} van die ${d} gelyke dele is ingekleur: ${ans}.`,
  biggerFraction: "Watter breuk is groter?",
  compareStrips: "Kyk na die stroke: watter ingekleurde deel is langer?",
  sameBottomStep: (big: S) =>
    `Die onderste getalle is dieselfde, dus wen die groter boonste getal: ${big}.`,
  unitFractionStep: (big: S) => `Hoe minder dele die geheel het, hoe groter is elke deel: ${big}.`,
  commonBottomStep: (a: S, b: S, big: S) =>
    `Skryf ${a} en ${b} met dieselfde onderste getal. ${big} is groter.`,
  commonBottomWorked: (bottom: S, rewrite: S, bigOver: S, big: S) =>
    `Maak die onderste getalle dieselfde (${bottom}): ${rewrite}. ${bigOver} is meer, dus is ${big} groter.`,
  equivalentIdea: "Maal die boonste en onderste getal met dieselfde getal.",
  equivalentStep: (k: S, eq: S) => `Maal bo en onder met ${k}: ${eq}.`,
  simplest: (given: S) => `Skryf ${given} in die eenvoudigste vorm.`,
  commonFactor: (k: S) => `Deel die boonste en onderste getal deur ${k}.`,
  simplifyStep: (k: S, eq: S) => `Deel bo en onder deur ${k}: ${eq}.`,
  sameBottomAdd:
    "Die onderste getalle is dieselfde: tel die boonste getalle bymekaar of trek hulle af.",
  makeSameBottom: (d: S) => `Maak eers die onderste getalle dieselfde: ${d}.`,
  fractionSumStep: (d: S, ans: S) =>
    `Gebruik ${d} as die onderste getal, en vereenvoudig dan: ${ans}.`,
  fractionSumKeepStep: (d: S, ans: S) => `Gebruik ${d} as die onderste getal: ${ans}.`,
  shareEqually: (people: S, things: S, thing: number) =>
    `${people} maats deel ${things} ${["pizzas", "sjokoladestafies", "toebroodjies", "pannekoeke"][thing] ?? "pizzas"} gelykop. Hoeveel kry elke maat?`,
  shareEquallyStep: (things: S, people: S, fr: S, ans: S) =>
    `As ${things} dinge gelykop tussen ${people} gedeel word, is dit ${things} ÷ ${people} = ${fr}. Elke maat kry ${ans}.`,
  fractionOfNumber: (fr: S, n: S) => `Wat is ${fr} van ${n}?`,
  shareInto: (d: S) => `Deel in ${d} gelyke dele.`,
  takeParts: (n: S) => `Neem ${n} van die dele.`,
  fractionOfStep: (n: S, d: S, one: S, k: S, ans: S) =>
    `${n} ÷ ${d} = ${one}, en ${one} × ${k} = ${ans}.`,
  timesTop: "Maal die boonste getal met die heelgetal.",
  topsAndBottoms: "Maal die boonste getalle, dan die onderste getalle.",
  multiplyFractionStep: (ans: S) => `Vereenvoudig: ${ans}.`,

  percentOf: (p: S, n: S) => `Wat is ${p}% van ${n}?`,
  priceUp: (n: S, p: S) => `'n Prys van R${n} styg met ${p}%. Wat is die nuwe prys in rand?`,
  priceDown: (n: S, p: S) =>
    `'n Prys van R${n} word met ${p}% verminder. Wat is die nuwe prys in rand?`,
  percentMeaning: (p: S) => `${p}% beteken ${p} uit elke 100.`,
  percentStep: (p: S, n: S, part: S) => `${p}% van ${n} is ${part}.`,
  writeAs: (x: S, to) =>
    `Skryf ${x} as ${to === "f" ? "'n breuk" : to === "d" ? "'n desimale getal" : "'n persentasie"}.`,
  outOf100: "Skryf dit as 'n hoeveelheid uit 100.",
  fdpStep: (fr: S, h: S, d: S, p: S) => `${fr} = ${h} = ${d} = ${p}.`,
  biggerDecimal: "Watter desimale getal is groter?",
  samePlaces: "Gee hulle ewe veel desimale plekke, en vergelyk dan.",
  decimalCompareStep: (a: S, b: S, big: S) =>
    `Vergelyk ${a} en ${b} plek vir plek: ${big} is groter.`,
  decimalDigitValue: (d: S, n: S) => `Wat is die waarde van die ${d} in ${n}?`,
  afterComma: "Na die komma: tiendes, dan honderdstes, dan duisendstes.",
  decimalPlace: (at: number) => ["tiendes", "honderdstes", "duisendstes"][at],
  decimalPlaceStep: (d: S, place: S, value: S) =>
    `Die ${d} is in die ${place}-plek, dus is dit ${value} werd.`,
  lineUpCommas: "Skryf die getalle onder mekaar met die kommas in 'n ry.",
  digitsLeft: (k: S) => `Om te maal, skuif elke syfer ${k} plek(ke) na links.`,
  digitsRight: (k: S) => `Om te deel, skuif elke syfer ${k} plek(ke) na regs.`,
  workWithoutComma: (p: S) => `Werk sonder die komma, en sit dan ${p} desimale plek(ke) terug.`,
  roundDecimal: (n: S, to: S) => `Rond ${n} af tot ${to}.`,
  decimalPlaces: (p: number) => (p === 1 ? "een desimale plek" : `${p} desimale plekke`),
  roundDecimalStep: "Kyk na die volgende syfer: 5 of meer rond op, minder as 5 rond af.",

  biggerInteger: "Watter getal is groter?",
  rightIsBigger: "Op 'n getallelyn is die getal verder na regs groter.",
  integerCompareStep: (big: S) => `${big} is verder na regs op die getallelyn.`,
  startAt: (a: S) => `Begin by ${a} op die getallelyn.`,
  integerStep: (a: S, right: boolean, k: S, ans: S) =>
    `Van ${a}, beweeg ${k} na ${right ? "regs" : "links"}: ${ans}.`,
  powerMeaning: (cube: boolean) =>
    cube
      ? "Tot die derde mag beteken drie keer met homself gemaal."
      : "Kwadraat beteken met homself gemaal.",
  rootMeaning: (cube: boolean) =>
    cube
      ? "Watter getal, drie keer met homself gemaal, gee dit?"
      : "Watter getal, met homself gemaal, gee dit?",
  powerStep: (product: S, value: S) => `${product} = ${value}.`,
  exponentForm: (product: S) => `Skryf ${product} in eksponentvorm.`,
  exponentStep: (b: S, e: S) => `${b} word ${e} keer gemaal, dus is die eksponent ${e}.`,
  scientific: (n: S) => `Skryf ${n} in wetenskaplike notasie.`,
  scientificIdea: "Sit die komma na die eerste syfer, en tel hoeveel plekke dit geskuif het.",
  scientificStep: (a: S, e: S) => `${a} × 10 tot die mag ${e}.`,
  shareRatio: (total: S, a: S, b: S, ratio: S) =>
    `${a} en ${b} deel R${total} in die verhouding ${ratio}. Hoeveel rand kry ${a}?`,
  ratioParts: (parts: S) => `Tel die dele van die verhouding bymekaar: ${parts} dele.`,
  shareRatioStep: (parts: S, unit: S, x: S, ans: S) =>
    `Een deel uit ${parts} is R${unit}. ${x} dele is R${ans}.`,
  rate: (k: S, cost: S, want: S) => `${k} penne kos R${cost}. Hoeveel rand kos ${want} penne?`,
  findOne: "Kry eers die prys van een.",
  rateStep: (each: S, want: S, ans: S) => `Een kos R${each}, dus kos ${want} R${ans}.`,
  interest: (p: S, r: S, y: S) =>
    `R${p} word teen ${r}% enkelvoudige rente per jaar gespaar. Hoeveel rand rente word in ${y} jaar verdien?`,
  interestOneYear: "Rente vir een jaar:",
  interestStep: (yearly: S, y: S, ans: S) => `R${yearly} elke jaar vir ${y} jaar is R${ans}.`,
  solveFor: (eq: S) => `Wat is x?\n${eq}`,
  undoIt: "Doen die teenoorgestelde bewerking aan albei kante.",
  solveStep: (s: S) => `x = ${s}.`,
  substitute: (x: S, expr: S) => `As x = ${x}, wat is ${expr}?`,
  putIn: (x: S) => `Sit ${x} in die plek van x.`,
  substituteStep: (work: S, ans: S) => `${work} = ${ans}.`,
  countInGroupsOf: (size: S) => `Tel in groepe van ${size}.`,
  groupsMake: (groups: S, size: S, total: S) => `${groups} groepe van ${size} maak ${total}.`,
  patternShape: {
    circle: "sirkel",
    triangle: "driehoek",
    square: "vierkant",
    star: "ster",
  },
  whatComesNext: (row: S) => `Wat kom volgende?\n${row}`,
  findRepeat: "Soek die deel wat herhaal.",
  patternRepeats: (part: S, next: S) => `Die patroon herhaal ${part}, dus kom ${next} volgende.`,
  hoursLong: (hours: number, half: boolean): S =>
    hours === 0 ? "'n halfuur" : `${hours}${half ? " en 'n half" : ""} uur`,
  howLongParty: (start: S, end: S) =>
    `'n Partytjie begin om ${start} en eindig om ${end}. Hoe lank duur die partytjie?`,
  countWholeHours: "Tel op die horlosie in hele ure aan.",
  addHalfHour: "Tel dan nog 'n halfuur by.",
  timePassedStep: (start: S, end: S, length: S) => `Van ${start} tot ${end} is ${length}.`,
  whatTime: "Hoe laat wys die horlosie?",
  shortHand: "Die kort wyser wys die uur.",
  longHand: "Die lang wyser wys die minute.",
  clockWords: (h: number, min: number): S => {
    const name = (x: number) => afrikaansNumberName(((x - 1 + 12) % 12) + 1);
    if (min === 0) return `${name(h)}-uur`;
    if (min === 30) return `half${name(h + 1)}`;
    if (min === 15) return `kwart oor ${name(h)}`;
    if (min === 45) return `kwart voor ${name(h + 1)}`;
    return `${h}:${String(min).padStart(2, "0")}`;
  },
  clockStep: (h: S, min: S, ans: S) => `Die uurwyser is by ${h} en die minute is ${min}: ${ans}.`,
  ampm: (t: S, am: boolean) => `${t} ${am ? "vm." : "nm."}`,
  to24: (t: S) => `Skryf ${t} in 24-uurtyd.`,
  to12: (t: S) => `Skryf ${t} as vm.- of nm.-tyd.`,
  after12: "Na 12-uur middag, tel 12 by die ure (1 nm. is 13:00).",
  time24Step: (am: boolean, t24: S, t12: S) =>
    am
      ? `Oggendtye hou hulle ure: ${t12} is ${t24}.`
      : `Tel 12 by die middagure: ${t12} is ${t24}.`,
  howLong: (a: S, b: S) => `'n Les begin om ${a} en eindig om ${b}. Hoeveel minute lank is dit?`,
  countOnTime: "Tel aan van die begintyd tot die eindtyd.",
  intervalStep: (a: S, b: S, n: S) => `Van ${a} tot ${b} is ${n} minute.`,
  timeUnit: (u: S): S =>
    ({
      seconds: "sekondes",
      minutes: "minute",
      hours: "ure",
      days: "dae",
      weeks: "weke",
      months: "maande",
      years: "jaar",
    })[u] ?? u,
  howManyIn: (small: S, k: S, big: S) => `Hoeveel ${small} is in ${k} ${big}?`,
  unitStep: (one: S, equals: S, work: S) => `${one} = ${equals}, dus ${work}.`,
  days: ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrydag", "Saterdag", "Sondag"],
  months: [
    "Januarie",
    "Februarie",
    "Maart",
    "April",
    "Mei",
    "Junie",
    "Julie",
    "Augustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ],
  dayAfter: (d: S) => `Watter dag kom na ${d}?`,
  dayBefore: (d: S) => `Watter dag kom voor ${d}?`,
  daysLater: (k: S, d: S) => `Vandag is dit ${d}. Watter dag sal dit oor ${k} dae wees?`,
  monthAfter: (mo: S) => `Watter maand kom na ${mo}?`,
  monthBefore: (mo: S) => `Watter maand kom voor ${mo}?`,
  inOrder: (list: S) => `In volgorde: ${list}.`,
  convertTo: (amount: S, unit: S) => `Skryf ${amount} in ${unit}.`,
  whichMore: (kind): S =>
    ({
      mass: "Watter een is swaarder?",
      length: "Watter een is langer?",
      capacity: "Watter een hou meer?",
    })[kind],
  sameUnit: (u: S) => `Skryf albei in ${u}.`,
  sameUnitStep: (a: S, aSmall: S, ans: S) => `${a} = ${aSmall}. Dus is ${ans} meer.`,
  whichLongest: "Watter een is die langste?",
  whichShortest: "Watter een is die kortste?",
  sameStart: "Hulle begin almal by dieselfde lyn. Kyk waar elkeen eindig.",
  barStep: (longest: boolean, ans: S) =>
    `${ans} gaan ${longest ? "die verste" : "die minste ver"}, dus is ${ans} die ${longest ? "langste" : "kortste"}.`,
  measureStory: (kind, op, x: S, y: S, u: S): S =>
    ({
      length: {
        "+": `'n Lint is ${x} ${u} lank. Nog 'n lint is ${y} ${u} lank. Hoe lank is hulle saam, in ${u}?`,
        "−": `'n Tou is ${x} ${u} lank. ${y} ${u} word afgesny. Hoeveel tou bly oor, in ${u}?`,
        "×": `${x} planke is elk ${y} ${u} lank. Hoe lank is hulle altesaam, in ${u}?`,
        "÷": `'n Tou van ${x} ${u} word in ${y} gelyke stukke gesny. Hoe lank is elke stuk, in ${u}?`,
      },
      mass: {
        "+": `'n Sak rys het 'n massa van ${x} ${u}. 'n Sak suiker het 'n massa van ${y} ${u}. Wat is hulle totale massa, in ${u}?`,
        "−": `'n Kis appels het 'n massa van ${x} ${u}. ${y} ${u} appels word uitgehaal. Watter massa bly oor, in ${u}?`,
        "×": `${x} sakke het elk 'n massa van ${y} ${u}. Wat is hulle totale massa, in ${u}?`,
        "÷": `${x} ${u} meel word gelykop in ${y} sakke verdeel. Wat is die massa van elke sak, in ${u}?`,
      },
      capacity: {
        "+": `'n Beker het ${x} ${u} water. Nog ${y} ${u} word ingegooi. Hoeveel water is nou in die beker, in ${u}?`,
        "−": `'n Bottel het ${x} ${u} sap. ${y} ${u} word uitgegooi. Hoeveel sap bly oor, in ${u}?`,
        "×": `${x} bottels hou elk ${y} ${u}. Hoeveel hou hulle altesaam, in ${u}?`,
        "÷": `${x} ${u} melk word gelykop in ${y} glase gegooi. Hoeveel is in elke glas, in ${u}?`,
      },
    })[kind][op],
  shopThings: ["'n pen", "'n liniaal", "'n appel", "'n boek", "'n sappie", "'n pastei"],
  totalCost: (a: S, pa: S, b: S, pb: S) =>
    `Jy koop ${a} vir R${pa} en ${b} vir R${pb}. Hoeveel rand betaal jy altesaam?`,
  change: (a: S, pa: S, b: S, pb: S, paid: S) =>
    `Jy koop ${a} vir R${pa} en ${b} vir R${pb}. Jy betaal met R${paid}. Hoeveel rand kleingeld kry jy?`,
  addPrices: "Tel die pryse bymekaar.",
  changeStep: (cost: S, paid: S, ch: S) => `R${paid} − R${cost} = R${ch} kleingeld.`,
  perimeterOf: (u: S) => `Wat is die omtrek van die vorm, in ${u}?`,
  perimeterMeaning: "Die omtrek is die afstand heeltemal om die vorm.",
  perimeterStep: (work: S) => `Tel al die sye bymekaar: ${work}.`,
  areaSquares: "Hoeveel blokkies is ingekleur? (Dit is die oppervlakte in vierkante eenhede.)",
  countRows: "Tel die ingekleurde blokkies ry vir ry.",
  rowsTimes: (rows: S, cols: S) => `Daar is ${rows} rye van ${cols} blokkies.`,
  areaCountStep: (n: S) => `Die oppervlakte is ${n} vierkante eenhede.`,
  rectangleArea: (square: boolean, l: S, b: S) =>
    square
      ? `'n Vierkant het sye van ${l} cm. Wat is sy oppervlakte in cm²?`
      : `'n Reghoek is ${l} cm lank en ${b} cm breed. Wat is sy oppervlakte in cm²?`,
  triangleArea: (b: S, h: S) =>
    `'n Driehoek het 'n basis van ${b} cm en 'n hoogte van ${h} cm. Wat is sy oppervlakte in cm²?`,
  rectangleRule: "Oppervlakte van 'n reghoek = lengte × breedte.",
  triangleRule: "Oppervlakte van 'n driehoek = ½ × basis × hoogte.",
  areaStep: (work: S) => `${work}.`,
  volumeCubes: "Hoeveel blokkies maak hierdie boks? (Dit is sy volume in kubieke eenhede.)",
  volumeBox: (l: S, w: S, h: S) =>
    `'n Boks is ${l} cm lank, ${w} cm breed en ${h} cm hoog. Wat is sy volume in cm³?`,
  volumeRule: "Volume = lengte × breedte × hoogte.",
  volumeStep: (work: S) => `${work}.`,
  surfaceArea: (l: S, w: S, h: S) =>
    `'n Boks is ${l} cm lank, ${w} cm breed en ${h} cm hoog. Wat is sy buiteoppervlakte in cm²?`,
  sixFaces:
    "'n Boks het 6 vlakke, in 3 pare wat ooreenstem. Tel die oppervlaktes van al 6 bymekaar.",

  whatShape: "Wat is die naam van hierdie vorm?",
  countSides: "Tel die reguit sye.",
  shapeStep: (name: S, sides: S) => `Dit is 'n ${name}. Dit het ${sides} reguit sye.`,
  howManySides: "Hoeveel reguit sye het hierdie vorm?",
  howManyCorners: "Hoeveel hoeke het hierdie vorm?",
  linesOfSymmetry: "Hoeveel simmetrielyne het hierdie vorm?",
  foldIdea: "'n Simmetrielyn vou die vorm in twee helftes wat presies ooreenstem.",
  symmetryStep: (name: S, n: S) => `'n ${cap(name)} soos hierdie een het ${n} simmetrielyn(e).`,
  shapeName: {
    triangle: "driehoek",
    square: "vierkant",
    rectangle: "reghoek",
    pentagon: "vyfhoek",
    hexagon: "seshoek",
    heptagon: "sewehoek",
    octagon: "agthoek",
    circle: "sirkel",
    parallelogram: "parallelogram",
    rhombus: "rombus",
    kite: "vlieër",
    trapezium: "trapesium",
    irregularQuadrilateral: "vierhoek",
    irregularPentagon: "vyfhoek",
    irregularHexagon: "seshoek",
    equilateralTriangle: "gelyksydige driehoek",
    isoscelesTriangle: "gelykbenige driehoek",
    scaleneTriangle: "ongelyksydige driehoek",
    rightTriangle: "reghoekige driehoek",
  },
  whatSolid: "Wat is die naam van hierdie 3D-voorwerp?",
  solidName: {
    cube: "kubus",
    rectangularPrism: "reghoekige prisma",
    triangularPrism: "driehoekige prisma",
    cylinder: "silinder",
    cone: "keël",
    sphere: "sfeer",
    squarePyramid: "vierkantige piramide",
    tetrahedron: "driehoekige piramide",
  },
  solidHint: {
    cube: "6 vierkantige vlakke, almal dieselfde",
    rectangularPrism: "6 reghoekige vlakke",
    triangularPrism: "2 driehoeke wat deur 3 reghoeke verbind word",
    cylinder: "2 plat sirkels en 'n geboë oppervlak",
    cone: "1 plat sirkel en 'n punt",
    sphere: "oral rond, soos 'n bal",
    squarePyramid: "'n vierkantige basis en 4 driehoeke wat by 'n punt bymekaarkom",
    tetrahedron: "4 driehoeke",
  },
  solidStep: (name: S, hint: S) => `'n ${cap(name)} het ${hint}.`,
  howManyParts: (what, name: S) =>
    `Hoeveel ${{ faces: "vlakke", edges: "rande", vertices: "hoekpunte" }[what]} het 'n ${name}?`,
  partMeaning: (what): S =>
    ({
      faces: "Vlakke is die plat oppervlakke.",
      edges: "Rande is waar twee vlakke bymekaarkom.",
      vertices: "Hoekpunte is die hoeke, waar rande bymekaarkom.",
    })[what],
  solidCountStep: (name: S, fc: S, e: S, v: S) =>
    `'n ${cap(name)} het ${fc} vlakke, ${e} rande en ${v} hoekpunte.`,
  whatAngle: "Watter soort hoek is dit?",
  whatAngleDegrees: (d: S) => `Watter soort hoek is ${d}°?`,
  compareRightAngle: "Vergelyk dit met 'n regte hoek ('n vierkantige hoek, 90°).",
  compareRightAngleWords: "Vergelyk dit met 'n regte hoek ('n vierkantige hoek).",
  angleName: {
    acute: "skerp hoek",
    right: "regte hoek",
    obtuse: "stomp hoek",
    straight: "gestrekte hoek",
    reflex: "inspringende hoek",
    revolution: "omwenteling",
  },
  angleRule: {
    acute: "kleiner as 90°",
    right: "presies 90°",
    obtuse: "tussen 90° en 180°",
    straight: "presies 180°",
    reflex: "tussen 180° en 360°",
    revolution: "'n volle draai, 360°",
  },
  angleRuleWords: {
    acute: "kleiner as 'n regte hoek",
    right: "presies 'n vierkantige hoek",
    obtuse: "groter as 'n regte hoek, maar kleiner as 'n gestrekte hoek",
    straight: "'n reguit lyn, soos twee regte hoeke langs mekaar",
    reflex: "groter as 'n gestrekte hoek, maar kleiner as 'n volle draai",
    revolution: "'n volle draai, heeltemal in die rondte",
  },
  angleStep: (name: S, rule: S) => `'n ${cap(name)} is ${rule}.`,
  triangleSides: (sides: S) => `'n Driehoek het sye van ${sides}. Watter soort driehoek is dit?`,
  triangleSideRule: [
    "Al drie sye is ewe lank: gelyksydig.",
    "Twee sye is ewe lank: gelykbenig.",
    "Geen sye is ewe lank nie: ongelyksydig.",
  ],
  triangleAngles: (angles: S) =>
    `'n Driehoek het hoeke van ${angles}. Watter soort driehoek is dit?`,
  triangleByAngle: {
    acute: "skerphoekige driehoek",
    right: "reghoekige driehoek",
    obtuse: "stomphoekige driehoek",
  },
  triangleAngleRule: {
    acute: "Al drie hoeke is kleiner as 90°: skerphoekig.",
    right: "Een hoek is presies 90°: reghoekig.",
    obtuse: "Een hoek is groter as 90°: stomphoekig.",
  },
  biggestAngle: (a: S) => `Kyk na die grootste hoek: ${a}.`,
  and: " en ",
  unknownAngle: (kind, known: S): S =>
    ({
      triangle: `Twee hoeke van 'n driehoek is ${known}. Wat is die derde hoek, in grade?`,
      straight: `Twee hoeke lê langs mekaar op 'n reguit lyn. Een is ${known}. Wat is die ander een, in grade?`,
      point: `Drie hoeke kom om 'n punt bymekaar. Twee van hulle is ${known}. Wat is die derde een, in grade?`,
    })[kind],
  angleSum: (kind): S =>
    ({
      triangle: "Die hoeke van 'n driehoek tel op tot 180°.",
      straight: "Hoeke op 'n reguit lyn tel op tot 180°.",
      point: "Hoeke om 'n punt tel op tot 360°.",
    })[kind],
  angleSumStep: (work: S) => `${work}.`,
  shapeProblem: (kind, a: S, b: S): S =>
    ({
      equilateralSide: `Driehoek ABC is gelyksydig. AB = ${a} cm. Hoe lank is BC, in cm?`,
      isoscelesSide: `Driehoek PQR is gelykbenig, met PQ = PR. PQ = ${a} cm en QR = ${b} cm. Hoe lank is PR, in cm?`,
      kiteSide: `ABCD is 'n vlieër, met AB = AD en CB = CD. AB = ${a} cm en BC = ${b} cm. Hoe lank is CD, in cm?`,
      rhombusSide: `PQRS is 'n ruit. PQ = ${a} cm. Hoe lank is RS, in cm?`,
      rectangleSide: `ABCD is 'n reghoek. AB = ${a} cm en BC = ${b} cm. Hoe lank is CD, in cm?`,
      squareAngle: `ABCD is 'n vierkant met sye van ${a} cm. Hoe groot is hoek B, in grade?`,
    })[kind],
  shapeProblemRule: (kind): S =>
    ({
      equilateralSide: "Al drie sye van 'n gelyksydige driehoek is ewe lank.",
      isoscelesSide: "'n Gelykbenige driehoek het twee ewe lang sye. Hier is PQ = PR.",
      kiteSide: "'n Vlieër het twee pare ewe lang sye langs mekaar. Hier is CD = CB.",
      rhombusSide: "Al vier sye van 'n ruit is ewe lank.",
      rectangleSide: "Oorstaande sye van 'n reghoek is ewe lank. CD is oorkant AB.",
      squareAngle: "Al vier hoeke van 'n vierkant is regte hoeke.",
    })[kind],
  shapeProblemStep: (work: S) => `Die antwoord is dus ${work}.`,
  whatCirclePart: "Wat word die gemerkte deel van die sirkel genoem?",
  circlePart: {
    centre: "middelpunt",
    radius: "radius",
    diameter: "middellyn",
    circumference: "omtrek",
    chord: "koord",
  },
  circlePartRule: {
    centre: "Die middelpunt is die punt in die middel.",
    radius: "Die radius gaan van die middelpunt tot by die rand.",
    diameter: "Die middellyn gaan reg oor, deur die middelpunt.",
    circumference: "Die omtrek is die afstand om die sirkel.",
    chord: "'n Koord verbind twee punte op die rand, maar nie deur die middelpunt nie.",
  },
  whatLines: "Wat word hierdie genoem?",
  lineName: {
    parallel: "ewewydige lyne",
    perpendicular: "loodregte lyne",
    segment: "lynstuk",
    ray: "straal",
    line: "lyn",
  },
  lineRule: {
    parallel: "Ewewydige lyne is altyd ewe ver van mekaar af en ontmoet nooit.",
    perpendicular: "Loodregte lyne ontmoet teen 'n regte hoek.",
    segment: "'n Lynstuk het twee eindpunte.",
    ray: "'n Straal het een eindpunt en gaan vir altyd aan in die ander rigting.",
    line: "'n Lyn gaan vir altyd aan in albei rigtings.",
  },
  whichMove: "Hoe het die vorm beweeg?",
  moveName: {
    translation: "skuif (translasie)",
    reflection: "spieël (refleksie)",
    rotation: "draai (rotasie)",
  },
  moveRule: {
    translation: "Dit het langs geskuif sonder om te draai of om te slaan: 'n translasie.",
    reflection: "Dit het oor 'n lyn omgeslaan, soos 'n spieëlbeeld: 'n refleksie.",
    rotation: "Dit het om 'n punt gedraai: 'n rotasie.",
  },
  enlargeBy: (l: S, b: S, k: S) =>
    `'n Reghoek is ${l} cm by ${b} cm. Dit word met 'n skaalfaktor van ${k} vergroot. Hoe lank is die ${l} cm-sy nou, in cm?`,
  reduceBy: (l: S, b: S, k: S) =>
    `'n Reghoek is ${l} cm by ${b} cm. Dit word met 'n skaalfaktor van ${k} verklein. Hoe lank is die ${l} cm-sy nou, in cm?`,
  scaleIdea: "Elke sy word met die skaalfaktor gemaal (of daardeur gedeel).",
  scaleStep: (work: S) => `${work}.`,
  thingEmoji: {
    apple: "🍎",
    star: "⭐",
    fish: "🐟",
    ball: "⚽",
    flower: "🌸",
    car: "🚗",
    bird: "🐦",
    orange: "🍊",
  },
  whoHas: {
    more: "Wie het meer?",
    fewer: "Wie het minder?",
    most: "Wie het die meeste?",
    least: "Wie het die minste?",
    same: "Watter twee het ewe veel?",
  },
  twoNames: (a: S, b: S) => `${a} en ${b}`,
  orderCollections: (mostFirst: boolean) =>
    mostFirst
      ? "Rangskik hulle van die meeste tot die minste."
      : "Rangskik hulle van die minste tot die meeste.",
  collectionsStep: (counted: S, answer: S) => `Tel elke ry: ${counted}. Dus: ${answer}.`,
  justLeftOf: (t: S) => `Watter prentjie is net links van ${t}?`,
  justRightOf: (t: S) => `Watter prentjie is net regs van ${t}?`,
  findIt: (t: S) => `Kry ${t} in die ry.`,
  positionStep: (t: S, left: boolean, ans: S) =>
    `Net ${left ? "links" : "regs"} van ${t} is ${ans}.`,

  fruits: ["Appels", "Piesangs", "Lemoene", "Druiwe", "Pere", "Mango's"],
  colours: ["rooi", "blou", "groen", "geel", "pers"],
  sports: ["Sokker", "Netbal", "Krieket", "Rugby", "Swem"],
  favouriteFruit: "Kinders het hulle gunstelingvrugte gekies.",
  favouriteColour: "Kinders het hulle gunstelingkleur gekies.",
  favouriteFruitTwoGrades: "Kinders in twee grade het hulle gunstelingvrugte gekies.",
  doubleBarGroups: ["Graad 5", "Graad 6"] as [S, S],
  doubleBarValue: (group: S, label: S) => `Hoeveel kinders in ${group} het ${label} gekies?`,
  doubleBarBetween: (label: S) =>
    `Hoeveel meer kinders in die een graad as in die ander het ${label} gekies?`,
  doubleBarTotal: (group: S) => `Hoeveel kinders is daar altesaam in ${group}?`,
  readDoubleBars:
    "Elke vrug het twee stawe, een vir elke graad. Die sleutel wys watter kleur watter is.",
  graphValue: (label: S) => `Hoeveel het ${label} gekies?`,
  graphDifference: (a: S, b: S) => `Hoeveel meer het ${a} as ${b} gekies?`,
  graphTotal: "Hoeveel kinders is daar altesaam?",
  readBars: "Lees die getal bo-aan elke staaf.",
  graphStep: (work: S) => `${work}.`,
  pictoKey: (t: S, per: S) => `Elke ${t} staan vir ${per}.`,
  countTally: "Tel die tellingmerke in vywe: elke bondel van 5 het 'n streep dwarsoor.",
  pieQuestion: (total: S, label: S) =>
    `${total} leerders het hulle gunstelingsport gekies. Hoeveel het ${label} gekies?`,
  pieParts: (n: S) => `Die sirkel is in ${n} gelyke dele gesny.`,
  pieStep: (fr: S, work: S) => `${fr} van die leerders: ${work}.`,
  statQuestion: (stat, list: S): S =>
    ({
      mode: `Wat is die modus van hierdie getalle?\n${list}`,
      median: `Wat is die mediaan van hierdie getalle?\n${list}`,
      mean: `Wat is die gemiddeld van hierdie getalle?\n${list}`,
      range: `Wat is die omvang van hierdie getalle?\n${list}`,
    })[stat],
  statRule: {
    mode: "Die modus is die getal wat die meeste voorkom.",
    median: "Sit die getalle in volgorde. Die mediaan is die middelste een.",
    mean: "Tel al die getalle bymekaar en deel dan deur hoeveel daar is.",
    range: "Omvang = grootste getal − kleinste getal.",
  },
  statStep: (stat, work: S, ans: S) =>
    `${work}. Die ${{ mode: "modus", median: "mediaan", mean: "gemiddeld", range: "omvang" }[stat]} is ${ans}.`,
  bagQuestion: (bag: S, most: boolean) =>
    `'n Sak het ${bag} tellers. Jy haal een uit sonder om te kyk. Watter kleur is jy ${most ? "die waarskynlikste" : "die onwaarskynlikste"} om te kry?`,
  chanceIdea: "Hoe meer tellers van 'n kleur, hoe meer waarskynlik kry jy dit.",
  chanceStep: (most: boolean, ans: S) =>
    `Daar is ${most ? "die meeste" : "die minste"} ${ans} tellers.`,
  coin: "'n muntstuk",
  dice: "'n dobbelsteen",
  spinner: (n: S) => `'n tolletjie met ${n} gelyke dele`,
  outcomesOne: (a: S) => `Hoeveel verskillende uitkomste is moontlik as jy ${a} gebruik?`,
  outcomesTwo: (a: S, b: S) =>
    `Jy gebruik ${a} en ${b}. Hoeveel verskillende uitkomste is moontlik?`,
  listOutcomes: "Lys elke uitslag wat kan gebeur.",
  everyPair: "Elke uitslag van die eerste kan saamgaan met elke uitslag van die tweede.",
  outcomesStep: (work: S) => `${work}.`,
  /** Raaisels (Stage 34): ons eie woorde, vir 'n onderwyser om na te gaan. */
  pz: {
    chain: (shown: S) => `Vind die ontbrekende getal in die ketting.\n${shown}`,
    chainStep: (rule: S, ans: S) => `${rule} Die ontbrekende getal is ${ans}.`,
    chainLook: "Kyk na die getalle aan albei kante van die gaping.",
    code: (clues: S, shape: S) =>
      `Kodebreker! Elke vorm staan vir 'n getal.\n${clues}\nWatter getal is ${shape}?`,
    codeStep1: (clue: S, shape: S, n: S) => `${clue}, dus is ${shape} = ${n}.`,
    codeStep2: (clue: S, shape: S, n: S) => `Sit dit in ${clue}: ${shape} = ${n}.`,
    square: (grid: S) =>
      `Getalvierkant! Elke ry, kolom en hoeklyn tel op tot dieselfde totaal.\n${grid}\nWatter getal hoort in die □?`,
    squareTotal: (row: S, total: S) => `'n Vol lyn: ${row} = ${total}. Elke lyn maak ${total}.`,
    squareStep: (line: S, ans: S) => `${line}, dus is die ontbrekende getal ${ans}.`,
    balance: (box: S, left: S, right: S) =>
      `Weegskaalraaisel! ${left} balanseer ${right} albasters. Hoeveel albasters weeg een ${box}?`,
    boxes: (n: S, extra: S | null) =>
      `${n === "1" ? "1 boks" : `${n} bokse`}${extra ? ` en ${extra} albasters` : ""}`,
    box: "boks",
    takeOff: (n: S, left: S) =>
      `Haal ${n} albasters van albei kante af: ${left} albasters bly oor.`,
    share: (total: S, n: S, ans: S) => `Deel ${total} albasters tussen ${n} bokse: ${ans} elk.`,
  },
  pic: {
    objects: (n: S) => `${n} prentjies om te tel`,
    bundles: (h: S, t: S, o: S) =>
      `${h} groot bondels van 100 stokkies, ${t} bondels van 10 stokkies en ${o} los stokkies`,
    row: (n: S, marked: S | null) =>
      `'n Ry van ${n} prentjies${marked ? `; die ${marked} een is omkring` : ""}`,
    bars: (labels: S) => `Stawe van verskillende lengtes, gemerk ${labels}`,
    clock: "'n Horlosie met 'n uurwyser en 'n minuutwyser",
    shape: (labels: S | null) => `'n Plat vorm${labels ? ` met sye van ${labels}` : ""}`,
    solid: "'n Tekening van 'n 3D-voorwerp",
    angle: "'n Hoek tussen twee bene",
    lines: "'n Tekening van lyne",
    circle: "'n Sirkel met een deel in rooi gemerk",
    transform: "'n Blou vorm en 'n geel vorm: waarheen die blou vorm beweeg het",
    grid: (w: S, h: S) =>
      `'n Rooster ${w} blokkies breed en ${h} blokkies hoog, met sommige blokkies ingekleur`,
    stickPattern: (stages: S) => `'n Patroon van stokkies of kolle: stappe ${stages}`,
    flow: (input: S, ops: S, output: S) => `'n Vloeidiagram: ${input}, dan ${ops}, gee ${output}`,
    table: (cols: S) => `'n Tabel van invoere en uitvoere: ${cols}`,
    barGraph: (bars: S) => `'n Staafgrafiek: ${bars}`,
    pictograph: (per: S, rows: S) =>
      `'n Piktogram waar elke prentjie vir ${per} staan: ${rows} prentjies`,
    tally: (rows: S) => `'n Tellingtabel: ${rows}`,
    pie: (slices: S, total: S) => `'n Sirkelgrafiek in ${total} gelyke dele: ${slices} dele`,
    cubes: "'n Boks gebou van klein blokkies",
    cuboid: (l: S, w: S, h: S) => `'n Boks ${l} cm lank, ${w} cm breed en ${h} cm hoog`,
  },
  /** Stage 38d: Graad 7 EBW-geldsomme (src/practice/maths/ems.ts). Konsep, vir 'n onderwyser om na te gaan. */
  ems: {
    profitOf: (r: S) => `Wins van ${r}`,
    lossOf: (r: S) => `Verlies van ${r}`,
    profitLoss: (income: S, expenses: S) =>
      `'n Klein besigheid het hierdie maand 'n inkomste van ${income} en uitgawes van ${expenses} gehad. Het dit 'n wins of 'n verlies gemaak?`,
    compareIncome: (profit: boolean) =>
      profit
        ? "Die inkomste is meer as die uitgawes, so daar is 'n wins."
        : "Die uitgawes is meer as die inkomste, so daar is 'n verlies.",
    profitLossStep: (profit: boolean, sum: S) =>
      profit ? `Wins = inkomste − uitgawes: ${sum}.` : `Verlies = uitgawes − inkomste: ${sum}.`,
    assets: ["'n fiets", "spaargeld in die bank", "'n selfoon", "'n skoolbaadjie", "'n sokkerbal"],
    liabilities: [
      "geld wat aan 'n vriend geskuld word",
      "'n onbetaalde winkelrekening",
      "geld wat by 'n broer geleen is",
    ],
    netWorth: (a1: S, x: S, a2: S, y: S, l1: S, owe: S) =>
      `Sam se bates is ${a1} ter waarde van ${x} en ${a2} ter waarde van ${y}. Sam se las is ${l1} van ${owe}. Wat is Sam se netto verdienste, in rand?`,
    addAssets: "Tel die bates bymekaar (wat Sam besit).",
    netWorthStep: (sum: S) => `Netto verdienste = bates − laste: ${sum}.`,
    spending: ["vervoer", "middagete", "lugtyd", "skryfbehoeftes", "'n geskenk"],
    budget: (income: S, e1: S, a: S, e2: S, b: S) =>
      `Lerato se maandelikse begroting: inkomste ${income}. Sy beplan om ${a} aan ${e1} en ${b} aan ${e2} te spandeer. Hoeveel rand bly oor om te spaar?`,
    addExpenses: "Tel die beplande uitgawes bymekaar.",
    budgetStep: (sum: S) => `Inkomste − uitgawes = spaargeld: ${sum}.`,
    stock: ["muffins", "armbande", "bottels sap", "pakkies springmielies", "boekmerke"],
    trading: (thing: S, n: S, cost: S, sell: S) =>
      `Op Entrepreneursdag koop Musa ${n} ${thing} teen 'n kosprys van ${cost} elk en verkoop hulle almal teen ${sell} elk. Wat is sy wins, in rand?`,
    profitEach: "Wins op een item = verkoopsprys − kosprys.",
    tradingStep: (each: S, n: S, total: S) => `${each} wins op elk van ${n} items = ${total}.`,
    totalCost: (fixed: S, thing: S, n: S, each: S) =>
      `Dit kos ${fixed} om 'n stalletjie te huur ('n vaste koste). Om ${thing} te maak, kos ${each} elk ('n veranderlike koste). Wat is die totale koste om ${n} ${thing} te maak, in rand?`,
    variableCost: "Veranderlike koste = aantal items × koste van elkeen.",
    totalCostStep: (sum: S) => `Totale koste = vaste koste + veranderlike koste: ${sum}.`,
  },
};
