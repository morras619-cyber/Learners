/**
 * DRAFT words for the ninth set of "how to" lessons: comparing two measures in different units, and
 * flow diagrams (Grades 4 to 7). AI-written and AI-checked only; no teacher or child has judged them.
 */
type S = string;
export type MeasureKind = "mass" | "length" | "capacity";
const wins = (k: MeasureKind, x: S) =>
  ({ mass: `${x} is heavier`, length: `${x} is longer`, capacity: `${x} is more` })[k];

export const howTo9En = {
  measures: {
    or: (question: S, a: S, b: S) => `${question.replace(/\?$/, ":")} ${a} or ${b}?`,
    // The same small unit
    altSame: (a: S, b: S) => `${a} as boxes, and ${b} under it.`,
    start: (big: S, small: S) =>
      `One amount is in ${big} and ${small}, the other only in ${small}. First we write both in ${small}.`,
    tapOpen: (big: S, small: S) => `Tap to write 1 ${big} in ${small}.`,
    opened: (one: S, all: S) => (one === all ? `${one}.` : `${one}. So ${all}.`),
    askAll: (a: S, small: S) => `How many ${small} are in ${a}?`,
    sideBySide: (n: S, rest: S, whole: S) =>
      `That is ${n} and ${rest} written side by side. But ${whole}.`,
    added: (sum: S, n: S, big: S) => `That is ${sum}. But the ${n} counts ${big}.`,
    restLeftOut: (whole: S, rest: S) => `That is only ${whole}. Add ${rest} too.`,
    all: (sum: S) => `${sum}.`,
    askMore: (small: S) => `Now both are in ${small}. Which is more?`,
    fewerDigits: (x: S, y: S) => `${x} has fewer digits than ${y}, so it is less.`,
    differ: (place: S, x: S, y: S) =>
      `From the left, the ${place} are the first to differ: ${x} is less than ${y}.`,
    more: (x: S, y: S) => `${x} is more than ${y}.`,
    so: (k: MeasureKind, x: S) => `So ${wins(k, x)}. The bars show it too.`,
    yours: (small: S) =>
      `Now yours. Write both amounts in ${small}. Then compare the digits from the left.`,

    // On a line
    altLine: (a: S, b: S) => `A line with a mark at every whole one, for ${a} and ${b}.`,
    line: (big: S, one: S) => `Another way: a line with a mark at every ${big}. ${one}.`,
    askWhere: (b: S) => `Where does ${b} lie on the line?`,
    between: (x: S, y: S) => `between ${x} and ${y}`,
    tooFar: (mark: S, b: S) => `${mark}. That is already more than ${b}.`,
    tooNear: (mark: S, b: S) => `${mark}. ${b} is more than that.`,
    lies: (b: S, parts: S, x: S, y: S) => `${b} is ${parts}. So it lies between ${x} and ${y}.`,
    first: (b: S, one: S, big: S) =>
      `${b} is less than ${one}. So it lies before the mark of ${big}.`,
    tapPut: (a: S) => `Tap to put ${a} on the line.`,
    put: (a: S, x: S, y: S) => `${a} lies between ${x} and ${y}.`,
    askDecides: (big: S, small: S) => `What decides here: the ${big}, or the ${small}?`,
    the: (unit: S) => `The ${unit}`,
    sameBig: (n: S) => `Both have ${n}. That does not decide it.`,
    smallLater: (rest: S, big: S) => `${rest} is less than 1 ${big}. So look at the ${big} first.`,
    bigDecides: (k: MeasureKind, less: S, more: S, x: S) =>
      `${less} is less than ${more}. So ${wins(k, x)}, whatever is left over.`,
    smallDecides: (k: MeasureKind, n: S, less: S, more: S, x: S) =>
      `Both have ${n}. Then ${less} is less than ${more}. So ${wins(k, x)}.`,
    wins,
    yoursLine: (big: S, small: S) =>
      `Now yours. How many whole ${big} are in the amount with only ${small}? Compare those first.`,
  },

  flow: {
    prompt: (n: S, ops: S[]) =>
      ops.length === 1
        ? `${n} goes into the box ${ops[0]}. What comes out?`
        : `${n} goes into the box ${ops[0]}, and then into ${ops[1]}. What comes out?`,
    altFlow: (n: S, ops: S) => `A flow diagram: ${n} goes in, then ${ops}.`,
    // One box
    start: (n: S, op: S) =>
      `${n} goes into the box. The box does the same with every number: ${op}.`,
    askDo: (n: S, op: S) => `What does the box ${op} make of ${n}?`,
    makes: (sign: S, k: S, n: S) =>
      sign === "×" ? `${k} times ${n}` : `${k} ${sign === "+" ? "more" : "less"} than ${n}`,
    other: (meaning: S, sum: S, op: S) => `${meaning} is ${sum}. This box says ${op}.`,
    does: (meaning: S, sum: S) => `The box makes ${meaning}. So we work out ${sum}.`,
    askOut: "What comes out?",
    otherSum: (sum: S, op: S) => `That is ${sum}. The box says ${op}.`,
    countOn: (n: S, next: S) => `Count on from ${n}: the first number that you say is ${next}.`,
    countBack: (n: S, next: S) => `Count back from ${n}: the first number that you say is ${next}.`,
    out: (sum: S) => `${sum}. That comes out.`,
    back: (sum: S, n: S) => `Check: go back through the box. ${sum}. And ${n} did go in.`,
    yours:
      "Now yours. What does the box make: more, less, or so many times? Do that with your number.",
    // Two boxes
    startTwo: (n: S) => `${n} goes into the first box. After that there is a second box.`,
    tapFirst: (n: S) => `Tap to send ${n} through the first box.`,
    first: (sum: S) => `The first box: ${sum}.`,
    askNext: "Which number goes into the second box?",
    changed: (n: S, mid: S) => `The first box has changed ${n}. It came out as ${mid}.`,
    next: (mid: S) => `${mid} goes in. The second box gets what came out of the first.`,
    askEnd: "What comes out at the end?",
    skipped: (sum: S) => `That is ${sum}. The first box is left out.`,
    halfWay: (mid: S) => `${mid} came out of the first box. The second box must still work.`,
    end: (sum: S) => `The second box: ${sum}. That comes out at the end.`,
    backTwo: (one: S, two: S) => `Check: go back from the end. ${one}, and ${two}. It fits.`,
    yoursTwo:
      "Now yours. One box at a time. What comes out of the first box goes into the second box.",
    // With counters
    altDots: (n: S, ops: S) => `${n} counters, and what the boxes do with them: ${ops}.`,
    dots: (n: S) => `Another way: use counters. ${n} go in.`,
    tapDo: (op: S) => `Tap to do what the box says: ${op}.`,
    lay: (op: S, k: S, total: S) =>
      `${op} lays the same counters down ${k} times. Now there are ${total}.`,
    add: (op: S, k: S, total: S) => `${op} puts ${k} more with them. Now there are ${total}.`,
    take: (op: S, k: S, total: S) => `${op} takes ${k} away. Now there are ${total}.`,
    askExtra: "Now 1 more counter goes in. How many more come out than before?",
    timesToo: (op: S, k: S) => `The box ${op} also lays the extra counter down ${k} times.`,
    addAnyway: (k: S) => `The box puts in ${k} anyway, however many go in. That does not change.`,
    takeAnyway: (k: S) =>
      `The box takes ${k} away anyway, however many go in. That does not change.`,
    comesToo: "The extra counter goes through the box too.",
    extraTimes: (k: S) => `The extra counter is laid down ${k} times. So ${k} more come out.`,
    extraOne: "Only the extra counter is new. So 1 more comes out.",
    yoursDots: "Now yours. Think of counters. What does each box do with them?",
  },
};
export type HowTo9Messages = typeof howTo9En;
