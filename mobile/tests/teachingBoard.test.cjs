const { test } = require("node:test");
const assert = require("node:assert/strict");
const { quantityOf, boardIds, boardDisplay } = require("../teachingBoard.cjs");

// "4 pens cost R116. How many rand do 7 pens cost?" split the way the desk splits a prompt.
const parts = ["4", " pens cost ", "R", "116", ". How many rand do ", "7", " pens cost?"];
const board = {
  quantities: [
    { id: "count", start: 0, end: 1, label: "4 pens" },
    { id: "cost", start: 12, end: 16, label: "R116" },
    { id: "want", start: 35, end: 36, label: "7 pens" },
  ],
  words: {
    ready: "Tap to work it out",
    notEnough: "Mark the numbers you need.",
    next: "Next step",
  },
};

test("tapping R or 116 marks the whole amount", () => {
  assert.deepEqual(quantityOf(board, parts, 2), [2, 3]);
  assert.deepEqual(quantityOf(board, parts, 3), [2, 3]);
  assert.deepEqual(quantityOf(board, parts, 0), [0]);
  assert.equal(quantityOf(board, parts, 1), null);
});

test("marked quantities come out in prompt order, whatever order they were tapped", () => {
  assert.deepEqual(boardIds(board, parts, [5, 3, 0]), ["count", "cost", "want"]);
  assert.deepEqual(boardIds(board, parts, [0, 5]), ["count", "want"]);
  assert.deepEqual(boardIds(board, parts, [1, 4]), []);
});

test("the chalkboard shows labels, the server's steps, or the neutral prompt; never its own sums", () => {
  assert.equal(boardDisplay(board, [], null), null);
  assert.deepEqual(boardDisplay(board, ["count"], null), { text: "4 pens", say: "", more: false });
  assert.deepEqual(boardDisplay(board, ["count", "want"], { steps: [], notEnough: true }), {
    text: "Mark the numbers you need.",
    say: "",
    more: false,
  });
  const steps = [
    { text: "116 ÷ 4 = 29", say: "one pen" },
    { text: "29 × 7 = 203", say: "seven pens" },
  ];
  assert.deepEqual(boardDisplay(board, ["count", "cost", "want"], { steps, more: false }), {
    text: "116 ÷ 4 = 29\n29 × 7 = 203",
    say: "seven pens",
    more: false,
  });
  // Before the server answers, marking two quantities shows only their labels.
  assert.deepEqual(boardDisplay(board, ["count", "cost"], null), {
    text: "4 pens, R116",
    say: "",
    more: false,
  });
});
