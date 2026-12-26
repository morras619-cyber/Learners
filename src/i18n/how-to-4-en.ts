/**
 * DRAFT words for the fourth set of "Show me how" lessons: decimals and fractions (Grades 3 to 7).
 * Written and checked by AI only; a teacher still has to look at them.
 */
type S = string;

export const howTo4En = {
  // ---------- Decimal numbers ----------
  decimals: {
    kinds: ["tenths", "hundredths", "thousandths"] as S[],
    wholes: "wholes",
    // From the smallest place to the biggest; small letters stand after the comma.
    heads: ["tth", "th", "h", "t", "U", "T", "H", "Th"] as S[],
    altRounded: "Each number and the easy number close to it.",
    altColumns: (a: S, op: S, b: S) => `${a} ${op} ${b}, comma under comma. Columns done: {n}.`,
    altUnits: (kind: S) => `The numbers counted in ${kind}.`,
    altLine: (from: S, to: S) => `A number line from ${from} to ${to}. Jumps made: {n}.`,
    altTable: (n: S) => `A table of places with ${n} in it. The digits moved {n} places.`,
    altBetween: "Three sums under each other. The answer in the middle fits between the others.",
    altParts: (n: S) => `The parts of ${n}, each on its own line. Lines done: {n}.`,
    altWhole: "The sum with and without the comma.",
    altPart: (b: S) => `A bar in ten equal parts. ${b} of it is coloured.`,
    altChain: "The sum written without commas, line by line.",
    altShare: (a: S, k: S) => `${a} shared by ${k}, one place at a time. Lines done: {n}.`,
    altRound: (lo: S, hi: S) => `A number line from ${lo} to ${hi} in ten small steps. Steps: {n}.`,
    altCut: (n: S) => `The number ${n}, digit by digit.`,

    sizeFirst: "First ask: about how big is the answer? Use easy numbers that are close.",
    about: (sum: S) => `${sum}. About how big is the answer?`,
    tenTooBig: "That is ten times too big. Work out the easy sum again.",
    tenTooSmall: "That is ten times too small. Work out the easy sum again.",
    near: (sum: S, right: S) => `${sum}. So our answer must be close to ${right}.`,
    under: "Write comma under comma.",
    sameKind: "Then tenths stand under tenths. We only add or take away the same kind.",
    fillNought: (from: S, to: S) => `${from} is the same as ${to}, so fill in a 0.`,
    tapColumns: "Tap each column, from the right.",
    carry: "Ten of one kind make 1 of the next kind. That 1 goes to the left.",
    borrow: "Not enough? Open 1 from the left. It is worth 10 here.",
    fits: (answer: S, near: S) =>
      `${answer} is close to ${near}. So the comma is in the right place.`,
    yoursColumns:
      "First work it out with easy numbers. Then write comma under comma and start at the right.",
    countSmall: (kind: S) => `Another way: count everything in ${kind}. Then there is no comma.`,
    tapUnits: (kind: S) => `Tap to change each number to ${kind}.`,
    wholeNow: (kind: S) => `Now both are whole numbers of ${kind}.`,
    addWhole: (sum: S) => `Add them like any whole numbers: ${sum}.`,
    backAgain: (unit: S, kind: S, n: S, answer: S) =>
      `${unit} ${kind} make 1 whole. So ${n} ${kind} is ${answer}.`,
    yoursUnits:
      "Give both numbers the same number of digits after the comma. Add without the comma. Then put it back.",
    gap: (from: S, to: S) => `Another way: how far is it from ${from} up to ${to}?`,
    tapJump: "Tap to jump: to a whole number, over the wholes, then the last bit.",
    jumped: (first: S) => `First to ${first}, because whole numbers are easy to count from.`,
    addJumps: (sum: S) => `All the jumps together are the answer: ${sum}.`,
    yoursGap: "Start at your smaller number. Jump up to the bigger one. Add your jumps.",

    places: "Look at the places. Each place is worth 10 times the place to its right.",
    tapLeft: "Tap to move the digits to the left.",
    tapRight: "Tap to move the digits to the right.",
    moveLeft: (places: S, k: S) =>
      places === "1"
        ? `Times ${k}: every digit is now worth 10 times as much. So it moves 1 place left.`
        : `Times ${k} is times 10, done ${places} times. So every digit moves ${places} places left.`,
    moveRight: (places: S, k: S) =>
      places === "1"
        ? `Divided by ${k}: every digit is now worth 10 times less. So it moves 1 place right.`
        : `Dividing by ${k} is dividing by 10, done ${places} times. So the digits move ${places} places right.`,
    whichNow: "The comma stood still. Which number is it now?",
    readNow: (answer: S) => `The comma stood still and the digits moved. Now it says ${answer}.`,
    filled: (answer: S) => `A 0 fills each empty place next to the comma. Now it says ${answer}.`,
    noughtsBehind: (n: S) => `A 0 right at the end changes nothing. That is still ${n}.`,
    wrongWaySmall: "That got smaller. When we multiply like this, it must get bigger.",
    wrongWayBig: "That got bigger. When we divide like this, it must get smaller.",
    onePlaceMore: "That moved one place too far. Count the places again.",
    lies: (answer: S, lo: S, hi: S) =>
      `Check it: ${answer} lies between ${lo} and ${hi}. So it fits.`,
    yoursLeft: "Your digits move left: one place for every 0 after the 1.",
    yoursRight: "Your digits move right: one place for every 0 after the 1.",
    breakUp: (n: S, parts: S) => `Another way: break the number up. ${n} = ${parts}.`,
    tapParts: "Tap to do one part at a time.",
    eachTimes: (k: S) => `Every part gets multiplied by ${k}, so that nothing is left out.`,
    eachShared: (k: S) => `Every part gets divided by ${k}, so that nothing is left out.`,
    together: (sum: S) => `Put the parts together: ${sum}.`,
    yoursPartsTimes: "Break your number up into its parts. Multiply each part. Then add them.",
    yoursPartsShare: "Break your number up into its parts. Divide each part. Then add them.",

    without: (n: S, units: S, kind: S, sum: S) =>
      `${n} is ${units} ${kind}. Multiply without the comma: ${sum}.`,
    whereComma: (near: S) => `The answer must be close to ${near}. Where does the comma go?`,
    whereCommaLess: (n: S) => `The answer must be less than ${n}. Where does the comma go?`,
    tooFarFrom: (near: S) => `That is not close to ${near}. Try the comma in another place.`,
    stillKind: (n: S, kind: S, answer: S, near: S) =>
      `${n} ${kind} is ${answer}. That is close to ${near}.`,
    yoursTimes:
      "First use easy numbers. Then multiply without the comma. Put the comma where the size is right.",
    yoursLessThanOne:
      "Your first number is less than 1 whole. So the answer is less than the second number.",
    yoursNoComma: "Yours has no comma. So work it out just like any whole numbers.",
    noCommas: (sum: S) => `Leave the commas out for now: ${sum}.`,
    countPlaces: (all: S, small: S, smaller: S) =>
      `Why ${all} digits after the comma? Because ${small} times tenths give ${smaller}.`,
    lessThanOne: (b: S) => `${b} is less than 1 whole. So we take only a part.`,
    moreOrLess: (b: S, a: S) => `We take ${b} of ${a}. What will the answer be?`,
    more: (n: S) => `More than ${n}`,
    less: (n: S) => `Less than ${n}`,
    onlyPart: (b: S) => `Look at the coloured part: ${b} is not even 1 whole.`,
    lessNow: (a: S) => `Only a part of ${a}, so the answer is less than ${a}.`,
    moreThan: (a: S) => `That is more than ${a}. We only take a part of it.`,
    muchLess: (b: S) => `That is too little. ${b} is more than a half.`,
    goodSize: (answer: S, a: S) => `${answer} is less than ${a}, but more than half of it.`,
    yoursLessDecimal:
      "Multiply without the commas first. One number is less than 1, so the answer is less than the other one.",
    makeWhole:
      "Another way: make both numbers whole first. Remember how many times bigger they got.",
    tapLines: "Tap to do it line by line.",
    tooBigNow: (a: S, b: S, both: S) =>
      `${a} times and ${b} times too big: together ${both} times.`,
    divideBack: (sum: S) => `So make the answer that many times smaller again: ${sum}.`,
    yoursChain:
      "Make your numbers whole. Multiply. Then make the answer just as many times smaller.",

    easyToShare: (near: S, k: S) =>
      `First ask: about how big? Take a number close by that ${k} goes into: ${near}.`,
    tapShare: "Tap to share one place at a time.",
    shareLine: (have: S, kind: S, k: S, each: S, left: S | null) =>
      `${have} ${kind} ÷ ${k} = ${each}${left ? `, ${left} left` : ""}`,
    shareOn: "What is left gets changed: 1 of a kind is 10 of the next kind. Share again.",
    commaAfter: (answer: S, near: S) =>
      `The comma comes after the wholes: ${answer}. It is close to ${near}.`,
    yoursShare: "Share the wholes first and write the comma. Change what is left, and share on.",
    shareWhole: (kind: S) => `Share the ${kind} like whole numbers. The answer is in ${kind} too.`,
    backShare: (unit: S, kind: S, answer: S) =>
      `${unit} ${kind} make 1 whole. That is how the comma comes back: ${answer}.`,
    yoursShareMore: "Is something still left at the end? Write a 0 after the comma and share on.",
    yoursShareUnits:
      "Leave the comma out and divide. Your answer has just as many digits after the comma.",

    half: "halfway",
    twoEnds: (n: S, lo: S, hi: S) =>
      `Rounding means: which end is closer? ${n} lies between ${lo} and ${hi}.`,
    tapSteps: "Tap to walk there in small steps.",
    stepsPast: (steps: S, lo: S) => `${steps} small steps past ${lo}. Halfway is 5 steps.`,
    whichEnd: (n: S) => `Which end is closer to ${n}?`,
    lookHalf: "Look where halfway is. On which side of it do you stand?",
    closer: (n: S, answer: S) => `${n} is closer to ${answer}.`,
    yoursRound:
      "Which two ends does yours lie between? Exactly halfway? Then go to the higher end.",
    nextDigit: (places: S) =>
      places === "1"
        ? "Another way: keep 1 digit after the comma. The next digit tells which end is closer."
        : `Another way: keep ${places} digits after the comma. The next digit tells which end is closer.`,
    tapCut: "Tap to cut the number, then to see all the digits.",
    beforeHalf: (d: S) => `${d} is under 5: not yet halfway. So the digit before it stays.`,
    pastHalf: (d: S) => `${d} is 5 or more: past halfway. So the digit before it goes up by 1.`,
    cutOff: (answer: S) => `Leave off what comes after the cut. We get ${answer}.`,
    yoursDigit: "Cut your number after the digits you keep. Is the next digit 5 or more?",
    yoursPasses:
      "Cut your number. The 9 before the cut goes up to 10: write 0 and pass 1 on to the left.",
  },
};

export type HowTo4Messages = typeof howTo4En;
