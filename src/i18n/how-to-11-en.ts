/**
 * The eleventh set of draft "how to" words: the choices a child makes in the oldest lessons (story sums,
 * times tables, missing numbers, adding and taking away). AI-written, AI-checked only.
 */
type S = string;

export const howTo11En = {
  story: {
    whole: "The whole",
    part: "A part",
    askLook: "What do we look for?",
    /** A wrong choice: it is known already. */
    partsKnown: (a: S, b: S) => `We know both parts: ${a}, and ${b} more.`,
    wholeKnown: (n: S) => `We know the whole: ${n} at the start.`,
    left: (n: S, k: S) =>
      `The whole bar is ${n}. The blue ${k} is gone. We look for the part that is left.`,
    askSum: "Which sum fits the story?",
    moreCame: "That takes away. In the story, more came.",
    wentAway: "That makes more. In the story, some went away.",
    startWhole: (n: S) => `Start with what was there first: ${n}.`,
    askRows: "Which sum fits the rows?",
    countsGroups: (a: S, b: S) => `${a} counts groups. Add ${b} for each group.`,
    countsPens: (a: S, b: S) => `${a} counts pens. Add ${b} for each pen.`,
    joinsOnce: (a: S, b: S) => `Plus puts ${a} and ${b} together once. We have ${a} times ${b}.`,
    sharedOut: "That makes much more. In the story, we share it out.",
    onlyOnce: (k: S, r: S) => `That takes away only one round of ${k}. There were ${r} rounds.`,
    askEach: (who: S) => `How many did each ${who} get?`,
    askRand: (who: S) => `How many rand did each ${who} get?`,
    isSharers: (k: S, many: S) => `${k} is how many ${many} there are.`,
    isAll: (n: S) => `${n} is everything, before we shared.`,
    rounds: (r: S, left: S, one: boolean) =>
      `After ${r} rounds, ${left} ${one ? "is" : "are"} left.`,
    askMore: (one: S) => `Can each ${one} get 1 more?`,
    yes: "Yes",
    no: "No",
    tooFew: (k: S, many: S, left: S) => `There are ${k} ${many}, but only ${left} left.`,
    askSee: "Where do you see the answer?",
    land: "Where we landed",
    far: "How far we jumped",
    jumps: "How many jumps",
    onlyCame: (k: S) => `We jumped ${k}. That is only what came.`,
    wasFirst: (n: S) => `We landed on ${n}. That was there at first.`,
    isGroups: (a: S) => `There are ${a} jumps. That is how many groups.`,
    isPens: (a: S) => `There are ${a} jumps. That is how many pens.`,
    notAll: (n: S, one: S) => `${n} is for everyone, not for one ${one}.`,
    // Bigger numbers.
    knowTimes: (a: S, b: S) => `We know: ${a} equal groups, and ${b} in each group.`,
    knowShare: (n: S, k: S, many: S) => `We know: ${n} to share equally, and ${k} ${many}.`,
    soSum: (sum: S) => `The sum is ${sum}.`,
    // The second way of a bigger story: one group, two groups, all the groups.
    askTwo: (b: S, pens: boolean) =>
      pens ? `1 pen costs ${b}. What do 2 pens cost?` : `1 bag has ${b}. How many in 2 bags?`,
    twoOf: (b: S, all: S, pens: boolean) =>
      pens
        ? `Start small. 2 pens cost ${b} + ${b} = ${all}.`
        : `Start small. 2 bags have ${b} + ${b} = ${all}.`,
    countsTwo: (b: S, pens: boolean) =>
      pens
        ? `The 2 counts the pens. Each pen costs ${b}.`
        : `The 2 counts the bags. Each bag has ${b}.`,
    onlyOne: (pens: boolean): S => (pens ? "That is only 1 pen." : "That is only 1 bag."),
    allBags: "All the bags together",
    oneBag: "One bag",
    allPens: "All the pens together",
    onePen: "One pen",
    oneKnown: (b: S, pens: boolean) => (pens ? `We know one pen: ${b}.` : `We know one bag: ${b}.`),
    everyOne: (a: S, b: S, sum: S, pens: boolean) =>
      pens
        ? `Each pen costs ${b} more. So ${a} pens cost ${a} times ${b}: ${sum}.`
        : `Each bag brings ${b} more. So ${a} bags have ${a} times ${b}: ${sum}.`,
    /** Between the picture and the working out: the same total with the numbers turned round. */
    turned: (sum: S, other: S) => `Turn it round: ${sum} is the same as ${other}.`,
    /** One round of sharing takes one for each child: so we ask how many rounds there are. */
    round: (one: S, each: S, k: S, all: S) =>
      `Give each ${one} ${each}: that takes ${k}. How many times ${k} makes ${all}?`,
    oneRound: (one: S, each: S, k: S) => `Give each ${one} ${each}: that takes ${k}.`,
    yoursOne: (pens: boolean): S =>
      pens
        ? "Your story: what does 1 cost? And 2? Then say the sum for all the pens."
        : "Your story: how many are in 1 bag? In 2? Then say the sum for all the bags.",
    // The whole, cut into equal parts.
    wholeBar: "The whole bar",
    onePart: "One part",
    askBar: (n: S, k: S) => `The bar is ${n}, cut into ${k} equal parts. What do we look for?`,
    barKnown: (n: S) => `We know the whole bar: ${n}.`,
    partFor: (k: S, one: S) => `One part for each ${one}: ${k} equal parts. We look for one part.`,
    askBack: (k: S) => `Put the ${k} parts together again. What do they make?`,
    isParts: (k: S) => `${k} is how many parts there are.`,
    partsBack: (whole: S, sum: S) => `So ${whole}. The part in the box is ${sum}.`,
    yoursPart: "Your story: what is the whole? How many equal parts? Then say the sum.",
    altGroups: (a: S, b: S) => `${a} equal boxes in a row, with ${b} in each box.`,
    altParts: (n: S, k: S) => `One long bar of ${n}, cut into ${k} equal parts.`,
  },
};
export type HowTo11Messages = typeof howTo11En;
