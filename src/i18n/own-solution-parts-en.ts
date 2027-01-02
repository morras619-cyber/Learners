/**
 * "Which part is confusing?" after the worked solution of a prime factors question
 * (src/practice/own-solution/prime-parts.ts). What the child picks is a request for help, never a
 * diagnosis. Draft, AI-written, AI-checked only. At most 20 words in a step. Never two numbers with
 * only a comma between them, except in a list: "278, 2" reads as a decimal number here.
 */
type S = string;
const and = (xs: S[]) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`;

export const ownSolutionPartsEn = {
  primes: {
    title: "Which part is confusing?",
    label: {
      prime: "What a prime number is",
      factors: "Finding factors",
      divide: "Dividing, and what is left over",
      stop: "When to stop testing",
      unsure: "I'm not sure",
    },
    back: (n: S) => `Back to ${n}`,

    // What a prime number is: after the groups of src/practice/how-to/primes.ts
    bigger:
      "Bigger groups? 4 groups of 6 is already 24. So groups of 6 or more give at most 3 groups.",
    /** The same without 6 and 24, where one of them is still to come in the round. */
    biggerToo:
      "Bigger groups? 4 of those are already too many. So bigger groups give at most 3 groups.",
    turnedGroups: (p: S) =>
      `2 or 3 equal groups, turned round, are groups of 2 or 3. Those did not fit: ${p} is prime.`,
    only: (sum: S) => `Only ${sum}`,
    howMany: (p: S) => `How many factors does ${p} have?`,
    itself: (p: S) => `1 fits, and ${p} itself fits too.`,
    noMore: (p: S) => `Only 1 and ${p} itself fit exactly.`,
    one: "Is 1 prime? No. A prime number has exactly two factors, and 1 has only one.",
    allFactors: (n: S, fs: S[]) =>
      `Another way: write down all the factors. ${n} has ${and(fs)}. That is ${fs.length > 3 ? "four" : "three"}, so ${n} is composite.`,
    twoFactors: (p: S) =>
      `${p} has only 1 and ${p}. That is exactly two factors, so ${p} is prime.`,

    // Finding factors: pairs first, then the rows of src/practice/how-to/factors.ts
    lookForPairs: (n: S, sum: S) =>
      `We look for pairs that multiply to ${n}. First: ${sum}. Are there more?`,
    allPairs: (not: S[], b: S, pair: S) =>
      `${not.length ? `${and(not)} ${not.length > 1 ? "do" : "does"} not fit, and ` : ""}${b} is in ${pair} already. So these are all the pairs.`,
    inPair: (g: S, n: S) => `${g} is in a pair, so it is a factor of ${n}.`,
    fullRows: (n: S) => `Another way: a factor of ${n} makes full rows with ${n} counters.`,

    /** One more group is too much: 4 × 9 for 33 ÷ 9. */
    between: (lo: S, hi: S, more: S, sum: S, left: S) =>
      `So it is between ${lo} and ${hi}. ${more} is too much. ${sum}: ${left} stays over.`,

    // When to stop: pairs until they turn round
    allOf: (n: S) => `How do we know that we have all the factors of ${n}?`,
    pairs: (n: S, sum: S) =>
      `We look for pairs that multiply to ${n}, from small to big. First: ${sum}.`,
    tapPairs: "Tap for the next pairs.",
    more: (sums: S[], not: S[]) =>
      `Then ${and(sums)}.${not.length ? ` But ${and(not)} ${not.length > 1 ? "do" : "does"} not fit.` : ""}`,
    tapTurned: "Tap to go on testing.",
    turnsRound: (not: S[], next: S, sum: S, old: S) =>
      `${not.length ? `${and(not)} ${not.length > 1 ? "do" : "does"} not fit. ` : ""}Now ${next}: ${sum}. That is ${old} again, turned round.`,
    whyStop:
      "The bigger the first number, the smaller the second. We tested all the small numbers, so we stop.",
    /** The pairs have just turned round at `sum`; `next` is a partner that was seen before. */
    mustWe: (sum: S, next: S) => `We are at ${sum}. Must we still test ${next}?`,
    yes: "Yes",
    no: "No",
    hadPair: (sum: S, old: S) => `${sum} is ${old} again. We have that pair.`,
    altPairs: (n: S) =>
      `Pairs that multiply to ${n}, under each other. The last one is an old pair, turned.`,

    // The second way: a square of tiles
    square: (s: S, all: S, n: S) =>
      `Another way: tiles. A square of ${s} rows of ${s} needs ${all} tiles. We have only ${n}.`,
    fewRows: (s: S, each: S, rows: S) =>
      `So rows of ${s} or longer make fewer than ${s} rows. Rows of ${each} make only ${rows} rows.`,
    turn: (rows: S, each: S) =>
      `Turn the tiles: ${rows} rows of ${each} become ${each} rows of ${rows}. Long rows become short rows.`,
    enough: (s: S) => `So rows shorter than ${s} are enough to test. At ${s} we stop.`,
    altSquare: (s: S, n: S) =>
      `A square of ${s} rows of ${s}. ${n} places have a tile; the others are empty.`,
    altTiles: (rows: S, each: S) => `${rows} rows of ${each} tiles. Every row is full.`,

    // Back to the child's own number
    backPrime: (n: S, p: S) =>
      `For ${n}, this is how we knew that ${p} is prime: only 1 and ${p} itself fit.`,
    /** The solution only said that it is on the list. */
    backListed: (n: S, p: S) =>
      `For ${n} we took ${p} from our list of primes. It is there because only 1 and ${p} fit.`,
    backFactors: (n: S, p: S, other: S, sum: S) =>
      `${p} fits exactly into ${n}: ${sum}. So ${p === other ? `${p} is a factor` : `${p} and ${other} are factors`} of ${n}.`,
    /** `pair`: another start of the tree, which is right too. */
    backFactorsToo: (n: S, p: S, sum: S, pair: S) =>
      `${p} fits exactly into ${n}: ${sum}. So ${p} is a factor. You may start with ${pair} too.`,
    backLeft: (n: S, division: S, over: S, p: S, x: S) =>
      `For ${n}, we tested ${division}: ${over}. So ${p} does not fit into ${x}.`,
    backExact: (n: S, sum: S, p: S) =>
      `For ${n}, we worked out ${sum}. Nothing is left over, so ${p} fits into ${n}.`,
    backExactRows: (n: S, p: S, each: S, sum: S) =>
      `For ${n} we made ${p} full rows of ${each}, so ${sum}. Nothing is left over: ${p} fits.`,
    backStop: (n: S, x: S, next: S, square: S) =>
      `For ${n}, we stopped testing ${x} at ${next}: ${square} is more than ${x}, so ${x} has no new pairs.`,
    backEnds: (n: S, x: S) =>
      `For ${n}, every end was prime, so we stopped. ${x} is on our list: nothing was left to test.`,
    /** Tiles: rows of 2 up to `to` were tried for `x` tiles. */
    backTried: (n: S, x: S, to: S) =>
      `For ${n} we tried rows of ${to === "2" ? "2" : `2 to ${to}`} for ${x} tiles. No other rows were left, so we stopped.`,
    backTwo: (n: S) =>
      `For ${n}, the last number was 2. There is no row between 1 and 2 to try, so we stopped.`,
  },
};
export type OwnSolutionPartsMessages = typeof ownSolutionPartsEn;
