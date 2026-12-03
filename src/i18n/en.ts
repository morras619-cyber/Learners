/**
 * English words for children's screens. Afrikaans will be a second file with exactly the same
 * shape (TypeScript checks that nothing is missing), reviewed by a fluent Afrikaans teacher.
 * Numbers are passed in already formatted ("8 964").
 */
type S = string;

export const en = {
  places: ["units", "tens", "hundreds", "thousands", "ten thousands"],
  placeShort: ["U", "T", "H", "Th", "TTh"],
  fractionNames: (d: number) =>
    ({
      2: "halves",
      3: "thirds",
      4: "quarters",
      5: "fifths",
      6: "sixths",
      7: "sevenths",
      8: "eighths",
      9: "ninths",
      10: "tenths",
    })[d] ?? `${d}ths`,

  tutor: {
    // Adding: building up and breaking down numbers, then estimation to check
    addStart: (a: S, b: S) => `Let's work out ${a} + ${b}. Break the numbers into parts!`,
    addBrokenUp: () => `Split each number by place value.`,
    addPlace: (place: S, x: S, y: S, sum: S) => `Add the ${place}: ${x} + ${y} = ${sum}`,
    addTogether: (parts: S, total: S) => `Now put the parts together: ${parts} = ${total}`,
    estimateCheck: (a: S, ra: S, b: S, rb: S, sum: S) =>
      `Check: ${a} is about ${ra}, ${b} is about ${rb}. ${ra} + ${rb} = ${sum}. Close! ✓`,

    // Subtracting / missing numbers: count up on a number line, then check with adding
    subStart: (a: S, b: S) => `${a} − ${b}: start at ${b} and jump up to ${a}.`,
    missingStart: (a: S, total: S) => `${a} + □ = ${total}: start at ${a} and jump up to ${total}.`,
    jump: (size: S, to: S) => `Jump ${size} to ${to}.`,
    jumpsTotal: (sum: S, total: S) => `Add up the jumps: ${sum} = ${total}`,
    sameNumbers: (a: S) => `${a} take away ${a} leaves nothing: 0.`,
    checkAdd: (b: S, ans: S, a: S) => `Check: ${b} + ${ans} = ${a} ✓`,

    // Multiplying
    rowsOf: (a: S, b: S) => `${a} × ${b} means ${a} rows of ${b}.`,
    times1: (n: S) => `Times 1 keeps a number the same: ${n} × 1 = ${n}`,
    times10: (n: S, ans: S) => `Times 10: put a 0 on the end! ${n} × 10 = ${ans}`,
    times2: (n: S, ans: S) => `Times 2 means double: ${n} + ${n} = ${ans}`,
    times9Idea: (n: S) => `Smart trick: × 9 is × 10, take away one ${n}.`,
    times9a: (n: S, ten: S) => `${n} × 10 = ${ten}`,
    times9b: (ten: S, n: S, ans: S) => `${ten} − ${n} = ${ans}`,
    times5Idea: () => `Smart trick: × 5 is half of × 10.`,
    times5a: (n: S, ten: S) => `${n} × 10 = ${ten}`,
    times5b: (ten: S, ans: S) => `Half of ${ten} is ${ans}.`,
    times4Idea: () => `Smart trick: × 4 is double, then double again.`,
    double: (n: S, ans: S) => `Double ${n}: ${n} + ${n} = ${ans}`,
    splitRows: (b: S, x: S, y: S) => `Break ${b} into ${x} and ${y}: easier pieces!`,
    product: (x: S, y: S, ans: S) => `${x} × ${y} = ${ans}`,
    addParts: (parts: S, total: S) => `Add the pieces: ${parts} = ${total}`,
    answerIs: (sum: S, ans: S) => `So ${sum} = ${ans}!`,
    breakFactor: (n: S, parts: S) => `Break ${n} into ${parts}.`,
    breakBoth: (a: S, aParts: S, b: S, bParts: S) =>
      `Break ${a} into ${aParts} and ${b} into ${bParts}.`,

    // Dividing: inverse operations, building up and breaking down
    divStart: (n: S, d: S) => `${n} ÷ ${d}: how many jumps of ${d} take you from 0 to ${n}?`,
    countIn: (d: S, list: S) => `Count in ${d}s: ${list}.`,
    jumpsCount: (q: S, n: S, d: S) => `That's ${q} jumps, so ${n} ÷ ${d} = ${q}`,
    divBreak: (n: S, parts: S) => `Break ${n} into easy parts: ${parts}.`,
    divPart: (x: S, d: S, q: S) => `${x} ÷ ${d} = ${q}`,
    checkTimes: (d: S, q: S, n: S) => `Check: ${d} × ${q} = ${n} ✓`,

    // Counting on
    eachJump: (sign: S, step: S) => `Each jump is ${sign}${step}.`,
    oneMoreJump: (from: S, op: S, step: S, ans: S) =>
      `One more jump: ${from} ${op} ${step} = ${ans}`,

    // Comparing
    lineUp: () => `Line the numbers up in a place value chart.`,
    moreDigits: (big: S) => `${big} has more digits, so it is bigger.`,
    samePlaces: (places: S) => `The ${places} are the same. Look at the next place.`,
    differentPlace: (place: S, x: S, y: S, more: S, big: S) =>
      `${place}: ${x} and ${y}. ${more} is more, so ${big} is bigger.`,
    soBigger: (ans: S) => `So the bigger number is ${ans}.`,
    soSmaller: (ans: S) => `So the smaller number is ${ans}.`,

    // Odd and even
    pairsStart: (n: S) => `Put ${n} dots into pairs.`,
    leftOver: (n: S) => `One dot is left over, so ${n} is odd.`,
    noneLeft: (n: S) => `No dots left over, so ${n} is even.`,
    lastDigit: () => `Big number? Just look at the last digit!`,
    lastDigitIs: (d: S, kind: S, n: S) => `${d} is ${kind}, so ${n} is ${kind}.`,
    odd: "odd",
    even: "even",

    // Place value
    putInChart: (n: S) => `Put ${n} in the place value chart.`,
    digitIn: (digit: S, place: S) => `The ${digit} is in the ${place} column.`,
    worth: (digit: S, pv: S, value: S) => `${digit} × ${pv} = ${value}. That's what it is worth!`,

    // Rounding off
    between: (n: S, below: S, above: S) => `${n} is between ${below} and ${above}.`,
    halfway: (half: S) => `Halfway is ${half}.`,
    roundUp: (n: S, ans: S) => `${n} is halfway or past it, so round up to ${ans}.`,
    roundDown: (n: S, ans: S) => `${n} is before halfway, so round down to ${ans}.`,
    alreadyRound: (n: S, unit: S) => `${n} is already a multiple of ${unit}. It stays ${n}.`,
    roundTip: (place: S, digit: S) =>
      `Shortcut: look at the ${place} digit (${digit}). 5 or more? Round up. Less? Round down.`,

    // Adding 0
    addZero: () => `Adding 0 means adding nothing at all.`,
    addZeroAns: (sum: S, n: S) => `${sum} = ${n}`,

    // Multiples and factors
    multiplesAre: (d: S) =>
      `Multiples of ${d} are the numbers you land on when you count in ${d}s.`,
    isMultiple: (ans: S, d: S) => `${ans} is a multiple of ${d}!`,
    divideNoneLeft: (n: S, d: S, k: S) => `${n} ÷ ${d} = ${k} with nothing left over.`,
    groupsOf: (n: S, f: S) => `Can ${n} dots go into equal groups of ${f}?`,
    isFactor: (k: S, f: S, n: S) =>
      `Yes! ${k} groups of ${f}, nothing left over. ${f} is a factor of ${n}.`,
    factorTimes: (k: S, f: S, n: S) => `${k} × ${f} = ${n}`,

    // Fractions
    barParts: (d: S, name: S) => `The bar has ${d} equal parts: ${name}.`,
    colourA: (a: S, d: S) => `${a}/${d}: colour ${a} parts.`,
    colourB: (b: S, d: S) => `${b}/${d}: colour ${b} more parts.`,
    fractionSum: (a: S, b: S, sum: S, d: S) => `${a} + ${b} = ${sum} parts. So it's ${sum}/${d}!`,
    sameBottom: (d: S) => `The bottom number stays ${d}: the parts are the same size.`,
  },

  tutorUi: {
    showMeHow: "Show me how",
    smartWay: "See the smart way",
    title: "Let's learn!",
    example: "An example",
    yourQuestion: "Your question",
    next: "Next",
    back: "Back",
    again: "Watch again",
    done: "I'm ready!",
    close: "Close",
    showAgain: "Show me again",
    stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  },
};

export type Messages = typeof en;
