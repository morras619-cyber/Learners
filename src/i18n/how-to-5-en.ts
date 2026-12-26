/**
 * The words of the fifth set of draft lessons: perimeter and area, and numbers in Grades 6 and 7.
 * AI-written, AI-checked only: not yet read by a teacher.
 */
type S = string;
export const howTo5En = {
  // ---------- Perimeter ----------
  perimeter: {
    prompt: (l: S, b: S) => `A rectangle is ${l} cm by ${b} cm. What is its perimeter in cm?`,
    alt: (l: S, b: S) =>
      `A rectangle with sides of ${l}, ${b}, ${l} and ${b} cm. Sides walked: {n}.`,
    altString: (l: S, b: S) =>
      `A rectangle of ${l} by ${b} cm, and a straight string below it. Pieces: {n}.`,
    walk: "The perimeter is the way right round the outside. So we walk along every side.",
    tapSide: "Tap to walk along each side.",
    round: "We are back at the start. We walked along each side once.",
    ask: "How far did we walk? Which sum fits?",
    halfway: "That is only halfway round. Two sides are still left.",
    inside: "That counts the squares inside. We walked round the outside.",
    sum: (sum: S, total: S) => `${sum}. So it is ${total} cm all the way round.`,
    pairs: (first: S, second: S, total: S) =>
      `Put equal sides together to make it easy: ${first} and ${second}. Again ${total}.`,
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
    ask: "The top rows are equally long. How many squares does one of them have?",
    bottom: "That is the bottom row. It is 1 longer. Look at the top row.",
    howManyRows: "That is how many rows there are. Count the squares inside one row.",
    inRow: (short: S) => `Every top row has ${short}. So we need not count each square.`,
    tapRow: "Tap each row to count it.",
    total: (top: S, sum: S) => `The top rows: ${top}. Then the bottom row: ${sum}.`,
    yours: "Are all your rows equally long? Then multiply. If one is longer, add it on its own.",
    fill: "Another way: fill up the missing corner. Then all the rows are equally long.",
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
};
export type HowTo5Messages = typeof howTo5En;
