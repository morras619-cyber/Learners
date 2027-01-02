/**
 * The words of the fifth set of draft lessons: perimeter and area, and numbers in Grades 6 and 7.
 * AI-written, AI-checked only: not yet read by a teacher.
 */
type S = string;
/** "1 column", "3 columns". */
const some = (n: S, one: S, more: S) => `${n} ${n === "1" ? one : more}`;
export const howTo5En = {
  // ---------- Perimeter ----------
  perimeter: {
    prompt: (l: S, b: S) => `A rectangle is ${l} cm by ${b} cm. What is its perimeter in cm?`,
    prompt3: (a: S, b: S, c: S) =>
      `The sides of a triangle are ${a} cm, ${b} cm and ${c} cm. What is its perimeter in cm?`,
    promptEqual: (n: S, side: S) =>
      `A shape has ${n} equal sides of ${side} cm. What is its perimeter in cm?`,
    alt: (sides: S) => `A shape with sides of ${sides} cm. Sides walked: {n}.`,
    altString: (sides: S) =>
      `A shape with sides of ${sides} cm, and a straight string below it. Pieces: {n}.`,
    walk: "The perimeter is the way right round the outside. So we walk along every side.",
    tapSide: "Tap to walk along each side.",
    round: "We are back at the start. We walked along each side once.",
    ask: "How far did we walk? Which sum fits?",
    halfway: "That is only halfway round. Two sides are still left.",
    oneLeft: "One side is still left. We walked until we were back at the start.",
    howMany: "That adds the number of sides too. We want only how far we walked.",
    onlyTimes: "We walked along the sides one after the other. So we add.",
    inside: "That counts the squares inside. We walked round the outside.",
    sum: (sum: S, total: S) => `${sum}. So it is ${total} cm all the way round.`,
    pairs: (first: S, second: S, total: S) =>
      `Put equal sides together to make it easy: ${first} and ${second}. Again ${total}.`,
    equal: (sum: S) => `All the sides are equal. So multiplying is quicker: ${sum}.`,
    twoFirst: (first: S, all: S) => `Add two sides first: ${first}. Then the last one: ${all}.`,
    yours: "Start at one corner. Add every side once, until you are back. Equal sides count too.",
    string: "Another way: a string lies round the shape. We pull it straight.",
    tapString: "Tap to lay down one side at a time.",
    laid: (stops: S) => `Each side makes the string longer: ${stops}.`,
    long: (total: S) => `The whole string went round once. So the perimeter is ${total} cm.`,
    yoursString: "Lay your sides one after the other, like a string. Add one side at a time.",
  },

  // ---------- Area by counting squares ----------
  areaCount: {
    prompt: "How many squares does this shape cover?",
    alt: (rows: S, short: S, long: S) =>
      `A shape of squares: ${rows} rows of ${short} and one row of ${long}. Rows counted: {n}.`,
    altFull: (rows: S, long: S) => `The same shape, filled up to ${rows} rows of ${long}.`,
    rows: "Area is how many squares a shape covers. We count row by row, so we miss none.",
    ask: "The top rows are the same length. How many squares does one of them have?",
    bottom: "That is the bottom row. It is 1 longer. Look at the top row.",
    howManyRows: "That is how many rows there are. Count the squares inside one row.",
    inRow: (short: S) => `Every top row has ${short}. So we need not count each square.`,
    tapRow: "Tap each row to count it.",
    total: (top: S, sum: S) => `The top rows: ${top}. Then the bottom row: ${sum}.`,
    yours: "Are all your rows the same length? Then multiply. If one is longer, add it on its own.",
    altPlain: (rows: S, cols: S) => `${rows} rows of ${cols} squares. Rows counted: {n}.`,
    altUp: (cols: S, rows: S) => `${cols} columns of ${rows} squares. Columns counted: {n}.`,
    askRow: "How many squares are in one row?",
    countAgain: "Put your finger on the first square. Count only that row.",
    everyRow: (n: S) => `Every row has ${n}. So we need not count each square.`,
    rowsOf: (rows: S, n: S, sum: S) => `${rows} rows of ${n}: ${sum}.`,
    yoursPlain: "How many squares are in one of your rows? How many rows are there? Multiply.",
    columns: "Another way: count from top to bottom, one column at a time.",
    tapColumn: "Tap each column to count it.",
    columnsOf: (cols: S, n: S, sum: S) => `${cols} columns of ${n}: ${sum}.`,
    bothWays: (sum: S) => `They are the same squares, so the answer is the same: ${sum}.`,
    yoursColumns:
      "How many squares are in one of your columns? How many columns are there? Multiply.",
    fill: "Another way: fill up the missing corner. Then all the rows are the same length.",
    tapFill: "Tap to fill up the corner.",
    full: (sum: S) => `Now it is a whole rectangle: ${sum}.`,
    away: (missing: S, sum: S) => `But ${missing} of those squares are not ours: ${sum}.`,
    yoursFill:
      "Make yours a whole rectangle and multiply. Was a corner missing? Take those squares away.",
  },

  // ---------- Area of a rectangle and a triangle ----------
  area: {
    altRows: (l: S, b: S) => `A rectangle of ${l} by ${b} cm that fills up with squares of 1 cm.`,
    altPieces: (l: S, b: S) => `A rectangle of ${l} by ${b} cm, cut into two pieces.`,
    altHalf: (l: S, b: S) => `A triangle with a base of ${l} cm and a height of ${b} cm.`,
    cover: "Area is how much a shape covers. We cover it with squares of 1 cm by 1 cm.",
    tapRow: "Tap to lay the first row.",
    row: (l: S) => `The side is ${l} cm long. So exactly ${l} squares fit in one row.`,
    ask: (b: S, l: S) =>
      `There is room for ${b} such rows of ${l}. Which sum counts all the squares?`,
    halfRound: "That only adds two sides. We want all the squares inside.",
    round: "That is the way round the outside. We want the squares inside.",
    times: (b: S, l: S, sum: S) => `${b} rows of ${l} squares. So we need ${sum}.`,
    split: (first: S, second: S, sum: S) =>
      `Break it up: ${first} and ${second}. Together ${sum} cm².`,
    known: (sum: S, all: S) => `${sum}. So ${all} squares of 1 cm cover it. We write ${all} cm².`,
    yours: "How many squares fit along one side? And how many such rows are there? Multiply.",
    cut: "Another way: cut the rectangle into two easy pieces first.",
    tapCut: "Tap to cut. Then tap each piece.",
    pieces: (l: S, one: S, two: S, first: S, second: S) =>
      `${l} cm is ${one} cm and ${two} cm. The pieces: ${first} and ${second}.`,
    together: (sum: S) => `The pieces together cover the whole rectangle: ${sum} cm².`,
    yoursCutTen: "Cut a long side into 10 and the rest. Work out both pieces and add them.",
    yoursCutFive: "Cut a long side into 5 and the rest. Work out both pieces and add them.",
    yoursCutSmall:
      "Yours is small. Which times table is it? Or draw the squares and count row by row.",
    half: "A triangle is hard to fill with squares. So we look for a rectangle.",
    tapCopy: "Tap to put the same triangle next to it, upside down.",
    copy: (l: S, b: S) => `Two equal triangles make a rectangle of ${l} cm by ${b} cm.`,
    askHalf: (sum: S) => `The rectangle is ${sum} cm². How much of it is our triangle?`,
    wholeOne: "That is the whole rectangle: both triangles. We have only one.",
    twice: "That is twice the rectangle. The triangle is smaller than the rectangle.",
    halfOf: (sum: S) => `The triangles are equal. So ours is half: ${sum} cm².`,
    yoursHalf: "First multiply base and height: that is the rectangle. What is half of it?",
    fold: "Another way: cut off the top halfway up.",
    tapTurn: "Tap to cut. Then tap to turn the top piece down.",
    turned: (l: S, h: S) => `Nothing is lost. Now it is a rectangle of ${l} cm by ${h} cm.`,
    low: (sum: S) => `It is only half as high as the triangle: ${sum} cm².`,
    yoursTurn:
      "Halve your height first. Then multiply by the base. (Or halve the base, if that is easier.)",
  },

  // ---------- Integers (Grade 7) ----------
  integers: {
    prompt: (a: S, b: S) => `Which is bigger: ${a} or ${b}?`,
    altLine: (a: S, b: S) => `A number line with 0 on it, and places for ${a} and ${b}.`,
    altDegrees: (a: S, b: S) => `Two thermometers: one at ${a} degrees, one at ${b} degrees.`,
    leftOfZero: "Numbers with a minus lie to the left of 0. Every step to the left is 1 less.",
    rightOfZero: "Every step to the right is 1 more. Every step to the left is 1 less.",
    tapLine: "Tap to put both on the line.",
    placed: (a: S, b: S) => `Here are ${a} and ${b}. Count the steps from 0.`,
    askRight: "Which one lies further to the right?",
    left: (n: S) => `${n} lies further to the left. Every step to the left is 1 less.`,
    furtherLeft: (n: S) => `${n} is further from 0, but to the left. So it is less, not more.`,
    right: (n: S) => `Further to the right is always more. So ${n} is bigger.`,
    yours: "Draw a line with 0. Where do yours go? Which one lies further to the right?",
    degrees: "Another way: think of degrees. Below 0 it freezes.",
    tapDegrees: "Tap each thermometer to let it rise.",
    bothCold: "Both are below 0. The lower the red, the colder it is.",
    bothWarm: "Both are above 0. The higher the red, the warmer it is.",
    coldAndWarm: "One is below 0 and one is above 0.",
    warmer: (big: S, small: S) => `${big}° is warmer than ${small}°. So ${big} is bigger.`,
    yoursDegrees: "Read yours as degrees. On which day is it warmer?",
    altJumps: (a: S, t: S) => `A number line. We start at ${a} and jump to ${t}.`,
    start: (a: S) => `The first number says where we stand: at ${a}.`,
    askWay: "Which way do we go now?",
    toLeft: "to the left",
    toRight: "to the right",
    gotMore: "To the left it gets less. Here it gets more.",
    gotLess: "To the right it gets more. Here it gets less.",
    addPlus: (n: S) => `We add ${n}, so it gets more. We go to the right.`,
    addMinus: (n: S) => `Adding −${n} is like getting a debt of R${n}. It gets less: to the left.`,
    takePlus: (n: S) => `We take ${n} away, so it gets less. We go to the left.`,
    takeMinus: (n: S) =>
      `Taking away −${n} is like a debt of R${n} that is gone. It gets more: to the right.`,
    tapJump: "Tap to jump.",
    overZero: (one: S, two: S, t: S) =>
      `First ${one} to 0. Then there are ${two} left. We land on ${t}.`,
    oneJump: (n: S, t: S) => `That is ${n} steps. We land on ${t}.`,
    yoursJump:
      "Stand on your first number. Do you go left or right? If you pass 0, stop there first.",
    altChips: (a: S, b: S) => `Counters for ${a} and for ${b}: yellow is plus 1, blue is minus 1.`,
    altTake: (a: S, b: S) => `Counters for ${a}. Then ${b} is taken away.`,
    chips: (a: S) => `Another way: counters. Yellow is +1 and blue is −1. This is ${a}.`,
    tapPairs: (b: S) => `Tap to add ${b}. Then tap the pairs.`,
    tapChips: (b: S) => `Tap to add ${b}.`,
    pairs: (n: S) => `+1 and −1 together are 0. So ${n} pairs fall away.`,
    sameKind: (a: S, b: S, minus: boolean) =>
      `They are all ${minus ? "blue" : "yellow"}. Nothing falls away: ${a} and ${b} more.`,
    left_: (n: S, minus: boolean, t: S) =>
      `Now there are ${n} ${minus ? "blue" : "yellow"} ones left. So the answer is ${t}.`,
    yoursChips:
      "Are both yours the same colour? Then put them together. If not, take the pairs away.",
    tapLend: (n: S) => `Tap to add ${n} pairs of +1 and −1.`,
    lent: (n: S, minus: boolean, pairs: S) =>
      `We need ${n} ${minus ? "blue" : "yellow"} ones to take away. So add ${pairs} pairs. Each pair is 0.`,
    tapTake: (b: S) => `Tap to take ${b} away.`,
    took: (n: S, minus: boolean) => `Now the ${n} ${minus ? "blue" : "yellow"} ones can go.`,
    yoursTake:
      "Are there enough of that colour to take away? If not, first add pairs of +1 and −1. What is left?",
  },

  // ---------- Which decimal is bigger? ----------
  decimalOrder: {
    heads: ["U", "t", "h", "th"] as S[],
    tens: "T",
    names: ["units", "tenths", "hundredths", "thousandths"] as S[],
    one: ["unit", "tenth", "hundredth", "thousandth"] as S[],
    altTable: (a: S, b: S) => `${a} and ${b} under each other, with the commas in one line.`,
    altLine: (a: S, b: S) => `A number line from ${a} to ${b}, cut into ten steps.`,
    under: "Write the commas right under each other. Then tenths stand under tenths.",
    tapZero: "Tap to fill the open place.",
    zeros: (a: S, b: S) => `An empty place means 0. ${b} is just as much as ${a}.`,
    ask: "Read from the left. Which place is different first?",
    theSame: (d: S) => `There both have ${d}. Go one place to the right.`,
    earlier: "There is a place further left that is different. That one counts more.",
    firstOther: (place: S, big: S, small: S) => `The ${place}: ${big} is more than ${small}.`,
    enough: (one: S, next: S, big: S) =>
      `1 ${one} is worth 10 ${next}. So what comes after cannot catch up: ${big} is bigger.`,
    lastPlace: (big: S) => `All the places before it are the same. So ${big} is bigger.`,
    yours: "Put the commas under each other. Read from the left. Which place is different first?",
    zoom: (a: S, b: S, one: S) => `Another way: look from ${a} to ${b}. Every step is 1 ${one}.`,
    tapLine: "Tap to put both on the line.",
    steps_: (...two: [t: S, step: S, past: boolean][]) =>
      two.map(([t, k, past]) => `${t} is ${past ? "just past" : "at"} step ${k}.`).join(" "),
    right: (big: S) => `Further to the right is more. So ${big} is bigger.`,
    yoursLine:
      "Between which two numbers do yours lie? Cut that piece into ten and put both on it.",
  },

  // ---------- Fraction, decimal, percentage ----------
  hundredths: {
    altGrid: (d: S, each: S) =>
      `A block of 100 squares, cut into ${d} parts of ${each}. Steps done: {n}.`,
    altColoured: (h: S) => `A block of 100 squares with ${h} coloured.`,
    altColumns: (t: S, o: S) =>
      `A block of 100 squares. ${some(t, "column gets", "columns get")} coloured${o === "0" ? "" : `, and ${o} more squares`}.`,
    altGrow: (a: S) => `${a}, and next to it the same amount with 100 at the bottom.`,
    altShrink: (a: S) => `${a}, made simpler step by step.`,
    altCents: "One rand is 100 cents. The amount is written in cents below it.",
    percentMeans: "Per cent means: out of every 100. So we take a block of 100 squares.",
    hundredthMeans: "A block of 100 squares is the whole. So each small square is 1 hundredth.",
    askPart: (d: S) => `Share the 100 squares into ${d} equal parts. How many are in each part?`,
    takenAway: (d: S) => `That takes ${d} away. We share into ${d} equal parts.`,
    thatIsParts: "That is how many parts there are. How many squares does one part get?",
    tooMany: (d: S, n: S) => `${d} parts of ${n} are more than 100 squares.`,
    perPart: (sum: S, one: S) => `${sum}. Every part has ${one} squares.`,
    tapParts: (n: S) => (n === "1" ? "Tap to colour 1 part." : `Tap to colour ${n} parts.`),
    colour: (n: S, one: S, sum: S) => `${n} parts of ${one} squares: ${sum}.`,
    colourOne: (one: S) => `We need 1 part. That is ${one} squares.`,
    isPercent: (h: S, p: S) => `${h} of the 100 squares are coloured. That is ${p}.`,
    isDecimal: (h: S, d: S) => `${h} squares are ${h} hundredths. We write that as ${d}.`,
    isTenths: (h: S, t: S, d: S) =>
      `${h} hundredths are ${t} full columns: ${t} tenths. We write ${d}.`,
    yoursPercent:
      "Share 100 into as many parts as your bottom number. Then take as many as your top number.",
    yoursDecimal:
      "Share 100 squares into as many parts as your bottom number. How many hundredths do you take?",
    makeHundred: "Another way: make the bottom number 100. Then we can read the answer.",
    tapGrow: "Tap below. Then tap above.",
    grown: (below: S, above: S) =>
      `Below: ${below}. Above it must grow just as many times: ${above}.`,
    readPercent: (a: S, p: S) => `${a} means so many out of 100. So it is ${p}.`,
    readDecimal: (a: S, d: S) => `${a} means so many hundredths. So it is ${d}.`,
    yoursGrowPercent:
      "What must you multiply your bottom number by to get 100? Do the same above. Then read it as %.",
    yoursGrowDecimal:
      "What must you multiply your bottom number by to get 100? Do the same above. Then read the hundredths.",
    percentIs: (p: S, h: S) => `${p} means ${h} out of every 100. Here are 100 squares.`,
    decimalIs: (d: S, h: S) => `${d} is ${h} hundredths. Here they are: ${h} of the 100 squares.`,
    tenthsAre: (d: S, t: S, h: S) =>
      `${d} is ${t} tenths: ${t} columns of 10. That is ${h} of 100 squares.`,
    tapGroups: "Tap to draw equal groups.",
    groups: (g: S, d: S) => `Groups of ${g} fit exactly. The whole block is ${d} such groups.`,
    askPartOf: "Which part of the block is coloured?",
    againstWhite: "That compares coloured with white. The bottom number counts all the groups.",
    whiteOnes: "Those are the white groups. We want the coloured ones.",
    upsideDown: "That is upside down. All the groups together belong at the bottom.",
    partOf: (n: S, d: S, a: S) => `${n} of the ${d} groups are coloured. So it is ${a}.`,
    partOfOne: (d: S, a: S) => `1 of the ${d} groups is coloured. So it is ${a}.`,
    yoursFromPercent: "How many out of 100 is yours? Which equal groups fit into both numbers?",
    yoursFromDecimal: "How many hundredths is yours? Which equal groups fit into both numbers?",
    divide: (x: S, a: S) => `Another way: ${x} is ${a}. Now we make those numbers smaller.`,
    tapDivide: "Tap to divide.",
    divided: (by: S[]) =>
      `We divide above and below by ${by.length > 1 ? `the same number: by ${by.join(", then by ")}` : by[0]}. So it stays the same amount.`,
    nothingMore: (n: S, d: S, a: S) =>
      `No number bigger than 1 fits into both ${n} and ${d}. Done: ${a}.`,
    yoursDivide: "Write yours over 100. Which number fits into both? Divide until nothing fits.",
    startDecimal: (d: S, t: S, o: S) =>
      `${d} is ${some(t, "tenth", "tenths")} and ${some(o, "hundredth", "hundredths")} of a whole block.`,
    startTenths: (d: S, t: S) => `${d} is ${t} tenths of a whole block.`,
    tapColumns: "Tap to colour the columns, and then the squares.",
    tapOnlyColumns: "Tap to colour the columns.",
    columns: (t: S, o: S, sum: S) =>
      `${some(t, "column", "columns")} of 10 and ${some(o, "square", "squares")} more: ${sum}.`,
    columnsOnly: (t: S, h: S) => `${t} columns of 10 squares. That is ${h} squares.`,
    askPercent: "What percentage of the block is coloured?",
    askDecimal: "How do we write that as a decimal?",
    overWhole: "100% is the whole block. Only a part of ours is coloured.",
    onlySquares: (t: S) => `That is just ${t} squares. We have ${t} whole columns.`,
    countSquares: (h: S) => `Per cent counts the squares out of 100. We have ${h} of them.`,
    moreThanOne: (t: S) =>
      `That is ${some(t, "whole block", "whole blocks")} and more. We do not even have 1 whole block.`,
    noTenths: (t: S) =>
      `That says 0 tenths. But ${some(t, "whole column is", "whole columns are")} coloured.`,
    yoursToPercent: "How many hundredths does yours have? That is how many out of 100.",
    yoursToDecimal:
      "How many columns of 10 does yours have? They are the tenths, right after the comma.",
    money: "Another way: think of 1 rand. That is 100 cents.",
    tapCents: "Tap to change it to cents, and back.",
    centsOf: (h: S) => `That much of a rand is ${h} cents. Per cent counts cents out of 100.`,
    percentOfRand: (h: S) => `Of every 100 cents we take ${h}. That is ${h} cents.`,
    randWhole: (d: S, short: S) =>
      short
        ? `In rand it is ${d}. A 0 at the end changes nothing, so ${short}.`
        : `In rand it is ${d}. That is the decimal.`,
    yoursMoneyPercent: "Read yours as rand. How many cents out of 100 is it?",
    yoursMoneyDecimal: "Read yours as cents. How do you write that in rand, with a comma?",
  },

  // ---------- Squares, cubes and their roots ----------
  powers: {
    altRows: (n: S) => `Rows of ${n} squares, one under the other. Rows added: {n}.`,
    altGrow: (n: S) => `A square of squares that grows until each side is ${n}.`,
    altLayers: (n: S) => `A square that grows layer by layer until each side is ${n}.`,
    altCube: (n: S) => `Layers of ${n} by ${n} blocks on top of each other. Layers added: {n}.`,
    altTries: "Numbers that are tried one by one.",
    altWork: "The sum, one line at a time.",
    squareName: (n: S) =>
      `The small 2 says: use ${n} twice in a multiplication. It makes a square.`,
    askSmall: (n: S, small: S) => `Which sum does ${n}${small} mean?`,
    notDouble: (n: S, sum: S) => `That is ${n} added twice: only ${sum}, just two rows.`,
    notPlus: "The small 2 is not added. It tells how many times we use the number.",
    squareMeans: (sum: S) => `${sum}: as many rows as there are squares in a row.`,
    tapRows: "Tap to add the rows.",
    rows: (n: S, sum: S) => `${n} rows of ${n}: ${sum}.`,
    yoursSquare: "How many rows does yours have? And how many in each row? Multiply.",
    knownSquare: (sum: S) => `Another way: begin with a square you know: ${sum}.`,
    tapGrow: "Tap to make it one bigger.",
    grow: (n: S) => `A new column of ${n}, a new row of ${n}, and 1 in the corner.`,
    grown: (sum: S, n: S) => `${sum}. Now every side is ${n}.`,
    yoursGrow: "Which square just below yours do you know? Add its side twice, and 1 more.",
    rootBack: (nn: S) => `The sign √ asks back: which number times itself makes ${nn}?`,
    askRoot: (root: S) => `What does ${root} ask? The same number goes into each box.`,
    notHalf: "That is half of it. A square is a number times itself.",
    alreadySquare: (nn: S) => `${nn} is already the whole square. We look for its side.`,
    rootMeans: (nn: S) => `The side times itself must be ${nn}.`,
    tapTry: "Tap to try numbers.",
    tried: (low: S, lowSquare: S, n: S, nn: S) =>
      `With ${low} we get ${lowSquare}: too little. With ${n} we get exactly ${nn}.`,
    found: (root: S, n: S) => `So ${root} is ${n}.`,
    yoursRoot:
      "Guess a number and multiply it by itself. Too much or too little? Try the next one.",
    build: (nn: S) => `Another way: build a square until it has ${nn} small squares.`,
    tapLayer: "Tap to put a new edge round it.",
    built: (nn: S) => `Every edge makes the square one bigger. Stop at ${nn}.`,
    sideIs: (n: S, root: S) => `Count one side: ${n} squares. So ${root} is ${n}.`,
    yoursBuild:
      "Draw a square and make it bigger. How long is its side when it has enough squares?",
    cubeName: (n: S) =>
      `The small 3 says: use ${n} three times in a multiplication. It makes a cube.`,
    notTriple: (n: S, sum: S) => `That is ${n} added three times: only ${sum}.`,
    onlyLayer: "That is only one layer. A cube is also high.",
    cubeMeans: (sum: S) => `${sum}: long, wide and high.`,
    tapLayers: "Tap to add the layers.",
    layers: (n: S, nn: S, sum: S) => `One layer has ${nn} blocks. With ${n} layers: ${sum}.`,
    yoursCube: "How many blocks lie in one layer of yours? And how many layers are there?",
    twoSteps: (sum: S) => `Another way: do ${sum} step by step, not all at once.`,
    tapLines: "Tap to do it line by line.",
    inSteps: (nn: S, tens: S, ones: S) =>
      `First the square: ${nn}. Then break ${nn} into ${tens} and ${ones}.`,
    inStepsSmall: (nn: S, n: S) => `First the square: ${nn}. Then times ${n} once more.`,
    together: (sum: S, cube: S, all: S) => `Together: ${sum}. So ${cube} is ${all}.`,
    soIs: (cube: S, all: S) => `So ${cube} is ${all}.`,
    yoursTwoSteps:
      "First multiply two of them. Then multiply that answer once more. Break it up if it is big.",
    cubeRootBack: (n: S) =>
      `The sign ∛ asks back: which number makes ${n} when you use it three times?`,
    twoOnly: "That is a square: only long and wide. The small 3 asks for the height too.",
    notThird: "That is a third of it. A cube is a multiplication.",
    cubeRootMeans: (n: S) => `The same number, three times in a multiplication, must be ${n}.`,
    triedCubes: (n: S, all: S) => `We stop at ${n}, because that makes exactly ${all}.`,
    yoursCubeRoot:
      "Begin with a small number and use it three times. Too little? Try the next number.",
    test: (n: S, all: S) => `Another way: test a number by dividing. Let us test ${n} on ${all}.`,
    threeTimes: (n: S) => `We could divide by ${n} exactly three times, and we end at 1.`,
    yoursTest: "Guess a number. Divide yours by it three times. Do you end at 1? Then it is right.",
  },

  // ---------- A product of prime factors ----------
  primes: {
    altTree: (n: S) =>
      `A tree that splits ${n} into factors. Primes are in a yellow circle. Splits: {n}.`,
    altLadder: (n: S) => `${n} divided by primes, line by line.`,
    split: (n: S) =>
      `A prime number has only 1 and itself as factors. We split ${n} until only primes are left.`,
    tapSplit: "Tap to split a number into two factors.",
    first: (sum: S) => `${sum}. Any two factors will do to begin with.`,
    askDone: "Are we finished?",
    yes: "yes",
    no: "no",
    canSplit: (n: S) => `Look at ${n}. Other numbers than 1 and ${n} fit into it.`,
    cannot: "Look again: does anything but 1 and itself fit into these two?",
    notDone: (xs: S[]) =>
      `${xs.join(" and ")} ${xs.length > 1 ? "are" : "is"} not prime. So we split further.`,
    isDone: (a: S, b: S) => `${a} and ${b} are both prime. Nothing can be split further.`,
    allPrime: (ps: S[]) => `The yellow ones are all prime: ${ps.join(", ")}.`,
    product: (sum: S) =>
      `Check by multiplying: ${sum}. Every prime counts, even if it comes up again.`,
    yours: "Two checks: is every number in it prime? Multiply them. Do you get your number?",
    ladder: "Another way: keep dividing by the smallest prime that fits: 2, 3, 5, 7 ...",
    tapDivide: "Tap to divide.",
    divided: (p: S) =>
      `We begin with ${p}. When a prime no longer fits, try the next one. Stop at 1.`,
    collected: (sum: S) => `The numbers we divided by are the prime factors: ${sum}.`,
    yoursLadder:
      "Divide by 2 while it fits. Then try 3, 5, 7, 11 … Is the last number prime? Then stop.",
  },

  // ---------- Slide, flip or turn ----------
  moves: {
    prompt: "How did the blue shape get to the yellow place?",
    alt: "A blue shape like an L, and the same shape in yellow: where it went.",
    altPaper: "A piece of tracing paper with the blue shape on it, laid over the yellow shape.",
    three: "A shape can slide, turn or flip over. It keeps its size. So look which way it faces.",
    askSame: "Does the yellow one stand just like the blue one?",
    yes: "yes",
    no: "no",
    lookSame: "Look at the foot at the bottom. On both it points the same way.",
    lookOther: "Look at the foot at the bottom. It does not point the same way.",
    sameWay: "It faces the same way. So it did not turn and it did not flip.",
    otherWay: "It faces another way. So it did not just slide.",
    askHow: "How can the blue one get there?",
    turning: "by turning, like a wheel",
    flipping: "by flipping, like a page",
    notFlip: "If it had flipped, it would still stand upright. This one lies on its side.",
    notTurn:
      "If it had turned, it would not stand upright. This one does, but the foot points back.",
    byTurning: "It lies on its side now. So it turned.",
    byFlipping: "It is like a picture in a mirror: left has become right. So it flipped over.",
    tapMove: "Tap to let it move.",
    watch: {
      translation: (name: S) => `Every corner goes just as far, the same way: ${name}.`,
      rotation: (name: S) => `It goes round one point, the orange one: ${name}.`,
      reflection: (name: S) => `It goes over the dotted line, like a page: ${name}.`,
    },
    yours:
      "Same way round? It slid. Like a mirror? It flipped. Another way, but not like a mirror? It turned.",
    paper: "Another way: draw the blue shape on see-through paper. Move the paper.",
    tapPaper: "Tap to move the paper.",
    slid: "slide",
    turned: "slide and turn",
    flipped: "turn the paper over",
    fits: {
      translation: "It fits at once, without turning the paper.",
      rotation: "Only sliding does not fit. When we turn the paper, it fits.",
      reflection: "Sliding and turning do not fit. The paper must be turned over.",
    },
    so: (name: S) => `What we did with the paper is what the shape did: ${name}.`,
    yoursPaper: "Draw yours on thin paper. What must you do with the paper to make it fit?",
  },
};
export type HowTo5Messages = typeof howTo5En;
