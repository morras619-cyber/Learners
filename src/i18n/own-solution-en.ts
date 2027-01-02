/**
 * The worked solution of the child's OWN question, once it is finished (src/practice/own-solution).
 * Draft, AI-written, AI-checked only. At most 20 words in a step; a reason for every claim.
 */
type S = string;
const list = (xs: S[], last: S) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${last} ${xs.at(-1)}`;
const and = (xs: S[]) => list(xs, "and");
const or = (xs: S[]) => list(xs, "or");

/** "{n} rows" in a lesson, where there is only one of them. */
const ONE: Record<string, string> = {
  rows: "row",
  groups: "group",
  parts: "part",
  boxes: "box",
  jumps: "jump",
  tens: "ten",
  ones: "one",
  units: "unit",
  hundreds: "hundred",
  thousands: "thousand",
  children: "child",
  packs: "pack",
  bags: "bag",
  rounds: "round",
  pieces: "piece",
  steps: "step",
  times: "time",
};
const MANY = new RegExp(
  `(?<![\\d,/][ \\u00a0\\u2009]?)1 ((?:equal |full |more |whole )?)(${Object.keys(ONE).join("|")})\\b( are| fall)?`,
  "g",
);
const oneOf = (t: string): string =>
  t
    .replace(
      MANY,
      (_, kind: string, word: string, verb?: string) =>
        `1 ${kind}${ONE[word]}${verb ? { " are": " is", " fall": " falls" }[verb] : ""}`,
    )
    .replace(/([Tt])here are 1 (?=equal group|hundred:)/g, "$1here is 1 ")
    .replace(/(?<![\d,][ \u00a0\u2009]?)1 are left/g, "1 is left")
    .replace(/(?<![\d,][ \u00a0\u2009]?)1 go in/g, "1 goes in")
    .replace(/(?<![\d,][ \u00a0\u2009]?)(1 group of \d+) make/g, "$1 makes");

export const ownSolutionEn = {
  primes: {
    // What is asked
    asked: (n: S) =>
      `“As a product” means: write it with ×. Which prime numbers do you multiply to get ${n}?`,
    meaning: "A prime number has exactly two factors: 1 and itself. Like 7, but not 6: 2 × 3 = 6.",
    firstOnes: (ps: S) => `First primes: ${ps} ...`,
    notOne: "Not 1: it has only one factor.",

    // Does this prime fit?
    firstEven: (n: S, last: S) =>
      `Test primes from small to big, so we miss none. ${n} ends in ${last}, an even digit: 2 fits.`,
    firstSmall: (n: S, sum: S) =>
      `Test primes from small to big, so we miss none. ${n} is even, so 2 fits: ${sum}.`,
    firstOdd: (n: S) =>
      `Test primes from small to big, so we miss none. ${n} is odd, so 2 does not fit.`,
    odd: (n: S, last: S) => `${n} ends in ${last}, so it is odd. 2 does not fit.`,
    /** The first split is made: the prime is finished, and the other number is odd. */
    nowOdd: (p: S, n: S, last: S) =>
      `${p} is prime, so that end is finished. ${n} ends in ${last}: it is odd, so ${p} does not fit.`,
    oddThenThree: (n: S, sum: S) => `${n} is odd: 2 does not fit. Try 3: ${sum}, so 3 fits.`,
    /** A quick check for who knows the rule; the reason itself is what is left over. */
    quick: (sum: S, total: S) => [`Quick check: ${sum}.`, `3 does not fit into ${total}.`],
    fiveFits: (n: S, last: S) =>
      `Try 5. 5 fits into numbers that end in 0 or 5. ${n} ends in ${last}, so 5 fits.`,
    fiveNot: (n: S, last: S) => `Try 5. ${n} ends in ${last}, not in 0 or 5. So 5 does not fit.`,
    tableFits: (p: S, sum: S) => `Try ${p}. ${sum}, so ${p} fits exactly.`,
    partsFit: (p: S, a: S, b: S, n: S, sum: S) =>
      `Try ${p}. ${a} and ${b}. Together that is ${n}, so ${p} fits: ${sum}.`,
    over: (sum: S, rest: S) => `${sum}, and ${rest} left over`,
    oneNot: (p: S, over: S) => `Try ${p}: ${over}. So ${p} does not fit.`,
    twoNot: (p: S, over: S, q: S, over2: S) =>
      `Try ${p}: ${over}. Try ${q}: ${over2}. Neither fits.`,
    /** Primes that missed a number also miss every factor of it; `sum` shows the factor. */
    still: (ps: S[], n: S, sum: S) =>
      `If ${or(ps)} fitted into ${n}, it would also fit into ${sum}. We saw it does not.`,

    // The division
    divide: (sum: S, a: S, b: S) => `${sum}, because ${a} and ${b}.`,
    divideTens: (sum: S, a: S, b: S, p: S) => `${sum}, because ${a} tens ÷ ${p} = ${b} tens.`,
    tapSplit: (n: S) => `Tap to split ${n} into two factors.`,
    tapDivide: (p: S) => `Tap to divide by ${p}.`,
    evenAgain: (n: S, sums: S) => `${n} is even, so 2 fits again: ${sums}.`,
    evenMany: (n: S, list: S) => `${n} is even too. Keep dividing by 2: ${list}.`,
    again: (p: S, sums: S) => `${p} fits again: ${sums}.`,
    /** After the first split: two factors, but not two primes yet. */
    notYet: (pair: S, n: S, x: S, sums: S) =>
      `${pair} is also ${n}, but ${x} is not prime: ${sums}. So we go on.`,
    splitToo: (pair: S, n: S, x: S, parts: S) =>
      `${pair} is also ${n}, but ${x} = ${parts}. So ${x} is not prime, and ${pair} is not the answer.`,

    // Why it is prime, and why we stop
    listed: (n: S) => `${n} is on our list of primes, so that end is finished.`,
    isItPrime: (n: S, ps: S[]) =>
      `Is ${n} prime? We test ${and(ps)}. Each time something is left over.`,
    stop: (next: S, square: S, n: S) =>
      `If ${next} or more fits, its partner is smaller than ${next}: ${square} is already more than ${n}.`,
    partners: (n: S) => `Partners multiply to make ${n}.`,
    covered: (last: S, n: S) =>
      `Every number from 2 to ${last} is made from primes we tested. None of them fits. So ${n} is prime.`,

    ifFour: "If 4 fitted, 2 would fit too.",

    // The answer and the check
    read: (all: S) => `Every circle is prime, so we stop. The circles are the answer: ${all}.`,
    readAll: (all: S) =>
      `Every circle is prime, so we stop. Answer: ${all}. Every circle counts, even when a number repeats.`,
    check: (sum: S) => `Check by multiplying back: ${sum}. That is the number we started with.`,
    checkOrder: (sum: S) =>
      `Check by multiplying back: ${sum}. If you split in another order, you get the same primes.`,

    // The second way: what a prime is, with rows of tiles
    tiles12: "12 tiles make 2 full rows of 6, or 3 full rows of 4. So 12 is not prime.",
    tiles7: "7 tiles make one full row. Rows of 2 to 6 leave tiles over. So 7 is prime.",
    left: (n: S) => `${n} left over`,
    primesLike: (ps: S) => `Primes: ${ps} ...`,
    rowsOfOne: "Rows of 1 always work.",
    rowsOf: (rows: S, n: S) => `${rows} rows of ${n}`,
    ownRows: (n: S, rows: S, each: S, sum: S) =>
      `Now your number. ${n} tiles make ${rows} full rows of ${each}. So ${sum}.`,
    rowsAgain: (x: S, last: S) =>
      `${x} tiles make full rows too. We go on until the last number: ${last}.`,
    fromList: (ps: S) => `From our list of primes: ${ps}`,
    tryRows: (n: S, ps: S[]) =>
      `Can ${n} tiles make full rows? Try rows of ${and(ps)}. Tiles are always left over.`,
    tryMore: (ps: S[]) => `Try rows of ${and(ps)} too. Tiles are left over again.`,
    cut: (x: S) =>
      `Cut full rows of ${x}, and you get full rows of 2. But 2 did not work, so ${x} cannot.`,
    sameFor: "The same for these numbers.",
    longRows: (next: S, square: S, n: S) =>
      `${next} rows of ${next} need ${square} tiles. We have ${n}, so rows that long give fewer than ${next} rows.`,
    turned: (next: S) =>
      `Turn the tiles: fewer than ${next} rows become rows shorter than ${next}. There, only rows of 1 worked.`,
    oneRow: (n: S, all: S) =>
      `Only rows of 1 and one row of ${n} work. So ${n} is prime. The answer: ${all}.`,
    lastSmall: (n: S, rows: S[], all: S) =>
      `${n} tiles: rows of ${or(rows)} leave tiles over. So ${n} is prime. The answer: ${all}.`,
    together:
      "Still unclear? Look at this with a grown-up or your teacher. Two often see more than one.",

    // Pictures in words
    altRows: (rows: S) => `On the board: ${rows}.`,
    altTree: (n: S) => `A factor tree for ${n}. Splits and circles so far: {n}.`,
    altTwelve: "12 tiles as 2 rows of 6, and again as 3 rows of 4. Every row is full.",
    altSeven: "7 tiles in one row of 7. In rows of 3 there are 2 full rows and 1 tile left over.",
    altTurned: "6 tiles as 2 rows of 3, and the same tiles turned: 3 rows of 2.",
    altBars: (rows: S, n: S) => `${rows} long rows with ${n} tiles in each.`,
    isEven: (d: S) => `${d} is even`,
    isOdd: (d: S) => `${d} is odd`,
    fitsMeans: "fits = nothing left over",
    endsIn: (d: S) => `ends in ${d}`,
    miss: (ps: S) => `Do not fit: ${ps}`,
  },
  /** A lesson of the kind, with the child's own numbers (own-solution/from-lesson.ts). */
  lesson: {
    oneOf,
    filled: (sum: S) => `Now it says: ${sum}.`,
    sameFirst: (n: S) => `Both numbers are ${n}. Start on one of them.`,
    asChoice: (answer: S) => `Among the choices that is: ${answer}.`,
    lookAt: (n: S) => `Look at ${n}.`,
    rewrite: (n: S, unit: S) => `We write ${n} in ${unit}.`,
    oneTen: "Look only at the bundle. 1 ten makes 10.",
    squarePair: (sum: S, a: S) => `${sum}. So ${a} is a factor.`,
    so: (sum: S) => `So ${sum}.`,
    soCheck: (sum: S, back: S, first: S) =>
      `So ${sum}. Check: ${back}. That is the ${first} we started with.`,
    check: (back: S, first: S) => `Check: ${back}. That is the ${first} we started with.`,
    simpler: (k: S, sum: S) => `Divide the top and the bottom by ${k}: ${sum}.`,
    lookAtBoth: "Put the two numbers under each other, and compare them.",
    sameCount: (n: S) => `Count to ${n}, and count to ${n} again. You stop at the same number.`,
    sameDigits: "Go from left to right. In every place the two digits are the same.",
    // A new question or the next one follows, so this must not read as if the child stops here.
    bothWays: (a: S) =>
      `Both ways give ${a}. You can also look at this with a grown-up or your teacher.`,
  },
};
export type OwnSolutionMessages = typeof ownSolutionEn;
