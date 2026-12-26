// "Show me how" on the phone: every picture the server can send is drawn, what must be tapped is
// always there, and a lesson this app does not know falls back to the words. How it looks is
// checked with pictures, not here.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { React, loadScreen, render, stored } = require("./fixtures/renderNative.cjs");
const { bigEnough } = require("./fixtures/bigEnough.cjs");
const { SCENE_KINDS, VISUAL_KINDS, playable } = require("../sceneParts/lessonState.cjs");
const { default: HandsOnLesson } = loadScreen("HandsOnLesson.js");
const { default: WordLesson } = loadScreen("WordLesson.js");
const { default: LivePractice } = loadScreen("LivePractice.js");
const { tapInPicture, spotsInPicture } = loadScreen("sceneParts/Picture.js");
const { nativeKinds } = loadScreen("PracticeVisual.js");
const { buddies } = loadScreen("mascotAssets.js");

const WORDS = {
  en: {
    title: "Show me how", example: "An example", yourQuestion: "Your question", next: "Next", back: "Back",
    again: "Again", done: "I'm ready", close: "Close", anotherWay: "Show me another way",
    firstWay: "Show me the first way", you: "Now you", showMe: "Show me", choose: "Choose the answer.",
    open: "Show me the steps",
  },
  af: {
    title: "Wys my hoe", example: "’n Voorbeeld", yourQuestion: "Jou vraag", next: "Volgende", back: "Terug",
    again: "Weer", done: "Ek is reg", close: "Maak toe", anotherWay: "Wys my ’n ander manier",
    firstWay: "Wys my die eerste manier", you: "Nou jy", showMe: "Wys my", choose: "Kies die antwoord.",
    open: "Wys my die stappe",
  },
};
const pic = (picture, more) => ({ picture, words: `words of ${picture.kind}`, ...more });
const step = (show, more) => ({ say: "Look.", count: "1 / 2", part: "I show you", show, ...more });
const lessonOf = (steps, more) => ({
  band: "young", heading: "An example", prompt: "6 − 1 = □", yours: "Now you",
  headings: ["Ones", "Tens", "Hundreds"], ways: [steps], words: WORDS.en, ...more,
});
const token = (text, tone) => ({ text, tone });
const PICTURES = {
  jumps: { kind: "jumps", stops: [6, 5, 4], labels: ["−1", "−1"], shown: 1 },
  ruler: { kind: "ruler", from: 0, to: 4, marks: [{ at: 0, label: "0", tone: "muted" }, { at: 2, label: "2/4", tone: "answer" }] },
  sharing: { kind: "sharing", total: 6, kids: 3, rounds: 1 },
  grouping: { kind: "grouping", total: 7, size: 3, made: 3 },
  groups: { kind: "groups", total: 6, size: 2 },
  dots: { kind: "dots", rows: 2, cols: 6, splitAt: 5 },
  bar: { kind: "bar", d: 5, a: 2, b: 1 },
  blocks: { kind: "blocks", text: "24", blocks: { hundreds: 0, tens: 2, ones: 4 } },
  lines: { kind: "lines", lines: [[token("3 + □", "units"), token("= 1/2", "answer")]] },
  chart: { kind: "chart", numbers: [342, 351], highlight: 1 },
  area: { kind: "area", rowParts: [3], colParts: [20, 4], filled: 1 },
  areaGap: { kind: "areaGap", rowParts: [3], colParts: [20, 4], filled: 1 },
  anim: { kind: "anim", anim: { kind: "equivalent", n: 1, d: 2, k: 3, missing: "top", phase: 2 } },
  visual: { kind: "visual", visual: { kind: "bundles", tens: 2, ones: 3 } },
};
const show = (lesson, more, options) =>
  render(
    React.createElement(HandsOnLesson, { lesson, own: "9 − 2 = □", buddy: buddies.fox, lang: 0, onClose() {}, ...more }),
    options,
  );

test("the app's list of question pictures is the one it can draw", () => {
  assert.deepEqual([...VISUAL_KINDS].sort(), [...nativeKinds].sort());
  assert.deepEqual(Object.keys(PICTURES).sort(), [...SCENE_KINDS].sort());
});

test("every kind of picture is drawn, not told, and has its words for a child who listens", async () => {
  for (const [kind, picture] of Object.entries(PICTURES)) {
    const app = await show(lessonOf([step(pic(picture)), step(null)]));
    assert.ok(!app.text().includes(`words of ${kind}`), `${kind} is not drawn`);
    if (kind !== "visual")
      assert.ok(app.all().some((n) => n.props?.accessibilityLabel === `words of ${kind}`), kind);
    await app.layout(375, 667);
    bigEnough(app);
    await app.close();
  }
});

test("a picture of tomorrow, or a broken one, is told in words and the lesson goes on", async () => {
  let caught = 0;
  for (const [picture, ask] of [
    [{ kind: "hologram" }, "jump"],
    [{ kind: "visual", visual: { kind: "hologram" } }, "cut"],
    [{ kind: "anim", anim: { kind: "hologram" } }, "cut"],
    [{ kind: "jumps" }, "jump"],
    [{ kind: "chart", numbers: null }, "left"],
    [PICTURES.bar, "wave"],
  ]) {
    const act = { kind: "tap", ask, say: "Tap it.", frames: [pic(picture)], taps: 1 };
    const app = await show(lessonOf([step(pic(PICTURES.bar), { act }), step(null)]), {}, { caught: () => caught++ });
    if (picture !== PICTURES.bar) assert.ok(app.text().includes(`words of ${picture.kind}`), picture.kind);
    await app.tap("Tap it.");
    await app.tap("Next");
    assert.ok(app.text().includes("9 − 2"));
    await app.close();
  }
  assert.equal(caught, 2);
});

test("the child makes the jumps, chooses, gets a kind sentence, and ends on the own question", async () => {
  const jump = (shown) => pic({ ...PICTURES.jumps, shown });
  const lesson = lessonOf([
    step(jump(0)),
    step(jump(2), { part: "We do it together", act: { kind: "tap", ask: "jump", say: "Tap to make the jump.", frames: [jump(0), jump(1)], taps: 2 } }),
    step(pic(PICTURES.lines), {
      say: "So 4.",
      act: {
        kind: "pick", ask: "answer", say: "What is left?", before: jump(2), right: 1, spots: false, goOn: false,
        options: [{ text: "5", reply: "5 is only one jump." }, { text: "4" }],
      },
    }),
    step(null, { say: "Start at 9.", part: "Now you" }),
  ]);
  let ended = null;
  const app = await show(lesson, { onClose: (first) => (ended = [first]) });
  await app.tap("Next");
  await app.tap("Tap to make the jump.");
  await app.tap("Tap to make the jump.");
  await app.tap("Next");
  await app.tap("5");
  assert.ok(app.text().includes("5 is only one jump."));
  assert.doesNotMatch(app.text(), /wrong|score/i);
  bigEnough(app);
  await app.tap("4");
  assert.ok(app.text().includes("So 4."));
  await app.tap("Next");
  assert.ok(app.text().includes("9 − 2 = □"));
  await app.tap("I'm ready");
  assert.deepEqual(ended, ["Start at 9."]);
  await app.close();
});

test("'Show me' does the step; another way; leaving early gives no first move", async () => {
  const act = { kind: "pick", ask: "answer", say: "Which?", before: null, right: 0, spots: false, goOn: false, options: [{ text: "7" }, { text: "8" }] };
  let ended = null;
  const lesson = lessonOf([step(null, { act, say: "It is 7." })], {
    ways: [[step(null, { act, say: "It is 7." })], [step(pic(PICTURES.dots), { say: "In rows." })]],
    words: WORDS.af, band: "older",
  });
  const app = await show(lesson, { lang: 1, onClose: (first) => (ended = [first]) });
  await app.tap("Wys my");
  assert.ok(app.text().includes("It is 7."));
  await app.tap("Wys my ’n ander manier");
  assert.ok(app.text().includes("In rows."));
  await app.tap("Maak toe");
  assert.deepEqual(ended, [undefined]);
  await app.close();
});

test("a tap has its place in the picture; one that has none becomes a button", () => {
  const { jumps, bar, ruler, blocks, lines } = PICTURES;
  assert.equal(tapInPicture(pic(jumps), jumps, "jump"), true);
  assert.equal(tapInPicture(pic({ ...jumps, shown: 2 }), jumps, "jump"), false);
  assert.equal(tapInPicture(pic(bar), bar, "colour"), true);
  assert.equal(tapInPicture(pic(bar), bar, "jump"), false);
  assert.equal(tapInPicture(pic({ ...ruler, marks: [] }), ruler, "land"), true);
  assert.equal(tapInPicture(pic(blocks), blocks, "openTenBlock"), true);
  assert.equal(tapInPicture(pic(blocks), blocks, "openHundredBlock"), false);
  assert.equal(tapInPicture(null, null, "jump"), false);
  assert.deepEqual([spotsInPicture(pic(lines)), spotsInPicture(pic(bar)), spotsInPicture(null)], [true, false, false]);
});

const wordLesson = {
  band: "young", language: "en", prompt: "Which ones are cold?", words: WORDS.en,
  ways: [[
    { say: "Try a word.", count: "1 / 2", act: { kind: "try", frame: "The ___ is cold.", cards: [
      { text: "fire", emoji: "🔥", fits: false, reply: "Fire is hot." }, { text: "ice", emoji: "🧊", fits: true, reply: "Yes, ice is cold." }] } },
    { say: "Ask: is it cold?", count: "2 / 2", show: ["[ice] is cold"] },
  ]],
};
test("a word lesson: a word goes into the sentence, the lion says why, and the way on is never locked", async () => {
  let ended = null;
  const app = await render(React.createElement(WordLesson, { lesson: wordLesson, buddy: buddies.fox, onClose: (x) => (ended = [x]) }));
  await app.tap("fire");
  assert.ok(app.text().includes("Fire is hot."));
  await app.tap("ice");
  assert.ok(app.text().includes("Yes, ice is cold."));
  bigEnough(app);
  await app.tap("Next");
  assert.ok(app.text().includes("ice is cold"));
  await app.tap("I'm ready");
  assert.deepEqual(ended, ["Ask: is it cold?"]);
  await app.close();
});

const view = (current, more) => ({
  version: 1, sessionId: "p1", topic: { id: "t1", title: "Adding" }, kind: "practice", index: 0, total: 2,
  completed: false, noHints: false, help: null, xpEarned: 0, current, ...more,
});
const number = { prompt: "9 − 2 = □", type: "numeric", visual: null };
const tapQuestion = {
  prompt: "Which is cold?", type: "tap",
  tap: { format: "choose_one", hint: "Think of winter.", options: [{ key: "a", text: "snow" }, { key: "b", text: "fire" }] },
};
const open = (api) => {
  stored.clear();
  return render(
    React.createElement(LivePractice, { api, token: "child", sessionId: "p1", lang: 0, buddy: buddies.lion, onClose() {}, onExpired() {} }),
  );
};

test("in a real round: the lesson opens over the question, and its first move stays under it", async () => {
  const lesson = lessonOf([step(pic(PICTURES.jumps)), step(null, { say: "Start at 9." })]);
  const app = await open({
    practice: async () => view(number),
    examplePractice: async () => ({ version: 1, prompt: "6 − 1 = □", steps: [{ say: "Old words." }], lesson }),
  });
  await app.tap("Show me how");
  assert.ok(app.all().some((n) => n.type === "Modal"));
  assert.ok(!app.text().includes("Old words."));
  await app.tap("Next");
  await app.tap("I'm ready");
  assert.ok(!app.all().some((n) => n.type === "Modal"));
  assert.ok(app.text().includes("Start at 9."));
  await app.close();
});

test("a server from before, or a lesson this app cannot play, still gives the words", async () => {
  for (const lesson of [undefined, null, { band: "young" }, { ways: [[]] }, "x"]) {
    assert.equal(playable(lesson), null);
    const app = await open({
      practice: async () => view(number),
      examplePractice: async () => ({ version: 1, prompt: "6 − 1 = □", steps: [{ say: "Old words." }], ...(lesson !== undefined && { lesson }) }),
    });
    await app.tap("Show me how");
    assert.ok(app.text().includes("Old words."));
    await app.close();
  }
});

test("a hand-written question offers its lesson beside the hint, only when the server has one", async () => {
  for (const has of [true, false]) {
    const app = await open({
      practice: async () => view(tapQuestion, has ? { wordLesson: true } : {}),
      examplePractice: async () => ({ version: 1, prompt: wordLesson.prompt, steps: [{ say: "Try a word." }], wordLesson }),
    });
    const offered = () => app.buttons().some((b) => app.nameOf(b).includes("Show me how"));
    assert.equal(offered(), false);
    await app.tap("Hint");
    assert.equal(offered(), has);
    if (has) {
      await app.tap("Show me how");
      assert.ok(app.text().includes("Which ones are cold?"));
    }
    await app.close();
  }
});

test("steps without one picture are written out, as before", async () => {
  const app = await open({
    practice: async () => view(number),
    answerPractice: async () => ({
      version: 1, correct: false, finished: false, correctAnswer: "7", workedStep: "9 − 2 = 7",
      tutor: [{ say: "Count back 2." }], lesson: lessonOf([step(null, { say: "Count back 2." })], { prompt: null }),
    }),
  });
  await app.type("Your answer", "8");
  await app.tap("Check answer");
  assert.ok(app.text().includes("Count back 2."));
  assert.ok(!app.buttons().some((b) => app.nameOf(b).includes("Show me the steps")));
  await app.close();
});

test("after a wrong answer: the answer, and the steps of the child's own question on asking", async () => {
  const lesson = lessonOf([step(pic(PICTURES.jumps), { say: "Jump back 2." })], { prompt: null, heading: "Your question" });
  const app = await open({
    practice: async () => view(number),
    answerPractice: async () => ({
      version: 1, correct: false, finished: false, correctAnswer: "7", workedStep: "9 − 2 = 7",
      tutor: [{ say: "Old tutor line." }], lesson,
    }),
  });
  await app.type("Your answer", "8");
  await app.tap("Check answer");
  assert.ok(app.text().includes("9 − 2 = 7"));
  assert.ok(!app.text().includes("Old tutor line."));
  await app.tap("Show me the steps");
  assert.ok(app.text().includes("Jump back 2."));
  await app.tap("I'm ready");
  assert.ok(!app.all().some((n) => n.type === "Modal"));
  await app.close();
});
