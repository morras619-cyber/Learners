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

const count = (n: number, one: S, many: S) => `${n} ${n === 1 ? one : many}`;

export const howToEn = {
  anotherWay: "Show me another way",
  firstWay: "Back to the first way",

  /** Put numbers in order: count digits, then compare from the left. */
  order: {
    count: "Count the digits in each number. More digits means a bigger number.",
    shorter: (n: S, place: S) => `${n} has no ${place}. The other two do. So ${n} is the smallest.`,
    left: (digits: number) =>
      `The other two both have ${digits} digits. Start at the left. That digit is worth the most.`,
    tie: (place: S, d: S) => `${place}: ${d} and ${d}. The same. Go one place to the right.`,
    ask: (place: S, x: S, y: S, smaller: boolean) =>
      `${place}: ${x} and ${y}. Which digit is ${smaller ? "smaller" : "bigger"}?`,
    decide: (lowDigit: S, highDigit: S, place: S, n: S, smaller: boolean) =>
      smaller
        ? `${lowDigit} ${place} is less than ${highDigit} ${place}. So ${n} is smaller. You can stop here.`
        : `${highDigit} ${place} is more than ${lowDigit} ${place}. So ${n} is bigger. You can stop here.`,
    write: (up: boolean) => `Now write them down, ${up ? "smallest" : "biggest"} first.`,
    yours: "Now your numbers. Count the digits first. Same length? Start at the left.",
    line: "Think of a number line. Numbers get bigger as you go right.",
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
    yoursSay: "Now you. Count, and listen for your numbers.",
    bars: "Make a bar for each number. A bigger number has a longer bar.",
    shortest: (n: S) => `The bar for ${n} is the shortest. So ${n} is the smallest.`,
    longest: (n: S) => `The bar for ${n} is the longest. So ${n} is the biggest.`,
    yoursBars: "Now you. Draw a bar for each of your numbers.",
  },

  /** Just before, just after, between, more, less. */
  near: {
    after: "Just after means the next number you say.",
    runAfter: (run: S, n: S) => `Start a little before ${n}. Count: ${run}.`,
    isAfter: (n: S, a: S) => `What do you say next? ${a}. So ${a} is just after ${n}.`,
    yoursAfter: "Now you. Start a little before your number. What do you say next?",
    before: "Just before means the number you say right before it.",
    runBefore: (run: S, n: S) => `Count up to ${n} and stop: ${run}.`,
    isBefore: (n: S, a: S) => `What did you say right before ${n}? ${a}.`,
    yoursBefore: "Now you. Count up to your number. What did you say right before it?",
    between: "Between means in the middle of two numbers.",
    runBetween: (run: S) => `Start on the first number. Count: ${run}.`,
    isBetween: (a: S, n: S, b: S) =>
      `After ${a} you say ${n}. Then you say ${b}. So ${n} is between.`,
    yoursBetween: "Now you. Start on your first number. What do you say next?",
    more: (n: S) => `More means count on. Put your finger on ${n}.`,
    less: (n: S) => `Less means count back. Put your finger on ${n}.`,
    firstJump: (n: S, to: S) => `Do not count ${n}. The first jump lands on ${to}.`,
    jumps: (k: number, run: S) => `Make ${count(k, "jump", "jumps")}: ${run}.`,
    isMore: (k: S, n: S, a: S) => `So ${k} more than ${n} is ${a}.`,
    isLess: (k: S, n: S, a: S) => `So ${k} less than ${n} is ${a}.`,
    yoursJump: "Now you. Start on your number. Count the jumps, not the start.",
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
    yoursSticks: "Now you. Think of your number as tens and ones.",
    yoursFingers: "Now you. Use sticks or your fingers for your number.",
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
    so: (s: S) => `Where did you land? ${s}.`,
    yoursJump: "Now you. Count the jumps, not the number you start on.",
    split: (b: S, parts: S, add: boolean) =>
      `${b} is ${parts}. ${add ? "Add" : "Take away"} one part at a time.`,
    tensPart: (place: S, s: S) => `Do the ${place} first: ${s}.`,
    toRound: (k: S, round: S, s: S) => `Next, ${k} gets you to ${round}: ${s}.`,
    rest: (ones: S, k: S, left: S, s: S) => `${ones} is ${k} and ${left}. So ${left} to go: ${s}.`,
    yoursSplit: "Now you. Break up the second number. Do the biggest part first.",
    make: (n: S, t: number, o: number) => `Make ${n} with sticks: ${t} tens and ${o} ones.`,
    notEnough: (need: S, have: S) => `We must take away ${need} ones. There are only ${have}.`,
    open: (t: number, o: number, n: S) =>
      `Open one ten. It gives 10 ones. Now: ${count(t, "ten", "tens")} and ${o} ones. It is still ${n}.`,
    takeOnes: (s: S) => `Now there are enough ones: ${s}.`,
    takeTens: (s: S) => `Then the tens: ${s}.`,
    together: (parts: S, a: S) => `Put the parts together: ${parts} = ${a}.`,
    yoursOpen: "Now you. Start with the ones. Not enough? Open one ten.",
    apart: (x: S, y: S) => `Break up ${x} and ${y}. Write hundreds, tens and ones apart.`,
    openLine: (newTens: S, newOnes: S) =>
      `Take 10 from the tens. That leaves ${newTens}. Give it to the ones: now ${newOnes}.`,
    hundreds: (s: S) => `Last, the hundreds: ${s}.`,
    addOnes: (s: S) => `Start with the ones: ${s}.`,
    makeTen: (s: S) => `That is more than 9 ones. Swap 10 ones for one ten: ${s}.`,
    addTens: (s: S) => `Now the tens. Remember the new one: ${s}.`,
    yoursAdd: "Now you. Start with the ones. 10 or more? Make a new ten.",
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
    yoursSame: "Now you. Same bottom number? Count the pieces on top.",
    yoursWhole: "Yours has whole numbers too. Keep the wholes and the pieces apart.",
    different: (x: S, y: S, add: boolean) =>
      `${x} and ${y} are different sizes. We cannot ${add ? "add" : "subtract"} yet.`,
    cut: (piece: S, k: S, names: S) =>
      `Cut each ${piece} into ${k} equal pieces. Now the pieces are ${names}.`,
    sameAmount: (x: S, y: S) => `So ${x} is the same amount as ${y}. It is only cut smaller.`,
    addPieces: (x: S, y: S, t: S) => `Now the sizes match. ${x} and ${y} make ${t}.`,
    takePieces: (x: S, y: S, t: S) => `Now the sizes match. ${x} take away ${y} leaves ${t}.`,
    yoursCut: "Now you. Are the pieces the same size? If not, cut until they match.",
    lists: (p: S, ps: S, q: S, qs: S, d: S) =>
      `Count in ${p}s: ${ps}. Count in ${q}s: ${qs}. Both reach ${d}.`,
    times: (from: S, to: S, k: S) =>
      `${from} became ${to}. That is × ${k}. Do × ${k} on top too, so the amount stays the same.`,
    tops: (s: S, add: boolean) =>
      `The bottom numbers match now. ${add ? "Add" : "Subtract"} only the top numbers: ${s}.`,
    yoursLists: "Now you. Count in each bottom number. Stop when both reach the same number.",
    line: (d: S) => `Draw a line from 0 to 1. Make ${d} equal jumps on it.`,
    walk: (a: S) => `Go ${a} along.`,
    walkMore: (b: S, t: S) => `Go ${b} further. You land on ${t}.`,
    walkBack: (b: S, t: S) => `Go ${b} back. You land on ${t}.`,
    yoursLine: "Now you. How many equal jumps from 0 to 1? That is your bottom number.",
  },

  /** Story sums: see the story as a picture first. */
  story: {
    subKnow: (whole: S, part: S) => `We know two things: ${whole} at the start, and ${part} gone.`,
    subPicture: (whole: S, part: S) =>
      `The long bar is all ${whole}. The blue part is the ${part} gone.`,
    subWhy: (s: S) => `The ? is what is left. Whole take away the blue part: ${s}.`,
    subCheck: (s: S) => `Check: put it back. ${s}. That fits the story.`,
    addKnow: (a: S, b: S) => `We know two parts: ${a} at the start, and ${b} more.`,
    addPicture: (a: S, b: S) => `Blue is the ${a}. Orange is the ${b}. We want the whole bar.`,
    addWhy: (s: S) => `The two parts together make the whole: ${s}.`,
    addCheck: (t: S, a: S) => `Check: ${t} is more than ${a}. It must be, because more came.`,
    yoursBar: "Now your story. Draw a bar. Must you find the whole, or a part?",
    timesKnow: (a: S, b: S) => `We know two things: ${a} groups, and ${b} in each group.`,
    timesPicture: (b: S) => `Draw a row for each group. Put ${b} in every row.`,
    timesWhy: (b: S, a: S, s: S) => `Each row is the same. So count ${b}, ${a} times: ${s}.`,
    timesSign: (s: S) => `The short way to write that is ${s}.`,
    yoursTimes: "Now your story. How many groups? How many in each group?",
    shareKnow: (n: S, k: S) => `We know two things: ${n} to share, and ${k} children.`,
    shareRound: (k: S) => `Give each child 1. That round uses ${k}.`,
    shareAgain: (r: S, n: S) => `Go round again until all ${n} are gone. That is ${r} rounds.`,
    shareWhy: (r: S) => `Each round gives each child 1. So ${r} rounds means ${r} each.`,
    shareCheck: (s: S) => `Check: give them all back. ${s}.`,
    yoursShare: "Now your story. How many does one round use? How many rounds can you make?",
    yoursLeft: "Not enough for one more round? Stop. Those are left over.",
    upFrom: (part: S, whole: S) => `Start at the ${part} that is gone. How far is it to ${whole}?`,
    onFrom: (a: S, b: S) => `Start at ${a}. We must go ${b} further.`,
    jumpTo: (k: S, to: S) => `Jump ${k}. You land on ${to}.`,
    jumpsMake: (s: S) => `Put the jumps together: ${s}.`,
    landed: (n: S) => `You landed on ${n}. That is the whole.`,
    yoursLine: "Now your story. Draw a line and jump to a round number first.",
    groupJumps: (b: S, a: S) => `Each group is one jump of ${b}. Make ${a} jumps.`,
    shareJumps: (k: S, n: S) => `One round is a jump of ${k}. Jump until you reach ${n}.`,
    countJumps: (r: S) => `Count the jumps: ${r}. So each child gets ${r}.`,
    yoursJumps: "Now your story. How big is one jump?",
  },
};

export type HowToMessages = typeof howToEn;
