const { test } = require("node:test");
const assert = require("node:assert/strict");
const { tokens, clues, move } = require("../practiceDesk.cjs");
const { answerFor } = require("../livePractice.cjs");

function highlighted(text, hint, maths = true) {
  const parts = tokens(text);
  assert.equal(parts.join(""), text);
  return [...clues(parts, hint, maths)].map((index) => parts[index]);
}
test("quantities and relationship words only receive guidance after help", () => {
  const en = "2 bottles each hold 29 ℓ. How much do they hold altogether, in ℓ?";
  const af = "2 bottels hou elk 29 ℓ. Hoeveel hou hulle altesaam, in ℓ?";
  assert.deepEqual(highlighted(en, false), []);
  assert.deepEqual(highlighted(en, true), ["2", "each", "29", "altogether"]);
  assert.deepEqual(highlighted(af, true), ["2", "elk", "29", "altesaam"]);
});
test("maths notation stays intact and repeated numbers can be marked separately", () => {
  const text = "29 + 29  1/2\nR1,50  10:25  2\u00a0000";
  assert.deepEqual(highlighted(text, true), ["29", "29", "1/2", "1,50", "10:25", "2\u00a0000"]);
  assert.deepEqual([...clues(tokens("29 + 29"), true, true)], [0, 4]);
});
test("language hints use prompt vocabulary and directions, never a hidden answer", () => {
  assert.deepEqual(
    highlighted("Which word describes the dog?", "Find the word that describes a noun.", false),
    ["describes", "Which"],
  );
  assert.deepEqual(highlighted("Watter dier slaap?", "Lees die teks.", false), ["Watter"]);
  assert.deepEqual(highlighted("Kies ’n woord.", undefined, false), []);
});
test("board stores literal working, supports undo and never changes answer encoding", () => {
  const start = { value: "", history: [] };
  const written = move(start, "2 × 29\n= 57");
  assert.equal(written.value, "2 × 29\n= 57");
  assert.deepEqual(move(move(written, ""), null), written);
  assert.equal(move(start, "a".repeat(500)).value.length, 360);
  assert.equal(answerFor({ type: "numeric" }, written), null);
  assert.equal(
    answerFor({ type: "multiple_choice", choices: ["57", "58"] }, { keys: ["1"], ...written }),
    "1",
  );
});

test("only expressly assisted practice may display tools", () => {
  const { allowsPracticeTools } = require("../practiceDesk.cjs");
  for (const activity of ["round", "quick", "puzzle", undefined]) {
    assert.equal(allowsPracticeTools({ activity, noHints: false }, "MATH"), true);
    assert.equal(allowsPracticeTools({ activity, noHints: true }, "MATH"), false);
    assert.equal(allowsPracticeTools({ activity }, "MATH"), false);
  }
  for (const kind of ["exam", "test", "mastery", "memory", "checkup", "unknown"]) {
    assert.equal(allowsPracticeTools({ kind, noHints: false }, "MATH"), false);
    assert.equal(allowsPracticeTools({ activity: kind, noHints: false }, "MATH"), false);
  }
});

test("only confirmed Maths sessions get a desk, including resumed rounds", () => {
  const { allowsPracticeTools, allowsPracticeHelp } = require("../practiceDesk.cjs");
  const view = (code) => ({
    noHints: false,
    kind: "practice",
    topic: { title: "Mathematics", subject: { code } },
  });
  assert.equal(allowsPracticeTools(view("MATH")), true);
  assert.equal(allowsPracticeTools(view(undefined)), false);
  assert.equal(allowsPracticeTools(view(undefined), "MATH"), true);
  for (const code of ["ENGHL", "AFRFAL", "NST", ""]) {
    assert.equal(allowsPracticeHelp(view(code)), true);
    assert.equal(allowsPracticeTools(view(code)), false);
    assert.equal(allowsPracticeTools(view(code), "MATH"), false);
    assert.equal(allowsPracticeTools(view("MATH"), code), false);
  }
});

test("every Maths grade and term has templates supported by assisted practice", () => {
  const { allowsPracticeTools } = require("../practiceDesk.cjs");
  const { supported } = require("../livePractice.cjs");
  for (let grade = 1; grade <= 7; grade++) {
    const { questions } = require(
      `../../data/curriculum/grade${grade}_maths_question_templates.json`,
    );
    for (let term = 1; term <= 4; term++) {
      const prefix = `G${grade}-T${term}-`;
      const rows = questions.filter((q) => q.objectiveCode.startsWith(prefix));
      assert.ok(rows.length, prefix);
      for (const current of rows) {
        assert.ok(supported(current), current.objectiveCode);
        assert.ok(
          allowsPracticeTools({
            noHints: false,
            activity: "round",
            topic: { subject: { code: "MATH" } },
            current,
          }),
          current.objectiveCode,
        );
      }
    }
  }
});

const { chalkExpression } = require("../chalkExpression.cjs");
function expression(prompt, ...words) {
  const parts = tokens(prompt);
  const marks = words.map((word) => parts.indexOf(word));
  assert.ok(marks.every((i) => i >= 0));
  return chalkExpression(parts, marks);
}
test("sandwiches go before friends in every highlighting order", () => {
  const prompt = "3 friends share 2 sandwiches equally. How much does each friend get?";
  for (const first of ["3", "equally", "2"]) {
    const rest = ["3", "equally", "2"].filter((word) => word !== first);
    assert.equal(expression(prompt, first, ...rest), "2 ÷ 3");
    assert.equal(expression(prompt, first, ...rest.reverse()), "2 ÷ 3");
  }
  assert.equal(expression(prompt, "3"), "3");
  assert.equal(expression(prompt, "share", "equally", "2", "3"), "2 ÷ 3");
  assert.equal(expression(prompt), "");
  assert.equal(expression("3 maats deel 2 toebroodjies gelykop.", "gelykop", "3", "2"), "2 ÷ 3");
  assert.equal(
    expression("12 sweets shared equally between 3 children.", "3", "12", "equally"),
    "12 ÷ 3",
  );
  assert.equal(
    expression("12 appels word gelykop tussen 3 kinders gedeel.", "3", "12", "gelykop"),
    "12 ÷ 3",
  );
});
test("recognises selected phrases without inventing a solution", () => {
  for (const [prompt, marks, expected] of [
    ["Put together 2 and 3", "3 2 Put together", "2 + 3"],
    ["Take away 2 from 8", "Take away 8 2", "8 − 2"],
    ["Subtract 3 from 7", "3 7 Subtract", "7 − 3"],
    ["2 bottles each hold 29 ℓ. How much altogether?", "29 2 altogether", "2 × 29"],
    ["2 bottels hou elk 29 ℓ.", "elk 2 29", "2 × 29"],
    ["3 is equal to three", "equal three 3", "3 = 3"],
    ["drie is gelyk aan 3", "drie gelyk 3", "3 = 3"],
    ["1/2 plus 0,25", "plus 1/2 0,25", "1/2 + 0,25"],
    ["4 × 9", "9 4 ×", "4 × 9"],
    ["3 equal parts", "3 equal", "3"],
    ["3 plus 2 minus 1", "3 2 plus minus 1", "3   2   1"],
    ["2 books and 3 pens", "2 3 books", "2   3"],
  ])
    assert.equal(expression(prompt, ...marks.split(" ")), expected, prompt);
});
test("highlight history, direct edits and personal notes stay local and undoable", () => {
  const prompt = "29 plus 29";
  const tap = (state, index) => move(state, { index, prompt, maths: true });
  const start = { value: "", auto: "", marks: [], history: [] };
  const notes = move(start, "my notes");
  const both = tap(tap(notes, 4), 0);
  const sum = tap(both, 2);
  assert.equal(sum.value, "29 + 29\nmy notes");
  assert.deepEqual(move(sum, null), both);
  assert.equal(tap(sum, null).value, notes.value);
  assert.equal(tap(sum, 0).value, "29 +\nmy notes");
  assert.deepEqual(move(move(sum, ""), null), sum);
  assert.equal(tap(move(sum, "I changed this"), null).value, "I changed this");
  assert.equal(tap(move(start, "x".repeat(360)), 0).value, "x".repeat(360));
});
