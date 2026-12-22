/**
 * English words for the Grade 6 decimals questions (D2, DRAFT, for teacher review). Kept apart
 * from en.ts and dx-en.ts, which belong to the frozen check-up system and must not change.
 * dpack-af.ts has exactly the same shape (TypeScript checks it).
 *
 * Decimals are passed in already written with the decimal comma ("0,25"); common fractions as
 * "3/10". The wording is ours, short and plain for 11 to 12 year olds; a teacher should review it.
 */
type S = string;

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
    fractionShaded: "The whole grid is 1. What fraction of the grid is shaded?",
  },
  hint: {
    compare: "Write both numbers with two decimal places. Then compare the hundredths.",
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
};

export type DpackMessages = typeof dpackEn;
