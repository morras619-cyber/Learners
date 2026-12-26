/**
 * DRAFT words for "Show me how" lessons that teach HOW (founder, 25 December 2026): five maths
 * question kinds, shown to the founder before anything more is rolled out. Not reviewed by a
 * teacher yet.
 *
 * Rules for these words: one short step at a time; say what to do, how, and why; no praise that
 * says nothing; never the child's own answer. Every number comes from code (src/practice/how-to/).
 * how-to-af.ts has exactly the same shape (TypeScript and how-to.test.ts check it).
 */
type S = string;
/** Who shares: the same word as in the story. */
type Who = { one: S; many: S };

const count = (n: number, one: S, many: S) => `${n} ${n === 1 ? one : many}`;

export const howToEn = {
  /** Grades 1 to 3 say "ones"; from Grade 4 the lessons say "units", like the rest of the app. */
  ones: "ones",
  onesLetter: "O",
  /** Places past millions (Grade 6 goes up to nine digits). */
  bigPlaces: ["ten millions", "hundred millions"],
  anotherWay: "Show me another way",
  firstWay: "Back to the first way",

  /** Put numbers in order: count digits, then compare from the left. */
  order: {
    count: "Count the digits in each number. More digits means a bigger number.",
    /** The first step: count, and the shortest one is found. */
    shorter: (n: S, place: S) =>
      `Count the digits. ${n} has no ${place}. The other two do. So ${n} is the smallest.`,
    /** Start at the left, and there they are the same. */
    left: (place: S, d: S) =>
      `Now the other two. The digit on the left is worth the most. ${place}: ${d} and ${d}. The same.`,
    tie: (place: S, d: S) => `${place}: ${d} and ${d}. The same. Go one place to the right.`,
    ask: (place: S, x: S, y: S, smaller: boolean) =>
      `${place}: ${x} and ${y}. Which digit is ${smaller ? "smaller" : "bigger"}?`,
    decide: (lowDigit: S, highDigit: S, place: S, n: S, smaller: boolean) =>
      smaller
        ? `${lowDigit} ${place} is less than ${highDigit} ${place}. So ${n} is smaller. You can stop here.`
        : `${highDigit} ${place} is more than ${lowDigit} ${place}. So ${n} is bigger. You can stop here.`,
    write: (up: boolean) => `Now write them down, ${up ? "smallest" : "biggest"} first.`,
    yoursFind: (up: boolean) => {
      const word = up ? "smallest" : "biggest";
      return `Now your numbers. Find the ${word} first. Then find the ${word} of the ones that are left.`;
    },
    lineBetween: (from: S, to: S) =>
      `Both longer numbers are between ${from} and ${to}. Draw that piece of the number line.`,
    walk: (from: S, digit: S, place: S, n: S) =>
      `Start at ${from}. Go ${digit} ${place} along, then a bit more. That is ${n}.`,
    walkOnes: (from: S, digit: S, n: S) => `Start at ${from}. Go ${digit} along. That is ${n}.`,
    further: (n: S) => `${n} is further to the right. So ${n} is bigger.`,
    farLeft: (n: S, from: S) => `${n} comes before ${from}. So ${n} is the smallest.`,
    yoursLine: (up: boolean) =>
      `Think of your numbers on a line. Which one is furthest to the ${up ? "left" : "right"}?`,
    // Up to 20: counting order, not digits.
    say: (a: S, b: S, c: S) => `Count from 0. Listen for ${a}, ${b} and ${c}.`,
    first: (n: S) => `You say ${n} first. So ${n} is the smallest.`,
    then: (n: S) => `Then you say ${n}.`,
    last: (n: S) => `You say ${n} last. So ${n} is the biggest.`,
    // The child's own numbers, after the second mistake.
    sayAll: "Count from 0. Listen for your numbers.",
    pairDigits: (a: S, x: number, b: S, y: number, up: boolean) =>
      `${a} has ${x} ${x === 1 ? "digit" : "digits"} and ${b} has ${y}. So ${a} is ${up ? "smaller" : "bigger"}.`,
    pairPlace: (place: S, x: S, y: S, a: S, first: boolean, up: boolean) =>
      `${first ? "Same number of digits. Start at the left." : "Start at the left. Go on until the digits are different."} ${place}: ${x} and ${y}. So ${a} is ${up ? "smaller" : "bigger"}.`,
    yoursSay: "Now you try. Count up to your numbers. The one you say last is the biggest.",
    bars: "Make a bar for each number. A bigger number has a longer bar.",
    shortest: (n: S) => `The bar for ${n} is the shortest. So ${n} is the smallest.`,
    longest: (n: S) => `The bar for ${n} is the longest. So ${n} is the biggest.`,
    yoursBars: "Now you try. Draw a bar for each of your numbers.",
  },

  /** Just before, just after, between, more, less. */
  near: {
    // Second way: a number line with a gap.
    gapBetween: (a: S, b: S) => `Look at the line. There is a gap between ${a} and ${b}.`,
    gapAfter: (n: S) => `Look at the line. The gap is just to the right of ${n}.`,
    gapBefore: (n: S) => `Look at the line. The gap is just to the left of ${n}.`,
    stepRight: (n: S, a: S) => `One step right is one more. One more than ${n} is ${a}.`,
    stepLeft: (n: S, a: S) => `One step left is one less. One less than ${n} is ${a}.`,
    stepCheck: (a: S, b: S) => `Check: one step right from ${a} is ${b}. It fits.`,
    checkBack: (a: S, n: S) => `Check: one step left from ${a} is ${n}. It fits.`,
    yoursGap: "Now you try. Draw a short line with your number and a gap. Which side is the gap?",
    yoursGapBetween: "Now you try. Draw a short line. Leave a gap between your two numbers.",
    after: "Just after means the next number you say.",
    runAfter: (run: S, n: S) => `Start a little before ${n}. Count: ${run}.`,
    isAfter: (n: S, a: S) => `What do you say next? ${a}. So ${a} is just after ${n}.`,
    yoursAfter: "Now you try. Count up to your number. What do you say right after it?",
    before: "Just before means one number back.",
    runBefore: (run: S, n: S) => `Count up to ${n} and stop: ${run}.`,
    isBefore: (n: S, a: S) => `What did you say right before ${n}? ${a}.`,
    yoursBefore: "Now you try. Count up to your number. What did you say right before it?",
    between: "Between means after the first number and before the second.",
    runBetween: (run: S) => `Start on the first number. Count: ${run}.`,
    isBetween: (a: S, n: S, b: S) =>
      `What do you say between ${a} and ${b}? ${n}. So ${n} is between.`,
    yoursBetween: "Now you try. Start on your first number. What do you say next?",
    more: (n: S) => `More means count on. Put your finger on ${n}.`,
    less: (n: S) => `Less means count back. Put your finger on ${n}.`,
    firstJump: (n: S, to: S) => `Do not count ${n}. The first jump lands on ${to}.`,
    jumps: (k: number, run: S) => `Make ${count(k, "jump", "jumps")}: ${run}.`,
    isMore: (k: S, n: S, a: S) => `So ${k} more than ${n} is ${a}.`,
    isLess: (k: S, n: S, a: S) => `So ${k} less than ${n} is ${a}.`,
    yoursJump: "Now you try. Start on your number. Count the jumps, not the start.",
    tensOnes: (t: number, o: number) =>
      t === 0
        ? count(o, "one", "ones")
        : o === 0
          ? count(t, "ten", "tens")
          : `${count(t, "ten", "tens")} and ${count(o, "one", "ones")}`,
    make: (n: S, parts: S) => `Make ${n} with sticks: ${parts}.`,
    addTens: (k: S, t: number) =>
      `${k} is ${count(t, "ten", "tens")}. Put ${t === 1 ? "it" : "them"} with the tens. The ones stay the same.`,
    takeTens: (k: S, t: number) =>
      `${k} is ${count(t, "ten", "tens")}. Take ${t === 1 ? "it" : "them"} from the tens. The ones stay the same.`,
    addOnes: (k: number) => `Put ${count(k, "more stick", "more sticks")} with the ones.`,
    newTen: "Now there are 10 loose sticks or more. Tie 10 together. That is a new ten.",
    openTen: "There are not enough loose sticks. Open one ten. It gives 10 ones.",
    takeOnes: (k: number) => `Take ${count(k, "loose stick", "loose sticks")} away.`,
    now: (parts: S, a: S) => `Count what you have now: ${parts}. That is ${a}.`,
    yoursSticks: "Now you try. Think of your number as tens and ones.",
    yoursFingers: "Now you try. Use sticks or your fingers for your number.",
    // From 100: which part changes, and counting in tens past a hundred.
    yoursParts: "Now you try. Think of your number as hundreds, tens and ones. Which part changes?",
    tensIn: (n: S, parts: S) => `Count all the tens in ${n}: ${parts}.`,
    tensChange: (add: boolean, t: number, parts: S) =>
      `${add ? "Add" : "Take away"} ${count(t, "ten", "tens")}. Now there ${parts.startsWith("1 ") ? "is" : "are"} ${parts}.`,
    tensAre: (a: S) => `10 tens make 1 hundred. So that is ${a}.`,
    yoursAllTens: "Now you try. Count all the tens in your number. Do not stop at 9 tens.",
    lineTens: (n: S) => `Start on ${n}. Each jump is 10.`,
    runTens: (k: S, t: number, run: S) =>
      `${k} is ${count(t, "ten", "tens")}, so make ${count(t, "jump", "jumps")}: ${run}.`,
  },

  /** Add and subtract. */
  sum: {
    bigFirst: (big: S) => `Start on the bigger number, ${big}. Then there is less to count.`,
    back: (n: S) => `Take away means go back. Start on ${n}.`,
    first: (n: S, to: S) => `Do not count ${n}. The first jump lands on ${to}.`,
    jumps: (k: number, run: S) => `Make ${count(k, "jump", "jumps")}: ${run}.`,
    so: (s: S) => `Look where you landed: ${s}.`,
    yoursJump: "Now you try. Count the jumps, not the number you start on.",
    split: (b: S, parts: S, add: boolean) =>
      `${b} is ${parts}. ${add ? "Add" : "Take away"} one part at a time.`,
    tensPart: (place: S, s: S) => `Do the ${place} first: ${s}.`,
    thenPart: (place: S, s: S) => `Then the ${place}: ${s}.`,
    firstBit: (ones: S, k: S, left: S, s: S) =>
      `${ones} is ${k} and ${left}. Jump ${k} first: ${s}.`,
    otherBit: (left: S, s: S) => `Now jump the other ${left}: ${s}.`,
    // The second number is the bigger one: 3 + 9.
    swap: (big: S, small: S) =>
      `${big} is bigger than ${small}. Start on ${big}. The answer stays the same.`,
    yoursSwap: "Now you try. Which number is bigger? Start there. Then count the jumps.",
    yoursSwapSplit:
      "Now you try. Which number is bigger? Start there. Then break up the other one.",
    // Numbers close together: 403 − 398.
    close: (y: S, x: S) =>
      `These numbers are close together. Start on ${y}. How far is it to ${x}?`,
    closeOnes: (k: number, run: S) =>
      `Count the jumps: ${run}. That is ${count(k, "jump", "jumps")}.`,
    closeSo: (d: S, s: S) => `The jumps make ${d}. So ${s}.`,
    yoursClose: "Now you try. Start on the smaller number. Jump up to the bigger one.",
    // The second number is only tens (or only hundreds).
    yoursOnly: (place: S, add: boolean) =>
      `Now you try. The second number is only ${place}. Jump ${add ? "on" : "back"} in ${place}.`,
    left: (d: S, s: S) => `Count what is left: ${d}. So ${s}.`,
    makeBoth: (x: S, y: S) =>
      `Make ${x} and ${y} with sticks. Keep tens with tens, and ones with ones.`,
    yoursSplit: "Now you try. Break up the second number. Do the biggest part first.",
    make: (n: S, t: number, o: number) =>
      `Make ${n} with sticks: ${count(t, "ten", "tens")} and ${count(o, "one", "ones")}.`,
    notEnough: (need: S, have: S) =>
      `We must take away ${need} ${need === "1" ? "one" : "ones"}. There ${have === "0" ? "are none" : have === "1" ? "is only 1" : `are only ${have}`}.`,
    opened: (t: number, o: number, n: S) =>
      `Open one ten. It gives 10 ones. Now there ${t === 1 ? "is" : "are"} ${count(t, "ten", "tens")} and ${o} ones. It is still ${n}.`,
    enoughOnes: (s: S) => `Start with the ones. There are enough: ${s}.`,
    noTens: "No tens to open. So open one hundred. It gives 10 tens.",
    openHundred: (need: S, have: S, now: S) =>
      `We must take away ${need}. There is only ${have}. Open one hundred. Now the tens make ${now}.`,
    yoursEnough: "Now you try. Start with the ones. Then the tens. Then the parts together.",
    yoursNoTens: "Now you try. Not enough ones, and no tens? Open one hundred first.",
    yoursBig:
      "Now you try. Start at the right. Not enough in one place? Open one from the place on its left. Is that a 0? Go one more place left.",
    yoursRound: "Now you try. Jump to a round number first. Then jump the rest.",
    takeOnes: (s: S) => `Now there are enough ones: ${s}.`,
    takeTens: (s: S) => `Then the tens: ${s}.`,
    together: (parts: S, a: S) => `Put the parts together: ${parts} = ${a}.`,
    yoursOpen: "Now you try. Start with the ones. Not enough? Open one ten.",
    apart: (x: S, y: S, hundreds: boolean) =>
      `Break up ${x} and ${y}. Write ${hundreds ? "hundreds, " : ""}tens and ones apart.`,
    /** Not enough ones, and a ten to open, in one step. */
    fewOpen: (need: S, have: S, newTens: S, newOnes: S) =>
      `We need ${need} ${need === "1" ? "one" : "ones"}. There ${have === "0" ? "are none" : have === "1" ? "is only 1" : `are only ${have}`}. Take 10 from the tens: ${newTens} left. Now there are ${newOnes} ones.`,
    openLine: (newTens: S, newOnes: S) =>
      `Take 10 from the tens. That leaves ${newTens}. Give the 10 to the ones. Now there are ${newOnes} ones.`,
    hundreds: (s: S) => `Last, the hundreds: ${s}.`,
    addOnes: (s: S) => `Start with the ones: ${s}.`,
    makeTen: (s: S) => `That is more than 9 ones. Swap 10 ones for one ten: ${s}.`,
    addTens: (s: S) => `Now the tens. Remember the new ten: ${s}.`,
    makeHundred: (s: S) => `That is 100 or more. Swap 10 tens for one hundred: ${s}.`,
    addBig:
      "Now you try. Start at the right. 10 or more in one place? Swap them for one in the place on the left.",
    yoursAdd: "Now you try. Start with the ones. 10 or more? Make a new ten.",
  },

  /** The column method, Grades 5 and 6: every column is one part of the number. */
  columns: {
    one: ["unit", "ten", "hundred", "thousand", "ten thousand"],
    splitWrite: (x: S, y: S) =>
      `Break up ${x} and ${y}. Write the parts in columns: units under units. Start with the units.`,
    /** "Tens: 3 + 8 + 1 = 12." */
    place: (place: S, sum: S) => `${place}: ${sum}.`,
    so: (s: S) => `So ${s}.`,
    put: (digit: S, places: S) => `Write ${digit} under the ${places}.`,
    carry: (digit: S, places: S, next: S, nexts: S) =>
      `10 ${places} make 1 ${next}. Write ${digit} here and 1 above the ${nexts}.`,
    open: (place: S, need: S, have: S, next: S, places: S, now: S) =>
      `${place}: ${have} is less than ${need}. Open 1 ${next}. It gives 10 ${places}. Now there are ${now}.`,
    /** Another one to open: short, because the child has just seen why. */
    openMore: (place: S, need: S, have: S, next: S, now: S, none: S | null) =>
      `${place}: ${have} is less than ${need}. ${none ? `No ${none}, so open 1 ${next}` : `Open 1 ${next} too`}. Now ${now}.`,
    openZero: (place: S, need: S, have: S, zeros: S, far: S, next: S, places: S, now: S) =>
      `${place}: ${have} is less than ${need}. There are no ${zeros}. Open 1 ${far}: 10 ${zeros}. Open 1 ${next}: 10 ${places}. Now there are ${now}.`,
    yours: "Now you try. Write your numbers in columns. Start with the units. Then go left.",
    yoursAdd:
      "Now you try. Write your numbers in columns. 10 or more in one? Swap 10 for 1 in the column on its left.",
    yoursOpen:
      "Now you try. Write your numbers in columns. Not enough? Open 1 from the column on its left. Is that a 0? Go one more left.",
  },

  /** Add and subtract fractions. */
  fraction: {
    sameSize: (names: S) =>
      `The bottom number tells you the size of the pieces. Both are ${names}.`,
    colour: (a: S) => `Colour ${a}.`,
    moreSame: (b: S) => `Now colour ${b} more. The pieces are the same size.`,
    takeSame: (b: S) => `Take ${b} away. The pieces are the same size.`,
    countPieces: (total: S) => `Count the coloured pieces: ${total}.`,
    keep: (names: S, d: S) => `The pieces are still ${names}. So the bottom number stays ${d}.`,
    yoursSame: (add: boolean) =>
      `Now you try. Same bottom number? ${add ? "Add" : "Subtract"} only the top numbers.`,
    yoursWhole: "Yours has whole numbers too. Do the pieces first. Then do the wholes.",
    different: (x: S, y: S, add: boolean) =>
      `${x} and ${y} are different sizes. We cannot ${add ? "add" : "subtract"} yet.`,
    cut: (piece: S, k: S, names: S) => `Cut each ${piece} into ${k} equal pieces: ${names}.`,
    sameAmount: (x: S, y: S) => `So ${x} is the same amount as ${y}, only cut smaller.`,
    addPieces: (x: S, y: S, t: S) => `Now the sizes match. ${x} and ${y} make ${t}.`,
    takePieces: (x: S, y: S, t: S) => `Now the sizes match. ${x} take away ${y} leaves ${t}.`,
    yoursCut: "Now you try. Are the pieces the same size? If not, cut until they match.",
    lists: (p: S, ps: S, q: S, qs: S, d: S) =>
      `Count in ${p}s: ${ps}. Count in ${q}s: ${qs}. Both reach ${d}.`,
    times: (from: S, to: S, k: S) =>
      `${from} × ${k} = ${to}. Each piece is cut into ${k}, so there are ${k} times as many. Do × ${k} on top too.`,
    tops: (s: S, add: boolean) =>
      `The bottom numbers match now. ${add ? "Add" : "Subtract"} only the top numbers: ${s}.`,
    yoursLists: "Now you try. Count in each bottom number. Stop when both reach the same number.",
    line: (d: S) => `Draw a line from 0 to 1. Make ${d} equal jumps on it.`,
    walk: (a: S) => `Go ${a} along.`,
    walkMore: (b: S, t: S) => `Go ${b} further. You land on ${t}.`,
    walkBack: (b: S, t: S) => `Go ${b} back. You land on ${t}.`,
    yoursLine: "Now you try. Your bottom number says how many equal jumps to make from 0 to 1.",
  },

  /** Fractions with whole numbers, when the pieces make a new whole or a whole must be opened. */
  wholes: {
    addWholes: (s: S) => `Keep the wholes and the pieces apart. Wholes first: ${s}.`,
    addPieces: (x: S, y: S, t: S) => `The pieces are the same size. ${x} and ${y} make ${t}.`,
    makeWhole: (whole: S, t: S, rest: S) =>
      `${whole} make 1 whole. So ${t} is 1 whole and ${rest}.`,
    newWhole: (s: S, a: S) => `Add the new whole: ${s}. With the pieces that is ${a}.`,
    answer: (a: S) => `Write it as ${a}.`,
    yoursMake: "Now you try. Add the pieces. Enough for a whole? Swap them for 1 whole.",
    line: (from: S, to: S, d: S) =>
      `Draw a line from ${from} to ${to}. Make ${d} equal jumps in every whole.`,
    start: (a: S) => `Start on ${a}.`,
    onWholes: (k: S, one: boolean, to: S) =>
      `Go ${k} ${one ? "whole" : "wholes"} further. You land on ${to}.`,
    backWholes: (k: S, one: boolean, to: S) =>
      `Go ${k} ${one ? "whole" : "wholes"} back. You land on ${to}.`,
    onPieces: (b: S, to: S) => `Go ${b} further. You land on ${to}.`,
    backPieces: (b: S, to: S) => `Go ${b} back. You land on ${to}.`,
    yoursApart: "Now you try. Do the wholes. Do the pieces. Then write them together.",
    yoursWalk:
      "Now you try. Draw a line. Start on your first number. Do the wholes, then the pieces.",
    past: (b: S, whole: S, to: S) => `Go ${b} further. You go past ${whole} and land on ${to}.`,
    yoursPast: "Now you try. Draw the line past the next whole. Count your pieces along it.",
    notEnough: (need: S, have: S, one: boolean) =>
      `We must take away ${need}. There ${one ? "is" : "are"} only ${have}.`,
    openWhole: (whole: S, now: S) => `Open 1 whole. It gives ${whole}. Now there are ${now}.`,
    takePieces: (x: S, y: S, t: S) => `Now there are enough. ${x} take away ${y} leaves ${t}.`,
    takeWholes: (s: S) => `Then the wholes: ${s}.`,
    yoursOpen: "Now you try. Not enough pieces? Open 1 whole first.",
    upFrom: (b: S, a: S) => `Start on the smaller number, ${b}. How far is it to ${a}?`,
    toWhole: (k: S, whole: S) => `Jump ${k}. You land on ${whole}.`,
    lastJump: (k: S, a: S) => `Jump ${k} more. You land on ${a}.`,
    jumpsMake: (s: S) => `Put the jumps together: ${s}.`,
    yoursUp: "Now you try. Start on the smaller number. Jump to the next whole first.",
  },

  /** What a picture shows, for a child who listens to the page. */
  picture: {
    lineFrom: (n: S) => `Number line. Start on ${n}.`,
    jumpTo: (ns: S) => `Jump to ${ns}.`,
    ruler: (a: S, b: S, marks: S) =>
      `Number line from ${a} to ${b}.${marks ? ` Marked: ${marks}.` : ""}`,
    gap: "a gap",
    table: (rows: S) => `Table. ${rows}.`,
    lookAt: (place: S) => `Look at the ${place}.`,
    marked: (ns: S) => `Marked: ${ns}.`,
    rows: (r: S, c: S) => `Rows: ${r}. Dots in each row: ${c}.`,
    groups: (g: S, size: S, left: S) => `Groups: ${g}. In each group: ${size}. Left over: ${left}.`,
    bar: (d: S, a: S, b: S) => `Bar with ${d} equal parts. Blue: ${a}. Orange: ${b}.`,
  },

  /** Story sums: see the story as a picture first. */
  story: {
    children: { one: "child", many: "children" },
    friends: { one: "friend", many: "friends" },
    subKnow: (whole: S, part: S) => `We know two things: ${whole} at the start, and ${part} gone.`,
    subPicture: (whole: S, part: S) =>
      `The long bar is all ${whole}. The blue part is the ${part} gone.`,
    subWhy: (s: S) =>
      `The other part is what is left. Take the blue part away from the whole: ${s}.`,
    subCheck: (s: S) => `Check: put it back. ${s}. That fits the story.`,
    addKnow: (a: S, b: S) => `We know two parts: ${a} at the start, and ${b} more.`,
    addPicture: (a: S, b: S) =>
      `The first part is ${a}. The second part is ${b}. We want the whole bar.`,
    addWhy: (s: S) => `The two parts together make the whole: ${s}.`,
    addCheck: (t: S, a: S) => `Check: ${t} is more than ${a}. It must be, because more came.`,
    yoursBar: "Now your story. Draw a bar. Must you find the whole, or a part?",
    timesKnow: (a: S, b: S) => `We know two things: ${a} groups, and ${b} in each group.`,
    timesPicture: (b: S) => `Draw a row for each group. Put ${b} in every row.`,
    timesWhy: (b: S, s: S) => `Each row is the same. Add ${b} for each row: ${s}.`,
    timesSign: (s: S) => `The short way to write that is ${s}.`,
    /** The example is small; the child's own story has numbers in the tens, hundreds or more. */
    yoursBig: (add: boolean) => `Now your story. ${add ? "Add" : "Take away"} place by place.`,
    yoursBigWhy: (add: boolean) =>
      `Now your story. The steps are the same. ${add ? "Add" : "Take away"} place by place.`,
    yoursTimes: "Now your story. How many groups? How many in each group?",
    shareKnow: (n: S, k: S, who: Who) => `We know two things: ${n} to share, and ${k} ${who.many}.`,
    shareRound: (k: S, who: Who) =>
      `Give each ${who.one} 1. That round uses ${k}. Each box is one round.`,
    shareAgain: (r: S, n: S) => `Go round again until all ${n} are gone. That is ${r} rounds.`,
    shareWhy: (r: S, who: Who, sum: S) =>
      sum ? `So each ${who.one} gets ${r}: ${sum}.` : `So each ${who.one} gets ${r}.`,
    // Something is left over.
    shareUntil: (r: S, left: S, one: boolean) =>
      `Go round again: ${r} rounds. Now ${left} ${one ? "is" : "are"} left. That is too few for one more round.`,
    shareLeft: (dealt: S, r: S, left: S, who: Who, one: boolean) =>
      `We gave out ${dealt}. So each ${who.one} gets ${r}. The ${left} left over ${one ? "stays" : "stay"} in the box.`,
    shareNear: (k: S, n: S) =>
      `One round is a jump of ${k}. How many jumps before you go past ${n}?`,
    shareStop: (at: S, n: S, left: S, one: boolean) =>
      `You are at ${at}. One more jump goes past ${n}. So ${left} ${one ? "is" : "are"} left over.`,
    shareCheck: (s: S) => `Check: give them all back. ${s}.`,
    yoursShare: "Now your story. Give everyone 1, again and again.",
    yoursLeft: "Now your story. Share in rounds. What is left over?",
    upFrom: (part: S, whole: S) => `Start at the ${part} that is gone. How far is it to ${whole}?`,
    onFrom: (a: S, b: S) => `Start at ${a}. We must go ${b} further.`,
    jumpTo: (k: S, to: S) => `Jump ${k}. You land on ${to}.`,
    /** The same jump again and again, after the first one. */
    jumpOn: (k: S, stops: S) => `Jump ${k} again each time: ${stops}.`,
    jumpsMake: (s: S) => `Put the jumps together: ${s}.`,
    /** Adding past a ten: 9 + 6 goes to 10 first. */
    otherJump: (all: S, first: S, rest: S, to: S) =>
      `${all} is ${first} and ${rest}. Jump the other ${rest}. You land on ${to}.`,
    oneJump: (k: S) => `The jump is ${k}.`,
    left: (n: S, one: boolean) => `So ${n} ${one ? "is" : "are"} left.`,
    landedAll: (n: S) => `You landed on ${n}. So there are ${n} altogether.`,
    // Money: pens that cost the same.
    penKnow: (a: S, b: S) => `We know two things: ${a} pens, and each pen costs ${b}.`,
    penPicture: (b: S) => `Draw a row for each pen. Put ${b} in every row, one for each rand.`,
    penJumps: (b: S, a: S) => `Each pen is one jump of ${b}. Make ${a} jumps.`,
    penLanded: (n: S) => `You landed on ${n}. So that is R${n} altogether.`,
    yoursPens: "Now your story. How many pens? How much does each pen cost?",
    moneyRound: (k: S) => `Give each friend R1. That round uses R${k}. Each box is one round.`,
    landed: (n: S) => `You landed on ${n}. That is the whole.`,
    yoursTen: "Now your story. Draw a line. Jump to the next ten first.",
    yoursFar: "Now your story. Draw a line. Where do you start? How far must you go?",
    yoursPast:
      "Now your story. How big is one jump? Will the next jump go past your number? Stop: the rest is left over.",
    groupJumps: (b: S, a: S) => `Each group is one jump of ${b}. Make ${a} jumps.`,
    shareJumps: (k: S, n: S) => `One round is a jump of ${k}. Jump until you reach ${n}.`,
    countJumps: (r: S, who: Who) => `Count the jumps: ${r}. So each ${who.one} gets ${r}.`,
    yoursJumps: "Now your story. How big is one jump?",
  },
};

export type HowToMessages = typeof howToEn;
