/**
 * DRAFT words for the worked examples (src/practice/why/ways.ts): the way to look, the step that is
 * easily missed, and a check the child can really do. Not reviewed by a teacher.
 */
type S = string;

export const waysEn = {
  // Factors: try every choice, and see one fail
  tryEach: (n: S) =>
    `Try each choice: does ${n} go into equal groups of it, with nothing left over?`,
  notFactor: (n: S, w: S, r: S) => `${n} ÷ ${w} leaves ${r} over. So ${w} is not a factor.`,

  writeRemainder: (sum: S) => `So ${sum}. The r means: this is left over.`,
  digitsMove: (per: S, zeros: number, right: boolean, ans: S) =>
    `${per} has ${["no", "one", "two", "three", "four"][zeros]} 0${zeros === 1 ? "" : "s"}. So every digit moves ${zeros} ${zeros === 1 ? "place" : "places"} to the ${right ? "right" : "left"}: ${ans}.`,

  angleTwo: [
    "Ask first: is it more or less than a square corner?",
    "Then ask: is it more or less than a straight line?",
  ],
  /** The answer to those two questions, before the name comes. */
  angleSo: {
    acute: "Less than a square corner.",
    obtuse: "More than a square corner, less than a straight line.",
    reflex: "More than a straight line, less than a full turn.",
  } as Record<string, S>,
  so: (sum: S) => `So ${sum}.`,
  threeSides: "Compare the three sides. How many are equal?",
  threeAngles: "The biggest angle decides. Is it less than 90°, exactly 90°, or more than 90°?",
  outcomes: (n: S) => `That makes ${n} outcomes.`,
  everyRow: "Count every row: bundles of 5 first, then the loose marks.",

  /**
   * The last step: back to the child's own question, with a check they can do. Never its answer.
   * Grades 1 to 3: ten words or fewer.
   */
  young: {
    any: "Now yours. Do the same. Then do it again.",
    "compare-collections": "Now yours. Count each row twice. Same number?",
    ordinal: "Now yours. Count from the left again. Same place?",
    calendar: "Now yours. Say them in order to check.",
    "name-shape": "Now yours. Count the sides and corners again.",
    "repeated-addition": "Now yours. Draw the groups. Count them all.",
    "place-value": "Now yours. Which column is your digit in?",
    "missing-addend": "Now yours. Put your number in the box. True?",
    "puzzle.code-breaker": "Now yours. Put it in for the shape. True?",
    tally: "Now yours. Count the marks again. Same number?",
  } as Record<string, S>,
  youngFour: "Now yours. Four sides? Are all four equally long?",
  young2: "Now yours. Which of the two is it? Why?",
  now: "Now yours. Do the same steps.",
  checks: {
    "compare-numbers": "Check from the left: where do the digits first differ?",
    "compare-measures": "Check: are both in the same unit?",
    "round-off": "Check: is it one of the two round numbers next to yours?",
    "missing-addend": "Put your number in the box. Is it true now?",
    "puzzle.balance": "Check: multiply back. Do both sides weigh the same?",
    "puzzle.code-breaker": "Put your number in the place of the shape. Is it true now?",
    "puzzle.number-square": "Check: add your row and your column. Is it the same total?",
    "balance-loose":
      "Check: multiply back and add the loose marbles. Do both sides weigh the same?",
    exponents: "Check: write it out with × signs. Is it the same?",
    enlargement: "Check: enlarged is longer, reduced is shorter. Is yours?",
    "convert-units": "The smaller unit needs the bigger number. Does yours?",
    "convert-decimal-units": "The smaller unit needs the bigger number. Does yours?",
    "name-shape": "Check: count the sides again, then look at the corners.",
    "four-sides":
      "Check: are all four sides equally long? Are all the corners like the corner of a page?",
    "name-lines": "Check: how many ends stop: 0, 1 or 2?",
    volume: "Check: count the bottom layer again. How many layers are there?",
    "surface-area": "Check: did you count all six faces?",
    "geometric-pattern": "Check: draw your stage and count.",
    "big-stage": "Check: try your rule on stage 3. Does it fit the picture?",
    "time-units": "Check: is your number bigger than the one in the question?",
    "time-24h": "Check: change your answer back. Do you get the same time?",
    "add-fractions": "Check: is the bottom number still the same?",
    "simplify-fraction": "Check: can one number still divide both? Then go on.",
    "number-properties": "Check: try small numbers in both. Are they the same?",
    "order-of-operations": "Check the order: brackets first, then × and ÷, then + and −.",
    "powers-mixed": "Check the order: brackets, then powers and roots, then × and ÷, then + and −.",
    "flow-diagram": "Check: go back through the boxes. Do you get the first number?",
    substitute: "Check: put the number in place of x once more. Same answer?",
    "repeated-addition": "Check: draw the groups and count them all.",
    tally: "Check: count once more, from the other end. Is it the same?",
    "pie-chart": "Check: is your number smaller than the total?",
    outcomes: "Check: write down every outcome. How many are there?",
    "simple-interest": "Check one year again. Did you count all the years?",
    "add-zero": "Check: draw your number and then draw 0 more.",
    "multiple-of": "Check: divide your choice. Is nothing left over?",
    "factor-of": "Check: multiply back. Do you get the number?",
    "place-value": "Check: which column is the digit in? Does your answer fit it?",
    "decimal-place-value": "Check: which column is the digit in? Does your answer fit it?",
    calendar: "Check: say them all in order, up to your answer.",
    "count-on": "Check: jump back once. Do you land on the last number?",
    "word-problem": "Check: put your answer in the story. Does it fit?",
    "measure-story": "Check: put your answer in the story. Does it fit?",
    money: "Check: put your answer in the story. Does it fit?",
    "table-rule": "Check: does your rule fit every column?",
    "number-pattern": "Check: is it the same jump each time?",
    integers: "Check: find your numbers on a number line.",
    perimeter: "Check: did you add every side once?",
    any: "Check: go through your steps once more. Same answer?",
    ordinal: "Check: count from the left once more.",
    "shape-property-problem": "Check: draw it and write the numbers on it. Does it fit?",
    "compare-collections": "Check: count each row once more.",
    "ratio-rate": "More pens cost more. Is that so in yours?",
    /** Told apart by the question. */
    "ratio-parts": "Check: add everyone's share. Do you get all the money?",
    mode: "Check: count how often each number comes up. Does yours come up most?",
    median:
      "Check: put them in order. Cross off one from each end, again and again. Is yours the one left?",
    mean: "Check: multiply yours by how many numbers there are. Do you get their total?",
    range: "Check: add it to the smallest number. Do you get the biggest?",
    lcm: "Check: divide yours by both numbers. Is nothing left over?",
    hcf: "Check: divide both numbers by yours. Does any number bigger than 1 still divide both answers? Then yours is too small.",
    "angle-type": "Check: put the corner of a page on it. Is it bigger or smaller?",
    "angle-degrees": "Check: is it more or less than 90°? And than 180°?",
    "triangle-sides": "Check: count the equal sides again.",
    "triangle-angles": "Check: compare the biggest angle with 90°.",
  } as Record<string, S>,

  // First steps, where no example is safe
  digitOne: [
    "Look at the chart. Which column is your digit in?",
    "The column's name says what the digit is worth.",
  ],
  /** Where "give every child 1" would say the answer. */
  share: [
    "Deal them out in rounds, the same for every child.",
    "Stop when there are too few for a round.",
    "Count what each child has.",
  ],
  ordinal: ["Start at the left. Touch each one.", "Count aloud. Stop at the circled one."],
  midnight: [
    "Is it the middle of the night, or of the day?",
    "The 24-hour clock starts counting from nothing at midnight.",
  ],
  noon: [
    "Is it the middle of the night, or of the day?",
    "At noon the two clocks still show the same numbers.",
  ],
  onePercent: [
    "Share the money into a hundred equal parts. One part is 1%.",
    "Take as many of those parts as the per cent says.",
  ],
  smallestToo: [
    "Try each choice: does it divide with nothing left over?",
    "Do not skip the smallest one.",
  ],
};
export type WaysMessages = typeof waysEn;
