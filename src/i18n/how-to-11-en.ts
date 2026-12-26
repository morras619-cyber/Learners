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
  },
};
export type HowTo11Messages = typeof howTo11En;
