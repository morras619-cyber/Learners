/**
 * DRAFT words for the tenth set of "how to" lessons: the names of lines, and mean, median, mode and
 * range (Grades 5 to 7). AI-written and AI-checked only; no teacher or child has judged them.
 */
type S = string;

export const howTo10En = {
  lines: {
    /** A line, a ray or a line segment. */
    promptOne: "Is this a line, a ray or a line segment?",
    altOne: "A straight line. A dot is a side where it stops, an arrow a side where it goes on.",
    look: "Look at both sides. A dot means stop. An arrow means it goes on forever.",
    askSides: "On which side does it go on forever?",
    neither: "On neither side",
    one: "On one side",
    both: "On both sides",
    lookSides: "Look at each side. A dot stops. An arrow goes on.",
    goesOn: {
      segment: "It stops on both sides.",
      ray: "It stops on one side, and goes on forever on the other side.",
      line: "It goes on forever on both sides.",
    },
    names: (segment: S, ray: S, line: S) =>
      `Every kind has its name: ${segment}, ${ray} and ${line}. Compare the dots and arrows.`,
    askName: "Which of the three looks like ours?",
    so: (name: S) => `So ours is a ${name}.`,
    yoursOne: "Now you. Look at both sides. Where does it stop, and where does it go on?",

    altThree: "Three straight lines under each other: with two dots, with one dot, and with none.",
    draw: (segment: S) => `Another way: draw them. Start here and stop there: a ${segment}.`,
    tapOn: "Tap to go on without stopping.",
    goOn: (ray: S, line: S) =>
      `Do not stop on one side: a ${ray}. Do not stop on either side: a ${line}.`,
    askRuler: "Which one can a ruler measure from end to end?",
    first: "The first",
    second: "The second",
    third: "The third",
    noEnd: "That one goes on forever. No ruler gets to the end.",
    measured: (segment: S) => `Only the ${segment} has two ends, so only that one has a length.`,
    yoursRuler:
      "Now you. Could a ruler measure yours from end to end? If not, does it start somewhere?",

    /** Parallel and perpendicular lines: always both, so that neither points at the answer. */
    promptPairs: "Which lines are parallel, and which are perpendicular: pair A or pair B?",
    answerPairs: (a: S, b: S) => `A: ${a}. B: ${b}.`,
    altPairs: "Pair A: two lines. Pair B: two lines.",
    pair: (p: S) => `Pair ${p}`,
    two: "Two pairs of lines. We ask two things: do they meet, and at which corner?",
    askNever: "Make all the lines longer. Which pair never meets?",
    crosses: (p: S) => `The lines of pair ${p} cross already. Look at the other pair.`,
    never: (p: S, name: S) =>
      `The lines of pair ${p} stay equally far apart. They never meet: ${name}.`,
    tapPaper: "Tap to lay the corner of a sheet of paper there.",
    fits: (p: S, name: S) => `In pair ${p} the corner fits exactly. A right angle: ${name}.`,
    altSlant: "Two lines that cross at a slant, with the corner of a sheet of paper on them.",
    askSlant: (name: S) => `These lines cross too. Are they ${name}?`,
    yes: "Yes",
    no: "No",
    lookPaper: "Look at the paper. Do both its edges lie on a line?",
    slant: "No. The corner does not fit. To cross is not enough: it must be a right angle.",
    yoursPairs: "Now you. Do your lines meet? If they do, which corner do they make?",

    altPencil: "Pair A and pair B, each with a pencil on one of the lines.",
    pencil: "Another way: lay a pencil on one line, and move it to the other line.",
    askMove: (p: S) => `Pair ${p}: how does the pencil get onto the other line?`,
    slide: "Only slide it",
    turn: "Turn it as well",
    lookWay: "Where does the pencil point now? Does the other line point the same way?",
    slid: (name: S) => `We only slide it. Both lines point the same way: ${name}.`,
    turned: (name: S) => `It must make a quarter turn, and that is a right angle: ${name}.`,
    yoursPencil: "Now you. Lay a pencil on one of your lines. Slide it only, or turn it too?",
  },

  /** Mean, median, mode and range of a short list of numbers. */
  data: {
    altBars: (list: S) => `Bars as high as the numbers: ${list}.`,
    altCards: (list: S) => `Cards with the numbers ${list}.`,
    share: "The mean is what each one would get if we shared everything equally.",
    tapAdd: "Tap to put everything together.",
    all: (sum: S) => `First all of it together: ${sum}.`,
    askParts: (total: S) => `Into how many equal parts do we share ${total}?`,
    everyOne: (list: S) => `Every number gets a share. Count them: ${list}.`,
    shared: (n: S, sum: S) => `${n} numbers, so ${n} equal parts: ${sum}.`,
    between: (low: S, mean: S, high: S) =>
      `${mean} lies between ${low} and ${high}: some had more than that, some less.`,
    yoursMean:
      "Now you. Add up and divide by how many numbers there are. Is that between your smallest and biggest?",
    level: "Another way: make all the bars level. What sticks out on top fills the gaps.",
    askLevel: "At which height does it fit exactly?",
    uneven: (at: S, over: S, under: S) =>
      `Line at ${at}: ${over} above it, but ${under} open under it. That does not fit.`,
    even: (over: S, under: S) => `Above the line: ${over}. Open under it: ${under}. That fits.`,
    tapLevel: "Tap to move the tops into the gaps.",
    levelled: (mean: S) => `Now all are level at ${mean}. That is the mean.`,
    yoursLevel: "Now you. Guess a height. Is there as much above it as is open under it?",

    middle: "The median is the middle number, but only when they stand in order.",
    askMiddle: (n: S) => `Here ${n} stands in the middle. Is that the median?`,
    yes: "Yes",
    no: "No",
    notSorted: "Look along the row. Does every number get bigger?",
    notYet: "No. The numbers do not stand in order yet, so the middle says nothing yet.",
    tapSort: "Tap to put them in order.",
    sorted: (list: S) => `From small to big: ${list}.`,
    tapCross: "Tap to cross off one on each side.",
    left: (n: S) => `One smallest and one biggest go, until one is left: ${n}.`,
    yoursMedian: "Now you. Put your numbers in order first. Then cross off one on each side.",
    string:
      "Another way: hold a string at the top of one bar. Which bars are lower, and which higher?",
    askString: "At which number are there as many lower bars as higher bars?",
    counts: (n: S, low: S, high: S) =>
      `At ${n}: ${low} lower and ${high} higher. That is not equal.`,
    same: (n: S, k: S) => `${k} lower and ${k} higher. So ${n} is the middle one, the median.`,
    yoursString:
      "Now you. Take one number. Are there as many smaller ones as bigger ones? If not, try the next.",

    often: "The mode is the number that appears most often.",
    tapStack: "Tap to put the same numbers on one pile.",
    stacked: "Now the same numbers are on one pile. We look at how high each pile is.",
    askMode: "Which number is the mode?",
    times: (n: S, k: number) =>
      `${n} appears ${k === 1 ? "only once" : `${k} times`}. Is there one that appears more often?`,
    howOften: (k: S) => `${k} is how often it appears. We want the number itself.`,
    theMode: (n: S, k: S) => `${n} appears ${k} times, the most of all. So the mode is ${n}.`,
    yoursMode: "Now you. Go along your list. Which number do you meet again?",
    line: "Another way: put them in order. The same numbers then stand next to each other.",
    askGroup: "Which number has the longest group?",
    group: (n: S, k: S) => `${k} times ${n}, next to each other. No other group is longer.`,
    yoursGroup: "Now you. Write your numbers in order. Where do the same ones stand together?",

    spread: "The range says how far the smallest and the biggest number are apart.",
    askTwo: "Which two numbers do we need?",
    and: (a: S, b: S) => `${a} and ${b}`,
    firstLast: "Those only stand first and last. Look for the smallest and the biggest.",
    bothBig: "Those are the two biggest. We need the smallest one too.",
    found: (low: S, high: S) => `The smallest is ${low} and the biggest is ${high}.`,
    askApart: (low: S, high: S) => `How far is it from ${low} to ${high}?`,
    fromZero: (high: S) => `${high} is how far it is from 0. We start at the smallest.`,
    noPlus: "That is added up. How far apart means: take away.",
    apart: (sum: S) => `${sum}. That is the range.`,
    yoursRange:
      "Now you. Find the smallest and the biggest of your numbers. How far apart are they?",
    altLine: (low: S, high: S) => `A number line with ${low} and ${high} marked.`,
    jump: "Another way: jump on a number line. Every number of the list lies somewhere on it.",
    askStart: "We jump forwards. Where do we start?",
    zero: "Nothing of our list lies there. Start where the numbers start.",
    topFirst: "That is where the numbers stop. We are jumping forwards.",
    start: (low: S) => `At the smallest number: ${low}. We stop at the biggest.`,
    tapJump: "Tap to jump.",
    jumps: (sum: S) => `All the jumps together: ${sum}. That is the range.`,
    oneJump: (far: S) => `The jump is ${far} long. That is the range.`,
    yoursJump: "Now you. Start at your smallest number. Jump to your biggest. How far was it?",
  },
};
export type HowTo10Messages = typeof howTo10En;
