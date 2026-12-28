const { test } = require("node:test");
const assert = require("node:assert/strict");
const { answerFor, supported, optionWordHidden, wayOpened, wayChanged } = require("../livePractice.cjs");
const { subjectArtKey } = require("../subjectCarousel.cjs");

const tap = (format) => ({
  type: "tap",
  tap: {
    format,
    options: ["a", "b", "c"].map((key) => ({ key })),
    targets: ["1", "2", "3"].map((key) => ({ key })),
  },
});

test("single selection formats send the original key, not a local score", () => {
  for (const format of ["choose_one", "best_explanation", "word_bank", "true_false"]) {
    assert.equal(answerFor(tap(format), { keys: ["b"] }), "b");
    assert.equal(answerFor(tap(format), { keys: ["z"] }), null);
    assert.equal(answerFor(tap(format), { keys: ["a", "b"] }), null);
  }
});
test("multi-selection, ordering and word-building preserve the child's selections", () => {
  assert.equal(answerFor(tap("choose_all"), { keys: ["c", "a"] }), "c,a");
  assert.equal(answerFor(tap("choose_all"), { keys: ["a", "a"] }), null);
  assert.equal(answerFor(tap("order"), { keys: ["c", "a", "b"] }), "c,a,b");
  assert.equal(answerFor(tap("order"), { keys: ["c", "a"] }), null);
  assert.equal(answerFor(tap("build_word"), { keys: ["b", "a"] }), "b,a");
});
test("matching requires all pairs and distinct targets", () => {
  const q = tap("match");
  assert.equal(answerFor(q, { pairs: { a: "3", b: "1", c: "2" } }), "a:3,b:1,c:2");
  assert.equal(answerFor(q, { pairs: { a: "1", b: "1", c: "2" } }), null);
  assert.equal(answerFor(q, { pairs: { a: "1" } }), null);
});
test("numeric, multiple-choice and Afrikaans spelling encoding", () => {
  assert.equal(answerFor({ type: "numeric" }, { text: "1250" }), "1250");
  assert.equal(answerFor({ type: "numeric" }, { text: "12345678" }), null);
  assert.equal(answerFor({ type: "multiple_choice", choices: ["1", "2"] }, { keys: ["0"] }), "0");
  assert.equal(answerFor(tap("spell"), { text: "reën" }), "reën");
  assert.equal(answerFor(tap("spell"), { text: "two words" }), null);
});
test("unsupported pictures cannot silently become text-only questions", () => {
  const q = tap("choose_one");
  assert.equal(supported(q), true);
  assert.equal(supported({ ...q, tap: { ...q.tap, showWords: false } }), false);
  assert.equal(supported({ ...q, tap: { ...q.tap, picture: "cat" } }), false);
  assert.equal(supported({ ...q, tap: { ...q.tap, picture: { emoji: "🐈", word: "cat" } } }), true);
  assert.equal(
    supported({ ...q, tap: { ...q.tap, showWords: false, options: [{ key: "a", emoji: "🐈" }] } }),
    true,
  );
  assert.equal(supported({ type: "numeric", visual: { kind: "unknown" } }), false);
  assert.equal(supported({ type: "numeric", visual: {}, visualText: "Three groups" }), true);
});
test("live subject codes resolve to the existing artwork keys", () => {
  for (const [code, key] of Object.entries({
    MATH: "math",
    ENGHL: "english",
    AFRFAL: "afrikaans",
    NST: "science",
    SSG: "geography",
    SSH: "history",
    LS: "life",
    CADRAMA: "creative",
  }))
    assert.equal(subjectArtKey(code), key);
});

test("multiple-choice positions must be canonical strings", () => {
  const q = { type: "multiple_choice", choices: ["A", "B"] };
  for (const key of ["", " ", "00", "01", "-0", "1.0", "1e0", 0, null, "2"])
    assert.equal(answerFor(q, { keys: [key] }), null);
  assert.equal(answerFor(q, { keys: ["1"] }), "1");
});
test("picture-only options require a nonempty image for each option", () => {
  for (const options of [undefined, [], [{ key: "a", emoji: "" }], [{ key: "a", emoji: 123 }]])
    assert.equal(
      supported({ type: "tap", tap: { format: "choose_one", showWords: false, options } }),
      false,
    );
});

test("a hidden-words question never blanks a word-only option (A-SAF-5)", () => {
  const hide = { showWords: false };
  assert.equal(optionWordHidden(hide, { text: "j" }), false);
  assert.equal(optionWordHidden(hide, { text: "cat", emoji: "🐱" }), true);
  assert.equal(optionWordHidden({}, { text: "cat", emoji: "🐱" }), false);
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "..", "LivePractice.js"), "utf8");
  assert.doesNotMatch(src, /showWords === false \?|hideWord=\{tap\?\.showWords === false\}|tap\.showWords !== false &&/);
  assert.equal((src.match(/optionWordHidden\(tap, option\)/g) || []).length, 3);
});

test("which way of explaining was on the screen: the one opened, the other, and back again", () => {
  const first = wayOpened({ way: "lesson" });
  assert.equal(first.now, "lesson");
  assert.equal(wayChanged(first, true).now, "second_way");
  assert.equal(wayChanged(wayChanged(first, true), false).now, "lesson");
  // The server can open the second way first; "another way" is then the first one.
  assert.equal(wayChanged(wayOpened({ way: "second_way" }), true).now, "lesson");
  // An older server, or a word we do not know: nothing is told.
  assert.equal(wayOpened({}), null);
  assert.equal(wayOpened({ way: "x" }), null);
  assert.equal(wayChanged(null, true), null);
});
