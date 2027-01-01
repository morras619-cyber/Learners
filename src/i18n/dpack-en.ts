/**
 * English words for the D-pack questions: Grade 6 decimals (D2), Grade 7 calculations (D3, `ops`)
 * and Grade 2 tens and ones (D1, `pv`); all DRAFT, for teacher review. Kept apart from en.ts and
 * dx-en.ts, which belong to the frozen check-up system and must not change.
 * dpack-af.ts has exactly the same shape (TypeScript checks it).
 *
 * Decimals are passed in already written with the decimal comma ("0,25"); common fractions as
 * "3/10". The wording is ours, short and plain for 11 to 12 year olds; a teacher should review it.
 */
type S = string;
/** "1 ten", "2 tens"; "1 one", "3 ones" (review N1: never "1 tens"). */
const tens = (t: S) => `${t} ${t === "1" ? "ten" : "tens"}`;
const ones = (o: S) => `${o} ${o === "1" ? "one" : "ones"}`;

export const dpackEn = {
  q: {
    whichBigger: "Which is bigger?",
    whichOrder: "Which list goes from smallest to biggest?",
    hundredthsIn: (a: S) => `How many hundredths is ${a}?`,
    whichShaded: "The whole grid is 1. Which decimal fraction is shaded?",
    digitValue: (d: S, a: S) => `What is the value of the digit ${d} in ${a}?`,
    between: (a: S, b: S) => `Which number is between ${a} and ${b}?`,
    heavier: (p: S, a: S, q: S, b: S) =>
      `${p}'s bag of oranges has a mass of ${a} kg. ${q}'s bag has a mass of ${b} kg. Whose bag is heavier?`,
    longer: (p: S, a: S, q: S, b: S) =>
      `${p} has a ribbon ${a} m long. ${q} has a ribbon ${b} m long. Whose ribbon is longer?`,
    more: (p: S, a: S, q: S, b: S) =>
      `${p}'s bottle holds ${a} litres of water. ${q}'s bottle holds ${b} litres. Whose bottle holds more?`,
    tenthsToHundredths: (t: S) => `How many hundredths are the same as ${t} tenths?`,
    hundredthsToTenths: (h: S) => `How many tenths are the same as ${h} hundredths?`,
    howManyRight: (lines: S) => `How many of these are right?\n${lines}`,
    howManyBetween: (lo: S, hi: S, list: S) =>
      `How many of these numbers are bigger than ${lo} and smaller than ${hi}?\n${list}`,
    howManyBigger: (a: S, list: S) => `How many of these numbers are bigger than ${a}?\n${list}`,
    howManySame: (a: S, list: S) => `How many of these are the same as ${a}?\n${list}`,
    tenths: (t: S) => `${t} tenths`,
    hundredths: (h: S) => `${h} hundredths`,
    biggestDigit: (e: S) => `What is the biggest digit that makes this right?\n${e}`,
    smallestDigit: (e: S) => `What is the smallest digit that makes this right?\n${e}`,
    jumps: (p: S, a: S, q: S, b: S, r: S, c: S) =>
      `Long jump: ${p} jumps ${a} m, ${q} jumps ${b} m and ${r} jumps ${c} m. Who jumps further than ${p}?`,
    nobody: "Nobody",
    only: (p: S) => `Only ${p}`,
    bothOf: (p: S, q: S) => `${p} and ${q}`,
    parcelsAllowed: (limit: S, list: S) =>
      `A parcel may be ${limit} kg or less. These are the masses of six parcels in kg:\n${list}\nHow many parcels may be sent?`,
    parcelsTooHeavy: (limit: S, list: S) =>
      `A parcel may be ${limit} kg or less. These are the masses of six parcels in kg:\n${list}\nHow many parcels are too heavy?`,
    fractionShaded: "The whole grid is 1. What fraction of the grid is shaded?",
  },
  hint: {
    compare:
      "If the ones are the same, write both numbers with two decimal places. Then compare the hundredths.",
    compareAll: "Write all the numbers with two decimal places. Then compare them place by place.",
    compareEach: "Look at one line at a time. Write both numbers with two decimal places.",
    digitFits: "Write both numbers with two decimal places. Then try the digits one by one.",
    sameAs: "One tenth is 10 hundredths. Write each number in hundredths.",
    hundredths: "Each tenth is 10 hundredths.",
    shaded: "Count the shaded columns (tenths), then the single squares (hundredths).",
    digit: "Look at the place of the digit: ones, tenths or hundredths.",
    between: "Write the two numbers with two decimal places. Which hundredths come between them?",
    tenths: "One tenth is the same as 10 hundredths.",
  },
  step: {
    compare: (a2: S, b2: S, big: S) =>
      `Write both with two decimal places: ${a2} and ${b2}. Compare them place by place. ${big} is bigger.`,
    order: (list: S) => `Write them all with two decimal places and compare: ${list}.`,
    orderHundredths: (list: S) => `Write them all in hundredths and compare: ${list}.`,
    hundredths: (a: S, n: S) => `${a} is ${n} hundredths.`,
    shaded: (n: S, a: S) => `${n} of the 100 squares are shaded: that is ${a}.`,
    digit: (d: S, place: S, v: S) => `The ${d} is in the ${place}, so it is worth ${v}.`,
    between: (a: S, lo: S, hi: S) => `${a} is more than ${lo} and less than ${hi}.`,
    story: (a2: S, b2: S, who: S) =>
      `Write both with two decimal places: ${a2} and ${b2}. ${who}'s is more.`,
    howManyRight: (right: S, n: S) =>
      `Write both numbers in each line with two decimal places. Right: ${right}. That is ${n}.`,
    howManyBetween: (lo: S, hi: S, list: S, n: S) =>
      `Write them all with two decimal places. Bigger than ${lo} and smaller than ${hi}: ${list}. That is ${n}.`,
    howManyBigger: (a: S, a2: S, list: S, n: S) =>
      `Write them all with two decimal places: ${a} is ${a2}. Bigger: ${list}. That is ${n}.`,
    howManySame: (a: S, t: S, h: S, list: S, n: S) =>
      `${a} is ${t} tenths, which is ${h} hundredths. The same: ${list}. That is ${n}.`,
    digitFits: (x: S, fits: S, next: S, n2: S, other: S, less: boolean) =>
      `${x} fits: ${fits}. ${next} does not fit: ${n2} is not ${less ? "smaller" : "bigger"} than ${other}.`,
    jumps: (p: S, a2: S, q: S, b: S, r: S, c: S, who: S) =>
      `${p} jumps ${a2} m. Compare ${q}'s ${b} m and ${r}'s ${c} m with that. Further: ${who}.`,
    parcelsAllowed: (a: S, a2: S, list: S, n: S) =>
      `Write them all with two decimal places: ${a} is ${a2}. May be sent: ${list}. That is ${n}.`,
    parcelsTooHeavy: (a: S, a2: S, list: S, n: S) =>
      `Write them all with two decimal places: ${a} is ${a2}. Too heavy: ${list}. That is ${n}.`,
    tenths: (t: S, h: S) => `Each tenth is 10 hundredths, so ${t} tenths are ${h} hundredths.`,
    hundredthsToTenths: (h: S, t: S) =>
      `10 hundredths make 1 tenth, so ${h} hundredths are ${t} tenths.`,
    fractionShaded: (n: S) => `${n} of the 100 squares are shaded: ${n}/100.`,
    fractionCompare: (a: S, b: S, big: S) =>
      `Write both in hundredths: ${a} and ${b}. ${big} is bigger.`,
  },
  places: { tenthsPlace: "tenths place", hundredthsPlace: "hundredths place" },
  /** Read aloud for a decimal number line (screen readers). */
  line: (from: S, to: S, marks: S) =>
    `A number line from ${from} to ${to}${marks ? `, marked at ${marks}` : ""}.`,
  zoomed: (from: S, to: S) => `Below it, the part from ${from} to ${to} made bigger.`,
  /** D3, Grade 7 calculations with whole numbers (DRAFT, for teacher review). Calculations
   * are passed in already written ("18 + 6 × 4"); money in whole rand ("15" for R15). */
  ops: {
    q: {
      workOut: (e: S) => `Work out: ${e}`,
      sameAs: (e: S) => `Which is the same as ${e}?`,
      first: (e: S) => `In ${e}, what do you work out first?`,
      earns: (p: S, a: S, b: S, c: S) =>
        `${p} has R${a}. ${p} earns R${c} for each of ${b} jobs. How much money does ${p} have now?`,
      buys: (p: S, a: S, b: S, c: S) =>
        `${p} has R${a}. ${p} buys ${b} pens at R${c} each. How much money is left?`,
      whichCalc: (story: S) => `${story} Which calculation tells this story?`,
      earnsShort: (p: S, a: S, b: S, c: S) =>
        `${p} has R${a} and earns R${c} for each of ${b} jobs.`,
      buysShort: (p: S, a: S, b: S, c: S) => `${p} has R${a} and buys ${b} pens at R${c} each.`,
    },
    hint: {
      terms: "× and ÷ make one amount: work them out first. Then + and −.",
      leftToRight: "Only + and −: work from left to right.",
      story: "Which amount is made by multiplying? Work that out first.",
    },
    step: {
      terms: (e: S, parts: S, v: S) => `${e}: first ${parts}. The answer is ${v}.`,
      leftToRight: (e: S, v: S) => `${e}: work from left to right. The answer is ${v}.`,
      sameAs: (e: S, b: S) => `In ${e}, the × or ÷ part is one amount, so ${b}.`,
      first: (e: S, f: S) => `In ${e}, ${f} is one amount, so it comes first.`,
      story: (calc: S, v: S) => `${calc} = ${v}.`,
    },
  },
  /** D1, Grade 2 tens and ones (DRAFT, for teacher review): very short, for a 7 or 8 year old. */
  pv: {
    q: {
      digitWorth: (n: S, d: S) => `${n}. What is the ${d} worth?`,
      howManySticks: "How many sticks?",
      tensOnes: (t: S, o: S) => `${tens(t)} and ${ones(o)}. How many?`,
      story: (p: S, t: S, o: S) =>
        `${p} has ${t} ${t === "1" ? "pack" : "packs"} of 10. And ${o} more. How many?`,
      whichNumber: "Which number is this?",
      sameAs: (n: S) => `Which is the same as ${n}?`,
      tensIn: (n: S) => `How many tens are in ${n}?`,
      howMany: "How many?",
      howManyDots: "How many dots?",
    },
    hint: {
      tens: "Each bundle is 10. Count the tens, then the ones.",
      digit: "The first digit says how many tens. The last says how many ones.",
      count: "Touch each one as you count. The last number says how many.",
    },
    step: {
      worth: (d: S, v: S) => `The ${d} stands for ${v}.`,
      tensOnes: (t: S, o: S, n: S) =>
        `${tens(t)} ${t === "1" ? "makes" : "make"} ${t}0. ${t}0 and ${o} make ${n}.`,
      tensIn: (n: S, t: S) => `${n} has ${tens(t)}.`,
      sameAs: (n: S, s: S) => `${n} is ${s}.`,
      counted: (n: S) => `Count them all: ${n}.`,
    },
  },
};

export type DpackMessages = typeof dpackEn;
