/**
 * "Which part is confusing?" after the worked solution of a prime factors question
 * (src/practice/own-solution/prime-parts.ts). What the child picks is a request for help, never a
 * diagnosis. Draft, AI-written, AI-checked only. At most 20 words in a step.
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
      stop: "When to stop",
      unsure: "I'm not sure",
    },
    back: (n: S) => `Back to ${n}`,

    // What a prime number is: three steps in the lesson of src/practice/how-to/primes.ts
    four: "Another way: divide by 2, 3, 5 and 7. For small numbers like these that is enough.",
    isPrime: (p: S) =>
      `Bigger groups do not fit either, until ${p} itself. Only 1 and ${p} fit: ${p} is prime.`,
    one: "Is 1 prime? No. A prime number has two factors, and 1 has only one.",

    // When to stop: pairs until they turn round
    allOf: (n: S) => `How do we know that we have all the factors of ${n}?`,
    pairs: (n: S, sum: S) => `We look for pairs that make ${n}, from small to big. First: ${sum}.`,
    tapPairs: "Tap for the next pairs.",
    more: (sums: S[], not: S[]) =>
      `Then ${and(sums)}.${not.length ? ` ${and(not)} ${not.length > 1 ? "do" : "does"} not fit.` : ""}`,
    tapTurned: "Tap to go on testing.",
    turnsRound: (not: S[], next: S, sum: S, old: S) =>
      `${not.length ? `${and(not)} ${not.length > 1 ? "do" : "does"} not fit. ` : ""}Now ${next}: ${sum}. That is ${old} again, turned round.`,
    whyStop:
      "A bigger first number needs a smaller partner. We tested all the small numbers, so we stop.",
    altPairs: (n: S) =>
      `Pairs that make ${n}, under each other. The last one is an old pair, turned.`,

    // The second way: a square of tiles
    square: (s: S, all: S, n: S) =>
      `Another way: tiles. A square of ${s} rows of ${s} needs ${all} tiles. We have only ${n}.`,
    fewRows: (s: S, each: S, rows: S) =>
      `So rows of ${s} or longer make fewer than ${s} rows. Rows of ${each} make only ${rows}.`,
    turn: (rows: S, each: S) =>
      `Turn the tiles: ${rows} rows of ${each} become ${each} rows of ${rows}. Long rows become short rows.`,
    enough: (s: S) => `So rows shorter than ${s} are enough to test. At ${s} we stop.`,
    altSquare: (s: S, n: S) =>
      `A square of ${s} rows of ${s}. ${n} places have a tile; the others are empty.`,
    altTiles: (rows: S, each: S) => `${rows} rows of ${each} tiles. Every row is full.`,

    // Back to the child's own number
    backPrime: (n: S, p: S) =>
      `In ${n}, this is how we knew that ${p} is prime: only 1 and ${p} itself fit.`,
    backFactors: (n: S, p: S, other: S, sum: S) =>
      `In ${n}, ${p} fits exactly: ${sum}. So ${p === other ? `${p} is a factor` : `${p} and ${other} are factors`} of ${n}.`,
    /** `pair`: another start of the tree, which is right too. */
    backFactorsToo: (n: S, p: S, sum: S, pair: S) =>
      `In ${n}, ${p} fits exactly: ${sum}. So ${p} is a factor. You may start with ${pair} too.`,
    backLeft: (n: S, division: S, over: S, p: S, x: S) =>
      `In ${n}, we tested ${division}: ${over}. So ${p} does not fit into ${x}.`,
    backExact: (n: S, sum: S, p: S) =>
      `In ${n}, we worked out ${sum}. Nothing is left over, so ${p} fits into ${n}.`,
    backStop: (n: S, x: S, next: S, square: S) =>
      `In ${n}, we stopped testing ${x} at ${next}: ${square} is more than ${x}, so no new pairs come.`,
    backStopSmall: (n: S, x: S, square: S) =>
      `In ${n}, we stopped at ${x}: ${square} is already more than ${x}, so no new pairs come.`,
  },
};
export type OwnSolutionPartsMessages = typeof ownSolutionPartsEn;
