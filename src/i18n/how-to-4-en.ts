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
    fillNoughts: (from: S, to: S) => `${from} is the same as ${to}, so fill in the zeros.`,
    tapColumns: "Tap each column, from the right.",
    carry: "Ten of one kind make 1 of the next kind. That 1 goes to the left.",
    noChange: "Every column works by itself here. Start at the right.",
    borrow: "Not enough? Open 1 from the left. It is worth 10 here.",
    close: (answer: S, near: S) => `${answer} is close to ${near}`,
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
      "Multiply without the commas first. One number is less than 1, so the answer is less than the other.",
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
    shareMore: (from: S, to: S) =>
      `${from} is the same as ${to}. So change what is left and go on: 1 is 10 of the next kind.`,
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

  // ---------- A fraction of an amount ----------
  fractionOf: {
    altBar: (whole: S, d: S) => `A bar worth ${whole}, for ${d} equal parts. Steps done: {n}.`,
    altDeal: (whole: S, d: S) => `${whole} counters dealt into ${d} groups. Rounds done: {n}.`,
    altEasy: (whole: S, d: S) => `${whole} shared into ${d} parts, an easy amount first.`,
    whole: (name: S, whole: S) => `We want ${name} of ${whole}. The whole bar is ${whole}.`,
    tapCut: (d: S) => `Tap to cut it into ${d} equal parts.`,
    cut: (d: S, unit: S) => `${d} equal parts make the whole. So each part is ${unit}.`,
    askEach: (whole: S, d: S) => `Share ${whole} into ${d} equal parts. How much is in each part?`,
    takenAway: (d: S) => `That is ${d} taken away. We share into ${d} equal parts.`,
    sharedByTop: (n: S, d: S) =>
      `That is shared into ${n}. How many parts does the bar have? ${d}.`,
    tooMuch: (d: S, each: S, whole: S) => `Too much: ${d} parts of ${each} are more than ${whole}.`,
    each: (sum: S, one: S) => `${sum}. Every part is worth ${one}.`,
    tapTake: (n: S) => (n === "1" ? "Tap to colour 1 part." : `Tap to colour ${n} parts.`),
    take: (n: S, sum: S) => `We want ${n} of those parts: ${sum}.`,
    takeOne: (one: S) => `We want only 1 of those parts. So that is ${one}.`,
    yours:
      "The bottom number tells how many equal parts. Share first. Then take as many as the top number.",
    yoursWords: "How many equal parts make your whole? Share first. Then take the parts you need.",
    deal: (whole: S, d: S) =>
      `Another way: deal out ${whole} counters to ${d} groups, one each time.`,
    tapDeal: "Tap to deal one to every group.",
    dealt: (one: S, unit: S) => `Nothing is left. Every group has ${one}. One group is ${unit}.`,
    tapRing: (n: S) => (n === "1" ? "Tap to take 1 group." : `Tap to take ${n} groups together.`),
    groups: (n: S, sum: S) => `${n} groups together: ${sum}.`,
    oneGroup: (one: S) => `We need only 1 group. So that is ${one}.`,
    yoursDeal: "Draw a group for each part. Deal until nothing is left. Then count your groups.",
    tapEasyTake: (n: S) => (n === "1" ? "Tap to take 1 part." : `Tap to take ${n} parts.`),
    left: (n: S) => `left: ${n}`,
    easyFirst: (d: S) => `Another way: give each of the ${d} parts an easy amount first.`,
    tapEasy: "Tap to give each part some. Then share what is left.",
    easyDone: (tens: S, sum: S, rest: S, ones: S) =>
      `First ${tens} each: ${sum}. Then ${rest} is left. That is ${ones} more for each.`,
    easyTake: (n: S, sum: S) => `Now take ${n} parts: ${sum}.`,
    easyOne: (sum: S) => `We need 1 part: ${sum}.`,
    yoursEasy: "Give each part an easy amount, like 10. Share what is left. Then take your parts.",
  },

  // ---------- The same fraction in smaller parts ----------
  equivalent: {
    altStrips: (a: S, k: S) =>
      `Two strips that are equally long. ${a} is coloured, then cut in ${k}.`,
    altCover: (a: S) => `A round shape with ${a} coloured. Pieces laid on it: {n}.`,
    altBeads: (n: S, d: S) => `Rows of ${d} beads. In every row ${n} are coloured.`,
    sameLong: (a: S, dk: S) =>
      `The strips are equally long. We want as much as ${a}, but in ${dk} small parts.`,
    sameLongWords: (a: S, kind: S) =>
      `The strips are equally long. We want as much as ${a}, but in ${kind}.`,
    tapCutWords: "Tap to cut every part in two.",
    cutWords: (dk: S, kind: S) => `Now there are ${dk} small parts. Those are ${kind}.`,
    askWords: (a: S, kind: S) => `How many ${kind} are as long as ${a}?`,
    smallNow: "Those are the big parts. Every big part is two small ones now.",
    onlyColoured: "That is the whole strip. Stop where the colour stops above.",
    askCut: (d: S, dk: S) =>
      `The ${d} parts must become ${dk} small ones. Into how many do we cut each part?`,
    howManyMore: (d: S) =>
      `So many are added in all ${d} parts together. How many are in one part now?`,
    allOfThem: (d: S) => `That is all of them. Share them between the ${d} big parts.`,
    cutEach: (sum: S, k: S) => `${sum}. So every part is cut into ${k} small ones.`,
    tapColoured: "Tap each coloured part. Count the small ones.",
    countTop: (n: S, sum: S) =>
      n === "1" ? `1 big part is coloured: ${sum}.` : `${n} big parts are coloured: ${sum}.`,
    same: (equal: S, k: S) =>
      `${equal}. There are ${k} times as many parts, but the coloured length stays the same.`,
    sameWords: (equal: S) => `${equal}. The parts are smaller, so we need more of them.`,
    yoursTop:
      "How many times did your bottom number grow? The top number must grow just as many times.",
    yoursBottom:
      "How many times did your top number grow? The bottom number must grow just as many times.",
    yoursWords: "Cut your parts smaller until they fit the name. Then count the coloured ones.",
    sameColour: (a: S, nk: S) =>
      `Both strips show ${a}. Below, the coloured piece has ${nk} small parts.`,
    askUnder: (n: S, nk: S) =>
      n === "1"
        ? `${nk} small parts lie under 1 big part. How many times as many is that?`
        : `${nk} small parts lie under ${n} big ones. How many lie under each big part?`,
    countAgain: "Count the small parts under the big one again.",
    under: (sum: S, k: S) => `${sum}. So every big part has ${k} small ones.`,
    tapAll: "Tap every big part, the white ones too. Count the small ones.",
    countAll: (d: S, sum: S) => `All ${d} big parts together: ${sum} small ones.`,
    cover: (a: S, kind: S) => `Another way: cover ${a} of a round shape with ${kind}.`,
    tapCover: (kind: S) => `Tap to lay down ${kind}, one by one.`,
    covered: (nk: S, a: S) => `${nk} of them cover ${a}. Nothing sticks out.`,
    yoursCover: "Think of a round shape. How many of the small pieces cover your part?",
    coloured: "coloured",
    all: "all",
    beads: (n: S, d: S) =>
      `Another way: make a pattern. ${n} of every ${d} beads ${n === "1" ? "is" : "are"} coloured.`,
    tapRowsAll: (dk: S) => `Tap to add rows, until there are ${dk} beads.`,
    tapRowsColoured: (nk: S) => `Tap to add rows, until ${nk} beads are coloured.`,
    untilAll: (k: S, dk: S) => `${k} rows make ${dk} beads. Every row has the same pattern.`,
    untilColoured: (k: S, nk: S) => `${k} rows have ${nk} coloured beads. Every row is the same.`,
    beadsSame: (nk: S, dk: S, equal: S) => `${nk} of the ${dk} beads are coloured. So ${equal}.`,
    yoursBeadsTop:
      "Make rows like your first fraction. Stop when the beads fit the bottom number. Count the coloured ones.",
    yoursBeadsBottom:
      "Make rows like your first fraction. Stop when the coloured beads fit the top number. Count them all.",
  },

  // ---------- Which fraction is bigger? ----------
  compare: {
    prompt: (a: S, b: S) => `Which is bigger: ${a} or ${b}?`,
    altStrips: (a: S, b: S) => `Two strips that are equally long, one for ${a} and one for ${b}.`,
    altLine: (a: S, b: S) => `A number line from 0 to 1, with places for ${a} and ${b}.`,
    altPizzas: (a: S, b: S) =>
      `Two pizzas of the same size, for ${a} friends and for ${b} friends.`,
    half: "halfway",
    longer: "Which coloured piece is longer?",
    lookEnd: "Look where the colour stops on each strip.",
    equalParts: (d: S) => `Both strips have ${d} parts. So all the parts are equally big.`,
    tapColour: "Tap each strip to colour the parts.",
    colour: (a: S, b: S) => `${a} coloured in this one, and ${b} in the other one.`,
    moreParts: (big: S) => `The parts are equally big, so more parts is more: ${big}.`,
    yoursSame: "Are your parts equally big? Look at the bottom numbers. Then count the parts.",
    lineSame: (d: S) => `Another way: a number line. From 0 to 1 there are ${d} equal steps.`,
    tapLine: "Tap to put both on the line.",
    walked: (a: S, b: S) => `Count the steps from 0: ${a} for the one, and ${b} for the other.`,
    further: (big: S) => `Further from 0 is more. So ${big} is bigger.`,
    yoursLine: "Put both of yours on one line from 0 to 1. Which one is further from 0?",
    sameStrips: "Two strips, equally long. We need 1 part of each. How big is that part?",
    tapCut: "Tap each strip to cut it and colour 1 part.",
    cutBoth: (a: S, b: S) => `One is cut into ${a} parts and the other into ${b}.`,
    moreMeansSmaller: (d: S) =>
      `${d} parts have to fit into the same length. So each one is small.`,
    fewerParts: (d: S, big: S) => `Only ${d} parts, so each part is bigger: ${big}.`,
    yoursUnit: "You get 1 part of each. Into how many parts is each whole cut?",
    sharePizza: (a: S, b: S) => `Another way: share a pizza between ${a} friends, or between ${b}.`,
    friends: (n: S) => `${n} friends`,
    tapPizza: "Tap each pizza to cut it fairly.",
    pieces: "The blue piece is yours. The pizzas are the same size.",
    fewerFriends: (big: S) => `Fewer friends, so a bigger piece each: ${big} is bigger.`,
    yoursPizza: "Your bottom numbers are the friends. With how many friends do you get more?",
    notEqual: "The parts are not equally big. So we cannot just count them yet.",
    tapCutTop: "Tap to cut the big parts smaller.",
    cutSmall: (k: S) =>
      `Every big part is now ${k} small ones. The coloured length stays the same.`,
    askSmall: (a: S, d: S) => `How much is ${a} now, in parts of 1/${d}?`,
    smallerParts: "The parts got smaller. So there are more of them. Count the coloured ones.",
    countColoured: "Count the coloured small parts of the top strip once more.",
    nowCount: (a: S, as: S) => `${a} is the same as ${as}. Now all the parts are equally big.`,
    sameNow: (more: S, big: S) => `Now we can count: ${more} has more parts. So ${big} is bigger.`,
    yoursRelated:
      "Make the parts equally big first: cut the big ones smaller. Then count the parts.",
    halfFirst: "Another way: first ask whether each one is more or less than a half.",
    isHalf: (a: S) => `${a} is just a half.`,
    overHalf: (a: S) => `${a} is more than a half.`,
    underHalf: (a: S) => `${a} is less than a half.`,
    yoursHalf:
      "Is one of yours more than a half, and the other not? What is half of the bottom number?",
    lineBoth: "Another way: put both on the same number line from 0 to 1.",
    lineMarks: (a: S, b: S) => `Here is ${a}, above the line. And ${b} is below the line.`,
  },

  // ---------- Multiplying with fractions ----------
  times: {
    altBars: (k: S, one: S) => `${k} bars. In each one ${one} gets coloured. Bars done: {n}.`,
    altPushed: (all: S) => `The coloured pieces pushed together: ${all}.`,
    altLine: (one: S) => `A number line with jumps of ${one}. Jumps made: {n}.`,
    altGrid: (a: S, b: S) => `A block with ${b} coloured, and then ${a} of that part.`,
    altStrip: (b: S) => `A bar with ${b} coloured, cut into smaller pieces.`,
    lots: (k: S, one: S) => `${k} × ${one} means ${one}, ${k} times. Here are ${k} bars.`,
    tapColour: (one: S) => `Tap each bar to colour ${one}.`,
    pieces: (sum: S, piece: S) => `Count the pieces: ${sum}. Each piece is ${piece}.`,
    askPieces: (t: S, piece: S) => `${t} pieces of ${piece}. How much is that?`,
    stillThatSize: (piece: S) => `The pieces did not get smaller. Each one is still ${piece}.`,
    notPlus: (sum: S, k: S, n: S) => `That is ${sum}. We have ${n} pieces, ${k} times.`,
    found: (t: S, piece: S, all: S) => `${t} pieces of ${piece} are ${all}. We push them together.`,
    wholes: (d: S, all: S, mixed: S) => `${d} pieces fill a whole bar. So ${all} is ${mixed}.`,
    simpler: (from: S, to: S, answer: S) =>
      `${from} is just as much as ${to}. So we write ${answer}.`,
    yoursWhole:
      "How many pieces do you have in all? Make whole ones. Can the rest be written simpler?",
    line: (piece: S) => `Another way: jump along a number line. Every small step is ${piece}.`,
    tapJump: (one: S) => `Tap to jump ${one} further.`,
    jumps: (k: S, one: S, t: S) => `${k} jumps of ${one} are ${t} small steps.`,
    land: (d: S, mixed: S) => `${d} small steps make 1 whole. We land on ${mixed}.`,
    landUnder: (all: S) => `We are not yet at 1 whole. We land on ${all}.`,
    yoursLine: "Draw a line. Your bottom number tells how many small steps make 1 whole. Now jump.",
    partOf: (a: S, b: S) => `${a} × ${b} means ${a} of ${b}. Here ${b} is coloured.`,
    tapRows: (a: S) =>
      a === "1" ? "Tap to cut rows. Then take 1 row." : `Tap to cut rows. Then take ${a} rows.`,
    rows: (b: S, a: S, first: S) =>
      `We cut ${b} equal rows and took ${a} of the coloured part. That is ${first} of it.`,
    askWhole: (taken: S) => `${taken} small parts are taken. How many are in the whole block?`,
    whiteToo: "Those are only the coloured ones. The white ones belong to the whole too.",
    rowsOf: (b: S, e: S) => `There are ${b} rows with ${e} in each row. That is not plus.`,
    outOf: (all: S, taken: S, done: S) => `Whole block: ${all}. Taken: ${taken}. So it is ${done}.`,
    divideBoth: (done: S, g: S, answer: S) =>
      `Take ${g} small parts together each time. Then ${done} is the same as ${answer}.`,
    yoursPart:
      "Multiply the bottoms: all the small parts. Multiply the tops: the parts you take. Simpler?",
    onePiece: (second: S, unit: S, b: S) =>
      `Another way: ${second} is coloured. Cut every ${unit} into ${b} small pieces.`,
    tapCut: "Tap to cut all the parts smaller.",
    howSmall: (sum: S, piece: S) => `${sum} small pieces fill the whole. So each one is ${piece}.`,
    tapFrom: (a: S) =>
      a === "1"
        ? "Tap each coloured part. Take 1 piece."
        : `Tap each coloured part. Take ${a} pieces.`,
    fromEach: (c: S, a: S, sum: S, done: S) =>
      c === "1"
        ? `1 part with ${a} pieces taken: ${sum}. That is ${done}.`
        : `${c} parts with ${a} taken from each: ${sum}. That is ${done}.`,
    yoursPiece: "How small does one piece get? Then: how many of those pieces do you take?",
  },
};

export type HowTo4Messages = typeof howTo4En;
