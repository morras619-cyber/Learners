/**
 * DRAFT words for the sixth set of "how to" lessons: whole numbers (Grades 4 to 7) and the everyday
 * number kinds. AI-written and AI-checked only; no teacher or child has judged them.
 */
type S = string;

export const howTo6En = {
  /** One of a place: unit, ten, hundred, ... */
  one: ["unit", "ten", "hundred", "thousand", "ten thousand", "hundred thousand"],

  /** Add and subtract with counters that are swapped. */
  trade: {
    alt: (x: S, op: S, y: S) => `A place value table with counters for ${x} ${op} ${y}.`,
    addStart: (x: S, y: S) => `Here are ${x} and ${y}. A counter is worth what its column says.`,
    takeStart: (x: S, y: S) =>
      `Here is ${x}. We take away ${y}, one place at a time. Start with the units.`,
    /** Which digit stays when there are ten or more. */
    askStay: (sum: S, places: S) => `${sum} ${places}. Which digit do we write here?`,
    allStay: (one: S, next: S) =>
      `There is room for only one digit. Ten of them are worth 1 ${next}, not 1 ${one}.`,
    carryStays: (next: S) => `That 1 is the new ${next}. It goes to the next column.`,
    stay: (digit: S, places: S, next: S) =>
      `Only ${digit} stays. The other 10 ${places} are worth 1 ${next}.`,
    tapSwap: (places: S, next: S) => `Tap to swap 10 ${places} for 1 ${next}.`,
    tapAdd: (places: S) => `Tap to count the ${places} together.`,
    swapped: (places: S, next: S, digit: S, place: S) =>
      `10 ${places} became 1 ${next}. Write ${digit} under the ${place}.`,
    added: (place: S, sum: S, digit: S) => `${place}: ${sum}. Write ${digit}.`,
    addedSwap: (place: S, sum: S, next: S, digit: S) =>
      `${place}: ${sum}. Swap 10 for 1 ${next}. Write ${digit}.`,
    withNew: (place: S, sum: S, digit: S) => `${place}, with the new one: ${sum}. Write ${digit}.`,
    withNewSwap: (place: S, sum: S, next: S, digit: S) =>
      `${place}, with the new one: ${sum}. Swap 10 for 1 ${next}. Write ${digit}.`,
    askEnough: (place: S, need: S) => `${place}: we must take away ${need}. Are there enough?`,
    yes: "Yes",
    no: "No",
    count: (places: S, have: S) =>
      `Count the ${places} in the picture. There ${have === "0" ? "are none" : have === "1" ? "is only 1" : `are only ${have}`}.`,
    notEnough: (have: S, need: S, next: S) =>
      `${have} is less than ${need}. So we open 1 ${next} first.`,
    askSwap: (place: S, sum: S) => `${place}: ${sum}. Must we swap here?`,
    onlyTen: (sum: S) => `We swap only when there are 10 or more. Here are ${sum}.`,
    seeEnough: (places: S, have: S) => `Count the ${places} in the picture: ${have}.`,
    askTen: (sum: S, places: S) => `${sum} ${places}. Is that enough for a new ten?`,
    tenNeeds: (sum: S) => `A ten needs 10. Here are ${sum}.`,
    askLand: (sum: S) => `Where do we land? ${sum}`,
    wrongWay: "That is the wrong way. Look at the line: do the numbers go up or down?",
    place: (n: S, d: S, places: S) => `${n} is ${d} ${places}. Look at that place again.`,
    tapOpen: (next: S) => `Tap to open 1 ${next}. Then take away.`,
    tapTake: (need: S, places: S) => `Tap to take away ${need} ${places}.`,
    opened: (next: S, places: S, sum: S) => `1 ${next} became 10 ${places}. Now ${sum}.`,
    openedZero: (nexts: S, far: S, next: S, places: S, sum: S) =>
      `No ${nexts}? Open 1 ${far} into 10 ${nexts}. Then open 1 ${next} into 10 ${places}. ${sum}.`,
    openedFar: (far: S, sum: S) =>
      `There are zeros in between. Open 1 ${far}, and go on place by place. ${sum}.`,
    took: (place: S, sum: S) => `${place}: ${sum}.`,
    nothing: (place: S, digit: S) => `${place}: nothing to take away. ${digit} stays.`,
    so: (sum: S) => `So ${sum}.`,
    yoursAdd:
      "Now you. Start with the units. Ten or more in one place? Swap 10 for 1 in the next place.",
    yoursTake:
      "Now you. Start with the units. Not enough? Open 1 from the next place. Is that a 0? Go one place further.",
    yoursPlain:
      "Now you. Write units under units. Work from the units to the left, one place at a time.",
  },

  /** A story with bigger numbers: which sum it is; then the lesson for that sum. */
  story: {
    times: (a: S, b: S, sum: S) => `${a} equal groups of ${b}. That is ${sum}.`,
    share: (n: S, k: S, who: S, sum: S) =>
      `${n} shared equally between ${k} ${who}. That is ${sum}.`,
    yours: "Your story: which sum is it? Write it down. Then work in easy parts.",
  },

  /** Multiply. */
  multiply: {
    altGrid: (a: S, b: S) => `A block for ${a} × ${b}, cut into smaller blocks.`,
    split: (a: S, as: S, b: S) =>
      `${a} is ${as}. Now ${a} × ${b} becomes small, easy sums. Each one gets a block.`,
    splitBoth: (as: S, bs: S) =>
      `Break up both numbers: ${as} and ${bs}. Each block is an easy times sum.`,
    zeros: (small: S) => `First ${small}. Then count all the zeros in the sum. Put them behind it.`,
    noPlus: "That is plus. A block needs times: so many rows of the same size.",
    first: (small: S, zeros: number, sum: S) =>
      `${small}, and ${zeros === 1 ? "1 zero" : `${zeros} zeros`} more. So ${sum}.`,
    tapBlocks: "Tap each open block to fill it.",
    other: (sum: S) => `The other block: ${sum}.`,
    others: "Every part of one number meets every part of the other. No block may stay empty.",
    tapRows: "Tap to add up each row.",
    rows: (n: S) => `Add up each row. Then only ${n} numbers are left.`,
    tapTotal: "Tap to add them up.",
    total: (sum: S, whole: S) => `Add them: ${sum}. So ${whole}.`,
    yours:
      "Break up your numbers into easy parts. How many blocks do you get? Fill them all. Then add.",

    altTens: (rows: S, tens: S) => `${rows} rows with ${tens} tens in each row.`,
    tens: (a: S, t: S) => `${a} is ${t} tens. Here is one row of ${a}.`,
    tapRow: "Tap to put down another row.",
    tensRows: (sum: S) => `Now count tens: ${sum} tens.`,
    askTens: (n: S) => `${n} tens. How much is that?`,
    onlyTens: (n: S) => `${n} is how many tens there are. Each one is worth 10.`,
    tooMuch: "That would be hundreds. We have tens.",
    tensAre: (n: S, all: S) => `${n} tens are ${all}.`,
    so: (sum: S) => `So ${sum}.`,
    tensTens: (b: S, n: S, sum: S) =>
      `${b} is ${n} × 10. So first ${sum}, and then 10 times as much.`,
    tensMore: (last: S, whole: S) => `Now 10 times as much: ${last}. So ${whole}.`,
    tensTable: (table: S, sum: S) =>
      `Another way: ${table}. So ${sum}, and that must still go × 10.`,
    yoursTensTens:
      "Now you. Use your times table first. How many times must it go × 10 after that?",
    yoursTens:
      "How many tens are in your number? Use the times table on them. Then say it as tens.",

    altDouble: (a: S) => `A list of times sums with ${a}, each made from an easier one.`,
    double: (a: S) => `Another way: make a list for ${a}. Doubling is easy.`,
    tapDouble: "Tap for the next line.",
    lines: (half: boolean, tens: boolean) =>
      `Two times as many is double.${tens ? " 10 times is easy as well." : ""}${half ? " 5 times is half of that." : ""}`,
    pick: (b: S, parts: S) => `${b} is ${parts}. So we need only those lines.`,
    askPick: (b: S) => `Which of these lines together make ${b}?`,
    together: (b: S, wrong: S) => `Those make ${wrong}, not ${b}.`,
    askLast: (known: S, next: S) => `${known}. How much is ${next}?`,
    doubleAll: "Double means the whole line two times, not one more group.",
    halfOfTen: "5 is half of 10, so take half of that line, not double.",
    lastLine: (sum: S) => `So the last line is ${sum}.`,
    askWorth: (d: S, b: S) => `How much is the ${d} in ${b} worth?`,
    looksOnly: (d: S) => `Look at the place where the ${d} stands. It is worth more than ${d}.`,
    tooBig: (d: S) => `Look at the place where the ${d} stands. That is too much.`,
    askWrite: (sum: S) => `${sum}. Which digit do we write under the units?`,
    oneDigit: "Only one digit fits in a column. The tens go above the next digit.",
    thoseTens: "Those are the tens. They go above the next digit.",
    pickOne: (b: S) => `The line for ${b} is in the list already.`,
    tapPick: "Tap the lines that we need.",
    yoursDouble:
      "Make a list for your first number: 1 ×, 2 ×, 4 ×, 10 ×. Which lines make your second number?",

    altColumns: (a: S, b: S) => `${a} × ${b}, written in columns.`,
    under: (b: S) => `Another way: in columns. Multiply by one digit of ${b} at a time.`,
    tapDigits: "Tap to multiply, digit by digit.",
    firstRow: (d: S, sum: S) =>
      `First by the ${d} units: ${sum}. Ten or more? Keep the tens above the next digit.`,
    firstRowPlain: (d: S, sum: S) => `First by the ${d} units, from right to left: ${sum}.`,
    tapNext: "Tap for the next row.",
    tensRow: (d: S, worth: S, sum: S) =>
      `The ${d} is worth ${worth}. A 0 comes first, for × 10. Then × ${d}: ${sum}.`,
    hundredsRow: (d: S, worth: S, sum: S) =>
      `This ${d} is worth ${worth}. Two zeros come first, for × 100. Then × ${d}: ${sum}.`,
    addRows: (whole: S) => `Add the rows. So ${whole}.`,
    yoursColumnsOne:
      "Write your numbers in columns. Multiply digit by digit, from right to left. Keep the tens above.",
    yoursColumns:
      "Multiply by your units first. What is the next digit worth? Then how many zeros do you write first?",
  },

  /** × and ÷ by 10, 100 and 1 000: the digits move in a table of places. */
  moving: {
    which: "Which number is it now?",
    filled: (n: S) => `A 0 fills each empty place. Now it says ${n}.`,
    gone: (n: S) => `The zeros went out past the units. Now it says ${n}.`,
    needZeros: "Without a 0 in each empty place, nobody sees that the digits moved.",
    countZeros: "Look at the table again. In which column does each digit stand?",
  },

  /** Divide. */
  divide: {
    altBar: (n: S, d: S) => `A bar of ${n}. We take groups of ${d} out of it.`,
    asks: (n: S, d: S) => `${n} ÷ ${d} asks: how many groups of ${d} fit into ${n}?`,
    askFirst: (n: S) => `Which of these is the biggest that still fits into ${n}?`,
    tooMany: (sum: S, n: S) => `${sum}. That is more than ${n}.`,
    tooFew: (sum: S) => `${sum}. That fits, but more groups fit in one go.`,
    first: (sum: S, left: S) => `${sum} fits. Take it off: ${left} left.`,
    tapGroups: (d: S) => `Tap to take out more groups of ${d}.`,
    next: (sum: S, left: S) => `Now ${sum}. That leaves ${left}.`,
    none: (sum: S) => `Now ${sum}. Nothing is left.`,
    askMore: (r: S, d: S) => `${r} left. Does another group of ${d} fit?`,
    yes: "Yes",
    no: "No",
    lookLeft: (r: S, d: S) => `A group needs ${d}. There ${r === "1" ? "is" : "are"} only ${r}.`,
    rest: (r: S, d: S) => `${r} is less than ${d}. So ${r} stays over. That is the remainder.`,
    groups: (sum: S, whole: S) => `Count the groups: ${sum}. So ${whole}.`,
    oneChunk: (whole: S) => `So ${whole}.`,
    yours:
      "How many tens of groups fit into your number? Take them off. How many more groups fit then?",
    yoursSmall: "How many groups fit into your number? Try a few. Do not go over.",
    yoursRest: "Take out as many groups as you can. What is too little for one more group?",

    altShare: (n: S, d: S) => `Counters for ${n}, shared into ${d} equal parts.`,
    share: (n: S, d: S) =>
      `Another way: share ${n} into ${d} equal parts. Start with the biggest counters.`,
    each: "each",
    tapShare: (places: S) => `Tap to share the ${places}.`,
    shared: (all: S, places: S, each: S) => `${all} ${places}: each part gets ${each}.`,
    /** `made`: "20 units". */
    sharedOpen: (all: S, places: S, each: S, left: S, made: S) =>
      `${all} ${places}: each part gets ${each}. ${left} left over: open into ${made}.`,
    tooFewOpen: (all: S, places: S, d: S, made: S) =>
      `${all} ${places}: too few for ${d} parts. So open into ${made}.`,
    askEach: (all: S, places: S, d: S) =>
      `${all} ${places} for ${d} parts. How many does each part get?`,
    eachMuch: (sum: S, all: S) => `${sum}. That is more than ${all}.`,
    eachFew: (left: S, d: S) => `Then ${left} are left. That is enough for ${d} parts again.`,
    sharedRest: (all: S, places: S, each: S, r: S) =>
      `${all} ${places}: each part gets ${each}. ${r} cannot be shared.`,
    yoursShare:
      "Share your biggest place first. Is something left? Open it into the next place. Then go on.",

    altTry: (d: S, n: S) => `A number line with ${n} on it, and numbers of times ${d}.`,
    turn: (d: S, n: S) => `Another way: × undoes ÷. So ask: how many times ${d} makes ${n}?`,
    turnRest: (d: S, n: S) =>
      `Another way: × undoes ÷. How many times ${d} comes closest to ${n}, but not over it?`,
    tapTry: (k: S) => `Tap to try ${k} ${k === "1" ? "time" : "times"}.`,
    little: (sum: S) => `${sum}. That is too little.`,
    much: (sum: S) => `${sum}. That is too much.`,
    fits: (lo: S, hi: S, sum: S) => `So it is between ${lo} and ${hi}. ${sum}: that fits.`,
    askBetween: (lo: S, hi: S) => `${lo} is too little, ${hi} is too much. What do we try now?`,
    stillLess: (lo: S) => `${lo} was too little already.`,
    stillMore: (hi: S) => `${hi} was too much already.`,
    fitsRest: (lo: S, hi: S, sum: S, left: S) =>
      `So it is between ${lo} and ${hi}. ${sum}. ${left} stays over.`,
    yoursTry:
      "Turn your sum around into a times sum. Try an easy number. Too little or too much? Try again.",

    altLong: (n: S, d: S) => `Long division of ${n} by ${d}.`,
    long: (d: S) => `Another way: long division. We share one place at a time by ${d}.`,
    askFits: (d: S, all: S) => `How many times does ${d} fit into ${all}?`,
    tapDigit: "Tap for the next digit of the answer.",
    longFirst: (all: S, places: S, d: S, k: S, left: S) =>
      `${all} ${places}: ${d} fits ${k} ${k === "1" ? "time" : "times"}. Then ${left} is left.`,
    bringDown: (digit: S, all: S, d: S, k: S, left: S) =>
      `Bring down the ${digit}: ${all}. ${d} fits ${k} ${k === "1" ? "time" : "times"}. ${left} left.`,
    yoursLong:
      "Take enough digits from the left. How often does it fit? Multiply, subtract, bring down the next digit.",
  },

  /** Mixed numbers with pieces of different sizes: 5 1/4 − 2 2/3. */
  unlike: {
    /** One piece and more pieces, by the bottom number. */
    piece: {
      2: ["half", "halves"],
      3: ["third", "thirds"],
      4: ["quarter", "quarters"],
      5: ["fifth", "fifths"],
      6: ["sixth", "sixths"],
      7: ["seventh", "sevenths"],
      8: ["eighth", "eighths"],
      9: ["ninth", "ninths"],
      10: ["tenth", "tenths"],
      12: ["twelfth", "twelfths"],
      15: ["fifteenth", "fifteenths"],
    } as Record<number, [S, S]>,
    alt: (sum: S) => `A drawing for ${sum}: whole bars above, and the pieces below them.`,
    start: (x: S, y: S) =>
      `${x} and ${y} are not the same size. You can only count pieces of the same size.`,
    askCut: (x: S, y: S) => `Into which pieces can we cut both ${x} and ${y}?`,
    noCut: (x: S, no: S) =>
      `You cannot cut ${x} into equal ${no}. Which number is in both times tables?`,
    noGlue: (no: S) => `Not everything here fits into ${no}. Cut into smaller pieces.`,
    cut: (changes: S) => `Now all the pieces are the same size: ${changes}.`,
    askEnough: (need: S, have: S) => `Take away ${need}. We have ${have}. Is that enough?`,
    yes: "Yes",
    no: "No",
    lookEnough: (have: S, need: S) => `Look at the top numbers: ${have} is less than ${need}.`,
    short: (have: S, need: S) => `${have} is less than ${need}. So we open 1 whole.`,
    tapOpen: (many: S) => `Tap to cut 1 whole into ${many}.`,
    opened: (sum: S, many: S) => `1 whole became pieces too. Now there are more: ${sum} ${many}.`,
    tapTake: "Tap to take away.",
    take: (pieces: S, wholes: S | null) =>
      `The pieces: ${pieces}.${wholes ? ` The wholes: ${wholes}.` : " The wholes stay."}`,
    tapAdd: "Tap to put the pieces together.",
    add: (sum: S, many: S) => `Count the pieces: ${sum} ${many}.`,
    tapSwap: "Tap to make 1 whole.",
    swap: (d: S, many: S, left: S) => `${d} ${many} make 1 whole. ${left} left.`,
    wholes: (sum: S, answer: S) => `Then the wholes: ${sum}. So it is ${answer}.`,
    so: (sum: S) => `So ${sum}.`,
    yoursTake:
      "Cut your pieces to the same size. Are there enough to take away? If not, open 1 whole.",
    yoursAdd: "Cut your pieces to the same size. Then add. Is there enough for 1 whole more?",

    altLine: (x: S, y: S) => `A number line with jumps from ${x} up to ${y}.`,
    up: (x: S, y: S) => `Another way: count up. How far is it from ${x} to ${y}?`,
    tapJump: "Tap to jump: first to the next whole.",
    jumped: (jumps: S[]) =>
      `The jumps are ${jumps.slice(0, -1).join(", ")} and ${jumps.at(-1)}. We did not have to open a whole.`,
    match: (x: S, y: S, sum: S) => `Cut ${x} and ${y} to the same size: ${sum}.`,
    together: (answer: S) => `All the jumps together make ${answer}.`,
    yoursUp: "Start at your smaller number. How far to the next whole? How far from there?",

    altCount: (many: S) => `The sum, step by step, with everything in ${many}.`,
    count: (many: S, d: S) =>
      `Another way: change everything into ${many}. 1 whole is ${d} ${many}.`,
    tapChange: "Tap to change a number.",
    changed: (x: S, y: S, many: S) => `The wholes are counted as well: ${x} and ${y} ${many}.`,
    tops: (sum: S, many: S) =>
      `The pieces are the same size. So use only the top numbers: ${sum} ${many}.`,
    back: (d: S, wholes: S, left: S) => `Make wholes of ${d} again: ${wholes}, and ${left} left.`,
    less: (x: S) => `That is less than 1 whole. So it stays ${x}.`,
    wholesOf: (n: S) => (n === "1" ? "1 whole" : `${n} wholes`),
    yoursCount:
      "Change both numbers into pieces of one size, the wholes too. At the end, make wholes again.",
  },
};
export type HowTo6Messages = typeof howTo6En;
