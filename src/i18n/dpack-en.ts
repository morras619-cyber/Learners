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
/** One decimal against another: less, the same or more. */
export type Sign = "<" | "=" | ">";
const LENGTH = { "<": "too short", "=": "just right", ">": "too long" };
const AMOUNT = { "<": "too little", "=": "exactly enough", ">": "too much" };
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
    whichSigns: "Which one is right?",
    saysSame: (a: S, b: S) => `${a} is the same as ${b}.`,
    saysBigger: (a: S, b: S) => `${a} is bigger than ${b}.`,
    whoIsRight: (p: S, a: S, q: S, b: S) => `${p} says: "${a}"\n${q} says: "${b}"\nWho is right?`,
    both: "Both of them",
    only: (p: S) => `Only ${p}`,
    neither: "Neither of them",
    jumps: (p: S, a: S, q: S, b: S, r: S, c: S) =>
      `Long jump: ${p} jumps ${a} m, ${q} jumps ${b} m and ${r} jumps ${c} m. Who jumps the same distance as ${p}, and who jumps further?`,
    sameAndFurther: (same: S, further: S) => `The same: ${same}. Further: ${further}.`,
    and: " and ",
    nobody: "nobody",
    /** An exact amount: "<" is too little, "=" just right, ">" too much. */
    plank: {
      ask: (need: S, a: S, b: S) =>
        `A shelf needs a plank of exactly ${need} m. Plank A is ${a} m long. Plank B is ${b} m long. Which is right?`,
      choice: (a: Sign, b: Sign) => `Plank A is ${LENGTH[a]}. Plank B is ${LENGTH[b]}.`,
    },
    flour: {
      ask: (need: S, a: S, b: S) =>
        `A baker needs exactly ${need} kg of flour. Bag A has ${a} kg. Bag B has ${b} kg. Which is right?`,
      choice: (a: Sign, b: Sign) => `Bag A has ${AMOUNT[a]}. Bag B has ${AMOUNT[b]}.`,
    },
    fractionShaded: "The whole grid is 1. What fraction of the grid is shaded?",
  },
  hint: {
    compare:
      "If the ones are the same, write both numbers with two decimal places. Then compare the hundredths.",
    compareAll: "Write all the numbers with two decimal places. Then compare the hundredths.",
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
    signs: (list2: S, right: S) =>
      `Write them all with two decimal places: ${list2}. So ${right} is right.`,
    whoIsRight: (a: S, a0: S, more: S, less: S, who: S) =>
      `Write them with two decimal places. ${a} is ${a0}, so ${a} and ${a0} are the same. ${more} is more than ${less}. Right: ${who}.`,
    threeStory: (list2: S, right: S) =>
      `Write them all with two decimal places: ${list2}. ${right}`,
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
