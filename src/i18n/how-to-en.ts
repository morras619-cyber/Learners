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
    shorter: (n: S) => `Count digits. ${n} has the fewest. It is the smallest.`,
    /** Start at the left, and there they are the same. */
    left: (place: S, d: S) => `Now the other two. ${place}: ${d} and ${d}. The same.`,
    tie: (place: S, d: S) => `${place}: ${d} and ${d}. The same. Go right.`,
    ask: (place: S, x: S, y: S, smaller: boolean) =>
      `${place}: ${x} and ${y}. Which digit is ${smaller ? "smaller" : "bigger"}?`,
    decide: (lowDigit: S, highDigit: S, place: S, n: S, smaller: boolean) =>
      `${smaller ? `${lowDigit} ${place} is less than ${highDigit}` : `${highDigit} ${place} is more than ${lowDigit}`}. So ${n} is ${smaller ? "smaller" : "bigger"}.`,
    write: (up: boolean) => `Now write them down, ${up ? "smallest" : "biggest"} first.`,
    yoursFind: (up: boolean) => {
      const word = up ? "smallest" : "biggest";
      return `Now you. Find the ${word}. Then the next ${word}.`;
    },
    lineBetween: (from: S, to: S) => `Two numbers lie between ${from} and ${to}. Draw that piece.`,
    walk: (from: S, digit: S, place: S, n: S) =>
      `From ${from}, go ${digit} ${place} and a bit: ${n}.`,
    walkOnes: (from: S, digit: S, n: S) => `Start at ${from}. Go ${digit} along. That is ${n}.`,
    further: (n: S) => `${n} is further to the right. So ${n} is bigger.`,
    farLeft: (n: S, from: S) => `${n} comes before ${from}. So ${n} is the smallest.`,
    yoursLine: (up: boolean) => `Now you. Draw a line. Which is furthest ${up ? "left" : "right"}?`,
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
    yoursSay: "Now you. Count up. The last one is the biggest.",
    bars: "Make a bar for each. Bigger means longer.",
    shortest: (n: S) => `${n} has the shortest bar. It is the smallest.`,
    longest: (n: S) => `${n} has the longest bar. It is the biggest.`,
    yoursBars: "Now you. Draw a bar for each number.",
  },

  /** Just before, just after, between, more, less. */
  near: {
    // Second way: a number line with a gap.
    gapBetween: (a: S, b: S) => `Look between ${a} and ${b}. There is a gap.`,
    gapAfter: (n: S) => `Look right of ${n}. There is the gap.`,
    gapBefore: (n: S) => `Look left of ${n}. There is the gap.`,
    stepRight: (n: S, a: S) => `One step right of ${n} is one more: ${a}.`,
    stepLeft: (n: S, a: S) => `One step left of ${n} is one less: ${a}.`,
    stepCheck: (a: S, b: S) => `Check: right of ${a} is ${b}. It fits.`,
    checkBack: (a: S, n: S) => `Check: left of ${a} is ${n}. It fits.`,
    yoursGap: "Now you. Draw a line. Where is your gap?",
    yoursGapBetween: "Now you. Draw a line. Put both numbers on it.",
    after: "Just after means the next number you say.",
    runAfter: (run: S, n: S) => `Start a little before ${n}. Count: ${run}.`,
    isAfter: (n: S, a: S) => `${a} comes next. So ${a} is just after ${n}.`,
    yoursAfter: "Now you. Count to your number. What comes next?",
    before: "Just before means one number back.",
    runBefore: (run: S, n: S) => `Count up to ${n} and stop: ${run}.`,
    isBefore: (n: S, a: S) => `What did you say right before ${n}? ${a}.`,
    yoursBefore: "Now you. Count to your number. What came before it?",
    between: "Between means after the first number and before the second.",
    runBetween: (run: S) => `Start on the first number. Count: ${run}.`,
    isBetween: (a: S, n: S, b: S) => `You say ${n}. So ${n} is between ${a} and ${b}.`,
    yoursBetween: "Now you. Start on your first number. What comes next?",
    more: (n: S) => `More means count on. Put your finger on ${n}.`,
    less: (n: S) => `Less means count back. Put your finger on ${n}.`,
    firstJump: (n: S, to: S) => `Do not count ${n}. The first jump lands on ${to}.`,
    jumps: (k: number, run: S) => `Make ${count(k, "jump", "jumps")}: ${run}.`,
    isMore: (k: S, n: S, a: S) => `So ${k} more than ${n} is ${a}.`,
    isLess: (k: S, n: S, a: S) => `So ${k} less than ${n} is ${a}.`,
    yoursJump: "Now you. Count the jumps, not the start.",
    tensOnes: (t: number, o: number) =>
      t === 0
        ? count(o, "one", "ones")
        : o === 0
          ? count(t, "ten", "tens")
          : `${count(t, "ten", "tens")} and ${count(o, "one", "ones")}`,
    make: (n: S, parts: S) => `Make ${n} with sticks: ${parts}.`,
    addTens: (k: S, t: number) => `${k} is ${count(t, "ten", "tens")}. The ones stay the same.`,
    takeTens: (k: S, t: number) => `${k} is ${count(t, "ten", "tens")}. The ones stay the same.`,
    addOnes: (k: number) => `Put ${count(k, "more stick", "more sticks")} with the ones.`,
    newTen: "10 loose sticks or more? Tie 10 together.",
    openTen: "Too few loose sticks. Open one ten.",
    takeOnes: (k: number) => `Take ${count(k, "loose stick", "loose sticks")} away.`,
    now: (parts: S, a: S) => `${parts}. That makes ${a}.`,
    yoursSticks: "Now you. How many tens? How many ones?",
    yoursFingers: "Now you. Show your number with sticks or fingers.",
    // From 100: which part changes, and counting in tens past a hundred.
    yoursParts: "Now you. Break up your number. Which part changes?",
    tensIn: (n: S, parts: S) => `Break up ${n}: ${parts}.`,
    tensChange: (add: boolean, t: number, parts: S) =>
      `${add ? "Add" : "Take away"} ${count(t, "ten", "tens")}. Now: ${parts}.`,
    tensAre: (a: S) => `10 tens make 1 hundred. So that is ${a}.`,
    yoursAllTens: "Now you. Count all your tens, also past 9.",
    lineTens: (n: S) => `Start on ${n}. Each jump is 10.`,
    runTens: (k: S, t: number, run: S) =>
      `${k} is ${count(t, "ten", "tens")}. Make ${count(t, "jump", "jumps")}: ${run}.`,
  },

  /** Add and subtract. */
  sum: {
    bigFirst: (big: S) => `Start on the bigger number: ${big}. Then you count less.`,
    back: (n: S) => `Take away means go back. Start on ${n}.`,
    first: (n: S, to: S) => `Do not count ${n}. The first jump lands on ${to}.`,
    jumps: (k: number, run: S) => `Make ${count(k, "jump", "jumps")}: ${run}.`,
    so: (s: S) => `You landed here: ${s}.`,
    yoursJump: "Now you. Count the jumps, not the start.",
    split: (b: S, parts: S, add: boolean) =>
      `${b} is ${parts}. ${add ? "Add" : "Take away"} one part at a time.`,
    tensPart: (place: S, s: S) => `Do the ${place} first: ${s}.`,
    thenPart: (place: S, s: S) => `Then the ${place}: ${s}.`,
    firstBit: (ones: S, k: S, left: S, s: S) =>
      `${ones} is ${k} and ${left}. Jump ${k} first: ${s}.`,
    otherBit: (left: S, s: S) => `Jump the other ${left}: ${s}.`,
    // The second number is the bigger one: 3 + 9.
    swap: (big: S) => `${big} is bigger. Start there. The answer stays the same.`,
    yoursSwap: "Now you. Start on the bigger number. Then jump.",
    yoursSwapSplit: "Start on the bigger one. Break up the other.",
    // Numbers close together: 403 − 398.
    close: (y: S, x: S) => `Start on ${y}. It is close. How far to ${x}?`,
    closeOnes: (k: number, run: S) =>
      `Count the jumps: ${run}. That is ${count(k, "jump", "jumps")}.`,
    closeSo: (d: S, s: S) => `The jumps make ${d}. So ${s}.`,
    yoursClose: "Now you. Start on the smaller number. Jump up.",
    // The second number is only tens (or only hundreds).
    yoursOnly: (place: S, add: boolean) => `Now you. Jump ${add ? "on" : "back"} in ${place} only.`,
    left: (d: S, s: S) => `That leaves ${d}: ${s}.`,
    makeBoth: (x: S, y: S) => `Make ${x} and ${y} with sticks. Keep tens with tens.`,
    yoursSplit: "Now you. Break up the second number. Biggest part first.",
    make: (n: S, t: number, o: number) =>
      `Make ${n} with sticks: ${count(t, "ten", "tens")} and ${count(o, "one", "ones")}.`,
    notEnough: (need: S, have: S) =>
      `We must take away ${need} ${need === "1" ? "one" : "ones"}. There ${have === "0" ? "are none" : have === "1" ? "is only 1" : `are only ${have}`}.`,
    opened: (t: number, o: number) => `Open one ten: now ${count(t, "ten", "tens")} and ${o} ones.`,
    enoughOnes: (s: S) => `Start with the ones. There are enough: ${s}.`,
    noTens: "Too few ones, and no tens. Open one hundred.",
    openHundred: (need: S, have: S, now: S) =>
      `Only ${have}. We need ${need}. Open 1 hundred: ${now}.`,
    yoursEnough: "Now you. First the ones, then the tens.",
    yoursNoTens: "Now you. No tens to open? Open one hundred first.",
    yoursBig: "Now you. Too few? Open a ten or hundred.",
    yoursRound: "Now you. Jump to a round number first.",
    takeOnes: (s: S) => `Now there are enough ones: ${s}.`,
    takeTens: (s: S) => `Then the tens: ${s}.`,
    together: (parts: S, a: S) => `Put the parts together: ${parts} = ${a}.`,
    yoursOpen: "Now you. Ones first. Too few? Open one ten.",
    apart: (x: S, y: S, hundreds: boolean) =>
      `Break up ${x} and ${y} into ${hundreds ? "hundreds, " : ""}tens and ones.`,
    /** Not enough ones, and a ten to open, in one step. */
    fewOpen: (need: S, have: S, newTens: S, newOnes: S) =>
      `Too few ones. Open one ten: now ${newOnes} ones.`,
    openLine: (newTens: S, newOnes: S) => `Open one ten. Now there are ${newOnes} ones.`,
    hundreds: (s: S) => `Last, the hundreds: ${s}.`,
    addOnes: (s: S) => `Start with the ones: ${s}.`,
    makeTen: (s: S) => `10 ones or more. Make one ten: ${s}.`,
    addTens: (s: S) => `Now the tens. Remember the new ten: ${s}.`,
    makeHundred: (s: S) => `10 tens or more. Make one hundred: ${s}.`,
    addBig: "Now you. 10 or more? Make a ten or hundred.",
    yoursAdd: "Now you. Ones first. 10 or more? Make a ten.",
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
    yours: "Now you. Write your numbers in columns. Start with the units. Then go left.",
    yoursAdd:
      "Now you. Write your numbers in columns. 10 or more in one? Swap 10 for 1 in the column on its left.",
    yoursOpen:
      "Now you. Write your numbers in columns. Not enough? Open 1 from the column on its left. Is that a 0? Go one more left.",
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
      `Now you. Same bottom number? ${add ? "Add" : "Subtract"} only the top numbers.`,
    yoursWhole: "Yours has whole numbers too. Do the pieces first. Then do the wholes.",
    different: (x: S, y: S, add: boolean) =>
      `${x} and ${y} are different sizes. We cannot ${add ? "add" : "subtract"} yet.`,
    cut: (piece: S, k: S, names: S) => `Cut each ${piece} into ${k} equal pieces: ${names}.`,
    sameAmount: (x: S, y: S) => `So ${x} is the same amount as ${y}, only cut smaller.`,
    addPieces: (x: S, y: S, t: S) => `Now the sizes match. ${x} and ${y} make ${t}.`,
    takePieces: (x: S, y: S, t: S) => `Now the sizes match. ${x} take away ${y} leaves ${t}.`,
    yoursCut: "Now you. Are the pieces the same size? If not, cut until they match.",
    lists: (p: S, ps: S, q: S, qs: S, d: S) =>
      `Count in ${p}s: ${ps}. Count in ${q}s: ${qs}. Both reach ${d}.`,
    times: (from: S, to: S, k: S) =>
      `${from} × ${k} = ${to}. Each piece is cut into ${k}, so there are ${k} times as many. Do × ${k} on top too.`,
    tops: (s: S, add: boolean) =>
      `The bottom numbers match now. ${add ? "Add" : "Subtract"} only the top numbers: ${s}.`,
    yoursLists: "Now you. Count in each bottom number. Stop when both reach the same number.",
    line: (d: S) => `Draw a line from 0 to 1. Make ${d} equal jumps on it.`,
    walk: (a: S) => `Go ${a} along.`,
    walkMore: (b: S, t: S) => `Go ${b} further. You land on ${t}.`,
    walkBack: (b: S, t: S) => `Go ${b} back. You land on ${t}.`,
    yoursLine: "Now you. Your bottom number says how many equal jumps to make from 0 to 1.",
  },

  /** Fractions with whole numbers, when the pieces make a new whole or a whole must be opened. */
  wholes: {
    addWholes: (s: S) => `Keep the wholes and the pieces apart. Wholes first: ${s}.`,
    addPieces: (x: S, y: S, t: S) => `The pieces are the same size. ${x} and ${y} make ${t}.`,
    makeWhole: (whole: S, t: S, rest: S) =>
      `${whole} make 1 whole. So ${t} is 1 whole and ${rest}.`,
    newWhole: (s: S, a: S) => `Add the new whole: ${s}. With the pieces that is ${a}.`,
    answer: (a: S) => `Write it as ${a}.`,
    yoursMake: "Now you. Add the pieces. Enough for a whole? Swap them for 1 whole.",
    line: (from: S, to: S, d: S) =>
      `Draw a line from ${from} to ${to}. Make ${d} equal jumps in every whole.`,
    start: (a: S) => `Start on ${a}.`,
    onWholes: (k: S, one: boolean, to: S) =>
      `Go ${k} ${one ? "whole" : "wholes"} further. You land on ${to}.`,
    backWholes: (k: S, one: boolean, to: S) =>
      `Go ${k} ${one ? "whole" : "wholes"} back. You land on ${to}.`,
    onPieces: (b: S, to: S) => `Go ${b} further. You land on ${to}.`,
    backPieces: (b: S, to: S) => `Go ${b} back. You land on ${to}.`,
    yoursApart: "Now you. Do the wholes. Do the pieces. Then write them together.",
    yoursWalk: "Now you. Draw a line. Start on your first number. Do the wholes, then the pieces.",
    past: (b: S, whole: S, to: S) => `Go ${b} further. You go past ${whole} and land on ${to}.`,
    yoursPast: "Now you. Draw the line past the next whole. Count your pieces along it.",
    notEnough: (need: S, have: S, one: boolean) =>
      `We must take away ${need}. There ${one ? "is" : "are"} only ${have}.`,
    openWhole: (whole: S, now: S) => `Open 1 whole. It gives ${whole}. Now there are ${now}.`,
    takePieces: (x: S, y: S, t: S) => `Now there are enough. ${x} take away ${y} leaves ${t}.`,
    takeWholes: (s: S) => `Then the wholes: ${s}.`,
    yoursOpen: "Now you. Not enough pieces? Open 1 whole first.",
    upFrom: (b: S, a: S) => `Start on the smaller number, ${b}. How far is it to ${a}?`,
    toWhole: (k: S, whole: S) => `Jump ${k}. You land on ${whole}.`,
    lastJump: (k: S, a: S) => `Jump ${k} more. You land on ${a}.`,
    jumpsMake: (s: S) => `Put the jumps together: ${s}.`,
    yoursUp: "Now you. Start on the smaller number. Jump to the next whole first.",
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
    subKnow: (whole: S, part: S) => `We know: ${whole} at the start, and ${part} gone.`,
    subPicture: (whole: S, part: S) => `The whole bar is ${whole}. The blue ${part} is gone.`,
    subWhy: (s: S) => `Take the blue part away from the whole: ${s}.`,
    subCheck: (s: S) => `Check: put it back. ${s}. That fits the story.`,
    addKnow: (a: S, b: S) => `We know two parts: ${a}, and ${b} more.`,
    addPicture: (a: S, b: S) => `The parts are ${a} and ${b}. Find the whole bar.`,
    addWhy: (s: S) => `The two parts together make the whole: ${s}.`,
    addCheck: (t: S, a: S) => `Check: ${t} is more than ${a}, because more came.`,
    yoursBar: "Your story: do you want the whole or a part?",
    timesKnow: (a: S, b: S) => `We know: ${a} groups, and ${b} in each group.`,
    timesPicture: (b: S) => `Draw a row for each group. Each row gets ${b}.`,
    timesWhy: (b: S, s: S) => `Every row is ${b}. Add them: ${s}.`,
    timesSign: (s: S) => `The short way to write that is ${s}.`,
    /** The example is small; the child's own story has numbers in the tens, hundreds or more. */
    yoursBig: (add: boolean) => `Your story: ${add ? "add" : "take away"} place by place.`,
    yoursTimes: "Your story: how many groups? How many in each?",
    shareKnow: (n: S, k: S, who: Who) => `We know: ${n} to share, and ${k} ${who.many}.`,
    shareRound: (k: S, who: Who) => `Give each ${who.one} 1. That round uses ${k}.`,
    shareAgain: (r: S, n: S) => `Go on until all ${n} are gone: ${r} rounds.`,
    shareWhy: (r: S, who: Who) => `${r} rounds of 1. So each ${who.one} gets ${r}.`,
    // Something is left over.
    shareUntil: (r: S, left: S, one: boolean) =>
      `After ${r} rounds, ${left} ${one ? "is" : "are"} left. That is too few.`,
    shareLeft: (dealt: S, r: S, left: S, who: Who, one: boolean) =>
      `Each ${who.one} gets ${r}. ${left} ${one ? "stays" : "stay"} in the box.`,
    shareNear: (k: S, n: S) => `Each jump is ${k}. How many fit into ${n}?`,
    shareStop: (at: S, n: S, left: S, one: boolean) =>
      `Another jump goes past ${n}. So ${left} ${one ? "is" : "are"} left over.`,
    shareCheck: (s: S, left: boolean) =>
      left ? `Check: also add what is left over. ${s}.` : `Check: give them all back. ${s}.`,
    yoursShare: "Your story: give everyone 1. How many rounds?",
    yoursLeft: "Your story: give everyone 1 until there are too few.",
    upFrom: (part: S, whole: S) => `${part} is gone. How far is it to ${whole}?`,
    onFrom: (a: S, b: S) => `Start at ${a}. We must go ${b} further.`,
    jumpTo: (k: S, to: S) => `Jump ${k}. You land on ${to}.`,
    /** The same jump again and again, after the first one. */
    jumpOn: (k: S, stops: S) => `Jump ${k} again each time: ${stops}.`,
    jumpsMake: (s: S) => `Put the jumps together: ${s}.`,
    /** Adding past a ten: 9 + 6 goes to 10 first. */
    otherJump: (all: S, first: S, rest: S, to: S) =>
      `${all} is ${first} and ${rest}. Jump ${rest} more to ${to}.`,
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
    yoursTen: "Your story: jump to the next ten first.",
    yoursFar: "Your story: where do you start? How far?",
    yoursPast: "How big is your jump? Do not jump too far.",
    groupJumps: (b: S, a: S) => `Each group is one jump of ${b}. Make ${a} jumps.`,
    shareJumps: (k: S, n: S) => `One round is a jump of ${k}. Jump to ${n}.`,
    countJumps: (r: S, who: Who) => `Count the jumps: ${r}. So each ${who.one} gets ${r}.`,
    yoursJumps: "Now your story. How big is one jump?",
  },
};

export type HowToMessages = typeof howToEn;
