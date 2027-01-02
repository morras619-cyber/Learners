/**
 * DRAFT words for "why" explanations (src/practice/why): what the child reads after the answer, in
 * place of a stored line that only repeated the answer. Our wording; for a teacher to review.
 * why-af.ts has the same shape. Numbers arrive formatted; every sum is worked out by code.
 */
type S = string;
export const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const article = (name: S) => `${/^[aeiou]/.test(name) ? "an" : "a"} ${name}`;

export const whyEn = {
  and: "and",
  // Adding and taking away
  countOn: (a: S, k: S, list: S) => `Start at ${a}. Count on ${k}: ${list}.`,
  countBack: (a: S, k: S, list: S) => `Start at ${a}. Count back ${k}: ${list}.`,
  biggerFirst: (n: S) => `Start at the bigger number, ${n}.`,
  countMore: (k: S, list: S) => `Count on ${k}: ${list}.`,
  addNothing: (n: S) => `0 is nothing. Nothing is added, so ${n} stays ${n}.`,
  takeNothing: (n: S) => `0 is nothing. Nothing is taken away, so ${n} stays ${n}.`,
  takeAll: (n: S) => `${n} take away ${n} leaves nothing: 0.`,
  tenFirst: (sum: S) => `Go to the next ten first: ${sum}.`,
  addRest: (r: S, sum: S) => `Then add the other ${r}: ${sum}.`,
  backToTen: (sum: S) => `Go back to the ten first: ${sum}.`,
  takeRest: (r: S, sum: S) => `Then take away the other ${r}: ${sum}.`,
  close: (b: S, a: S, list: S, steps: number) =>
    `${b} and ${a} are close. Count on from ${b}: ${list}. That is ${steps} ${steps === 1 ? "step" : "steps"}.`,
  samePlaces: (sums: S) => `Add what is in the same place: ${sums}.`,
  samePlacesOn: (sums: S) => `Then the smaller places: ${sums}.`,
  onlyOne: (all: S[], many = all.length > 1, nums = all.join(" and ")) =>
    many
      ? `Nothing is added to ${nums}: they stay as they are.`
      : `Nothing is added to ${nums}: it stays as it is.`,
  together: (sum: S) => `Put the parts together: ${sum}.`,
  inPartsOn: (sums: S) => `Then the smaller parts: ${sums}.`,
  inParts: (n: S, sums: S) => `Take ${n} away in parts: ${sums}.`,
  /** Where you start and how much it is: "count back 5 times in 10s" alone says neither. */
  stepsOf: (a: S, b: S, k: S, size: S, list: S, on: boolean) =>
    k === "1"
      ? `${on ? `Add ${size} once` : `Take ${size} away once`}: ${list}.`
      : `Start at ${a}. To ${on ? `add ${b}` : `take ${b} away`}, count ${on ? "on" : "back"} ${k} times in ${size}s: ${list}.`,

  // Multiplying and dividing
  groupsMean: (a: S, b: S) => `${a} × ${b} means ${a} groups of ${b}.`,
  noGroups: "0 groups, or groups of 0, make nothing: 0.",
  oneGroup: (n: S) => `One group of ${n} is just ${n}.`,
  onesEach: (n: S) => `${n} groups with 1 in each make ${n}.`,
  countIn: (n: S, times: S, list: S) => `Count in ${n}s, ${times} times: ${list}.`,
  turnRound: (a: S, b: S) => `${a} groups of ${b} is as much as ${b} groups of ${a}.`,
  tensMake: (n: S, ans: S) => `Ten groups of ${n} are ${n} tens: ${ans}.`,
  firstGroups: (sum: S) => `Start with 5 groups: ${sum}.`,
  moreGroups: (n: S, sum: S) => (n === "1" ? `1 more group: ${sum}.` : `${n} more groups: ${sum}.`),
  breakUp: (n: S, parts: S) => `Break up ${n}: ${parts}.`,
  eachPart: (by: S, sums: S) => `Multiply each part by ${by}: ${sums}.`,
  noZeros: (sum: S) => `Leave the zeros out first: ${sum}.`,
  timesBig: (what: S, k: S, ans: S) => `${what} is ${k} times as much: ${ans}.`,
  howManyGroups: (d: S, n: S) => `How many groups of ${d} fit into ${n}?`,
  exactlyOne: (n: S) => `Exactly 1 group of ${n} fits. Nothing is left over.`,
  groupsOfOne: (n: S) => `With 1 in each group you get ${n} groups.`,
  countGroups: (d: S, list: S, q: number) =>
    `Count in ${d}s: ${list}. That is ${q} ${q === 1 ? "group" : "groups"}.`,
  groupsMake: (q: S, sum: S) => `${q} ${q === "1" ? "group" : "groups"}: ${sum}.`,
  stillLeft: (left: S) => `${left} is still left.`,
  moreFit: (n: S, sum: S) =>
    n === "1" ? `1 more group fits: ${sum}.` : `${n} more groups fit: ${sum}.`,
  groupsTogether: (sum: S) => `All the groups together: ${sum}.`,
  leftOver: (r: S, d: S) => `${r} left over. That is too few for another group of ${d}.`,

  // Stories
  comesTogether: "We put them together, so we add.",
  goesAway: "Some goes away, so we subtract.",
  equalGroups: (a: S, b: S) => `There are ${a} equal groups of ${b}.`,
  sharedOut: (n: S, k: S) =>
    `${n} is shared equally between ${k}. Give each child 1: that takes ${k}.`,
  roundsEach: (q: S) =>
    q === "1"
      ? "That is 1 round, so each child gets 1."
      : `That is ${q} rounds, so each child gets ${q}.`,
  cutUp: (n: S, k: S) => `We make ${k} equal parts of ${n}. Put 1 in each part: that takes ${k}.`,
  eachPartHas: (q: S) => `Every group puts 1 in each part. So each part is ${q}.`,
  giveOut: (k: S, list: S, each: number) =>
    `One round is ${k}: each child gets 1. Count: ${list}. That is ${each} ${each === 1 ? "round" : "rounds"}. So each child gets ${each}.`,
  leftInBox: (r: S) =>
    r === "1"
      ? "1 is left over: too few for another round."
      : `${r} are left over: too few for another round.`,
  bothPrices: (sum: S) => `Both prices together: ${sum}.`,
  addPrices: "We add both prices.",
  change: "Your change is the extra money you paid.",
  newPriceUp: (sum: S) => `The price goes up by that much: ${sum}.`,
  newPriceDown: (sum: S) => `The price goes down by that much: ${sum}.`,

  // Numbers
  countRows: (rows: S) => `Count each row: ${rows}.`,
  isMost: (n: S, most: boolean, two: boolean, name: S) =>
    `${n} is ${two ? (most ? "more" : "fewer") : most ? "the most" : "the fewest"}. That is ${name}'s row.`,
  sameRows: (n: S) => `Two rows have ${n}. Those two have just as many.`,
  rowsInOrder: (nums: S[], down: boolean) =>
    `Start with the ${down ? "most" : "fewest"}: ${nums.join(", then ")}. Read the names at those rows.`,
  comesAfter: (n: S, ans: S) => `Count one on from ${n}: ${n}, ${ans}.`,
  comesBefore: (n: S, ans: S) => `Count one back from ${n}: ${n}, ${ans}.`,
  inBetween: (a: S, ans: S, b: S) =>
    `Count from ${a}: ${a}, ${ans}, ${b}. Only ${ans} is in between.`,
  countsFirst: (small: S, big: S) =>
    `When you count, you say ${small} before ${big}. So ${small} is less.`,
  moreDigits: (big: S, x: number, small: S, y: number) =>
    `${big} has ${x} digits. ${small} has only ${y}. So ${big} is more.`,
  firstDifferent: (place: S, a: S, b: S) =>
    `Look from the left. The ${place} are the first that differ: ${a} and ${b}.`,
  digitMore: (x: S, y: S, big: S) => `${x} is more than ${y}, so ${big} is more.`,
  sayInOrder: (all: S[]) =>
    `When you count, you say ${all[0]} first${all.length > 2 ? `, then ${all.slice(1, -1).join(", ")}` : ""}, and ${all.at(-1)} last.`,
  otherWay: "The last one you say is the biggest. So it comes first.",
  /** How to check; not the answer again. */
  checkPairs: (up: boolean) =>
    `Check each pair: the one before is always ${up ? "smaller" : "bigger"}.`,
  fewDigits: (list: S, n: number) =>
    n === 1
      ? `${list} has the fewest digits, so it is the smallest.`
      : `${list} have the fewest digits, so they are the smallest.`,
  lookFirst: (place: S, digits: S) => `Look at the ${place} from the left: ${digits}.`,
  startSame: (a: S, b: S, place: S, x: S, y: S) =>
    `${a} and ${b} start the same. In the ${place}, ${x} is less than ${y}.`,
  soLess: (n: S) => `So ${n} is less.`,
  moreOf: (a: S, b: S) => `${a} is more than ${b}.`,
  sameAmount: (a: S) => `Both are ${a}. That is the same amount.`,
  signOpens: (sentence: S) => `The open side of the sign is at the bigger number: ${sentence}.`,
  equalSign: (sentence: S) => `The same amount gets the equal sign: ${sentence}.`,
  touchEach: (list: S) => `Touch each one once: ${list}. The last number tells how many.`,
  bundles: (t: S, sum: S) =>
    t === "1" ? `1 bundle of ten is ${sum}.` : `${t} bundles of ten are ${sum}.`,
  bigBundles: (h: S, sum: S) =>
    h === "1" ? `1 big bundle is ${sum}.` : `${h} big bundles are ${sum}.`,
  loose: (n: S) => (n === "1" ? "There is 1 loose stick." : `There are ${n} loose sticks.`),
  nameParts: (n: S, parts: S) => `Break up ${n}: ${parts}.`,
  tensOnes: (n: S, t: S, o: S, ten: S) =>
    `${n} is ${t} ${t === "1" ? "ten" : "tens"} and ${o} ${o === "1" ? "one" : "ones"}. ${t} ${t === "1" ? "ten is" : "tens are"} ${ten}: ${ten} + ${o} = ${n}.`,
  isCalled: (n: S, word: S) => `${n} is ${word}.`,
  zeroName: (word: S) => `0 means nothing at all. We say ${word}.`,
  countedWord: (n: S, words: S) => `Count to ${n} aloud: ${words}.`,

  // Calendar and place in a row
  nextInYear: (list: S) => `Say them in order: ${list}.`,
  startsAgain: (last: S, first: S) => `After ${last} it starts again with ${first}.`,
  daysOn: (day: S, k: S, list: S) => `Start after ${day} and count ${k} days: ${list}.`,
  findThen: (x: S, left: boolean, ans: S) =>
    `Put your finger on ${x}. Go one picture to the ${left ? "left" : "right"}: ${ans}.`,
  countTo: (list: S) => `Start at the left. Touch each one: ${list}.`,
  stopAt: (ans: S) => `Stop at the circle. It is ${ans}.`,

  // Shapes
  // Not "square corners" beside another shape: that would say the name of a square.
  round: "It has one round edge. It has no straight sides and no corners.",
  square: "All 4 sides are equal. It has 4 square corners.",
  rectangle:
    "It has 4 straight sides. Its corners are like those of a page. Two sides are longer than the other two.",
  parallelogram:
    "Both pairs of opposite sides are parallel. The sides are not all equal, and the corners are not like those of a page.",
  rhombus: "All 4 sides are equal. Its corners are not like those of a page.",
  trapezium: "It has 4 sides. Only one pair of opposite sides is parallel.",
  kite: "It has two equal long sides next to each other, and two equal short sides next to each other.",
  sidesName: (n: S, name: S) => `A shape with ${n} straight sides is ${article(name)}.`,
  fourSided:
    "The sides are not all equal and the corners are not like those of a page. So it has no other name here.",
  thatIs: (name: S) => `We call that ${article(name)}.`,
  countEach: (list: S, corners: boolean) =>
    `Count each ${corners ? "corner" : "side"} once: ${list}.`,
  lookSolid: (hint: S) => `Look at it: ${hint}.`,
  notCube: "They are not all the same size, so it is not a cube.",
  solidEnds: (ends: S, round: S, sum: S) =>
    `The two ends: ${ends}. Round the sides: ${round}. ${sum}.`,
  solidEdges: (a: S, b: S, sum: S) =>
    `Round each end: ${a} and ${a}. From end to end: ${b}. ${sum}.`,
  solidCorners: (a: S, sum: S) => `Each end has ${a} corners. ${sum}.`,
  pyramidFaces: (k: S, sum: S) => `The base: 1. Triangles round it: ${k}. ${sum}.`,
  pyramidEdges: (k: S, sum: S) => `Round the base: ${k}. Up to the point: ${k}. ${sum}.`,
  pyramidCorners: (k: S, sum: S) => `Round the base: ${k}. The point at the top: 1. ${sum}.`,
  noFold: "However you fold it, the two halves never fit exactly. So it has 0 lines of symmetry.",
  folds: (n: number) =>
    n === 1
      ? "There is just 1 way to fold it so that the halves fit exactly."
      : `There are ${n} ways to fold it so that the halves fit exactly.`,
  foldBoth:
    "Fold from the middle of a side to the middle of the opposite side: 2 ways. Fold from corner to corner: 2 more.",
  foldFlat:
    "Fold from the middle of a side to the middle of the opposite side, both ways. From corner to corner the halves do not fit.",
  foldCorners: "Fold it from corner to corner, both ways.",
  // Said without top, bottom, left or right: the shape can be drawn turned.
  foldTip: "Fold from the corner between the two equal sides to the middle of the third side.",
  foldKite:
    "Fold from the corner between the two short sides to the corner between the two long sides.",
  foldOdd: (n: S) =>
    `Fold from each corner to the middle of the side opposite it. There are ${n} corners.`,
  foldEven: (half: S, sum: S) =>
    `Fold from corner to opposite corner: ${half}. Fold from middle of a side to middle of the opposite side: ${half}. ${sum}.`,
  rowsCount: (list: S) => `Count the coloured squares in each row: ${list}.`,
  oneLayer: (sum: S, one: boolean) => `The bottom layer: ${sum} ${one ? "cube" : "cubes"}.`,
  layers: (h: S, sum: S) =>
    h === "1" ? "There is only 1 layer." : `There are ${h} layers: ${sum}.`,
  boxLayer: (sum: S, one: boolean) =>
    `One layer, 1 cm high: ${sum} ${one ? "cube" : "cubes"} of 1 cm³.`,
  boxLayers: (h: S, sum: S) =>
    h === "1"
      ? "The box is only 1 cm high, so there is just 1 layer."
      : `The box is ${h} cm high, so ${h} layers: ${sum}.`,
  squaresFit: (l: S, b: S) =>
    `${b === "1" ? "1 row" : `${b} rows`} of ${l} ${l === "1" ? "square" : "squares"} of 1 cm² ${b === "1" ? "fits" : "fit"} in it.`,
  halfOf: (b: S, h: S, sum: S) => `Draw a rectangle of ${b} by ${h} around it: ${sum}.`,
  triangleHalf: (sum: S) => `The triangle is exactly half of that: ${sum}.`,
  threeFaces: (sums: S) => `Three faces: ${sums}.`,
  facePairs: (sum: S) => `Every face has an equal one opposite it, so twice that: ${sum}.`,
  growSquares: (n: S, sum: S) =>
    `Put down 1 stick. Then each square needs 3 more. With ${n} squares: ${sum}.`,
  growTriangles: (n: S, sum: S) =>
    `Put down 1 stick. Then each triangle needs 2 more. With ${n} triangles: ${sum}.`,
  dotRows: (n: S, sum: S) => `There are ${n} rows with ${n} dots in each: ${sum}.`,
  enlarged: (k: S, sum: S) => `Enlarged by ${k}: every side gets ${k} times as long. ${sum}.`,
  reduced: (k: S, sum: S) => `Reduced by ${k}: every side is divided by ${k}. ${sum}.`,

  // Time
  longAt12: "The long hand is at 12. So it is exactly on the hour.",
  shortAt: (h: S) => `The short hand is at ${h}.`,
  longAt6: "The long hand is at 6. That is half of the way round.",
  halfway: (a: S, b: S) => `The short hand is halfway between ${a} and ${b}.`,
  longAt3: "The long hand is at 3. That is a quarter of the way round.",
  longAt9: "The long hand is at 9. It still has a quarter to go.",
  minutesFrom12: (n: S) => `Count the minutes from 12 to the long hand: ${n}.`,
  shortPast: (h: S) => `The short hand has passed ${h}.`,
  shortNearly: (h: S) => `The short hand is nearly at ${h}.`,
  soTime: (t: S) => `So it is ${t}.`,
  hoursOn: (from: S, list: S) => `Start at ${from}. Count each hour that goes by: ${list}.`,
  noFullHour: "No full hour goes by. It is only half an hour.",
  soLong: (length: S) => `That makes ${length}.`,
  toHour: (a: S, b: S, n: S) => `From ${a} to ${b} is ${n} minutes.`,
  fullHours: (a: S, b: S, sum: S) => `From ${a} to ${b} are full hours: ${sum} minutes.`,
  allMinutes: (sum: S) => `All the minutes together: ${sum}.`,
  unitOne: {
    seconds: "second",
    minutes: "minute",
    hours: "hour",
    days: "day",
    weeks: "week",
    months: "month",
    years: "year",
  } as Record<string, S>,
  unitMany: {
    seconds: "seconds",
    minutes: "minutes",
    hours: "hours",
    days: "days",
    weeks: "weeks",
    months: "months",
    years: "years",
  } as Record<string, S>,
  oneUnit: (one: S, per: S, small: S) => `1 ${one} has ${per} ${small}.`,
  manyUnits: (k: S, per: S, sum: S) => `So ${k} times ${per}: ${sum}.`,
  sameHour: (a: S, b: S, sum: S) => `Only the minutes change, from ${a} to ${b}: ${sum}.`,
  restOfHour: (a: S, sum: S) => `An hour has 60 minutes and ${a} are gone: ${sum}.`,
  remember: (fact: S) => `This one is good to remember: ${fact}.`,
  everyBig: (big: S, per: S, small: S) => `Every ${big} is ${per} ${small}.`,
  soManyBig: (n: S, big: S, sum: S, small: S) =>
    `${n} ${big} is ${n} times as much: ${sum} ${small}.`,
  partOfBig: (fr: S, big: S, d: S, one: S, all: S) =>
    `For ${fr} ${big}, cut 1 ${big} into ${d} equal parts: ${one}.${all}`,
  takeSome: (k: S, sum: S) => ` Take ${k} of them: ${sum}.`,
  fillsBig: (per: S, small: S, big: S) => `It takes ${per} ${small} to make 1 ${big}.`,
  howOften: (per: S, n: S, sum: S) => `So see how many times ${per} fits into ${n}: ${sum}.`,
  dayParts: "A new day starts at 00:00. Noon is 12:00.",
  afterNoon: (h: S, sum: S) => `${sum}. So it is ${h} ${h === "1" ? "hour" : "hours"} after noon.`,
  morning: (t: S) => `It is before noon, so the hours stay the same: ${t}.`,
  midnight: (t: S) => `12 a.m. is the start of the day. We write 0 hours: ${t}.`,
  midnightBack: (t: S) => `00 hours is the start of the day. We say 12 a.m.: ${t}.`,
  noon: (t: S) => `12 p.m. is noon itself. The 12 stays: ${t}.`,

  // Fractions
  cutInto: (n: S, d: S, sum: S) => `Cut ${n} into ${d} equal parts. One part: ${sum}.`,
  takeParts: (k: S, sum: S) => `Take ${k} of the parts: ${sum}.`,
  takeOne: "You need just 1 part. So you can stop here.",
  samePieces: (one: S) => `The pieces are all the same size: every piece is ${one}.`,
  soMore: (a: S, b: S, big: S) => `${a} pieces are more than ${b}. So ${big} is bigger.`,
  smallerParts: (k: S) => `Cut every part into ${k} equal smaller parts.`,
  /** `top`: the coloured parts are known, before and after; else all the parts. */
  whereFrom: (from: S, to: S, sum: S, k: S, top: boolean) =>
    `There were ${from} ${top ? "coloured parts" : "parts"}. Now there are ${to}: ${sum}. So every part was cut into ${k}.`,
  stillSame: (eq: S) =>
    `There are more parts, but they are smaller. It is still the same amount: ${eq}.`,
  countThem: (list: S) => `Count the small parts: ${list}.`,
  joinParts: (k: S) =>
    `Put every ${k} small parts together as 1 bigger part. Then there are fewer parts.`,
  dividesBoth: (k: S, n: S, d: S) => `${k} is the biggest number that divides both ${n} and ${d}.`,
  fewerParts: (sums: S, eq: S) => `${sums}. It is still the same amount: ${eq}.`,
  asFractions: (eqs: S) => `Write everything as pieces: ${eqs}.`,
  makeSame: (eqs: S) => `Cut them into pieces of the same size: ${eqs}.`,
  countPieces: (sum: S, ans: S) => `Now count the pieces: ${sum}. That is ${ans}.`,
  sameAs: (a: S, b: S) => `${a} is as much as ${b}.`,
  soItIs: (x: S) => `So it is ${x}.`,
  tryPrimes: (list: S, n: S, many: boolean) =>
    many
      ? `Try the small primes: ${list}. None of them divides ${n} exactly.`
      : `Try ${list}. It does not divide ${n} exactly.`,
  enoughTried: (sum: S, n: S) => `${sum} is already more than ${n}, so we can stop.`,
  goesIn: (x: S, op: S) => `${x} goes in. The box says ${op}.`,
  nextBox: (x: S, op: S) => `${x} goes into the next box. It says ${op}.`,
  otherCircle: {
    centre: "It is one point, not a line. Every point on the edge is equally far from it.",
    radius: "It stops at the centre, so it is half of a diameter.",
    diameter: "From the centre it is a radius to each side.",
    circumference: "Go round the edge once with your finger: that is it.",
    chord: "A diameter does go through the centre.",
  } as Record<S, S>,
  otherLines: {
    parallel: "However far you draw them, they do not cross.",
    perpendicular: "Put the corner of a page where they meet: it fits.",
    segment: "It stops at both ends, so you can measure how long it is.",
    ray: "Look for the end that stops, and the end that goes on.",
    line: "It has no end point at all, so you cannot measure how long it is.",
  } as Record<S, S>,
  divideBoth: (k: S, eq: S) => `Divide top and bottom by ${k}: ${eq}.`,
  wholes: (all: S, k: number, left: S) =>
    `${all} is ${k} ${k === 1 ? "whole" : "wholes"}${left && `, and ${left} is left`}.`,
  shareEach: (d: S) => `Cut each one into ${d} equal pieces, a piece for every friend.`,
  shareGet: (k: S, one: S, ans: S) =>
    k === "1" ? `Everyone gets 1 piece: ${ans}.` : `Everyone gets ${k} pieces of ${one}: ${ans}.`,
  timesPieces: (k: S, fr: S, sum: S) => `${k} times ${fr} is ${sum} pieces.`,
  everyPiece: (one: S, ans: S) => `Every piece is ${one}, so ${ans}.`,
  partOfPart: (a: S, b: S) => `${a} × ${b} means ${a} of ${b}.`,
  cutAgain: (d1: S, d2: S, all: S) =>
    `Cut the whole into ${d2} parts and each part into ${d1}. That makes ${all} small pieces.`,
  takeSmall: (sum: S, ans: S) => `You take ${sum} of them: ${ans}.`,

  // Percentages and decimals
  /** Where the fraction comes from: "25% is 1/4" alone is a rule without a reason. */
  outOf100: (p: S, fr: S, k: S) => {
    const [n, d] = fr.split("/");
    return n === "1"
      ? `${p}% is ${p} out of every 100. 100 ÷ ${p} = ${d}, so that is ${fr}.`
      : k === "1"
        ? `${p}% is ${p} out of every 100: ${fr}.`
        : `${p}% is ${p} out of every 100. Divide both by ${k}: ${p} ÷ ${k} = ${n}, 100 ÷ ${k} = ${d}. That is ${fr}.`;
  },
  allOfIt: (n: S) => `100% is all of it: ${n}.`,
  asDecimal: (k: S, x: S) => `${k} ${k === "1" ? "hundredth" : "hundredths"} is ${x}.`,
  asPercent: (k: S, p: S) => `${k} out of 100 is ${p}.`,
  cutHundred: (n: S, d: S, each: S, all: S) =>
    `Cut the whole into 100 pieces. Each part gets 100 ÷ ${d} = ${each}. ${n === "1" ? "" : `${n} parts: ${n} × ${each} = ${all}. `}So ${n}/${d} = ${all}/100.`,
  percentIs: (p: S, fr: S) => `${p} is ${p.replace("%", "")} out of 100: ${fr}.`,
  inHundredths: (x: S, fr: S) => `${x} is ${fr.split("/")[0]} hundredths: ${fr}.`,
  onePart: (d: S, sum: S) => `Cut the amount into ${d} equal parts: ${sum}.`,
  sameSoFar: (list: S) => `In front they are the same: ${list}.`,
  fillPlaces: (eq: S) => `Give both the same number of digits after the comma: ${eq}.`,
  decimalPlaceDiffers: (place: S, x: S, y: S, big: S) =>
    `Look at the ${place}: ${x} is more than ${y}. So ${big} is bigger.`,
  wholeDiffers: (x: S, y: S, big: S) =>
    `Look at the whole numbers first: ${x} is more than ${y}. So ${big} is bigger.`,
  guess: (what: S, est: S) => `Estimate first: ${what} is about ${est}.`,
  lessThan: (a: S, b: S) => `Estimate first: ${a} is less than 1, so the answer is less than ${b}.`,
  asPlaces: (place: S, sum: S) => `Count everything in ${place}: ${sum}.`,
  backToComma: (n: S, place: S, ans: S) => `${n} ${place} is ${ans}.`,
  withoutCommas: (sum: S) => `Now multiply without the commas: ${sum}.`,
  commaByGuess: (est: S, ans: S) =>
    `The answer must be near ${est}. So the comma goes here: ${ans}.`,
  commaByTens: (k: S, ans: S) =>
    `Without the commas the numbers were ${k} times too big together. So make it ${k} times smaller: ${ans}.`,
  digitsMove: (k: S, bigger: boolean, places: number, ans: S) =>
    `Every digit becomes worth ${bigger ? `${k} times as much` : `${k} times less`}. So it moves ${places} ${places === 1 ? "place" : "places"} to the ${bigger ? "left" : "right"}: ${ans}.`,
  liesBetween: (n: S, a: S, b: S) => `${n} lies between ${a} and ${b}.`,
  middleOf: (mid: S) => `Halfway is ${mid}.`,
  pastMiddle: (n: S, past: boolean, ans: S) =>
    `${n} is ${past ? "past" : "before"} halfway, so it is closer to ${ans}.`,
  onMiddle: (n: S, ans: S) => `${n} is exactly halfway. Then we always round up: ${ans}.`,
  nextDigit: (d: S, up: boolean) =>
    d === "5"
      ? "The next digit is 5. That is exactly in the middle, and then we round up."
      : `The next digit is ${d}. So it is closer to the ${up ? "bigger" : "smaller"} one.`,
  soRound: (ans: S) => `Rounded off it is ${ans}.`,

  // Laws, order of operations, powers
  swapAdd: "It does not matter which amount you put down first. The total stays the same.",
  swapTimes: "Turn the rows of dots a quarter turn. The dots stay the same dots.",
  regroupAdd: "All three numbers are added. So it does not matter which two you add first.",
  regroupTimes:
    "All three numbers are multiplied. So it does not matter which two you multiply first.",
  splitTimes: (a: S, n: S, x: S, y: S) =>
    `${n} is ${x} + ${y}. So ${a} groups of ${n} is ${a} groups of ${x} and ${a} groups of ${y}.`,
  brackets: (sum: S) => `Brackets belong together, so do them first: ${sum}.`,
  powersFirst: (sums: S) => `Do powers and roots first. ${sums}.`,
  powersThen: (sums: S) => `Then do the powers and roots: ${sums}.`,
  because: (eq: S, why: S) => `${eq}, because ${why}`,
  timesFirst: (sum: S) => `× and ÷ make or share groups. Do that before + and −: ${sum}.`,
  leftToRight: (sum: S) => `Work from left to right: ${sum}.`,
  then: (sum: S) => `Then ${sum}.`,
  meansTimes: (term: S, times: S) => `${term} means ${times}.`,
  putIn: (x: S, term: S) => `Put ${x} in place of x: ${term}.`,

  timesItself: (b: S, k: S, eq: S) =>
    `Count how many times ${b} is there: ${k}. That is the small number at the top: ${eq}.`,
  powerSays: (b: S, e: S, times: S, eq: S) =>
    `The small ${e} says: write ${b} ${times} times and multiply. ${eq}.`,
  squareMeans: (p: S, b: S, eq: S) => `${p} means ${b} rows of ${b}: ${eq}.`,
  cubeMeans: (p: S, b: S, eq: S) => `${p} means ${b} is written three times and multiplied: ${eq}.`,
  rootAsks: (n: S, three: boolean, eq: S) =>
    `Which number, written ${three ? "three times" : "twice"} and multiplied, gives ${n}? ${eq}.`,

  // Integers
  startOn: (a: S) => `Start at ${a} on the number line.`,
  goRight: (k: S) => `Adding ${k} is moving ${k} to the right.`,
  goLeft: (k: S) => `Taking away ${k} is moving ${k} to the left.`,
  addNegative: (b: S, k: S) => `Adding ${b} makes it ${k} less. Move ${k} to the left.`,
  takeNegative: (b: S, k: S) =>
    `Taking away a debt of ${k} makes you ${k} richer. So − ${b} moves ${k} to the right.`,
  /** How far, by way of 0: the answer does not fall from the sky. */
  overZero: (a: S, rest: S, sum: S, ans: S) =>
    `It is ${a} to 0. Then ${rest} more, because ${sum}. You land on ${ans}.`,
  toZero: (a: S) => `It is exactly ${a} to 0. You land on 0.`,
  fromZero: (away: boolean, sum: S, ans: S) =>
    `You go ${away ? "further away from" : "closer to"} 0: ${sum}. You land on ${ans}.`,
  furtherRight: (big: S, small: S) =>
    `On the number line ${big} is to the right of ${small}. Further right is always bigger.`,

  // Missing numbers
  partOf: (whole: S, part: S) =>
    `${whole} is the whole and ${part} is one part. The other part is what is left.`,
  putBack: (part: S, left: S) =>
    `${part} was taken away and ${left} is left. Put them back together.`,
  groupsBack: (q: S, d: S) => `If ${d} goes in ${q} times, it was ${q} groups of ${d}.`,
  shareBack: (n: S, q: S) => `How many times does ${q} go into ${n}? That is the number you need.`,
  check: (sentence: S) => `It fits: ${sentence}.`,

  // Graphs and data
  topOfBar: (label: S, n: S) =>
    `Go from the top of the bar for ${label} straight to the side: ${n}.`,
  picturesOf: (label: S, k: number, per: S, sum: S) =>
    `${label} has ${k} ${k === 1 ? "picture" : "pictures"}, and each one is worth ${per}: ${sum}.`,
  tallyLoose: (label: S, k: S) =>
    `${capital(label)}: there is no full bundle of 5. Count the marks: ${k}.`,
  oneEach: (label: S, k: S) =>
    `${label} has ${k === "1" ? "1 picture" : `${k} pictures`}. Each one is 1. So ${k}.`,
  tallyOf: (label: S, sum: S) =>
    `${capital(label)}: count the bundles of 5 first, then the loose marks. ${sum}.`,
  difference: (sum: S) => `The difference tells how many more: ${sum}.`,
  allTogether: (sum: S) => `Put them all together: ${sum}.`,
  onePiece: (n: S, d: S, sum: S, one: boolean) =>
    `The circle has ${d} equal parts. One part is ${sum} ${one ? "learner" : "learners"}.`,
  piecesOf: (label: S, k: S, sum: S) =>
    k === "1" ? `${label} has 1 part: ${sum}.` : `${label} has ${k} parts: ${sum}.`,
  modeCount: (n: S, k: S) => `${n} comes up ${k} times. Every other number comes up fewer times.`,
  modeIs: "The mode is the number that is there most often.",
  medianIs: "The median is the middle number once they are in order.",
  sortFirst: (list: S) => `Put them in order: ${list}.`,
  middle: (each: S, ans: S) => `${ans} is in the middle: ${each} numbers on each side.`,
  addAll: (sum: S) => `Put everything together: ${sum}.`,
  shareAll: (k: S, sum: S) => `Share it equally over the ${k} numbers: ${sum}.`,
  biggestSmallest: (sum: S) =>
    `The range is how far it is from the smallest to the biggest: ${sum}.`,
  sides: { coin: "heads or tails", dice: "1, 2, 3, 4, 5 or 6" },
  canGet: (list: S, n: S) => `You can get ${list}: that is ${n}.`,
  spinnerGets: (n: S) => `The spinner can stop on each of its ${n} parts.`,
  eachWithEach: (a: S, b: S, sum: S) =>
    `The first has ${a} outcomes. With each of them the second can still give ${b}: ${sum}.`,

  // Ratio, rate, interest
  onePen: (_k: S, sum: S) => `Every pen costs the same. 1 pen: ${sum}.`,
  manyPens: (k: S, sum: S) => `${k} pens: ${sum}.`,
  allParts: (sum: S) => `Count all the parts: ${sum}.`,
  onePartIs: (sum: S) => `One part: ${sum}.`,
  getsParts: (who: S, k: S, sum: S) => `${who} gets ${k} ${k === "1" ? "part" : "parts"}: ${sum}.`,
  oneYear: (one: S, r: S, sum: S) => `One year. 1%: ${one}. ${r}%: ${sum}.`,
  moreYears: (y: S, sum: S) =>
    y === "1"
      ? "The money is saved for only 1 year. So that is all the interest."
      : `That comes every year. ${y} years: ${sum}.`,

  // Factors
  smallPrimes: (sums: S) => `Divide by the smallest prime that fits, again and again: ${sums}.`,
  /** `tried` and `square`: the primes that were tested, and the first one that is too big. */
  allPrimes: (last: S, product: S, tried: S[], square: S) =>
    tried.length > 1
      ? `${last} is prime: ${tried.slice(0, -1).join(", ")} and ${tried.at(-1)} do not fit into it. We can stop there, because ${square} is more than ${last}. Together: ${product}.`
      : `${last} is prime: only 1 and ${last} fit into it. Together: ${product}.`,
  factorsOf: (n: S, list: S) => `Factors of ${n}: ${list}.`,
  multiplesOf: (n: S, list: S) => `Multiples of ${n}: ${list}.`,
  inBothBiggest: (list: S, ans: S) => `In both lists: ${list}. The biggest is ${ans}.`,
  inBothFirst: (ans: S) => `${ans} is the first number in both lists.`,
  ruleFits: (rule: S) => `The rule ${rule} fits every column.`,
  goesUpBy: (d: S) => `The bottom row goes up by ${d} each time, so × ${d}.`,
  goesDownNot: (sum: S, need: S, more: S) => `${sum}, but we need ${need}. So ${more} as well.`,
  fitsToo: (sum: S) => `Test it: ${sum}. It fits.`,
  eachTime: (op: "+" | "−" | "×" | "÷", k: S, sum: S) =>
    `Each time, ${{ "+": "add", "−": "take away", "×": "multiply by", "÷": "divide by" }[op]} ${k}: ${sum}.`,
  jumpGrows: (d: S, up: boolean, next: S, sum: S) =>
    `Each jump is ${d} ${up ? "bigger" : "smaller"} than the one before. This jump is ${next}: ${sum}.`,
  goBack: (op: "+" | "−" | "×" | "÷", k: S, sum: S) =>
    `Each time, ${{ "+": "add", "−": "take away", "×": "multiply by", "÷": "divide by" }[op]} ${k}. Here we go back: ${sum}.`,
  shapesMake: (k: S, x: S, n: S, sum: S) => `${k} ${x} make ${n}, so one ${x} is ${sum}.`,
  thenShape: (x: S, sum: S) => `That leaves this for ${x}: ${sum}.`,
  inPairs: "Make pairs. Nothing left over is even. 1 left over is odd.",
  tensPair: "Tens always make pairs, so look at the ones.",
  onesPair: (d: S, k: number, left: boolean) =>
    d === "0"
      ? "There are 0 ones, so nothing is left over."
      : `${d} makes ${k} ${k === 1 ? "pair" : "pairs"}, and ${left ? "1" : "nothing"} is left over.`,
  useRule: (x: S, sum: S) => `For ${x}: ${sum}.`,

  /** "3 ℓ 71 mℓ": children write 371 where the small unit runs to a thousand. */
  bigInSmall: (big: S, per: S, small: S, n: S, all: S) =>
    n === "1"
      ? `1 ${big} is ${per} ${small}.`
      : `1 ${big} is ${per} ${small}. So ${n} ${big} is ${all} ${small}.`,
  addSmall: (sum: S) => `Add the rest: ${sum}.`,
  /** By the question: is it about mass, length or how much something holds? */
  wins: (x: S, asked: S) =>
    /heavier/.test(asked)
      ? `So ${x} is heavier.`
      : /longer/.test(asked)
        ? `So ${x} is longer.`
        : `So ${x} holds more.`,
  // How a shape moved, a balance
  moved: {
    translation: "It still faces the same way. It only slid along: a translation.",
    reflection: "It is the other way round, like a picture in a mirror. It flipped: a reflection.",
    rotation: "It points another way now, but it is not a mirror picture. It turned: a rotation.",
  } as Record<S, S>,
  balance: (k: S, n: S, sum: S) =>
    `Both sides weigh the same: ${k} boxes are as heavy as ${n} marbles. Share the marbles equally between the boxes: ${sum}.`,

  /** Grades 1 to 3 read less: the same reasons in fewer words. */
  young: {
    ones: "ones",
    add: "We add.",
    firstPlace: (place: S, sum: S) => `First the ${place}: ${sum}.`,
    thenPlace: (place: S, sum: S) => `Then the ${place}: ${sum}.`,
    allSame: (all: S[]) => `The ${all.join(" and the ")} are the same.`,
    lookAt: (place: S, x: S, y: S) => `Look at the ${place}: ${x} and ${y}.`,
    isMore: (x: S, y: S) => `${x} is more than ${y}.`,
    so: (sentence: S) => `So: ${sentence}.`,
    left: (r: S) => (r === "1" ? "1 is left over." : `${r} are left over.`),
    childGets: (q: S) => `So each child gets ${q}.`,
    partIs: (q: S) => `So each part is ${q}.`,
    partOf: (whole: S, part: S) => `${whole} is the whole. ${part} is one part.`,
    count: (label: S, sum: S) => `${label}: ${sum}.`,
    more: (sum: S, n: S) => `${sum}. That is ${n} more.`,
    foldOdd: (n: S) =>
      `Fold from each corner to the middle of the opposite side. ${n} corners, so ${n} lines of symmetry.`,
    noMore: "Both are the same, so it is 0 more.",
    lines: (n: number) => `That is ${n} ${n === 1 ? "line" : "lines"} of symmetry.`,
  },
  /** Three or more numbers that begin with the same digit. */
  allStartSame: (all: S[], place: S, digits: S) =>
    `${all.slice(0, -1).join(", ")} and ${all.at(-1)} start the same. Look at the ${place}: ${digits}.`,

  /** Two names to choose from: the example shows both cases. */
  both: {
    this: (n: S, text: S) => `${n}: ${text}`,
    prime: (n: S, tried: S, stop: S) =>
      `Is ${n} prime? ${tried ? `${tried} ${/ and /.test(tried) ? "do" : "does"} not divide it exactly. ` : ""}${stop} is already more than ${n}. So ${n} is prime.`,
    composite: (n: S, sum: S) =>
      `Is ${n} prime? ${sum}. So it has more factors than 1 and itself: it is composite.`,
    primeMeans: "Prime: exactly two factors, 1 and itself. Composite: more than two factors.",
  },
  /** The last step of an example: back to the child's own question. Never its answer. */
  yours: {
    both: "Now yours. Which of the two is it? Say why.",
    "+": "Now your sum. Do the same steps. Check: take one number away. Is the other one left?",
    "−": "Now your sum. Do the same steps. Check: add back. Do you get the first number?",
    "×": "Now your sum. Do the same steps. Check: round the numbers. Is your answer near that?",
    table: "Now your sum. Do the same steps. Check: turn the rows round. Is it still as many?",
    exact: "Now your sum. Do the same steps. Check: multiply back. Do you get the first number?",
    "÷": "Now your sum. Do the same steps. Check: multiply back, and add what was left over.",
  },
};
export type WhyMessages = typeof whyEn;
