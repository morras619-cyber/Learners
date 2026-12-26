/**
 * DRAFT words for "Show me how" when no example is safe ("What is 1 more than 0?": every example
 * says 1 somewhere). How to work the child's own question out, without its answer. Not reviewed by a
 * teacher.
 */
type S = string;

export const beginEn = {
  oneMore: (n: S) => [
    "One more means the next number when you count.",
    `Start at ${n} and count one on.`,
  ],
  oneLess: (n: S) => [
    "One less means the number just before it when you count.",
    `Start at ${n} and count one back.`,
  ],
  more: (n: S) => [
    "Put up a finger for every one more.",
    `Start at ${n}. Count on, one number for each finger.`,
  ],
  less: (n: S) => [
    "Put up a finger for every one you take away.",
    `Start at ${n}. Count back, one number for each finger.`,
  ],
  countOn: (row: S, last: S) => [
    `Say the numbers aloud: ${row}. How far is it from each one to the next?`,
    `Make the same jump again from ${last}.`,
  ],
  countAll: [
    "Touch each picture once. Say one number every time.",
    "The last number you say tells how many there are.",
  ],
  countSticks: [
    "Look for the big bundles first, then the small ones, then the loose sticks.",
    "The question says how many sticks are in each kind of bundle. Count on from the big ones.",
  ],
  goRoundSides: "Put your finger on one side. Go round the shape and count each side once.",
  goRoundCorners: "Put your finger on one corner. Go round the shape and count each corner once.",
  groupsAgain: "Add one group or row at a time. Stop when none is left.",
  nextStage: "Do that until you have the stage the question asks for. Then count them all.",
  mode: "Look at every number. Which one do you see more often than the others?",
  median: "Put them in order first. Then cross out one at each end, until the middle is left.",
  mean: "Then share the total equally between all the numbers.",
  rightAngle: "A right angle is the corner of a page. How many degrees is that?",
  share: [
    "Give every child 1. Then give every child 1 more. Keep going.",
    "Is there not enough for another round? Stop. Count what one child has.",
  ],
  fractionOf: (n: S) => [
    `Share ${n} into equal parts. The name of the fraction tells how many parts.`,
    "The top number tells how many of those parts to take. Count what is in them.",
  ],
  /** "two quarters": the first word is the top number. */
  wordFraction: (n: S) => [
    `Share ${n} into equal parts. The name of the fraction tells how many parts.`,
    "The first word of the fraction tells how many of those parts to take. Count what is in them.",
  ],
  unitFraction: (n: S) => [
    `Share ${n} into equal parts. The name of the fraction tells how many parts.`,
    "Count what is in one part.",
  ],
  smallerParts: (cut: S) => [
    cut,
    "Cut every part into the smaller parts. Count how many small parts are coloured.",
  ],
  drawFraction: (n: S, d: S) => `Draw a whole. Cut it into ${d} equal parts. Colour ${n} of them.`,
  drawAny: "Draw a whole. Cut it into equal parts and colour the fraction you know.",
  allSmallParts: (cut: S) => [
    cut,
    "Cut every part into equal smaller parts, until as many are coloured as the top number says.",
    "Count all the small parts in the whole.",
  ],
  percent: (p: S) => [
    `% means out of every hundred. How many times does ${p} fit into the whole hundred?`,
    "Share the amount into that many equal parts. Look at one part.",
  ],
  percentStep: (p: S) => [
    "% means out of every hundred. Share the amount into a hundred equal parts: that is 1%.",
    `Take as many of those parts as ${p} says.`,
  ],
  pie: (name: S) => [
    "The circle is all the learners. Share them equally between the parts.",
    `Count the parts for ${name}. Add up the learners in those parts.`,
  ],
  codeBreaker: [
    "In the first line all the shapes are the same. Share the total equally between them.",
    "Put that number in the second line. What is left is the other shape.",
  ],
  round: [
    "Find the two round numbers your number lies between.",
    "Find the number halfway between them. Before halfway: go down. Halfway or past it: go up.",
  ],
  roundDone: [
    "A rounded number ends in zeros: as many as the number you round to.",
    "Look at the end of your number. Is there still something to change?",
  ],
  tally: [
    "Every bundle has four marks and one across it. Count the marks in the bundles.",
    "Then count on for the loose marks.",
  ],
  tallyMore: "Do that for both. Then see how many more the bigger one has.",
  week: [
    "Say the days in order. Begin with Monday and put up a finger for each day.",
    "Stop just before you say Monday again. Count your fingers.",
  ],
  year: [
    "Say the months in order. Begin with January and make a mark for each month.",
    "Stop just before you say January again. Count your marks.",
  ],
  day: [
    "The short hand goes round the clock twice in a day: once before noon, once after.",
    "Count the hours in one round. Then double them.",
  ],
  marks: [
    "Look at the small marks round a clock. The hand goes past every mark in one round.",
    "Count them in fives, from one big number to the next, all the way round.",
  ],
  everyOne: "Is there more than one? Do the same for each one. Then add.",
  kilo: (small: S, big: S) => [
    "Kilo- means the same number in kilometre, kilogram and kilolitre. Which one do you know?",
    `Say how many ${small} go into one ${big}.`,
  ],
  milli: (small: S, big: S) => [
    `A small medicine spoon holds 5 ${small}. A big carton of milk holds one ${big}.`,
    `Think of a metre. How many millimetres are in it? One ${big} has just as many ${small}.`,
  ],
  ruler: (small: S, big: S) => [
    `Look at one ${big} on a ruler or a tape measure.`,
    `Count how many ${small} fit into it.`,
  ],
  toSmall: "Do the same for every big one in the question, and add.",
  toBig: "Compare that with the number in the question. How many times does it fit in?",
  square: [
    "Look at the sides first. How many are there? Are they all equally long?",
    "Then look at the corners. Does the corner of a page fit into each one?",
  ],
  factor: [
    "A factor goes into the number exactly, with nothing left over.",
    "Try each choice. Can you make equal groups of it, with nothing left over?",
  ],
  triangleArea: [
    "Draw a rectangle round the triangle, with the same base and the same height.",
    "The triangle covers half of that rectangle. Work out the rectangle first, then take half.",
  ],
  volume: [
    "Volume tells how many small cubes fill the box. Lay the bottom layer: length × width.",
    "The height tells how many layers there are. Count the cubes in all the layers.",
  ],
  prism: {
    faces: [
      "Faces are the flat surfaces. Count the top and the bottom.",
      "Then go round the sides and count every flat surface once.",
    ],
    edges: [
      "Edges are the lines where faces meet. Count them round the top, then round the bottom.",
      "Then count the ones that go from the top to the bottom.",
    ],
    vertices: [
      "Vertices are the corners. Count the corners round the top.",
      "Then count the corners round the bottom.",
    ],
  },
  pyramid: {
    faces: [
      "Faces are the flat surfaces. Begin with the base.",
      "Then go round and count every triangle that goes up from the base.",
    ],
    edges: [
      "Edges are the lines where faces meet. Count them round the base.",
      "Then count the ones that go up to the point.",
    ],
    vertices: [
      "Vertices are the corners. Count the corners round the base.",
      "Then count the point at the top.",
    ],
  },
  /** For a kind nobody expected here. */
  anyKind: [
    "Say in your own words what the question asks. What do you already know?",
    "Draw it, or do the first small part. Then look at what is still missing.",
  ],
};
export type BeginMessages = typeof beginEn;
