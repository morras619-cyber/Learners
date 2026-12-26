/**
 * DRAFT words for the ninth set of "how to" lessons: the names of lines, and mean, median, mode and
 * range (Grades 5 to 7). AI-written and AI-checked only; no teacher or child has judged them.
 */
type S = string;

export const howTo9En = {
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
};
export type HowTo9Messages = typeof howTo9En;
