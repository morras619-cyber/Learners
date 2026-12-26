// "Show me how" on the phone: every picture the server can send is drawn, what must be tapped is
// always there, and a lesson this app does not know falls back to the words. How it looks is
// checked with pictures, not here.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { React, flatten, loadScreen, phone, render: renderNow, stored, window } = require("./fixtures/renderNative.cjs");
const { bigEnough } = require("./fixtures/bigEnough.cjs");
const lessonWords = require("./fixtures/lessonWords.json");
const { SCENE_KINDS, VISUAL_KINDS, playable, playableWords } = require("../sceneParts/lessonState.cjs");
const { default: HandsOnLesson, keySize } = loadScreen("HandsOnLesson.js");
const { default: WordLesson } = loadScreen("WordLesson.js");
const { default: LivePractice } = loadScreen("LivePractice.js");
const { saysItself, tapInPicture, spotsInPicture } = loadScreen("sceneParts/Picture.js");
const { nativeKinds } = loadScreen("PracticeVisual.js");
const { buddies } = loadScreen("mascotAssets.js");

// What the server really sends (src/lib/mobile-lesson.test.ts checks this file).
const { en: EN, af: AF } = lessonWords;
/** A moment passes before a tap, as with a child; `quick` is a second tap straight after. */
const clock = performance.now.bind(performance);
let later = 0;
performance.now = () => clock() + later;
const render = async (...args) => {
  const app = await renderNow(...args);
  return {
    ...app,
    quick: app.tap,
    tap: (name) => {
      later += 400;
      return app.tap(name);
    },
  };
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const pic = (picture, more) => ({ picture, words: `words of ${picture.kind}`, ...more });
const step = (show, more) => ({ say: "Look.", count: "Step 1 of 2", part: EN.watch, show, ...more });
const lessonOf = (steps, more) => ({
  band: "young", heading: EN.example, prompt: "6 − 1 = □", yours: true,
  headings: EN.headings, ways: [steps], words: EN.words, ...more,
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
/** Pictures of kind "visual" that say nothing themselves. */
const SILENT = {
  sticks: PICTURES.visual,
  strips: { kind: "visual", visual: { kind: "fractionStrips", strips: [{ n: 1, d: 2, label: "1/2" }, { n: 2, d: 4, label: "2/4" }] } },
  tomorrow: { kind: "visual", visual: { kind: "hologram" } },
};
const labelled = (app, words) => app.all().filter((n) => n.props?.accessibilityLabel === words).length;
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
    assert.equal(labelled(app, `words of ${kind}`), 1, kind);
    await app.layout(375, 667);
    bigEnough(app);
    await app.close();
  }
});

test("a child who listens hears each picture once, also sticks, strips and one this app does not know", async () => {
  const clockFace = { kind: "visual", visual: { kind: "clock", hour: 3, minute: 0 } };
  for (const [name, picture] of Object.entries({ ...SILENT, clockFace })) {
    assert.equal(saysItself(pic(picture)), name === "clockFace", name);
    const app = await show(lessonOf([step(pic(picture)), step(null)]));
    assert.equal(labelled(app, "words of visual"), 1, name);
    assert.equal(app.text().includes("words of visual"), name === "tomorrow", name);
    await app.close();
  }
});

test("the notice that a teacher has not checked it yet stands on every step", async () => {
  const lesson = lessonOf([step(pic(PICTURES.dots)), step(null)]);
  for (const [lang, notice] of [[0, "Prototype - content not yet teacher-reviewed"], [1, "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie"]]) {
    const maths = await show(lesson, { lang });
    assert.ok(maths.text().includes(notice));
    await maths.tap("Next");
    assert.ok(maths.text().includes(notice));
    await maths.close();
    const words = await render(React.createElement(WordLesson, { lesson: wordLesson, lang, buddy: buddies.fox, onClose() {} }));
    assert.ok(words.text().includes(notice));
    await words.close();
  }
});

test("a double tap never presses the button that has just come in its place", async () => {
  const act = { kind: "tap", ask: "jump", say: "Tap to jump.", frames: [pic({ ...PICTURES.jumps, shown: 0 })], taps: 1 };
  let ended = 0;
  const maths = await show(lessonOf([step(null), step(pic(PICTURES.jumps), { act }), step(null, { say: "Start at 9." })]), { onClose: () => ended++ });
  await maths.tap("Next");
  await maths.quick("Show me"); // the second tap of a double tap
  assert.ok(maths.buttons().some((b) => maths.nameOf(b) === "Tap to jump."), "the jump is still the child's");
  await maths.tap("Show me");
  await maths.quick("Next");
  assert.ok(!maths.text().includes("Start at 9."));
  await maths.tap("Next");
  await maths.quick("I'm ready");
  assert.equal(ended, 0);
  await maths.tap("I'm ready");
  assert.equal(ended, 1);
  await maths.close();

  const words = await render(React.createElement(WordLesson, { lesson: wordLesson, buddy: buddies.fox, onClose: () => ended++ }));
  await words.tap("Next");
  await words.quick("I'm ready");
  assert.equal(ended, 1);
  await words.tap("I'm ready");
  assert.equal(ended, 2);
  await words.close();
});

test("long numbers to choose from fit their buttons on the smallest phones, tick and all", async () => {
  for (const column of [320, 375, 390])
    for (const texts of [["3 105", "3 095", "3 195"], ["12 000", "1 200", "120"], ["7", "8"]]) {
      const size = keySize(texts, column - 24);
      const key = (column - 24 - 10 * (texts.length - 1)) / texts.length;
      const longest = Math.max(...texts.map((x) => x.length));
      assert.ok(longest * 0.6 * size <= key - 16, `${texts} at ${column}`);
      assert.ok(size >= 18, `${texts} at ${column}: ${size}`);
    }
  const act = {
    kind: "pick", ask: "answer", say: "Which?", before: null, right: 0, spots: false, goOn: false,
    options: [{ text: "3 105" }, { text: "3 095", reply: "Count the tens again." }, { text: "3 195", reply: "Look at the hundreds." }],
  };
  const app = await show(lessonOf([step(null, { act }), step(null)]));
  await app.layout(320, 568);
  await app.tap("3 105");
  const tick = app.all().find((n) => n.type === "Icon" && n.props.name === "checkmark-circle");
  assert.ok(tick);
  const box = app.all().find((n) => n.children?.includes(tick));
  assert.equal(flatten(box.props.style).position, "absolute"); // takes no room from the number
  await app.close();
});

test("very big text: the lion's words stop growing, and an arrow says that there is more", async () => {
  window.fontScale = 2;
  try {
    const app = await show(lessonOf([step(pic(PICTURES.dots), { say: "Look at the rows." }), step(null)]));
    const said = app.all().find((n) => n.type === "Text" && n.children.some((c) => c.text === "Look at the rows."));
    assert.equal(said.props.maxFontSizeMultiplier, 1.6);
    const arrow = () => app.all().some((n) => n.type === "Icon" && n.props.name === "chevron-down");
    const middle = app.all().find((n) => n.type === "ScrollView" && n.props.onContentSizeChange);
    await app.layout(375, 400);
    middle.props.onContentSizeChange(375, 380);
    await app.settle();
    assert.equal(arrow(), false);
    middle.props.onContentSizeChange(375, 700);
    await app.settle();
    assert.equal(arrow(), true);
    middle.props.onScroll({ nativeEvent: { contentOffset: { y: 300 } } });
    await app.settle();
    assert.equal(arrow(), false);
    await app.close();
  } finally {
    window.fontScale = 1;
  }
});

test("with movement on, the rest runs by itself; closing it halfway stops the clock", async (t) => {
  const jump = (shown) => pic({ ...PICTURES.jumps, shown }, { words: `${shown} jumps` });
  const act = { kind: "tap", ask: "jump", say: "Tap to jump.", frames: [jump(0), jump(1)], taps: 1 };
  const lesson = lessonOf([step(jump(2), { act }), step(null)]);
  phone.reduceMotion = false;
  try {
    const app = await show(lesson);
    phone.said.length = 0;
    await app.tap("Tap to jump.");
    assert.deepEqual(phone.said, ["1 jumps"]); // not all at once
    assert.ok(app.buttons().find((b) => app.nameOf(b) === "Show me").props.disabled);
    await wait(500);
    await app.settle();
    assert.deepEqual(phone.said, ["1 jumps", "2 jumps"]);
    await app.tap("Next");
    assert.ok(app.text().includes("9 − 2"));
    await app.close();

    const left = await show(lesson);
    const started = t.mock.method(global, "setTimeout");
    const stopped = t.mock.method(global, "clearTimeout");
    phone.said.length = 0;
    await left.tap("Tap to jump.");
    const [clockOfRun] = started.mock.calls.filter((c) => c.arguments[1] === 420).map((c) => c.result);
    const stops = () => stopped.mock.calls.some((c) => c.arguments[0] === clockOfRun);
    assert.ok(clockOfRun);
    assert.equal(stops(), false);
    await left.close();
    assert.equal(stops(), true);
    await wait(500);
    await left.settle();
    assert.deepEqual(phone.said, ["1 jumps"]);
  } finally {
    phone.reduceMotion = true;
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
    words: AF.words, band: "older",
  });
  const app = await show(lesson, { lang: 1, onClose: (first) => (ended = [first]) });
  await app.tap("Wys my");
  assert.ok(app.text().includes("It is 7."));
  await app.tap("Wys my 'n ander manier");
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
  band: "young", language: "en", prompt: "Which ones are cold?", words: EN.wordLesson,
  ways: [[
    { say: "Try a word.", count: "Step 1 of 2", act: { kind: "try", frame: "The ___ is cold.", cards: [
      { text: "fire", emoji: "🔥", place: null, fits: false, reply: "Fire is hot." }, { text: "ice", emoji: "🧊", place: null, fits: true, reply: "Yes, ice is cold." }] } },
    { say: "Ask: is it cold?", count: "Step 2 of 2", show: ["[ice] is cold"] },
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

test("a word lesson: cards go in their right order, a card of a later turn waits, and one that does not belong says why", async () => {
  const card = (text, place, reply) => ({ text, fits: place !== null, reply, place });
  const lesson = {
    ...wordLesson,
    ways: [[
      { say: "Put them in order.", count: "Step 1 of 2", act: { kind: "order", cards: [
        card("the dog", 1, "Then who ran."), card("Look,", 0, "This starts it."), card("purple", null, "Nothing here is purple."), card("ran.", 2, "The full stop ends it."),
      ] } },
      { say: "Read it again.", count: "Step 2 of 2" },
    ]],
  };
  const app = await render(React.createElement(WordLesson, { lesson, buddy: buddies.fox, onClose() {} }));
  const cards = () => app.buttons().map(app.nameOf).filter((n) => ["the dog", "Look,", "purple", "ran."].some((t) => n.includes(t)));
  await app.tap("the dog"); // not its turn yet: it stays, nothing is "wrong"
  assert.equal(cards().length, 4);
  assert.doesNotMatch(app.text(), /wrong|score/i);
  await app.tap("purple");
  assert.ok(app.text().includes("Nothing here is purple."));
  for (const [text, reply, left] of [["Look,", "This starts it.", 3], ["the dog", "Then who ran.", 2], ["ran.", "The full stop ends it.", 1]]) {
    await app.tap(text);
    assert.ok(app.text().includes(reply), text);
    assert.equal(cards().length, left, text);
  }
  bigEnough(app);
  await app.tap("Next");
  assert.ok(app.text().includes("Read it again."));
  await app.close();
});

test("a lesson with a broken part is not played, so the child gets the words", () => {
  const good = lessonOf([step(pic(PICTURES.lines)), step(null)]);
  assert.ok(playable(good));
  for (const lines of [undefined, null, "x", [null], [[null]], [[{ text: 3 }]]]) {
    assert.equal(playable(lessonOf([step(pic({ kind: "lines", lines }))])), null);
    const act = { kind: "tap", ask: "answer", say: "Tap.", frames: [pic({ kind: "lines", lines })], taps: 1 };
    assert.equal(playable(lessonOf([step(null, { act })])), null);
  }
  const words = (part) => ({ ...wordLesson, ways: [[{ say: "Read.", count: "Step 1 of 1", ...part }]] });
  assert.ok(playableWords(words({ show: ["[ice]"], emoji: "🧊" })));
  for (const part of [{ show: "ice" }, { show: [null] }, { show: {} }, { show: null }, { act: null }, { act: { kind: "sing", cards: [] } }])
    assert.equal(playableWords(words(part)), null, JSON.stringify(part));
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

test("Android's back button closes the lesson, not the round, and gives no first move", async () => {
  const lesson = lessonOf([step(pic(PICTURES.jumps)), step(null, { say: "Start at 9." })]);
  const app = await open({
    practice: async () => view(number),
    examplePractice: async () => ({ version: 1, prompt: "6 − 1 = □", steps: [{ say: "Old words." }], lesson }),
  });
  await app.tap("Show me how");
  await app.tap("Next");
  await app.androidBack();
  assert.ok(!app.all().some((n) => n.type === "Modal"));
  assert.ok(app.text().includes("9 − 2 = □"));
  assert.ok(!app.text().includes("Start at 9."));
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
  const lesson = lessonOf([step(pic(PICTURES.jumps), { say: "Jump back 2." })], { prompt: null, heading: EN.own });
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
