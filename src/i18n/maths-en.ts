/**
 * English words for the Stage 23 maths questions (src/practice/maths/). maths-af.ts has exactly
 * the same shape (TypeScript checks it). Numbers arrive already formatted ("4 732", "0,75").
 *
 * The questions are OUR wording in the style of the DBE workbooks (nothing copied). A teacher
 * should review them (teacher checklist).
 */
type S = string;
type Law = "commutative" | "associative" | "distributive" | "zero" | "one";
type Op = "+" | "−" | "×" | "÷";
type Pattern = "squares" | "triangles" | "dotSquares";
type Stat = "mode" | "median" | "mean" | "range";
type Measure = "length" | "mass" | "capacity";
type AngleKind = "triangle" | "straight" | "point";
type ShapeProblemKind =
  | "equilateralSide"
  | "isoscelesSide"
  | "kiteSide"
  | "rhombusSide"
  | "rectangleSide"
  | "squareAngle";
type Part = "faces" | "edges" | "vertices";

const ONES = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** Number names as South African schools write them: 347 = "three hundred and forty-seven". */
export function englishNumberName(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
  if (n < 1000) {
    const rest = n % 100;
    return `${ONES[Math.floor(n / 100)]} hundred${rest ? ` and ${englishNumberName(rest)}` : ""}`;
  }
  if (n < 1_000_000) {
    const rest = n % 1000;
    const head = `${englishNumberName(Math.floor(n / 1000))} thousand`;
    return rest === 0
      ? head
      : rest < 100
        ? `${head} and ${englishNumberName(rest)}`
        : `${head} ${englishNumberName(rest)}`;
  }
  const rest = n % 1_000_000;
  const head = `${englishNumberName(Math.floor(n / 1_000_000))} million`;
  return rest === 0
    ? head
    : rest < 100
      ? `${head} and ${englishNumberName(rest)}`
      : `${head} ${englishNumberName(rest)}`;
}

/** Fraction parts in words, as Grades 1-3 write them (CAPS FP: no fraction symbols). */
const PARTS: Record<number, [string, string]> = {
  2: ["half", "halves"],
  3: ["third", "thirds"],
  4: ["quarter", "quarters"],
  5: ["fifth", "fifths"],
  6: ["sixth", "sixths"],
  8: ["eighth", "eighths"],
  10: ["tenth", "tenths"],
};

/** 2, 3 -> "two thirds". Only for the parts in PARTS; anything else is a mistake in the settings. */
export function englishFractionName(n: number, d: number): string {
  const part = PARTS[d];
  if (!part) throw new Error(`No fraction word for ${d} parts`);
  return `${englishNumberName(n)} ${n === 1 ? part[0] : part[1]}`;
}

function englishOrdinal(n: number): string {
  const tail =
    n % 100 >= 11 && n % 100 <= 13
      ? "th"
      : (({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th");
  return `${n}${tail}`;
}

export const mathsEn = {
  names: ["Sipho", "Lerato", "Ayesha", "Johan", "Thandi", "Pieter", "Zanele", "Kagiso"],
  /** Plural things for story sums. */
  storyThings: ["sweets", "marbles", "stickers", "oranges", "pencils", "beads"],

  isAnswer: (a: S) => `So the answer is ${a}.`,
  thenNext: "Then the next one.",
  fillBox: (sentence: S) => `What number goes in the box?\n${sentence}`,

  // Counting
  howMany: "How many are there?",
  howManySticks: "How many sticks are there? Each bundle has 10 sticks; a big bundle has 100.",
  countOneByOne: "Touch each one and count.",
  countedOne: (n: S) => `There are ${n}.`,
  bundlesStep: (h: S, t: S, o: S, n: S) => `${h} hundreds, ${t} tens and ${o} ones make ${n}.`,
  addParts: "Add the parts.",

  // Neighbours
  after: (n: S) => `What number comes just after ${n}?`,
  before: (n: S) => `What number comes just before ${n}?`,
  between: (a: S, b: S) => `What number is between ${a} and ${b}?`,
  more: (k: S, n: S) => `What is ${k} more than ${n}?`,
  less: (k: S, n: S) => `What is ${k} less than ${n}?`,
  lookAtLine: "Look at the numbers in order.",
  neighboursStep: (line: S, ans: S) => `Count in order: ${line}. The answer is ${ans}.`,

  // Order and compare
  orderUp: "Which list goes from smallest to biggest?",
  orderDown: "Which list goes from biggest to smallest?",
  findSmallest: "Find the smallest number first.",
  findBiggest: "Find the biggest number first.",
  orderStep: (up: boolean, list: S) =>
    `From ${up ? "smallest to biggest" : "biggest to smallest"}: ${list}.`,
  whichSign: (a: S, b: S) => `Which sign goes in the box?\n${a} □ ${b}`,
  signMeaning: "< means smaller than, > means bigger than, = means the same as.",
  signStep: (a: S, sign: S, b: S) =>
    `${a} is ${sign === "<" ? "smaller than" : sign === ">" ? "bigger than" : "the same as"} ${b}.`,
  // Foundation Phase compares in words only (CAPS FP 2011: "smaller than, greater than,
  // more than, less than, is equal to"); the signs < and > are not used in Grades 1-3.
  compareWordsPrompt: (a: S, b: S) => `Which words fit?\n${a} is ____ ${b}.`,
  compareWord: { more: "more than", less: "less than", equal: "equal to" } as Record<string, S>,
  compareWordsMeaning: "More than means bigger. Less than means smaller. Equal to means the same.",
  compareWordsStep: (a: S, words: S, b: S) => `${a} is ${words} ${b}.`,

  // Number names
  numberName: englishNumberName,
  nameOf: (n: S) => `How do we write ${n} in words?`,
  numberFor: (words: S) => `Which number is "${words}"?`,
  nameStep: (n: S, words: S) => `${n} is "${words}".`,

  // Place value and position
  expandStep: (n: S, parts: S) => `Break ${n} up by place value: ${parts}.`,
  whichPosition: "Which place is the circled one in the row?",
  countFromLeft: "Count from the left: 1st, 2nd, 3rd...",
  ordinal: englishOrdinal,
  ordinalStep: (o: S) => `It is ${o} in the row.`,

  // Operations
  countOnFrom: (a: S, b: S) => `Start at ${a} and count on ${b}.`,
  countBackFrom: (a: S, b: S) => `Start at ${a} and count back ${b}.`,
  checkInverse: "Check with the opposite operation.",
  opStep: (a: S, op: S, b: S, ans: S) => `${a} ${op} ${b} = ${ans}.`,
  countInGroups: (t: S) => `Count in ${t}s.`,
  groupsOf: (k: S, t: S, p: S) => `${k} groups of ${t} make ${p}.`,
  divideFact: (t: S, k: S, p: S) => `${t} × ${k} = ${p}, so ${p} ÷ ${t} = ${k}.`,
  remainder: (q: S, r: S) => `${q} r ${r}`,
  howManyFit: (d: S, n: S) => `How many ${d}s fit into ${n}?`,
  leftOver: "What is left over is the remainder.",
  remainderStep: (d: S, q: S, dq: S, n: S, r: S) =>
    `${d} × ${q} = ${dq}. ${n} − ${dq} = ${r} left over.`,

  // Stories
  storyAdd: (who: S, a: S, b: S, things: S) =>
    `${who} has ${a} ${things}. ${who} gets ${b} more. How many ${things} does ${who} have now?`,
  storySub: (who: S, a: S, b: S, things: S) =>
    `${who} has ${a} ${things} and gives ${b} away. How many ${things} are left?`,
  storyTimes: (a: S, b: S, things: S) =>
    `There are ${a} bags with ${b} ${things} in each bag. How many ${things} are there altogether?`,
  storyShare: (n: S, things: S, k: S) =>
    `${n} ${things} are shared equally between ${k} children. How many does each child get?`,
  storyShareLeft: (n: S, things: S, k: S) =>
    `${n} ${things} are shared equally between ${k} children. Each child gets the same number, and any left over stay in the box. How many does each child get?`,
  leftOverWords: (each: S, left: S) => `${each}, and ${left} left over`,
  whatHappensWords: (op: Op): S =>
    op === "×"
      ? "Equal groups, so we add the same number again and again."
      : "Shared equally: give each one the same number until there are not enough left to go round.",
  storyAddMoney: (who: S, a: S, b: S) =>
    `${who} has R${a} and gets R${b} more. How many rand does ${who} have now?`,
  storySubMoney: (who: S, a: S, b: S) =>
    `${who} has R${a} and spends R${b}. How many rand are left?`,
  storyTimesMoney: (who: S, a: S, b: S) =>
    `${who} buys ${a} pens at R${b} each. How many rand is that altogether?`,
  storyShareMoney: (n: S, k: S) =>
    `R${n} is shared equally between ${k} friends. How many rand does each friend get?`,
  whatHappens: (op: Op) =>
    ({
      "+": "More are added, so we add.",
      "−": "Some are taken away, so we subtract.",
      "×": "Equal groups, so we multiply.",
      "÷": "Shared equally, so we divide.",
    })[op],
  storyStep: (sum: S) => `Write it as a number sentence: ${sum}.`,

  // Number sentences and properties
  useInverse: "Use the opposite operation to find the missing number.",
  checkSentence: (s: S) => `Check: ${s}.`,
  sameAnswer: (given: S) => `Which one has the same answer as ${given}?`,
  law: (law: Law, given: S, right: S) =>
    ({
      commutative: `Swapping the order does not change the answer: ${given} = ${right}.`,
      associative: `Grouping the numbers differently does not change the answer: ${given} = ${right}.`,
      distributive: `Break the number up and multiply each part: ${given} = ${right}.`,
      zero: `Adding 0 does not change a number: ${given} = ${right}.`,
      one: `Multiplying by 1 does not change a number: ${given} = ${right}.`,
    })[law],
  orderOpsRule: "Brackets first, then × and ÷, then + and −.",
  doFirst: "Do this part first:",
  orderPowersRule: "Brackets first, then powers and roots, then × and ÷, then + and −.",
  decimalTimesDecimal: (a: S, b: S, ab: S, places: S) =>
    `Multiply without the commas: ${a} × ${b} = ${ab}. Count the decimal places in both numbers together (${places}) and put them back.`,
  orderOpsStep: (first: S, ans: S) => `First ${first}. Then finish: the answer is ${ans}.`,

  // Primes, factors, multiples
  prime: "Prime",
  composite: "Composite",
  primeOrComposite: (n: S) => `Is ${n} a prime number or a composite number?`,
  primeMeaning: "A prime number has exactly two factors: 1 and itself.",
  isPrimeStep: (n: S) => `Only 1 and ${n} divide into ${n}, so it is prime.`,
  isCompositeStep: (n: S, a: S, b: S) =>
    `${a} × ${b} = ${n}, so ${n} has more than two factors: it is composite.`,
  primeFactorsOf: (n: S) => `Which shows ${n} as a product of prime factors?`,
  divideByPrimes: "Keep dividing by the smallest prime that fits (2, 3, 5, 7...).",
  primeFactorsStep: (n: S, fs: S) => `${n} = ${fs}.`,
  hcfOf: (a: S, b: S) => `What is the highest common factor (HCF) of ${a} and ${b}?`,
  lcmOf: (a: S, b: S) => `What is the lowest common multiple (LCM) of ${a} and ${b}?`,
  listFactors: (n: S) => `Factors of ${n}:`,
  listMultiples: (n: S) => `Multiples of ${n}:`,
  lcmHcfStep: (hcf: boolean, ans: S) =>
    hcf
      ? `The biggest factor in both lists is ${ans}.`
      : `The smallest multiple in both lists is ${ans}.`,

  // Patterns
  nextInPattern: (shown: S) => `What number comes next?\n${shown}`,
  lookBetween: "Look at how the numbers change.",
  ruleAdd: (d: S) => `Each time, add ${d}.`,
  ruleSubtract: (d: S) => `Each time, take away ${d}.`,
  ruleTimes: (r: S) => `Each time, multiply by ${r}.`,
  ruleGrowing: (d: S) => `The jumps grow by 1 each time, starting with ${d}.`,
  patternStep: (rule: S, ans: S) => `${rule} The next number is ${ans}.`,
  flowOutput: "What number comes out of the flow diagram?",
  flowStart: (n: S) => `Start with ${n}.`,
  flowStep: (lines: S) => `${lines}.`,
  input: "Input",
  output: "Output",
  tableMissing: "Find the rule. What number goes in the empty space?",
  findRule: "Find the rule that works for every column:",
  tableStep: (rule: S, x: S, ans: S) => `The rule is ${rule}. For ${x}: ${ans}.`,
  stageCount: (n: S) => `How many sticks (or dots) are in stage ${n}?`,
  stageStep: (p: Pattern, n: S, ans: S) =>
    ({
      squares: `Each new square needs 3 more sticks: stage ${n} has 3 × ${n} + 1 = ${ans}.`,
      triangles: `Each new triangle needs 2 more sticks: stage ${n} has 2 × ${n} + 1 = ${ans}.`,
      dotSquares: `Stage ${n} is a square of ${n} by ${n} dots: ${ans}.`,
    })[p],

  // Fractions
  whatFractionShaded: "What fraction is shaded?",
  fractionName: englishFractionName,
  /** Grade 3 (words, no symbols): how many smaller parts make the same amount. */
  equivalentWordsIdea: "Cut every part into the same number of smaller equal parts.",
  equivalentWordsStep: (k: S, part: S, eq: S) => `Cut each ${part} into ${k} equal parts: ${eq}.`,
  fractionPartName: (d: number) => englishFractionName(1, d).replace(/^one /, ""),
  fractionPlural: (d: number) => englishFractionName(2, d).replace(/^two /, ""),
  countParts: (d: S) => `The whole is cut into ${d} equal parts.`,
  nameFractionStep: (d: S, n: S, ans: S) =>
    `${n} of the ${d} equal parts ${n === "1" ? "is" : "are"} shaded: ${ans}.`,
  biggerFraction: "Which fraction is bigger?",
  compareStrips: "Look at the strips: which shaded part is longer?",
  sameBottomStep: (big: S) =>
    `The bottom numbers are the same, so the bigger top number wins: ${big}.`,
  unitFractionStep: (big: S) =>
    `The fewer parts the whole is cut into, the bigger each part: ${big}.`,
  commonBottomStep: (a: S, b: S, big: S) =>
    `Write ${a} and ${b} with the same bottom number. ${big} is bigger.`,
  commonBottomWorked: (bottom: S, rewrite: S, bigOver: S, big: S) =>
    `Make the bottom numbers the same (${bottom}): ${rewrite}. ${bigOver} is more, so ${big} is bigger.`,
  equivalentIdea: "Multiply the top and bottom by the same number.",
  equivalentStep: (k: S, eq: S) => `Multiply top and bottom by ${k}: ${eq}.`,
  simplest: (given: S) => `Write ${given} in its simplest form.`,
  commonFactor: (k: S) => `Divide the top and bottom by ${k}.`,
  simplifyStep: (k: S, eq: S) => `Divide top and bottom by ${k}: ${eq}.`,
  sameBottomAdd: "The bottom numbers are the same: add or subtract the top numbers.",
  makeSameBottom: (d: S) => `First make the bottom numbers the same: ${d}.`,
  fractionSumStep: (d: S, ans: S) => `Use ${d} as the bottom number, then simplify: ${ans}.`,
  /** Grades 5 and 6 (CAPS: no simplifying rules expected): the answer keeps the bottom number. */
  fractionSumKeepStep: (d: S, ans: S) => `Use ${d} as the bottom number: ${ans}.`,
  shareEqually: (people: S, things: S, thing: number) =>
    `${people} friends share ${things} ${["pizzas", "chocolate bars", "sandwiches", "pancakes"][thing] ?? "pizzas"} equally. How much does each friend get?`,
  shareEquallyStep: (things: S, people: S, fr: S, ans: S) =>
    `Sharing ${things} things equally among ${people} is ${things} ÷ ${people} = ${fr}. Each friend gets ${ans}.`,
  fractionOfNumber: (fr: S, n: S) => `What is ${fr} of ${n}?`,
  shareInto: (d: S) => `Share into ${d} equal parts.`,
  takeParts: (n: S) => `Take ${n} of the parts.`,
  fractionOfStep: (n: S, d: S, one: S, k: S, ans: S) =>
    `${n} ÷ ${d} = ${one}, and ${one} × ${k} = ${ans}.`,
  timesTop: "Multiply the top number by the whole number.",
  topsAndBottoms: "Multiply the top numbers, then the bottom numbers.",
  multiplyFractionStep: (ans: S) => `Simplify: ${ans}.`,

  // Percentages and decimals
  percentOf: (p: S, n: S) => `What is ${p}% of ${n}?`,
  priceUp: (n: S, p: S) => `A price of R${n} goes up by ${p}%. What is the new price in rand?`,
  priceDown: (n: S, p: S) => `A price of R${n} is reduced by ${p}%. What is the new price in rand?`,
  percentMeaning: (p: S) => `${p}% means ${p} out of every 100.`,
  percentStep: (p: S, n: S, part: S) => `${p}% of ${n} is ${part}.`,
  writeAs: (x: S, to: "f" | "d" | "p") =>
    `Write ${x} as ${to === "f" ? "a fraction" : to === "d" ? "a decimal" : "a percentage"}.`,
  outOf100: "Write it as an amount out of 100.",
  fdpStep: (fr: S, h: S, d: S, p: S) => `${fr} = ${h} = ${d} = ${p}.`,
  biggerDecimal: "Which decimal is bigger?",
  samePlaces: "Give them the same number of decimal places, then compare.",
  decimalCompareStep: (a: S, b: S, big: S) =>
    `Compare ${a} and ${b} place by place: ${big} is bigger.`,
  decimalDigitValue: (d: S, n: S) => `What is the value of the ${d} in ${n}?`,
  afterComma: "After the comma: tenths, then hundredths, then thousandths.",
  decimalPlace: (at: number): S => ["tenths", "hundredths", "thousandths"][at],
  decimalPlaceStep: (d: S, place: S, value: S) =>
    `The ${d} is in the ${place} place, so it is worth ${value}.`,
  lineUpCommas: "Write the numbers under each other with the commas in a line.",
  digitsLeft: (k: S) => `Multiplying moves every digit ${k} place(s) to the left.`,
  digitsRight: (k: S) => `Dividing moves every digit ${k} place(s) to the right.`,
  workWithoutComma: (p: S) => `Work without the comma, then put back ${p} decimal place(s).`,
  roundDecimal: (n: S, to: S) => `Round ${n} off to ${to}.`,
  decimalPlaces: (p: number): S => (p === 1 ? "one decimal place" : `${p} decimal places`),
  roundDecimalStep: "Look at the next digit: 5 or more rounds up, less than 5 rounds down.",

  // Integers, powers, Grade 7
  biggerInteger: "Which number is bigger?",
  rightIsBigger: "On a number line, the number further right is bigger.",
  integerCompareStep: (big: S) => `${big} is further right on the number line.`,
  startAt: (a: S) => `Start at ${a} on the number line.`,
  integerStep: (a: S, right: boolean, k: S, ans: S) =>
    `From ${a}, move ${k} to the ${right ? "right" : "left"}: ${ans}.`,
  powerMeaning: (cube: boolean): S =>
    cube ? "Cubed means times itself three times." : "Squared means times itself.",
  rootMeaning: (cube: boolean): S =>
    cube
      ? "Which number, times itself three times, gives this?"
      : "Which number, times itself, gives this?",
  powerStep: (product: S, value: S) => `${product} = ${value}.`,
  exponentForm: (product: S) => `Write ${product} in exponent form.`,
  exponentStep: (b: S, e: S) => `${b} is multiplied ${e} times, so the exponent is ${e}.`,
  scientific: (n: S) => `Write ${n} in scientific notation.`,
  scientificIdea: "Put the comma after the first digit, then count the places it moved.",
  scientificStep: (a: S, e: S) => `${a} × 10 to the power ${e}.`,
  shareRatio: (total: S, a: S, b: S, ratio: S) =>
    `${a} and ${b} share R${total} in the ratio ${ratio}. How many rand does ${a} get?`,
  ratioParts: (parts: S) => `Add the parts of the ratio: ${parts} parts.`,
  shareRatioStep: (parts: S, unit: S, x: S, ans: S) =>
    `One part of ${parts} is R${unit}. ${x} parts is R${ans}.`,
  rate: (k: S, cost: S, want: S) => `${k} pens cost R${cost}. How many rand do ${want} pens cost?`,
  findOne: "First find the price of one.",
  rateStep: (each: S, want: S, ans: S) => `One costs R${each}, so ${want} cost R${ans}.`,
  interest: (p: S, r: S, y: S) =>
    `R${p} is saved at ${r}% simple interest per year. How many rand interest is earned in ${y} year(s)?`,
  interestOneYear: "Interest for one year:",
  interestStep: (yearly: S, y: S, ans: S) => `R${yearly} each year for ${y} year(s) is R${ans}.`,
  solveFor: (eq: S) => `What is x?\n${eq}`,
  undoIt: "Do the opposite operation to both sides.",
  solveStep: (s: S) => `x = ${s}.`,
  substitute: (x: S, expr: S) => `If x = ${x}, what is ${expr}?`,
  putIn: (x: S) => `Put ${x} in place of x.`,
  substituteStep: (work: S, ans: S) => `${work} = ${ans}.`,
  // ---- Foundation Phase: repeated addition, shape patterns, time passed ----
  countInGroupsOf: (size: S) => `Count in groups of ${size}.`,
  groupsMake: (groups: S, size: S, total: S) => `${groups} groups of ${size} make ${total}.`,
  patternShape: {
    circle: "circle",
    triangle: "triangle",
    square: "square",
    star: "star",
  } as Record<string, S>,
  whatComesNext: (row: S) => `What comes next?\n${row}`,
  findRepeat: "Find the part that repeats.",
  patternRepeats: (part: S, next: S) => `The pattern repeats ${part}, so next is ${next}.`,
  hoursLong: (hours: number, half: boolean): S =>
    hours === 0
      ? "half an hour"
      : `${hours}${half ? " and a half" : ""} ${hours === 1 && !half ? "hour" : "hours"}`,
  howLongParty: (start: S, end: S) =>
    `A party starts at ${start} and ends at ${end}. How long is the party?`,
  countWholeHours: "Count on in whole hours on the clock.",
  addHalfHour: "Then add half an hour more.",
  timePassedStep: (start: S, end: S, length: S) => `From ${start} to ${end} is ${length}.`,
  // ---- Measurement ----
  whatTime: "What time does the clock show?",
  shortHand: "The short hand shows the hour.",
  longHand: "The long hand shows the minutes.",
  clockWords: (h: number, min: number): S => {
    const name = (x: number) => englishNumberName(((x - 1 + 12) % 12) + 1);
    if (min === 0) return `${name(h)} o'clock`;
    if (min === 30) return `half past ${name(h)}`;
    if (min === 15) return `quarter past ${name(h)}`;
    if (min === 45) return `quarter to ${name(h + 1)}`;
    return `${h}:${String(min).padStart(2, "0")}`;
  },
  clockStep: (h: S, min: S, ans: S) =>
    `The hour hand is at ${h} and the minutes are ${min}: ${ans}.`,
  ampm: (t: S, am: boolean) => `${t} ${am ? "a.m." : "p.m."}`,
  to24: (t: S) => `Write ${t} in 24-hour time.`,
  to12: (t: S) => `Write ${t} as a.m. or p.m. time.`,
  after12: "After 12 noon, add 12 to the hours (1 p.m. is 13:00).",
  time24Step: (am: boolean, t24: S, t12: S) =>
    am
      ? `Morning times keep their hours: ${t12} is ${t24}.`
      : `Add 12 to the afternoon hours: ${t12} is ${t24}.`,
  howLong: (a: S, b: S) => `A lesson starts at ${a} and ends at ${b}. How many minutes long is it?`,
  countOnTime: "Count on from the start time to the end time.",
  intervalStep: (a: S, b: S, n: S) => `From ${a} to ${b} is ${n} minutes.`,
  timeUnit: (u: S): S => u,
  howManyIn: (small: S, k: S, big: S) => `How many ${small} are in ${k} ${big}?`,
  unitStep: (one: S, equals: S, work: S) => `${one} = ${equals}, so ${work}.`,
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  months: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  dayAfter: (d: S) => `Which day comes after ${d}?`,
  dayBefore: (d: S) => `Which day comes before ${d}?`,
  daysLater: (k: S, d: S) => `Today is ${d}. Which day will it be in ${k} days?`,
  monthAfter: (mo: S) => `Which month comes after ${mo}?`,
  monthBefore: (mo: S) => `Which month comes before ${mo}?`,
  inOrder: (list: S) => `In order: ${list}.`,
  convertTo: (amount: S, unit: S) => `Write ${amount} in ${unit}.`,
  whichMore: (kind: Measure): S =>
    ({ mass: "Which is heavier?", length: "Which is longer?", capacity: "Which holds more?" })[
      kind
    ],
  sameUnit: (u: S) => `Write both in ${u}.`,
  sameUnitStep: (a: S, aSmall: S, ans: S) => `${a} = ${aSmall}. So ${ans} is more.`,
  whichLongest: "Which one is the longest?",
  whichShortest: "Which one is the shortest?",
  sameStart: "They all start at the same line. Look where each one ends.",
  barStep: (longest: boolean, ans: S) =>
    `${ans} goes ${longest ? "furthest" : "the least far"}, so ${ans} is the ${longest ? "longest" : "shortest"}.`,
  measureStory: (kind: Measure, op: Op, x: S, y: S, u: S): S =>
    ({
      length: {
        "+": `A ribbon is ${x} ${u} long. Another ribbon is ${y} ${u} long. How long are they together, in ${u}?`,
        "−": `A rope is ${x} ${u} long. ${y} ${u} is cut off. How much rope is left, in ${u}?`,
        "×": `${x} planks are each ${y} ${u} long. How long are they altogether, in ${u}?`,
        "÷": `A rope of ${x} ${u} is cut into ${y} equal pieces. How long is each piece, in ${u}?`,
      },
      mass: {
        "+": `A bag of rice has a mass of ${x} ${u}. A bag of sugar has a mass of ${y} ${u}. What is their total mass, in ${u}?`,
        "−": `A box of apples has a mass of ${x} ${u}. ${y} ${u} of apples are taken out. What mass is left, in ${u}?`,
        "×": `${x} bags each have a mass of ${y} ${u}. What is their total mass, in ${u}?`,
        "÷": `${x} ${u} of flour is shared equally into ${y} bags. What is the mass of each bag, in ${u}?`,
      },
      capacity: {
        "+": `A jug has ${x} ${u} of water. ${y} ${u} more is poured in. How much water is in the jug now, in ${u}?`,
        "−": `A bottle has ${x} ${u} of juice. ${y} ${u} is poured out. How much juice is left, in ${u}?`,
        "×": `${x} bottles each hold ${y} ${u}. How much do they hold altogether, in ${u}?`,
        "÷": `${x} ${u} of milk is poured equally into ${y} glasses. How much is in each glass, in ${u}?`,
      },
    })[kind][op],
  shopThings: ["a pen", "a ruler", "an apple", "a book", "a juice", "a pie"],
  totalCost: (a: S, pa: S, b: S, pb: S) =>
    `You buy ${a} for R${pa} and ${b} for R${pb}. How many rand do you pay altogether?`,
  change: (a: S, pa: S, b: S, pb: S, paid: S) =>
    `You buy ${a} for R${pa} and ${b} for R${pb}. You pay with R${paid}. How many rand change do you get?`,
  addPrices: "Add up the prices.",
  changeStep: (cost: S, paid: S, ch: S) => `R${paid} − R${cost} = R${ch} change.`,
  perimeterOf: (u: S) => `What is the perimeter of the shape, in ${u}?`,
  perimeterMeaning: "The perimeter is the distance all the way around the shape.",
  perimeterStep: (work: S) => `Add all the sides: ${work}.`,
  areaSquares: "How many squares are coloured in? (That is the area in square units.)",
  countRows: "Count the coloured squares row by row.",
  rowsTimes: (rows: S, cols: S) => `There are ${rows} rows of ${cols} squares.`,
  areaCountStep: (n: S) => `The area is ${n} square units.`,
  rectangleArea: (square: boolean, l: S, b: S) =>
    square
      ? `A square has sides of ${l} cm. What is its area in cm²?`
      : `A rectangle is ${l} cm long and ${b} cm wide. What is its area in cm²?`,
  triangleArea: (b: S, h: S) =>
    `A triangle has a base of ${b} cm and a height of ${h} cm. What is its area in cm²?`,
  rectangleRule: "Area of a rectangle = length × breadth.",
  triangleRule: "Area of a triangle = ½ × base × height.",
  areaStep: (work: S) => `${work}.`,
  volumeCubes: "How many cubes make up this box? (That is its volume in cubic units.)",
  volumeBox: (l: S, w: S, h: S) =>
    `A box is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume in cm³?`,
  volumeRule: "Volume = length × breadth × height.",
  volumeStep: (work: S) => `${work}.`,
  surfaceArea: (l: S, w: S, h: S) =>
    `A box is ${l} cm long, ${w} cm wide and ${h} cm high. What is its surface area in cm²?`,
  sixFaces: "A box has 6 faces, in 3 matching pairs. Add the areas of all 6.",

  // ---- Shape and space ----
  whatShape: "What is the name of this shape?",
  countSides: "Count the straight sides.",
  shapeStep: (name: S, sides: S) => `This is a ${name}. It has ${sides} straight sides.`,
  howManySides: "How many straight sides does this shape have?",
  howManyCorners: "How many corners does this shape have?",
  linesOfSymmetry: "How many lines of symmetry does this shape have?",
  foldIdea: "A line of symmetry folds the shape into two matching halves.",
  symmetryStep: (name: S, n: S) => `A ${name} like this one has ${n} line(s) of symmetry.`,
  shapeName: {
    triangle: "triangle",
    square: "square",
    rectangle: "rectangle",
    pentagon: "pentagon",
    hexagon: "hexagon",
    heptagon: "heptagon",
    octagon: "octagon",
    circle: "circle",
    parallelogram: "parallelogram",
    rhombus: "rhombus",
    kite: "kite",
    trapezium: "trapezium",
    irregularQuadrilateral: "quadrilateral",
    irregularPentagon: "pentagon",
    irregularHexagon: "hexagon",
    equilateralTriangle: "equilateral triangle",
    isoscelesTriangle: "isosceles triangle",
    scaleneTriangle: "scalene triangle",
    rightTriangle: "right-angled triangle",
  } as Record<string, S>,
  whatSolid: "What is the name of this 3-D object?",
  solidName: {
    cube: "cube",
    rectangularPrism: "rectangular prism",
    triangularPrism: "triangular prism",
    cylinder: "cylinder",
    cone: "cone",
    sphere: "sphere",
    squarePyramid: "square-based pyramid",
    tetrahedron: "triangular-based pyramid",
  } as Record<string, S>,
  solidHint: {
    cube: "6 square faces, all the same",
    rectangularPrism: "6 rectangular faces",
    triangularPrism: "2 triangles joined by 3 rectangles",
    cylinder: "2 flat circles and a curved surface",
    cone: "1 flat circle and a point",
    sphere: "round all over, like a ball",
    squarePyramid: "a square base and 4 triangles meeting at a point",
    tetrahedron: "4 triangles",
  } as Record<string, S>,
  solidStep: (name: S, hint: S) => `A ${name} has ${hint}.`,
  howManyParts: (what: Part, name: S) => `How many ${what} does a ${name} have?`,
  partMeaning: (what: Part): S =>
    ({
      faces: "Faces are the flat surfaces.",
      edges: "Edges are where two faces meet.",
      vertices: "Vertices are the corners, where edges meet.",
    })[what],
  solidCountStep: (name: S, fc: S, e: S, v: S) =>
    `A ${name} has ${fc} faces, ${e} edges and ${v} vertices.`,
  whatAngle: "What kind of angle is this?",
  whatAngleDegrees: (d: S) => `What kind of angle is ${d}°?`,
  compareRightAngle: "Compare it with a right angle (a square corner, 90°).",
  compareRightAngleWords: "Compare it with a right angle (a square corner).",
  angleName: {
    acute: "acute angle",
    right: "right angle",
    obtuse: "obtuse angle",
    straight: "straight angle",
    reflex: "reflex angle",
    revolution: "revolution",
  } as Record<string, S>,
  angleRule: {
    acute: "smaller than 90°",
    right: "exactly 90°",
    obtuse: "between 90° and 180°",
    straight: "exactly 180°",
    reflex: "between 180° and 360°",
    revolution: "a full turn, 360°",
  } as Record<string, S>,
  angleRuleWords: {
    acute: "smaller than a right angle",
    right: "exactly a square corner",
    obtuse: "bigger than a right angle but smaller than a straight angle",
    straight: "a straight line, like two right angles side by side",
    reflex: "bigger than a straight angle but smaller than a full turn",
    revolution: "a full turn, all the way round",
  } as Record<string, S>,
  angleStep: (name: S, rule: S) => `An ${name} is ${rule}.`.replace(/^An ([^aeiou])/, "A $1"),
  triangleSides: (sides: S) => `A triangle has sides of ${sides}. What kind of triangle is it?`,
  triangleSideRule: [
    "All three sides are equal: equilateral.",
    "Two sides are equal: isosceles.",
    "No sides are equal: scalene.",
  ],
  triangleAngles: (angles: S) => `A triangle has angles of ${angles}. What kind of triangle is it?`,
  triangleByAngle: {
    acute: "acute-angled triangle",
    right: "right-angled triangle",
    obtuse: "obtuse-angled triangle",
  } as Record<string, S>,
  triangleAngleRule: {
    acute: "All three angles are smaller than 90°: acute-angled.",
    right: "One angle is exactly 90°: right-angled.",
    obtuse: "One angle is bigger than 90°: obtuse-angled.",
  } as Record<string, S>,
  biggestAngle: (a: S) => `Look at the biggest angle: ${a}.`,
  and: " and ",
  unknownAngle: (kind: AngleKind, known: S): S =>
    ({
      triangle: `Two angles of a triangle are ${known}. What is the third angle, in degrees?`,
      straight: `Two angles lie next to each other on a straight line. One is ${known}. What is the other, in degrees?`,
      point: `Three angles meet around a point. Two of them are ${known}. What is the third, in degrees?`,
    })[kind],
  angleSum: (kind: AngleKind): S =>
    ({
      triangle: "The angles of a triangle add up to 180°.",
      straight: "Angles on a straight line add up to 180°.",
      point: "Angles around a point add up to 360°.",
    })[kind],
  angleSumStep: (work: S) => `${work}.`,
  shapeProblem: (kind: ShapeProblemKind, a: S, b: S): S =>
    ({
      equilateralSide: `Triangle ABC is equilateral. AB = ${a} cm. How long is BC, in cm?`,
      isoscelesSide: `Triangle PQR is isosceles, with PQ = PR. PQ = ${a} cm and QR = ${b} cm. How long is PR, in cm?`,
      kiteSide: `ABCD is a kite, with AB = AD and CB = CD. AB = ${a} cm and BC = ${b} cm. How long is CD, in cm?`,
      rhombusSide: `PQRS is a rhombus. PQ = ${a} cm. How long is RS, in cm?`,
      rectangleSide: `ABCD is a rectangle. AB = ${a} cm and BC = ${b} cm. How long is CD, in cm?`,
      squareAngle: `ABCD is a square with sides of ${a} cm. How big is angle B, in degrees?`,
    })[kind],
  shapeProblemRule: (kind: ShapeProblemKind): S =>
    ({
      equilateralSide: "All three sides of an equilateral triangle are equal.",
      isoscelesSide: "An isosceles triangle has two equal sides. Here PQ = PR.",
      kiteSide: "A kite has two pairs of equal sides next to each other. Here CD = CB.",
      rhombusSide: "All four sides of a rhombus are equal.",
      rectangleSide: "Opposite sides of a rectangle are equal. CD is opposite AB.",
      squareAngle: "All four angles of a square are right angles.",
    })[kind],
  shapeProblemStep: (work: S) => `So the answer is ${work}.`,
  whatCirclePart: "What is the marked part of the circle called?",
  circlePart: {
    centre: "centre",
    radius: "radius",
    diameter: "diameter",
    circumference: "circumference",
    chord: "chord",
  } as Record<string, S>,
  circlePartRule: {
    centre: "The centre is the point in the middle.",
    radius: "The radius goes from the centre to the edge.",
    diameter: "The diameter goes right across, through the centre.",
    circumference: "The circumference is the distance around the circle.",
    chord: "A chord joins two points on the edge, but not through the centre.",
  } as Record<string, S>,
  whatLines: "What are these called?",
  lineName: {
    parallel: "parallel lines",
    perpendicular: "perpendicular lines",
    segment: "line segment",
    ray: "ray",
    line: "line",
  } as Record<string, S>,
  lineRule: {
    parallel: "Parallel lines are always the same distance apart and never meet.",
    perpendicular: "Perpendicular lines meet at a right angle.",
    segment: "A line segment has two end points.",
    ray: "A ray has one end point and goes on forever the other way.",
    line: "A line goes on forever both ways.",
  } as Record<string, S>,
  whichMove: "How did the shape move?",
  moveName: {
    translation: "slide (translation)",
    reflection: "flip (reflection)",
    rotation: "turn (rotation)",
  } as Record<string, S>,
  moveRule: {
    translation: "It slid along without turning or flipping: a translation.",
    reflection: "It flipped over a line, like a mirror image: a reflection.",
    rotation: "It turned around a point: a rotation.",
  } as Record<string, S>,
  enlargeBy: (l: S, b: S, k: S) =>
    `A rectangle is ${l} cm by ${b} cm. It is enlarged by a scale factor of ${k}. How long is the ${l} cm side now, in cm?`,
  reduceBy: (l: S, b: S, k: S) =>
    `A rectangle is ${l} cm by ${b} cm. It is reduced by a scale factor of ${k}. How long is the ${l} cm side now, in cm?`,
  scaleIdea: "Every side is multiplied (or divided) by the scale factor.",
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
  } as Record<string, S>,
  whoHas: {
    more: "Who has more?",
    fewer: "Who has fewer?",
    most: "Who has the most?",
    least: "Who has the least?",
    same: "Which two have just as many?",
  },
  twoNames: (a: S, b: S) => `${a} and ${b}`,
  orderCollections: (mostFirst: boolean): S =>
    mostFirst ? "Put them in order from most to least." : "Put them in order from least to most.",
  collectionsStep: (counted: S, answer: S) => `Count each row: ${counted}. So: ${answer}.`,
  justLeftOf: (t: S) => `Which picture is just to the left of ${t}?`,
  justRightOf: (t: S) => `Which picture is just to the right of ${t}?`,
  findIt: (t: S) => `Find ${t} in the row.`,
  positionStep: (t: S, left: boolean, ans: S) =>
    `Just to the ${left ? "left" : "right"} of ${t} is ${ans}.`,

  // ---- Data handling ----
  fruits: ["Apples", "Bananas", "Oranges", "Grapes", "Pears", "Mangoes"],
  colours: ["red", "blue", "green", "yellow", "purple"],
  sports: ["Soccer", "Netball", "Cricket", "Rugby", "Swimming"],
  favouriteFruit: "Children chose their favourite fruit.",
  favouriteColour: "Children chose their favourite colour.",
  favouriteFruitTwoGrades: "Children in two grades chose their favourite fruit.",
  doubleBarGroups: ["Grade 5", "Grade 6"] as [S, S],
  doubleBarValue: (group: S, label: S) => `How many children in ${group} chose ${label}?`,
  doubleBarBetween: (label: S) =>
    `How many more children in one grade than in the other chose ${label}?`,
  doubleBarTotal: (group: S) => `How many children are there in ${group} altogether?`,
  readDoubleBars:
    "Each fruit has two bars, one for each grade. The key shows which colour is which.",
  graphValue: (label: S) => `How many chose ${label}?`,
  graphDifference: (a: S, b: S) => `How many more chose ${a} than ${b}?`,
  graphTotal: "How many children are there altogether?",
  readBars: "Read the number at the top of each bar.",
  graphStep: (work: S) => `${work}.`,
  pictoKey: (t: S, per: S) => `Each ${t} stands for ${per}.`,
  countTally: "Count the tally marks in fives: each bundle of 5 has a line across it.",
  pieQuestion: (total: S, label: S) =>
    `${total} learners chose their favourite sport. How many chose ${label}?`,
  pieParts: (n: S) => `The circle is cut into ${n} equal parts.`,
  pieStep: (fr: S, work: S) => `${fr} of the learners: ${work}.`,
  statQuestion: (stat: Stat, list: S): S =>
    ({
      mode: `What is the mode of these numbers?
${list}`,
      median: `What is the median of these numbers?
${list}`,
      mean: `What is the mean (average) of these numbers?
${list}`,
      range: `What is the range of these numbers?
${list}`,
    })[stat],
  statRule: {
    mode: "The mode is the number that appears most often.",
    median: "Put the numbers in order. The median is the middle one.",
    mean: "Add all the numbers, then divide by how many there are.",
    range: "Range = biggest number − smallest number.",
  } as Record<Stat, S>,
  statStep: (stat: Stat, work: S, ans: S) => `${work}. The ${stat} is ${ans}.`,
  bagQuestion: (bag: S, most: boolean) =>
    `A bag has ${bag} counters. You take one without looking. Which colour are you ${most ? "most" : "least"} likely to get?`,
  chanceIdea: "The more counters of a colour, the more likely you are to get it.",
  chanceStep: (most: boolean, ans: S) => `There are ${most ? "most" : "fewest"} ${ans} counters.`,
  coin: "a coin",
  dice: "a dice",
  spinner: (n: S) => `a spinner with ${n} equal parts`,
  outcomesOne: (a: S) => `How many different outcomes are possible when you use ${a}?`,
  outcomesTwo: (a: S, b: S) => `You use ${a} and ${b}. How many different outcomes are possible?`,
  listOutcomes: "List every result that can happen.",
  everyPair: "Each result of the first can go with each result of the second.",
  outcomesStep: (work: S) => `${work}.`,
  /** Spoken descriptions of the pictures (screen readers). */
  /** Stage 34 puzzles: our wording, for a teacher to check. */
  pz: {
    chain: (shown: S) => `Find the missing number in the chain.\n${shown}`,
    chainStep: (rule: S, ans: S) => `${rule} The missing number is ${ans}.`,
    chainLook: "Look at the numbers on both sides of the gap.",
    code: (clues: S, shape: S) =>
      `Code breaker! Each shape stands for a number.\n${clues}\nWhat number is ${shape}?`,
    codeStep1: (clue: S, shape: S, n: S) => `${clue}, so ${shape} = ${n}.`,
    codeStep2: (clue: S, shape: S, n: S) => `Put that into ${clue}: ${shape} = ${n}.`,
    square: (grid: S) =>
      `Number square! Every row, column and diagonal adds up to the same total.\n${grid}\nWhat number goes in the □?`,
    squareTotal: (row: S, total: S) => `A full line: ${row} = ${total}. Every line makes ${total}.`,
    squareStep: (line: S, ans: S) => `${line}, so the missing number is ${ans}.`,
    balance: (box: S, left: S, right: S) =>
      `Balance puzzle! ${left} balance ${right} marbles. How many marbles does one ${box} weigh?`,
    boxes: (n: S, extra: S | null) =>
      `${n === "1" ? "1 box" : `${n} boxes`}${extra ? ` and ${extra} marbles` : ""}`,
    box: "box",
    takeOff: (n: S, left: S) => `Take ${n} marbles off both sides: ${left} marbles are left.`,
    share: (total: S, n: S, ans: S) => `Share ${total} marbles between ${n} boxes: ${ans} each.`,
  },
  pic: {
    objects: (n: S) => `${n} pictures to count`,
    bundles: (h: S, t: S, o: S) =>
      `${h} big bundles of 100 sticks, ${t} bundles of 10 sticks and ${o} loose sticks`,
    row: (n: S, marked: S | null) =>
      `A row of ${n} pictures${marked ? `; the ${marked} one is circled` : ""}`,
    bars: (labels: S) => `Bars of different lengths, labelled ${labels}`,
    clock: "A clock face with an hour hand and a minute hand",
    shape: (labels: S | null) => `A flat shape${labels ? ` with sides of ${labels}` : ""}`,
    solid: "A drawing of a 3-D object",
    angle: "An angle between two arms",
    lines: "A drawing of lines",
    circle: "A circle with one part marked in red",
    transform: "A blue shape and a yellow shape: where the blue shape moved to",
    grid: (w: S, h: S) =>
      `A grid ${w} squares wide and ${h} squares high, with some squares coloured`,
    stickPattern: (stages: S) => `A pattern of sticks or dots: stages ${stages}`,
    flow: (input: S, ops: S, output: S) => `A flow diagram: ${input}, then ${ops}, gives ${output}`,
    table: (cols: S) => `A table of inputs and outputs: ${cols}`,
    barGraph: (bars: S) => `A bar graph: ${bars}`,
    pictograph: (per: S, rows: S) =>
      `A pictograph where each picture stands for ${per}: ${rows} pictures`,
    tally: (rows: S) => `A tally table: ${rows}`,
    pie: (slices: S, total: S) => `A pie chart in ${total} equal parts: ${slices} parts`,
    cubes: "A box built from small cubes",
    cuboid: (l: S, w: S, h: S) => `A box ${l} cm long, ${w} cm wide and ${h} cm high`,
  },
  /** Stage 38d: Grade 7 EMS money sums (src/practice/maths/ems.ts). */
  ems: {
    profitOf: (r: S) => `Profit of ${r}`,
    lossOf: (r: S) => `Loss of ${r}`,
    profitLoss: (income: S, expenses: S) =>
      `A small business had an income of ${income} and expenses of ${expenses} this month. Did it make a profit or a loss?`,
    compareIncome: (profit: boolean): S =>
      profit
        ? "The income is more than the expenses, so there is a profit."
        : "The expenses are more than the income, so there is a loss.",
    profitLossStep: (profit: boolean, sum: S): S =>
      profit ? `Profit = income − expenses: ${sum}.` : `Loss = expenses − income: ${sum}.`,
    assets: ["a bicycle", "savings in the bank", "a cellphone", "a school blazer", "a soccer ball"],
    liabilities: [
      "money owed to a friend",
      "an unpaid store account",
      "money borrowed from a brother",
    ],
    netWorth: (a1: S, x: S, a2: S, y: S, l1: S, owe: S) =>
      `Sam's assets are ${a1} worth ${x} and ${a2} worth ${y}. Sam's liability is ${l1} of ${owe}. What is Sam's net worth, in rand?`,
    addAssets: "Add up the assets (what Sam owns).",
    netWorthStep: (sum: S) => `Net worth = assets − liabilities: ${sum}.`,
    spending: ["transport", "lunch", "airtime", "stationery", "a gift"],
    budget: (income: S, e1: S, a: S, e2: S, b: S) =>
      `Lerato's monthly budget: income ${income}. She plans to spend ${a} on ${e1} and ${b} on ${e2}. How many rand are left to save?`,
    addExpenses: "Add up the planned expenses.",
    budgetStep: (sum: S) => `Income − expenses = savings: ${sum}.`,
    stock: ["muffins", "bracelets", "bottles of juice", "packets of popcorn", "bookmarks"],
    trading: (thing: S, n: S, cost: S, sell: S) =>
      `On Entrepreneur's Day, Musa buys ${n} ${thing} at a cost price of ${cost} each and sells them all at ${sell} each. What is his profit, in rand?`,
    profitEach: "Profit on one item = selling price − cost price.",
    tradingStep: (each: S, n: S, total: S) => `${each} profit on each of ${n} items = ${total}.`,
    totalCost: (fixed: S, thing: S, n: S, each: S) =>
      `A stall costs ${fixed} to rent (a fixed cost). Making ${thing} costs ${each} each (a variable cost). What is the total cost of making ${n} ${thing}, in rand?`,
    variableCost: "Variable cost = number of items × cost of each.",
    totalCostStep: (sum: S) => `Total cost = fixed cost + variable cost: ${sum}.`,
  },
};

export type MathsMessages = typeof mathsEn;
