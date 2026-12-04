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
  countParts: (d: S) => `The whole is cut into ${d} equal parts.`,
  nameFractionStep: (d: S, n: S, ans: S) => `${n} of the ${d} equal parts are shaded: ${ans}.`,
  biggerFraction: "Which fraction is bigger?",
  compareStrips: "Look at the strips: which shaded part is longer?",
  sameBottomStep: (big: S) =>
    `The bottom numbers are the same, so the bigger top number wins: ${big}.`,
  unitFractionStep: (big: S) =>
    `The fewer parts the whole is cut into, the bigger each part: ${big}.`,
  commonBottomStep: (a: S, b: S, big: S) =>
    `Write ${a} and ${b} with the same bottom number. ${big} is bigger.`,
  equivalentIdea: "Multiply the top and bottom by the same number.",
  equivalentStep: (k: S, eq: S) => `Multiply top and bottom by ${k}: ${eq}.`,
  simplest: (given: S) => `Write ${given} in its simplest form.`,
  commonFactor: (k: S) => `Divide the top and bottom by ${k}.`,
  simplifyStep: (k: S, eq: S) => `Divide top and bottom by ${k}: ${eq}.`,
  sameBottomAdd: "The bottom numbers are the same: add or subtract the top numbers.",
  makeSameBottom: (d: S) => `First make the bottom numbers the same: ${d}.`,
  fractionSumStep: (d: S, ans: S) => `Use ${d} as the bottom number, then simplify: ${ans}.`,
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
};

export type MathsMessages = typeof mathsEn;
