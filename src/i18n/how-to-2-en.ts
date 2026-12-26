/**
 * DRAFT words for more "Show me how" lessons (founder directive of 26 December 2026). Not
 * reviewed by a teacher yet. Same rules as how-to-en.ts: one short step, say what, how and why,
 * the reason before the move, never the child's own answer, every number from code
 * (src/practice/how-to/). how-to-2-af.ts has exactly the same shape.
 */
type S = string;
export type MeasureKind = "length" | "mass" | "capacity";
const count = (n: number, one: S, many: S) => `${n} ${n === 1 ? one : many}`;

export const howTo2En = {
  /** Which number is more: matching, counting, tens and ones, or place by place. */
  compare: {
    prompt: (a: S, b: S) => `Compare ${a} and ${b}.`,
    match: (a: S, b: S) => `Make a row of ${a} and a row of ${b}. Match them one to one.`,
    left: (hi: S, extra: S) =>
      `Look at the row of ${hi}. It has ${extra} with no partner. So ${hi} is more.`,
    yoursMatch:
      "Now your numbers. Make two rows and match. Nothing left over? Then they are equal.",
    countUp: (a: S, b: S) => `Count from 0. Which number do you say last: ${a} or ${b}?`,
    later: (lo: S, hi: S) => `You say ${lo} first. Then you must go on to get to ${hi}.`,
    why: (hi: S) => `Every number is one more than the number before it. So ${hi} is more.`,
    yoursCount:
      "Now your numbers. Count up. Which one do you say last? The same number? Then they are equal.",
    sameTens: (t: number) => `Both have ${count(t, "ten", "tens")}. So look at the ones.`,
    onesDecide: (a: number, b: number, hi: S) =>
      `${count(a, "one", "ones")} is more than ${count(b, "one", "ones")}. So ${hi} is more.`,
    noTens: (lo: S, hi: S) =>
      `${lo} is only loose ones. They are too few to make a ten. So ${hi} is more.`,
    tensDecide: (a: number, b: number, hi: S) =>
      `Look at the tens first. ${a} tens is more than ${count(b, "ten", "tens")}. So ${hi} is more.`,
    moreOnes: (lo: S, o: number) =>
      `${lo} has more ones. But ${count(o, "one", "ones")} is less than one ten.`,
    yoursTens:
      "Now your numbers. Compare the tens, then the ones. All the same? Then they are equal.",
    line: (from: S, to: S) =>
      `Both numbers are between ${from} and ${to}. Draw that piece of the number line.`,
    place: (lo: S, hi: S) =>
      `Numbers get bigger to the right. ${hi} is to the right of ${lo}. So ${hi} is bigger.`,
    yoursLine:
      "Now your numbers. Which one is further to the right? The same place? Then they are equal.",
    digits: (a: S, x: number, b: S, y: number) =>
      `Count the digits. ${a} has ${x} and ${b} has ${y}.`,
    extraPlace: (hi: S, lo: S, place: S) =>
      `Look at the ${place}. ${lo} has none, because it is too small. So ${hi} is bigger.`,
    sameDigits: (d: number) =>
      `Both have ${d} digits. Start at the left. That digit is worth the most.`,
    tie: (place: S, d: S) => `${place}: ${d} and ${d}. The same. Go one place to the right.`,
    decide: (place: S, x: S, y: S, hi: S) =>
      `${place}: ${x} and ${y}. Now they are different. So ${hi} is bigger.`,
    stop: "You can stop here. The places after this one are worth too little to change it.",
    yoursDigits:
      "Now your numbers. Which number has more digits? The same? Then start at the left.",
    signs: (hi: S, lo: S) =>
      `The open side of the sign faces the bigger number: ${hi}\u00a0>\u00a0${lo} and ${lo}\u00a0<\u00a0${hi}.`,
    words: (hi: S, more: S, lo: S, less: S) => `${hi} is ${more} ${lo}. ${lo} is ${less} ${hi}.`,
  },

  /** What number goes in the box? */
  box: {
    whole: (c: S) => `The whole is ${c}. Draw ${c} blocks.`,
    known: (a: S) => `You know one part. Colour ${a} of the blocks.`,
    knownLeft: (a: S) => `You know what is left. Colour ${a} of the blocks.`,
    rest: (x: S) => `The white blocks are the part we look for. Count them: ${x}.`,
    check: (sum: S) => `Check. Put it in the box: ${sum}. It fits.`,
    yoursBlocks: "Now you try. Draw blocks for the whole. Colour the part you know.",
    swap: (a: S, c: S) => `The two parts may swap places. So think: ${a} + □ = ${c}.`,
    from: (a: S, c: S) => `Start on ${a}. How far is it to ${c}?`,
    jumps: (k: number, run: S) => `Make small jumps: ${run}. That is ${count(k, "jump", "jumps")}.`,
    jump: (k: S, to: S) => `Jump ${k}. You are on ${to}.`,
    toTen: (k: S, to: S) => `Go to the next full ten first. Jump ${k}. You are on ${to}.`,
    together: (sum: S) => `Put the jumps together: ${sum}.`,
    /** Several jumps in one step: "80 more is 100. 70 more is 170." */
    more: (hops: { k: S; to: S }[]) => hops.map((x) => `${x.k} more is ${x.to}.`).join(" "),
    oneJump: (k: S) => `The jump is ${k}. So ${k} goes in the box.`,
    yoursJump: "Now you try. Start on the part you know. How far is it to the whole?",
    partWhole: (c: S, a: S) => `${c} is the whole. ${a} is one part. The ? is the other part.`,
    takeKnown: (s: S) => `Take away the part you know. Then only the other part is left: ${s}.`,
    yoursBar: "Now you try. Draw the whole. Which part do you know?",
    someGone: (c: S, a: S) => `There were ${c}. Some went away. ${a} are left.`,
    gone: (s: S) => `The ? is what went away. Take the ones that are left out of the whole: ${s}.`,
    yoursGone: "Now you try. How many were there? How many are left? The rest went away.",
    upAgain: (a: S, c: S) => `${a} are left. How far is it from ${a} back up to ${c}?`,
    startLost: (b: S, a: S) => `We do not know the start. ${b} went away and ${a} are left.`,
    putBack: (s: S) => `Put them together again. Then you have the start: ${s}.`,
    yoursBack: "Now you try. What went away? What is left? Put them together again.",
    wentBack: (b: S, a: S) => `Going back ${b} took us to ${a}. So go ${b} forward from ${a}.`,
    landed: (c: S) => `You are on ${c}. That is where we started.`,
    yoursForward: "Now you try. Start on the number after the = sign. Go forward again.",
    groups: (c: S, u: S) => `${c} is made of groups of ${u}. We must find how many groups.`,
    swapTimes: (u: S, c: S) => `${u} × □ gives the same as □ × ${u}. How many ${u}s make ${c}?`,
    countIn: (u: S, run: S, c: S) => `Count in ${u}s. Stop at ${c}: ${run}.`,
    groupsAre: (k: S, sum: S) => `Count the jumps: ${k}. So ${sum}.`,
    undo: (x: S, y: S) => `× and ÷ undo each other. ${x}, so ${y}.`,
    inverse: (x: S, y: S) => `× and ÷ are inverse operations. ${x}, so ${y}.`,
    yoursCountIn: "Now you try. Count in the number you know. Stop at the total.",
    rows: (u: S, c: S) => `Draw rows of ${u}. Stop when there are ${c} dots.`,
    rowsAre: (k: S) => `Each row is one group. Count the rows: ${k}.`,
    yoursRows: "Now you try. Draw rows of the number you know. How many rows do you need?",
    half: (u: S, ten: S, five: S) => `10 × ${u} = ${ten}. 5 groups is half of that: ${five}.`,
    oneOff: (more: boolean, c: S, sum: S) =>
      `We need ${c}. That is one group ${more ? "more" : "less"}: ${sum}.`,
    soGroups: (k: S, sum: S) => `So there are ${k} groups: ${sum}.`,
    yoursHalf: "Now you try. Work out 10 groups first. Then take half.",
    tryTen: (a: S, ten: S, c: S) =>
      `Try 10 first: ${a} × 10 = ${ten}. We need ${c}, so the box is more than 10.`,
    leftOver: (s: S) => `How much do we still need? ${s}.`,
    restFits: (a: S, r: S, ar: S, x: S) =>
      `${a} × ${r} = ${ar}. So 10 groups and ${r} groups: that is ${x}.`,
    yoursTen:
      "Now you try. Start with 10 groups of the number you know. How much do you still need?",
    double: (a: S) => `One group is ${a}. Double it again and again, and keep a table.`,
    findGroups: (c: S, k: S, made: S, more: S, rest: number) =>
      `We need ${c}. ${k} groups make ${made}. ${more} more is ${count(rest, "group", "groups")}.`,
    findTotal: (all: S, k: S, rest: number, s: S) =>
      `${all} groups is ${k} groups and ${count(rest, "group", "groups")}: ${s}.`,
    addGroups: (s: S) => `So the box is ${s}.`,
    yoursDouble: "Now you try. Start with one group. Double until you are close.",
    groupsRow: "Groups",
    totalRow: "Total",
    shared: (b: S, a: S) => `Something was shared into ${b} groups. Each group got ${a}.`,
    backTimes: (s: S) => `Put all the groups together. Then you have the start: ${s}.`,
    yoursShared: "Now you try. How many groups? How many in each? Put them together again.",
    breakGroups: (b: S, r: S, sums: S) => `${b} groups is 10 groups and ${r} groups: ${sums}.`,
    jumpGroups: (a: S, b: S) => `Each group is a jump of ${a}. Make ${b} jumps from 0.`,
  },

  /** Times tables: equal groups, and an array that is turned. k groups, u in each, c in all. */
  times: {
    means: (k: S, u: S) => `${k} × ${u} means ${k} groups of ${u}. Here are ${k} empty boxes.`,
    fill: (k: S, u: S) => `Every box gets ${u}. Now there are ${k} equal groups.`,
    count: (u: S, run: S) => `Count in ${u}s, one number for each box: ${run}.`,
    last: (k: S, u: S, c: S) => `You counted ${c} dots. So ${k} groups of ${u} make ${c}.`,
    yoursGroups: "Now you try. How many groups? How many in each? Then count the groups.",
    putRows: (k: S, u: S) => `Here are ${k} rows of ${u}. Each row is one group.`,
    turn: (u: S, k: S) => `Turn the dots. Now you see ${u} rows of ${k}.`,
    countOther: (k: S, run: S) => `No dot was added or lost. Count in ${k}s: ${run}.`,
    sameBoth: (k: S, u: S, c: S) => `${k} × ${u} and ${u} × ${k} both make ${c}.`,
    yoursTurn: "Now you try. Turn it round in your head. Which way is easier to count?",
    asks: (c: S, u: S) => `${c} ÷ ${u} asks: how many groups of ${u} are in ${c}?`,
    makeGroups: (u: S) => `Make groups of ${u} until no dots are loose.`,
    howMany: (k: S, u: S) => `Count the groups: there are ${k}. Each one has ${u}.`,
    soDivide: (k: S, u: S, c: S) => `${k} groups of ${u} make ${c}. So ${c} ÷ ${u} = ${k}.`,
    yoursDivide: "Now you try. Look at the number after ÷. How many groups of it can you make?",
    inRows: (c: S, u: S) => `Here are ${c} dots in rows of ${u}.`,
    turnShare: (u: S) => `Turn the dots. Now there are ${u} equal rows. How many are in one row?`,
    inOneRow: (k: S, u: S, c: S) => `There are ${k} in every row: ${u} × ${k} = ${c}.`,
    undo: (k: S, u: S, c: S) =>
      `× and ÷ undo each other. ${u} × ${k} = ${c}, so ${c} ÷ ${u} = ${k}.`,
    inverse: (k: S, u: S, c: S) =>
      `× and ÷ are inverse operations. ${u} × ${k} = ${c}, so ${c} ÷ ${u} = ${k}.`,
    yoursUndo:
      "Now you try. Think of ×. How many groups of the second number make the first number?",
  },

  /** A number broken up by place value. */
  apart: {
    /** "3 hundreds, 4 tens and 2 ones"; a place with nothing is left out. */
    parts: (h: number, t: number, o: number) =>
      [
        h > 0 ? count(h, "hundred", "hundreds") : "",
        t > 0 ? count(t, "ten", "tens") : "",
        o > 0 ? count(o, "one", "ones") : "",
      ]
        .filter((x) => x !== "")
        .join(", ")
        .replace(/, ([^,]*)$/, " and $1"),
    make: (n: S, parts: S) => `Make ${n} with sticks: ${parts}.`,
    tens: (t: number, v: S) => `Look only at the bundles. ${t} tens make ${v}.`,
    oneTen: "Look only at the bundle. It is 1 ten. How many sticks are in it?",
    ones: (o: S) => `Look only at the loose sticks. There are ${o}.`,
    both: (s: S) => `Put them together again: ${s}.`,
    stands: (d: S, n: S, v: S) => `So the ${d} in ${n} is worth ${v}, not ${d}.`,
    standsOnes: (d: S, place: S) =>
      `The ${d} is in the place of the ${place}. There it is worth just ${d}.`,
    yoursSticks:
      "Now your number. How many tens? How many ones? Which part is missing? The tens part ends in 0.",
    madeOf: (n: S) => `What is ${n} made of?`,
    teen: (o: number) => `1 ten and ${count(o, "one", "ones")}`,
    teenSo: (n: S, parts: S) => `Put them together again. ${n} is ${parts}.`,
    yoursTeen: "Now your number. Which part is missing: the ten or the ones? A ten ends in 0.",
    stars: (n: S) => `Draw ${n} stars. Put 5 in every row.`,
    fullRows: (o: S) => `The first two rows are 1 ten. Count the stars after them: ${o}.`,
    yoursStars: "Now draw your number in rows of 5. Where does the ten end?",
    startTens: (t: S, n: S) => `You can see one part: ${t}. How far is it to ${n}?`,
    takeOnes: (o: S, n: S) => `You can see one part: ${o}. Take ${o} away from ${n}.`,
    jumped: (k: number, s: S) => `That is ${count(k, "jump", "jumps")}. So ${s}.`,
    yoursPart: "Now you try. Which part can you see? The other part is missing.",
    table: (n: S) => `Write ${n} in a table. Every digit has its own place.`,
    sayDigits: (parts: S) => `Say each digit with its place: ${parts}.`,
    missing: (place: S) => `Now look at the parts. The part for the ${place} is missing.`,
    value: (d: S, place: S, v: S) =>
      `The table says ${d} ${place}. Write ${d}, then a 0 for every place after it: ${v}.`,
    valueOnes: (d: S, place: S, v: S) => `The table says ${d} ${place}. That is worth just ${v}.`,
    checkAll: (s: S) => `Check. Add all the parts: ${s}.`,
    yoursTable:
      "Now your number. Which digit has no part? Write it. Then write a 0 for every place after it.",
    cards: "Put the parts you can see on top of each other, like number cards.",
    soFar: (sum: S, place: S) => `They make ${sum}. There is still a 0 for the ${place}.`,
    need: (n: S, v: S) => `But we want ${n}. So the card ${v} must still go on.`,
    yoursCards: "Now you try. Put the parts you can see together. Which card is missing?",
    and: "and",
  },

  /** Number names. */
  name: {
    read: (w: S) => `Read the word and say it: ${w}.`,
    putOut: (w: S) => `Count, and draw one star for every number. Stop when you say ${w}.`,
    countThem: (n: S, w: S) => `How many stars are there? ${n}. That is how we write ${w}.`,
    yoursWord: "Now your word. Count until you say it. Use your fingers.",
    point: (w: S) => `Point at the numbers and count. Stop when you say ${w}.`,
    pointed: (n: S) => `Your finger is on ${n}. That is how we write it.`,
    yoursPoint: "Now your word. Point and count. Where does your finger stop?",
    countOut: "Count the stars out loud. What is the last word you say?",
    last: (w: S, n: S) => `The last word tells you how many: ${w}. So that is the word for ${n}.`,
    yoursCount: "Now your number. Count that many fingers. What is the last word you say?",
    letter: (n: S, w: S, a: S) => `Say ${n} slowly: ${w}. The word starts with ${a}.`,
    ending: (w: S, z: S) =>
      `Another word may start the same way. So look at the end too: ${w} ends with ${z}.`,
    yoursLetter: "Now your number. Say it slowly. How does the word start?",
    teenFrom: (w: S, d: S) => `Hear two parts. The word ${w} comes from ${d} and ten.`,
    teenMake: (o: number) => `So make 1 ten and ${count(o, "one", "ones")}.`,
    teenWrite: (n: S) => `Write the ten first, then the ones: ${n}.`,
    teenEnd: "Listen to the end. Teen means one ten. Ty means more tens, as in sixty.",
    yoursTeen: "Now your word. Does it end in teen? What do you hear before it?",
    yoursSpecial: "Your number has its own special name. Start at ten and count on.",
    teenSay: (d: S, w: S) => `Say the ones first: ${d}. Then teen for the ten: ${w}.`,
    /** The end of thirteen to nineteen. */
    teen: "teen",
    teenChanges: (d: S, w: S) =>
      `Say the ones first. ${d.charAt(0).toUpperCase()}${d.slice(1)} changes a little: ${w}.`,
    yoursTeenSay: "Now your number. Say the ones first. Then say teen for the ten.",
    onFromTen: "Start at ten. Put up one finger for each number you count on.",
    onTo: (o: number, w: S, n: S) =>
      `After ${count(o, "finger", "fingers")} you say ${w}. That is ${n}.`,
    yoursOn: "Now you try. Start at ten and count on, with your fingers.",
    split: (t: S, o: S) => `Hear two parts in the word: ${t} and ${o}.`,
    onlyTens: (t: S) => `The word ${t} ends in ty. Ty means tens.`,
    worth: (t: S, k: number, o: S, r: number) => `${t} is ${k} tens and ${o} is ${r} ones.`,
    worthTens: (t: S, k: number) => `${t} is ${k} tens and no ones.`,
    write: (n: S) => `Write the tens first, then the ones: ${n}.`,
    writeZero: (n: S) => `Write the tens. There are no ones, so write a 0: ${n}.`,
    notThis: (x: S, k: S, r: S) => `Do not turn it around. ${x} is ${k} tens and ${r} ones.`,
    noZeroLost: (k: S, w: S) => `Without the 0 you see only ${k}. That is not ${w}.`,
    yoursSplit: "Now your word. Which part tells you the tens? Write that first.",
    see: (n: S, parts: S) => `Make ${n} with sticks: ${parts}.`,
    say: (k: number, t: S, r: number, o: S) => `We call ${k} tens ${t}, and ${r} ones ${o}.`,
    sayTens: (k: number, t: S) => `We call ${k} tens ${t}.`,
    join: (w: S) => `Say the tens first, then the ones: ${w}.`,
    readBack: (k: number) => `Check. Say the word again. Do you hear ${k} tens?`,
    yoursSay: "Now your number. How many tens? How many ones? Say the tens first.",
    tensUp: (t: S, run: S) => `Count in tens until you say ${t}: ${run}.`,
    onesUp: (w: S, run: S) => `Now count on in ones until you say ${w}: ${run}.`,
    stopTens: (n: S) => `Stop there. There are no ones to count: ${n}.`,
    yoursTensUp: "Now you try. Count in tens first. Then count on in ones.",
    hundred: (h: S, v: S) => `Look for the word hundred. The first part, ${h}, is ${v}.`,
    rest: (w: S, v: S) => `Now read the rest: ${w}. That is ${v}.`,
    noRest: "Nothing comes after it. So there are no tens and no ones.",
    stack: (parts: S, n: S) => `Put ${parts} on top of each other, like number cards: ${n}.`,
    noTensWord: (n: S) => `No word tells you the tens. So there is a 0 for the tens: ${n}.`,
    noOnesWord: (n: S) => `No word tells you the ones. So there is a 0 for the ones: ${n}.`,
    allThere: (n: S) => `The 0s keep the hundreds in their place: ${n}.`,
    yoursHundred: "Now your word. Find the word hundred. What does the first part say?",
    boxes: "Draw three boxes: hundreds, tens and ones. Every box must get a digit.",
    box: (place: S, w: S, d: S) => `${place}: the word says ${w}. Write ${d}.`,
    boxNone: (place: S) => `${place}: the word says nothing. Write 0.`,
    yoursBox: "Now you try. Draw three boxes. Fill the box for the hundreds first.",
    hundredSay: (d: S, h: S) => `The ${d} is in the place of the hundreds. Say ${h}.`,
    restSay: (v: S, w: S) => `Now the rest together: ${v}. Say ${w}.`,
    restNone: "The tens and the ones are 0. So you say nothing more.",
    all: (w: S) => `Put it together: ${w}.`,
    yoursHundredSay: "Now your number. Say the hundreds first. Then say the rest.",
    sticks: (parts: S) => `See it as sticks: ${parts}.`,
    bigBundles: (h: S) => `The big bundles have a hundred sticks each. Say ${h}.`,
    smallRest: (w: S) => `Now look at the tens and the ones. Say ${w}.`,
    noSmall: "There are no small bundles and no loose sticks. Say nothing more.",
    yoursPicture: "Now your number. How many hundreds are there? Say them first.",
  },

  /** Clocks, and how long something takes. */
  clock: {
    prompt: "What time does this clock show?",
    longTop: "Look at the long hand. It is at 12. A new hour starts.",
    shortAt: (h: S) => `Now the short hand. It is right on ${h}.`,
    soTime: (t: S) => `So it is ${t}.`,
    soHalf: (t: S) => `We name the hour that is past. So it is ${t}.`,
    longHalf: "Look at the long hand. It is at 6. That is half of the way round.",
    shortHalf: (h: S, next: S) => `The short hand is past ${h}, and halfway to ${next}.`,
    longQuarter: "Look at the long hand. It is at 3. That is a quarter of the way round.",
    shortPast: (h: S, next: S) => `The short hand is just past ${h}. It is not yet near ${next}.`,
    longTo: "Look at the long hand. It is at 9. A quarter of the way is still to go.",
    shortNear: (h: S, next: S) => `The short hand has passed ${h}. It is nearly at ${next}.`,
    yours: "Now your clock. Where is the long hand? Then look at the short hand.",
    bar: "Think of one hour as a bar with 4 equal parts. Each part is a quarter.",
    barFull: "The long hand is back at 12. The bar is full. A new hour starts.",
    barHalf: "The long hand went from 12 to 6. It filled 2 parts. That is half.",
    barQuarter: "The long hand went from 12 to 3. It filled 1 part. That is a quarter.",
    barTo: "The long hand went from 12 to 9. It must still fill 1 part, a quarter.",
    yoursBar: "Now your clock. How much of the bar did the long hand fill?",
    hourFirst: (h: S, next: S) =>
      `Short hand first. It is past ${h}, but not at ${next}. So the hour is ${h}.`,
    rightOn: (at: S, mark: S) => `Here the long hand is right on ${at}. That is ${mark} minutes.`,
    hourLate: (h: S, next: S) =>
      `Short hand first. It is past ${h} and on its way to ${next}. So the hour is still ${h}.`,
    fives: (run: S) => `Now the long red hand. Count in 5s from 12: ${run}.`,
    small: (run: S) => `Then count the small marks. Each one is 1 minute: ${run}.`,
    write: (t: S) => `Write the hour first, then the minutes: ${t}.`,
    yoursFives: "Now your clock. Which hour did the short hand pass last?",
    landmarks: "Know four places: 12 is 0, 3 is 15, 6 is 30 and 9 is 45 minutes.",
    near: (at: S, mark: S) => `Here the long hand is close to ${at}. That is ${mark} minutes.`,
    nearHour: "Here the long hand is close to 12. All the way round is 60 minutes.",
    on: (run: S) => `The hand is past it. Count on: ${run}.`,
    back: (run: S) => `The hand is not there yet. Count back: ${run}.`,
    yoursLandmark: "Now your clock. Which place is the long hand close to: 12, 3, 6 or 9?",

    // From one time to another, on a clock face (Grades 2 and 3).
    start: (t: S) => `The party starts at ${t}. Look at the two hands.`,
    round: (t: S) => `The long hand goes all the way round. Count 1. Now it is ${t}.`,
    again: (k: S, t: S) => `All the way round again. Count ${k}. Now it is ${t}.`,
    halfMore: (t: S) => `Now only half of the way round. It is ${t}. Stop.`,
    total: (rounds: number, half: boolean, length: S) =>
      `Every full round is one hour. We made ${count(rounds, "full round", "full rounds")}${half ? " and a half round" : ""}: ${length}.`,
    yoursRounds: "Now your party. Start the clock at your time. Count the full rounds.",
    line: "Draw a line with the hours, all the same distance apart. Mark the start and the end.",
    startMark: "start",
    endMark: "end",
    toHour: (h: S) => `From the start to ${h} is half of a space.`,
    spaces: (k: number) => `Count the full spaces: ${k}. Each one is an hour.`,
    halfSpace: "Then there is half of a space more.",
    twoHalves: "The two halves together make one more hour.",
    soLong: (length: S) => `So the party is ${length} long.`,
    yoursLine: "Now your party. Draw the line. Mark the start and the end.",
  },

  /** Stories about length, mass and capacity. */
  measure: {
    twoParts: (a: S, b: S) => `We know two amounts: ${a} and ${b}. Draw a bar for each.`,
    join: {
      length: "We lay them end to end. That makes one long piece. So we add.",
      mass: "We put both on one scale. The scale carries them together. So we add.",
      capacity: "We pour both into one jug. The water gets higher. So we add.",
    } as Record<MeasureKind, S>,
    byPlace: (sums: S) => `Add a part at a time: ${sums}.`,
    addIt: (sum: S) => `Add them: ${sum}.`,
    takeIt: (sum: S) => `Take it away: ${sum}.`,
    joinParts: (sum: S) => `Now put the parts together: ${sum}.`,
    sameUnit: (u: S, ans: S) => `Both amounts are in ${u}. So the answer is in ${u} too: ${ans}.`,
    yoursJoin: "Now your story. Draw it. Do two amounts come together, or does a part go away?",
    scale: {
      length: (a: S) => `Think of a tape measure. Start at ${a}.`,
      mass: (a: S) => `Think of the numbers on a scale. Start at ${a}.`,
      capacity: (a: S) => `Think of the marks on a measuring jug. Start at ${a}.`,
    } as Record<MeasureKind, (a: S) => S>,
    bigger: (a: S) => `Start with the bigger amount, ${a}. The total stays the same.`,
    moveOn: (b: S, parts?: S) => `We must go ${b} further.${parts ? ` That is ${parts}.` : ""}`,
    moveOnes: (b: S) => `We must go ${b} further. That is not far, so go one at a time.`,
    landed: (ans: S) => `You stop at ${ans}. That is the whole amount.`,
    yoursScale: "Now your story. Where do you start on the scale? Which way do you go?",
    whole: (t: S, p: S) => `The long bar is all of it: ${t}. The part that goes is ${p}.`,
    leftOver: "The ? is what is left. So take the part away from the whole.",
    takeParts: (sums: S) => `Take away a part at a time: ${sums}.`,
    checkBack: (ans: S, sum: S) => `So ${ans} is left. Check by putting it back: ${sum}.`,
    putBack: (sum: S) => `Check by putting it back: ${sum}.`,
    moveBack: (b: S) => `We must go ${b} back. Go one at a time.`,
    upTo: (p: S, t: S) => `${p} is gone. How far is it from there to ${t}? That is what is left.`,
    jumpsMake: (sum: S, ans: S) => `Put the jumps together: ${sum}. So ${ans} is left.`,
    each: (k: S, e: S) => `There are ${k}, and each one is ${e}. Put them in a row.`,
    row: (run: S) => `Add one at a time: ${run}.`,
    timesSo: (sum: S, ans: S) =>
      `The same amount again and again is ×: ${sum}. So it is ${ans} altogether.`,
    yoursEach: "Now your story. How many are there? How much is each one?",
    eachRow: (k: S, e: S) => `Draw one row for each: ${k} rows of ${e}.`,
    splitRows: (k1: S, k2: S, sums: S) =>
      `Look at ${k1} rows and ${k2} rows, one after the other: ${sums}.`,
    yoursSplit: "Now your story. Draw a row for each. Which rows can you work out first?",
    breakUp: (e: S, parts: S) => `Break ${e} into easy parts: ${parts}.`,
    timesPart: (sums: S) => `Each part is there every time. So multiply both parts: ${sums}.`,
    addUp: (sum: S, ans: S) => `Add the parts: ${sum}. So it is ${ans} altogether.`,
    yoursBreak: "Now your story. Break up the amount of one. Start with the biggest part.",
    equalParts: (n: S, k: S) => `Draw ${n} as a bar. Cut it into ${k} equal parts.`,
    oneEach: (k: S, u: S) => `Give each part 1 ${u}. That uses ${k} ${u} every time.`,
    countTo: (k: S, n: S, run: S) => `So count in ${k}s until you reach ${n}: ${run}.`,
    turns: (r: S, ans: S) => `You counted ${r} times. So each part is ${ans}.`,
    tenEach: (ten: S, left: S) => `Give each part 10. That uses ${ten}. So ${left} is left.`,
    moreEach: (r: S, sum: S) => `Now give each part ${r} more: ${sum}. Nothing is left.`,
    eachGets: (sum: S, ans: S) => `Each part has ${sum}. So each part is ${ans}.`,
    checkTimes: (sum: S) => `Check. Put all the parts together: ${sum}.`,
    yoursEqual: "Now your story. How many equal parts? Give every part the same.",
    dotRows: (n: S, k: S) => `Draw ${n} dots in ${k} equal rows. Each row is one part.`,
    dotsEach: (r: S, ans: S) => `Count one row: ${r}. So each part is ${ans}.`,
    yoursRows: "Now your story. Draw one row for each part. Give each row one at a time.",
    halve: (n: S, h: S) => `Make 2 equal parts first. Half of ${n} is ${h}.`,
    halveAgain: (n: S, h: S, k: S) =>
      `Halve each part. Half of ${n} is ${h}. Now there are ${k} parts.`,
    soEach: (ans: S) => `So each part is ${ans}.`,
    yoursHalve: "Now your story. Can you halve it? If not, give each part 10 first.",
  },

  /** Number patterns: what comes next, or what is missing in the middle. */
  pattern: {
    look: (a: S, b: S) =>
      `How do the numbers change? Look at two next to each other: ${a} and ${b}.`,
    more: (up: boolean, a: S, b: S, d: S) => `From ${a} to ${b} is ${d} ${up ? "more" : "less"}.`,
    same: (up: boolean, pairs: S, d: S) =>
      `Test it on the others: ${pairs}. Always ${d} ${up ? "more" : "less"}.`,
    next: (up: boolean, sum: S) =>
      `The pattern goes on. So ${up ? "add" : "take away"} once more: ${sum}.`,
    yours: "Now you try. How do you get from one number to the next? Test it on every pair.",
    all: (a: S, b: S) => `Write all the numbers from ${a} to ${b}. The pattern numbers light up.`,
    skip: (k: number) =>
      `${k === 1 ? "1 number is" : `${k} numbers are`} left out between them every time.`,
    goOn: (left: S, x: S) => `Leave out ${left} again. Then you are on ${x}.`,
    yoursAll: "Now you try. Write all the numbers in a row. How many are left out each time?",
    under: "Write the numbers under each other in a table.",
    onlyPlace: (place: S, run: S) => `Only the ${place} change: ${run}. The rest stays the same.`,
    placeNext: (place: S, d: S, x: S) => `So the next one has ${d} ${place}. That is ${x}.`,
    yoursUnder: "Now you try. Write your numbers under each other. Which place changes?",
    allJumps: (a: S, run: S) => `Count all the jumps together, from ${a}: ${run}.`,
    fromStart: (up: boolean, d: S, sum: S) =>
      `So the number we want is ${d} ${up ? "more" : "less"} than the first one: ${sum}.`,
    yoursStart: "Now you try. How big is one jump? How many jumps from the first number?",
    notAdd: (a: S, b: S, c: S, x: S, y: S) =>
      `From ${a} to ${b} is ${x} more. From ${b} to ${c} is ${y} more. Not the same, so try ×.`,
    times: (sums: S, r: S) => `${sums}. Every number is ${r} times the one before it.`,
    timesNext: (sum: S) => `So multiply once more: ${sum}.`,
    yoursTimes: "Now you try. Is it the same number more each time? If not, try ×.",
    divide: (sums: S) => `Divide a number by the one before it: ${sums}.`,
    fits: (r: S) => `It is ${r} every time. So each number is ${r} times as big.`,
    yoursDivide: "Now you try. Divide a number by the one before it. Is it always the same?",
    grows: (a: S, b: S, c: S, d: S, run: S) =>
      `From ${a} to ${b}, to ${c}, to ${d}: the jumps are ${run}. They grow.`,
    growsNext: (d: S) => `Every jump is 1 bigger than the one before it. So the next jump is ${d}.`,
    growsSum: (sum: S) => `Make that jump: ${sum}.`,
    yoursGrows: "Now you try. Write down the jumps. What will the next jump be?",
    under2: "Write the jumps in a row under the numbers. Then look only at that row.",
    row2: (run: S, d: S) => `The row says ${run}. That goes up by 1. So ${d} comes next.`,

    // A gap in the middle.
    pair: (a: S, b: S) => `Find two numbers next to each other with no box between: ${a} and ${b}.`,
    into: (a: S, sum: S) => `Go from ${a}, just before the box, in the same way: ${sum}.`,
    checkAfter: (sum: S) => `Check with the number after the box: ${sum}. It fits.`,
    yoursPair: "Now you try. Find two numbers next to each other. How do they change?",
    middle: (a: S, b: S) =>
      `Every jump is the same size. So the box is in the middle between ${a} and ${b}.`,
    apart: (d: S, h: S) => `They are ${d} apart. Half of ${d} is ${h}.`,
    fromMiddle: (sum: S) => `So go ${sum}. That is the middle.`,
    yoursMiddle: "Now you try. Are all the jumps the same size? Then find the middle.",
    back: (b: S) => `Start after the box, on ${b}, and work back. To go back, divide.`,
    backSum: (sum: S) => `So the box is ${sum}.`,
    yoursBack: "Now you try. Start on the number after the box. Work back.",

    // A table with a rule.
    table: (xs: S, ys: S, x: S) => `In: ${xs}. Out: ${ys}. What comes out for ${x}?`,
    outputs: (run: S, a: S) => `Look at the bottom row: ${run}. It goes up by ${a} every time.`,
    soTimes: (a: S) => `1 more goes in and ${a} more comes out. So the rule starts with × ${a}.`,
    test: (sum: S) => `Test it on the first column: ${sum}. That fits.`,
    testAdd: (sum: S, y: S, b: S) =>
      `Test it on the first column: ${sum}. The table says ${y}. So we must still add ${b}.`,
    testLast: (sum: S) => `Test the rule on another column: ${sum}. It works.`,
    use: (x: S, sum: S) => `Now use the rule for ${x}: ${sum}.`,
    yoursRule: "Now your table. By how much does the bottom row go up? Test your rule on 1.",
    oneMore: (x: S, a: S, sum: S) => `${x} is the next column. So go up by ${a} once more: ${sum}.`,
    yoursUp: "Now your table. By how much does the bottom row go up every time?",
    howFar: (from: S, to: S, k: S) => `From ${from} to ${to} in the top row is ${k} more.`,
    farUp: (sum: S) => `Every step gives the same jump at the bottom: ${sum}.`,
    farAdd: (sum: S) => `Start from the last number you know: ${sum}.`,
    yoursFar: "Now your table. How many steps is it from 4 to your number?",
    input: "In",
    output: "Out",
  },

  /** What do you pay, and how much change do you get? */
  money: {
    two: (a: S, b: S) => `Two things, two prices: R${a} and R${b}. You pay for both.`,
    pay: (sum: S) => `So put the prices together: ${sum}.`,
    parts: (sums: S, sum: S) => `Put the prices together in parts: ${sums}. Then ${sum}.`,
    total: (t: S) => `You pay R${t} altogether.`,
    yoursTotal: "Now you try. What are the two prices? Put them together.",
    start: (a: S) => `Start on the bigger price: R${a}. You pay the same, whichever is first.`,
    onward: (b: S, parts?: S) =>
      `The other price is R${b}.${parts ? ` That is ${parts}.` : ""} Jump on.`,
    onwardOnes: (b: S) => `The other price is R${b}. Jump on, one rand at a time.`,
    landed: (t: S) => `You land on R${t}. That is what you pay.`,
    yoursLine: "Now you try. Start on one price. How far must you still jump?",
    change: (p: S, t: S) =>
      `You give R${p}. That is more than R${t}. You get back what is too much.`,
    count: (t: S, p: S) => `Count up from R${t} to R${p}, like in a shop.`,
    changeIs: (sum: S, c: S) => `Put the jumps together: ${sum}. You get R${c} back.`,
    changeOne: (c: S) => `That is one jump of ${c}. You get R${c} back.`,
    yoursChange: "Now you try. First, what do you pay? Then count up to the money you gave.",
    note: (p: S) => `You have R${p} in your hand. You pay for one thing at a time.`,
    first: (a: S) => `Pay R${a} for the first thing`,
    second: (b: S) => `Pay R${b} for the second thing`,
    firstParts: (a: S) => `Pay R${a} in parts`,
    secondParts: (b: S) => `Now pay R${b} in parts`,
    payAll: (what: S, sum: S) => `${what}: ${sum}.`,
    payParts: (what: S, sums: S, sum: S) => `${what}: ${sums}. Then ${sum}.`,
    check: (sum: S, p: S) => `Check: both prices and the change make R${p}. ${sum}.`,
    yoursNote: "Now you try. Start with the money you gave. Pay for one thing at a time.",
  },

  /** Bar graphs and pictographs: one value, how many more, how many altogether. */
  graph: {
    other: "Another graph.",
    find: (x: S) => `Find ${x} at the bottom. That is the bar you need.`,
    side: (step: S) => `Look at the numbers on the side. Every line is ${step} more.`,
    across: (n: S) => `Go to the top of the bar. Then go straight across to the side: ${n}.`,
    soMany: (x: S, n: S) => `So ${n} children chose ${x}.`,
    yoursRead: "Now your graph. Find the bar. Then go from its top across to the side.",
    climb: (x: S, run: S) => `Climb the bar for ${x} from 0, line by line: ${run}.`,
    climbLines: (x: S, k: S) => `Climb the bar for ${x} from 0 and count the lines: ${k}.`,
    top: (n: S) => `The bar ends there. So the number is ${n}.`,
    yoursClimb: "Now your graph. How much is one line? Climb the bar from 0 and count.",
    both: (a: S, x: S, b: S, y: S) => `Read both bars. ${a}: ${x}. ${b}: ${y}.`,
    extra: (a: S) => `How many more? That is only the piece of ${a} above the other bar.`,
    gap: (k: S, step: S, sum: S) =>
      `Count the lines from the low bar up: ${k}. Each line is ${step}. So ${sum} more.`,
    gapOnes: (k: S) => `Count the lines from the low bar up: ${k}. Each line is 1. So ${k} more.`,
    yoursGap: "Now your graph. Read both bars. How big is the piece that sticks out?",
    same: (y: S) =>
      `The first ${y} are the same in both. Take them away. Only the extra ones stay.`,
    minus: (sum: S) => `${sum}. That is how many more.`,
    yoursMinus: "Now your graph. Read both numbers. Take the small one away from the big one.",
    all: (run: S) => `Altogether means every child, so read every bar: ${run}.`,
    add: (sums: S) => `Add them one by one: ${sums}.`,
    yoursAll: "Now your graph. Read every bar. Then add, one bar at a time.",
    lines: (run: S, k: S) => `Count how many lines high each bar is: ${run}. That is ${k} lines.`,
    eachLine: (step: S, sum: S) => `Every line stands for ${step}. So ${sum}.`,
    yoursLines: "Now your graph. How many lines high are all the bars together?",
    // Pictographs.
    key1: "The key says: one picture is one child.",
    key: (per: S) => `The key says: one picture is ${per} children, not 1.`,
    row: (x: S, k: S) => `Find the row of ${x}. Count the pictures: ${k}.`,
    countIn: (per: S, run: S) => `So do not count in ones. Count in ${per}s: ${run}.`,
    yoursRow: "Now your graph. Find the row. Count the pictures. What is one picture worth?",
    dots: (x: S) => `Draw a star for every picture in the row of ${x}. Put 5 in a row.`,
    five: (left: S, n: S) => `A full row is 5. Then ${left} more. That is ${n}.`,
    fewFive: (n: S) => `The row is not full. Count the stars: ${n}.`,
    fullFive: "The row is just full. So it is 5.",
    yoursDots: "Now your graph. Draw a star for every picture. Count the full rows first.",
    timesKey: (sum: S) => `Every picture is worth the same. So multiply: ${sum}.`,
    checkRow: (a: S, x: S, b: S, y: S) =>
      `Check with another row. ${a} has more pictures than ${b}, and ${x} is more than ${y}.`,
    yoursKey: "Now your graph. How many pictures? What is one picture worth?",
    pair: (a: S, b: S) => `Match the pictures of ${a} and ${b}, one to one.`,
    noPartner: (k: S, a: S) => `In the row of ${a}, ${k} have no partner.`,
    worth: (per: S, run: S, d: S) => `Each one is worth ${per}: ${run}. So it is ${d} more.`,
    worth1: (d: S) => `Each one is one child. So it is ${d} more.`,
    yoursPair: "Now your graph. Match the two rows. Which pictures have no partner?",
    rows: (a: S, x: S, b: S, y: S) => `Work out both rows. ${a}: ${x}. ${b}: ${y}.`,
    everyRow: (run: S) => `Altogether means every child, so work out every row: ${run}.`,
    allPictures: (sum: S) => `Count all the pictures in the graph: ${sum}.`,
    yoursRows: "Now your graph. Work out every row. Then add.",
    yoursPictures: "Now your graph. Count all the pictures. What is one picture worth?",
    // Two bars for every fruit.
    colours: (a: S, b: S) => `Two colours. The key says: blue is ${a} and yellow is ${b}.`,
    colour: (g: S, x: S, blue: boolean) =>
      `We need ${g}. So look at the ${blue ? "blue" : "yellow"} bar of ${x}.`,
    yoursColour: "Now your graph. Which colour do you need? Find that bar first.",
    findTwo: (x: S) => `Find ${x} at the bottom. It has two bars, one for each grade.`,
    twoBars: (a: S, x: S, b: S, y: S) => `Read both bars of this fruit. ${a}: ${x}. ${b}: ${y}.`,
    yoursColours: "Now your graph. Which colour do you need? Read only those bars.",
    onlyColour: (g: S, blue: boolean, run: S) =>
      `Only ${g}, so only the ${blue ? "blue" : "yellow"} bars: ${run}.`,
  },

  /** Percentages of an amount, and prices that go up or down. */
  percent: {
    /** Questions about the first easy percentage, and what a wrong answer means. */
    askHalf: (n: S) => `50% is half. What is half of ${n}?`,
    askTen: (n: S) => `10% is one of 10 equal parts. What is ${n} ÷ 10?`,
    twice: "That is twice as much. Half is less than the whole.",
    minusHalf: "That is 50 taken away. 50% is half of it.",
    minusTen: "That is 10 taken away. We share it into 10 equal parts.",
    tenth: "That is a hundredth: 1%. We only share it into 10 equal parts.",
    each: (one: S) => `Each part is ${one}.`,
    tapPrice: (n: number, up: boolean) =>
      `Tap to ${up ? "add" : "take away"} ${count(n, "part", "parts")}.`,
    whole: (p: S, amount: S) => `100% is all of it: ${amount}. We need ${p}% of it.`,
    half: (sum: S) => `50% is half of 100%: ${sum}.`,
    halfAgain: (p: S, from: S, sum: S) => `${p}% is half of ${from}%: ${sum}.`,
    ten: (sum: S) => `10% is one of 10 equal parts of 100%: ${sum}.`,
    one: (sum: S) => `1% is one of 100 equal parts of 100%: ${sum}.`,
    times: (p: S, k: S, sum: S) => `${p}% is ${k} times 10%: ${sum}.`,
    join: (way: S, sum: S) => `${way}. So add: ${sum}.`,
    up: (sum: S) => `The price goes up, so add that to the old price: ${sum}.`,
    down: (sum: S) => `The price goes down, so take that off the old price: ${sum}.`,
    yoursOf: "Now your question. What is 100%? Which easy percentage can you find first?",
    parts: (p: S, n: S, d: S) => `${p}% is ${p} out of every 100. That is ${n} out of every ${d}.`,
    cut: (d: S, sum: S) => `So cut the amount into ${d} equal parts. One part: ${sum}.`,
    take: (n: S, sum: S) => `We need ${n} of those parts: ${sum}.`,
    takeOne: (one: S) => `We need just one of those parts. So it is ${one}.`,
    newUp: (d: S, n: S, all: S) => `The old price is ${d} parts. ${n} more makes ${all} parts.`,
    newDown: (d: S, n: S, all: number) =>
      `The old price is ${d} parts. ${n} less leaves ${count(all, "part", "parts")}.`,
    newPrice: (sum: S) => `Every part is just as big. So the new price: ${sum}.`,
    yoursPartsPrice:
      "Now your price. Cut it into equal parts. Which parts come or go? Add them, or take them off.",
    yoursPrice:
      "Now your price. Find an easy percentage first. Does the price go up? Add. Down? Take it off.",
    yoursParts: "Now your question. How many out of 100? Make that a simpler fraction.",
  },
  /** How many minutes from one 24-hour time to another. */
  minutes: {
    meet: (a: S, hour: S, n: S) =>
      `The line counts minutes. First go to the next full hour. ${a} to ${hour}: ${n} minutes.`,
    hours: (a: S, b: S, k: S, sum: S) => `Then the full hours. ${a} to ${b}: ${k}. ${sum}.`,
    startFull: (a: S, b: S, k: S, sum: S) =>
      `The line counts minutes. First the full hours. ${a} to ${b}: ${k}. ${sum}.`,
    rest: (a: S, b: S, n: S) => `Then the last bit. ${a} to ${b}: ${n} minutes.`,
    add: (sum: S) => `Every piece is part of the lesson. Add them: ${sum}.`,
    justHours: "There is nothing left over. So that is the whole lesson.",
    yoursPieces: "Now your lesson. How many minutes to the next full hour?",
    yoursFull: "Now your lesson. How many full hours first? What is left after that?",
    sameHour: "Both times have the same hour. So only the minutes change.",
    minuteJump: (a: S, b: S, n: S) => `Go from ${a} minutes to ${b} minutes. That is ${n} minutes.`,
    yoursSame: "Now your lesson. Is the hour the same? Then look only at the minutes.",
    wholeFirst: (a: S, b: S, k: S, sum: S) =>
      `The long hand goes full rounds: ${a} to ${b}. That is ${k}. ${sum}.`,
    noRound: (a: S) => `Put the clock at ${a}. The long hand does not go a full round.`,
    hand: (a: S, b: S, k: S, sum: S) =>
      `Now the long hand goes from the ${a} to the ${b}. That is ${k} numbers of 5 minutes: ${sum}.`,
    together: (sum: S) => `The full rounds and the rest together: ${sum}.`,
    soLong: (n: S) => `So the lesson is ${n} minutes long.`,
    yoursHand: "Now your lesson. Full rounds first. Then count in 5s to the end.",
    yoursTurn: "Now your lesson. Follow the long hand on a clock. Count in 5s.",
  },
  /** What a picture shows, for a child who listens to the page. */
  picture: {
    block: (a: S, b: S, answer?: S) => `${a} times ${b}: ${answer ?? "not filled in yet"}`,
    blocks: (all: S) => `Rectangle in parts. ${all}.`,
    rim: (run: S) => `Printed round the clock: ${run}.`,
    parts: (total: S, a: S, b: S) => `The whole is ${total}. The parts are ${a} and ${b}.`,
    piece: (x: S, run: S) => `Counted on the bar for ${x}: ${run}.`,
    times: (run: S) => `Under the line: ${run}.`,
    shown: (run: S) => `Pointed out: ${run}.`,
    joined: (run: S) => `Bars end to end: ${run}. All of it is a question mark.`,
  },
};

export type HowTo2Messages = typeof howTo2En;
