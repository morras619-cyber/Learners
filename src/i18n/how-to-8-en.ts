/**
 * DRAFT words for the eighth set of "how to" lessons: multiples and factors of two numbers, the
 * laws of numbers, and units with a comma (Grades 4 to 7). AI-written and AI-checked only; no
 * teacher or child has judged them.
 */
type S = string;

export const howTo8En = {
  /** The lowest common multiple with blocks, the highest common factor with ribbons. */
  common: {
    altBlocks: (a: S, b: S) => `A row of blocks of ${a}. Under it a row of blocks of ${b}.`,
    start: (a: S, b: S) =>
      `Blocks of ${a} on top, blocks of ${b} below. Both rows start together. Where would both end together?`,
    tapLay: "Tap to lay the blocks.",
    laid: (a: S, as: S, b: S, bs: S) =>
      `The blocks of ${a} end at ${as}. The blocks of ${b} end at ${bs}. Those are the multiples.`,
    askMeet: "Where do both rows end together for the first time?",
    tooLate: (n: S, low: S) => `Both rows end at ${n} too, but they were already level at ${low}.`,
    onlyOne: (n: S, a: S) => `Only one row ends at ${n}. No block of ${a} ends there.`,
    meet: (n: S) => `Both end at ${n}. So ${n} is a multiple of both: a common multiple.`,
    lowest: (n: S, next: S) =>
      `They are level again at ${next}, and so on. ${n} is the first, so the lowest: LCM = ${n}.`,
    lowestSelf: (b: S, a: S, n: S) =>
      `${b} is itself a multiple of ${a}. So the LCM is the bigger number: LCM = ${n}.`,
    yoursLcm:
      "Now yours. Count in your bigger number. Where does the smaller one first fit exactly?",

    altRibbons: (a: S, b: S) => `Two ribbons: one is ${a} long, the other is ${b} long.`,
    ribbons: (a: S, b: S) =>
      `Two ribbons: ${a} cm and ${b} cm. We cut both into pieces of one length. Nothing may be left over.`,
    tapCut: (p: S) => `Tap to cut pieces of ${p} cm.`,
    cut: (p: S, x: S, y: S) => `Pieces of ${p} fit: ${x} and ${y}. So ${p} is a factor of both.`,
    askLongest: "How long can the pieces be at most?",
    longerFits: (n: S) => `Pieces of ${n} fit into both, but a longer piece fits too.`,
    fitsOne: (n: S, one: S, other: S, rest: S) =>
      `${n} fits into ${one}. But ${other} ÷ ${n} leaves ${rest} over.`,
    tooLong: (n: S, one: S) => `A piece of ${n} is longer than the ribbon of ${one}.`,
    longest: (h: S, x: S, y: S) =>
      `Pieces of ${h} fit into both: ${x} and ${y}. Nothing longer does.`,
    highest: (h: S) => `A factor of both is a common factor. ${h} is the highest one: HCF = ${h}.`,
    highestSelf: (a: S, b: S, h: S) =>
      `${a} fits into itself and into ${b}. So the HCF is the smaller number: HCF = ${h}.`,
    yoursHcf:
      "Now yours. Try the factors of the smaller number, biggest first. Which fits into both?",

    altPrimes: (a: S, b: S) => `The prime factors of ${a} and of ${b}, on cards.`,
    apart: (x: S, y: S) => `Take both numbers apart into primes. ${x}. ${y}.`,
    tapMatch: "Tap to put the same primes under each other.",
    matched: (shared: S) => `They share ${shared}. The other cards belong to one number only.`,
    askAlso: "Which one is a common multiple too, but not the lowest?",
    lowestItself: (n: S) => `${n} is the lowest one itself.`,
    askLcm: "Which cards do we multiply for the LCM?",
    sharedTwice: "What they share is needed only once. With both, the multiple is not the lowest.",
    onlyShared: "That is only what they share. The bigger number does not fit into that.",
    yoursLong:
      "Now yours. Counting in blocks takes long with your numbers. Which primes do they share?",
    askHcf: "Which cards do we multiply for the HCF?",
    tooMany: "A factor of both may use only the cards that both numbers have.",
    shareMore: "That is a common factor, but they share more cards than that.",
    lcmIs: (all: S) =>
      `Every column once: ${all}. Both numbers fit into it, and no card is too many.`,
    hcfIs: (all: S) =>
      `Only the shared columns: ${all}. That is in both numbers, and nothing more is.`,
    yoursPrimesLcm:
      "Now yours. Take both apart into primes. Same ones under each other. Use every column once.",
    yoursPrimesHcf:
      "Now yours. Take both apart into primes. Same ones under each other. Use only the shared ones.",
  },

  laws: {
    // + 0
    altPlates: (n: S) => `A box with ${n} counters and an empty box.`,
    zeroStart: (n: S) => `One box has ${n} counters. The other box is empty: that is 0.`,
    tapEmpty: "Tap to tip the empty box over the other one.",
    zeroDone: "Nothing came out of the empty box. So nothing changed.",
    askNow: "How many counters are there now?",
    notGone: "0 would mean that all the counters are gone. We added nothing. We took nothing away.",
    notTen: "A 0 after the number makes it ten times as big. Here we only add nothing.",
    zeroIs: (sum: S) => `${sum}. It works for every number: nothing is added.`,
    yoursZero: "Now yours. What does adding nothing do to your number? Look for that choice.",
    yoursZeroBox: "Now yours. What does adding nothing do to your number?",
    altLine: (n: S) => `A number line round ${n}.`,
    lineStart: (n: S) => `Another way: a number line. Stand on ${n}.`,
    tapJump: "Tap to jump 0 steps.",
    askStay: "Which jump leaves you on the same number?",
    goesTo: (n: S) => `That jump takes you to ${n}.`,
    lineStay: "You did not move at all. You are on the same number.",
    lineIs: (sum: S) => `${sum}. A jump of 0 always leaves you where you are.`,

    // × 1
    altOnes: (n: S) => `${n} plates, for one counter each.`,
    onesStart: (n: S) => `${n} × 1 means ${n} plates with 1 counter on each.`,
    tapOne: "Tap to put 1 counter on a plate.",
    onesDone: "Now every plate has its 1 counter.",
    turnFirst: "Another way: turn it round.",
    altGroup: (n: S) => `1 plate, for ${n} counters.`,
    groupStart: (n: S) => `1 × ${n} means 1 plate with ${n} counters on it.`,
    tapGroup: "Tap to fill the plate.",
    askTurned: "Is that just as many counters as before?",
    turnedTip: "One plate, but all the counters are on it. Count the counters, not the plates.",
    turnedMany: "Many plates, but only 1 counter on each. Count the counters, not the plates.",
    groupDone: "The plate is full, and there is only that 1 plate.",
    askAll: "How many counters are there altogether?",
    addedOne: "That is + 1: one counter more. Here we multiply.",
    justOne: "Count all the counters, not only one.",
    oneIs: (sum: S) => `${sum}. Taking a number once gives that number.`,
    yoursOne: "Now yours. Your number, taken once: how much is that?",

    // Turn round
    altRow: (x: S) => `Counters in two colours: ${x}.`,
    altDots: (x: S) => `Dots in rows: ${x}.`,
    plusStart: (a: S, b: S) => `${a} blue counters and ${b} yellow ones: ${a} + ${b}.`,
    tapTurn: "Tap to turn it round.",
    plusTurned: "Nothing came and nothing went. Only the order is different.",
    timesStart: (a: S, b: S) => `${a} rows with ${b} dots in each: ${a} × ${b}.`,
    timesTurned: "We only turned the page. There are just as many dots.",
    askSame: (x: S) => `Which one has the same answer as ${x}?`,
    otherSign: (x: S, n: S) => `That has another sign: ${x} = ${n}.`,
    turnIs: (x: S, y: S, n: S) => `${x} = ${n} and ${y} = ${n}. The order may change.`,
    yoursTurn: "Now yours. Look for the same two numbers with the same sign, only turned round.",
    altWalks: (x: S, y: S) => `Two walks on a number line: ${x} and ${y}.`,
    walkStart: (a: S, b: S, n: S) =>
      `Another way: walk. First ${a} steps, then ${b}. You stop at ${n}.`,
    askEnd: "Will you stop at the same number if you walk them the other way round?",
    yes: "Yes",
    no: "No",
    sameSteps: "Count the steps: they are the same ones. None is added and none is lost.",
    tapWalk: "Tap to walk the other way round.",
    walkSame: (b: S, a: S, n: S) =>
      `First ${b} steps, then ${a}. You stop at ${n} again: the same steps, in another order.`,
    askAdding: (k: S, n: S) => `How do we write ${k} groups of ${n} as adding?`,
    otherAdding: (k: S, n: S) => `That is ${k} groups of ${n}. How big is one group now?`,
    onlyOnce: "That adds the two numbers once. × means equal groups.",
    altSums: (x: S) => `${x}, written as adding.`,
    addStart: (x: S, sum: S) => `Another way: write ${x} as adding. ${sum}.`,
    tapSum: "Tap to write the other one.",
    addSame: (y: S, sum: S) => `Now ${y}: ${sum}. The same total.`,
    notMinus: (x: S, y: S, n: S) =>
      `${x} = ${n}, but ${y} is not ${n}. Only + and × may be turned round.`,

    // Other brackets
    altRing: (x: S) => `Counters in three colours, with a ring round the part in brackets: ${x}.`,
    ringStart: (x: S) => `${x}. The ring is the brackets: that part goes first.`,
    tapRing: "Tap to move the ring.",
    ringMoved: "The ring is round another part. The counters are still the same.",
    altBlocks: (x: S) => `Blocks of dots: ${x}.`,
    blockStart: (x: S, a: S, b: S, c: S) =>
      `${x}. The ring is one block: ${a} rows of ${b}. There are ${c} blocks.`,
    blockMoved: (a: S, b: S, c: S) =>
      `Now the ring is one long row: ${b} × ${c}. There are ${a} rows. The dots did not change.`,
    signChanged: "One of the signs has changed. Only the brackets may move.",
    oneGone: (n: S) => `Where is the ${n}? All three numbers must stay.`,
    ringIs: (x: S, y: S) => `${x} and ${y} have the same answer. Choose the easier one.`,
    yoursRing:
      "Now yours. Look for the same three numbers and the same signs. Only the brackets may move.",
    altWork: "Two sums, worked out line by line.",
    workStart: (x: S) => `Another way: work it out. ${x}.`,
    askWhyTotal: "Why does the total stay the same?",
    onlySign: (plus: boolean): S => (plus ? "Only plus signs" : "Only times signs"),
    bracketsNothing: "No brackets now",
    bracketsTip: "They are still there, round another part. They only say what goes first.",
    workWhy: (sum: S, plus: boolean) =>
      `${sum}. With only ${plus ? "plus" : "times"} signs, either pair may go first.`,
    tapWork: "Tap to work out the other one.",
    workSame: (y: S) => `${y}. The same, and that one was easier.`,

    // Break up
    altSplit: (x: S) => `Dots in rows: ${x}.`,
    splitStart: (a: S, n: S) => `${a} rows with ${n} dots in each: ${a} × ${n}.`,
    tapSplit: (t: S, u: S) => `Tap to cut every row into ${t} and ${u}.`,
    splitDone: (a: S, t: S, u: S) =>
      `Every row is cut. Now there are ${a} rows of ${t} and ${a} rows of ${u}.`,
    onlyOneRow: (u: S) => `That counts the ${u} in one row only. Every row has them.`,
    allTimes: "The two parts lie next to each other: add them, do not multiply them.",
    splitIs: (x: S, y: S, sum: S) => `${x} and ${y}. Together ${sum}.`,
    yoursSplit:
      "Now yours. Break up your big number. Every part must be multiplied, not only the first one.",
    altBags: (a: S) => `${a} bags, each with blue and yellow marbles.`,
    bags: (a: S, t: S, u: S) =>
      `Another way: ${a} bags. In every bag are ${t} blue marbles and ${u} yellow ones.`,
    tapBags: "Tap to count each colour.",
    askForgot: (x: S) => `Someone writes ${x}. What was forgotten?`,
    forgot: "Yellow in other bags",
    nothing: "Nothing",
    forgotTip: (wrong: S, right: S) => `That gives ${wrong}, but the bags hold ${right} marbles.`,
    counted: (x: S, y: S) => `Blue: ${x}. Yellow: ${y}.`,
    forgotIs: (wrong: S, sum: S) =>
      `${wrong} would forget the yellow ones in the other bags. So ${sum}.`,
  },

  table: {
    look: "Here is the table. What happens in the bottom row?",
    askStep: "By how much does the bottom row go up each time?",
    firstOne: "That is only the first number. How far is it to the next one?",
    topRow: "That is the top row. Look at the bottom row.",
    twoJumps: "That is two jumps. Go only to the next number.",
    stepIs: (from: S, to: S, a: S) => `From ${from} to ${to} is ${a} more. Is it so every time?`,
    addsOnly: (a: S) => `That adds ${a}. The rule is × ${a}.`,
    askRule: "Which rule fits 1 and also 2?",
    onlyFirst: (sum: S, out: S) => `It fits 1. But ${sum}, and the table says ${out}.`,
    askFar: (k: S) => `${k} more go in than for 4. How much more comes out than for 4?`,
    addNotTimes: (a: S) => `Every 1 more gives ${a} more. So multiply, do not add.`,
    fromStart: (x: S, k: S) => `${x} columns is too many. We already stand on 4, so ${k} more.`,
    askOut: (x: S) => `What comes out for ${x}?`,
    onlyOne: (a: S) => `That is only 1 more. Every jump is ${a}.`,
    tooFar: "That is one jump too many. Look at the top row.",
    tooSoon: (n: S, x: S) => `${n} comes out for 5. We need ${x}.`,
    noAdd: (part: S, b: S) => `That is ${part}. The + ${b} of the rule is still missing.`,
  },

  unit: {
    altBoxes: (big: S) => `Boxes of 1 ${big}. The last one has ten equal parts.`,
    start: (big: S, per: S) =>
      `Every box is 1 ${big}: that is ${per}. The last box is cut into 10 equal parts.`,
    tapFill: "Tap to fill a whole box.",
    whole: (w: S, big: S, used: S, rest: S) =>
      `${w} ${big} is full: that took ${used}. Now ${rest} is left for the last box.`,
    askPart: (rest: S, big: S) => `How much of 1 ${big} is ${rest}?`,
    tooMuch: (big: S) => `That is more than 1 ${big}. The last box is not even full.`,
    tooLittle: (tenth: S) => `That is less than one part, and one part is ${tenth}.`,
    tenths: (tenth: S, t: S, dec: S) =>
      `One part is ${tenth}. ${t} of the 10 parts are full: ${dec}.`,
    tenthsMore: (t: S, dec: S, more: S, hundredths: S, big: S, all: S) =>
      `${t} parts are full: ${dec}. And ${more} is ${hundredths} ${hundredths === "1" ? "hundredth" : "hundredths"} of 1 ${big}. So ${all}.`,
    noTenth: (rest: S, hundredths: S, big: S, dec: S) =>
      `${rest} fills no whole part: 0 tenths. It is ${hundredths} ${hundredths === "1" ? "hundredth" : "hundredths"} of 1 ${big}. So ${dec}.`,
    fullParts: (n: S, amount: S) => `That is ${n} full parts: ${amount}.`,
    together: (sum: S, big: S) => `${sum}. The number is smaller, because 1 ${big} is a big unit.`,
    yours:
      "Now yours. How many whole ones? How many tenths? Then the hundredths? None: that place is 0.",
    altTable: (n: S) => `A place value table with ${n}.`,
    table: (per: S, big: S, K: S) =>
      `Another way: ${per} make 1 ${big}. So we divide by ${K}. Write the number in the table.`,
    tapMove: "Tap to move the digits.",
    moved: (K: S, places: S) =>
      `Dividing by ${K} makes every digit worth less. They all move ${places} to the right.`,
    askMore: (big: S) => `1 ${big} is a bigger unit. Do we need more of them, or fewer?`,
    more: "More",
    fewer: "Fewer",
    fewerTip: "A bigger unit holds more. So you need fewer of them.",
    worthLess: "Fewer. So every digit must become worth less: it moves to the right.",
    dropZero: "A 0 right at the end after the comma adds nothing. Leave it out.",
    places: (n: number) => (n === 1 ? "1 place" : `${n} places`),
    reads: (ans: S, a: S, b: S) => `${ans}. That is between ${a} and ${b}: it fits.`,
    yoursTable:
      "Now yours. How many make one big unit? Divide by that: one place to the right for every zero.",
  },
};
export type HowTo8Messages = typeof howTo8En;
