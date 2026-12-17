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
