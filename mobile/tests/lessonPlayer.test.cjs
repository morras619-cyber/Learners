// "Show me how" on the phone: every picture the server can send is drawn, what must be tapped is
// always there, and a lesson this app does not know falls back to the words. How it looks is
// checked with pictures, not here.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { React, flatten, loadScreen, phone, render: renderNow, stored, window } = require("./fixtures/renderNative.cjs");
const { bigEnough } = require("./fixtures/bigEnough.cjs");
const lessonWords = require("./fixtures/lessonWords.json");
const { MARKS, SCENE_KINDS, TAP_ASKS, VISUAL_KINDS, playable, playableWords } = require("../sceneParts/lessonState.cjs");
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
const GRAPH = { kind: "barGraph", step: 1, bars: [{ label: "Apples", value: 3 }, { label: "Pears", value: 5 }] };
const PICTO = { kind: "pictograph", thing: "apple", per: 2, rows: [{ label: "Mia", count: 6 }, { label: "Sipho", count: 4 }] };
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
  clock: { kind: "clock", hour: 9, minute: 35, focus: "long", rim: [{ at: 40, n: 5 }], turns: 1.5, tally: true },
  parts: { kind: "parts", total: 7, part: 5, open: true, ring: "rest" },
  joined: { kind: "joined", parts: [{ n: 5, label: "5 g" }, { n: 2, label: "2 g" }] },
  stars: { kind: "stars", n: 13, mark: { on: "ten" } },
  graph: { kind: "graph", graph: GRAPH, lit: [{ bar: 1, second: false }], side: 2, guides: true, tops: true },
  graphPiece: { kind: "graphPiece", graph: GRAPH, bar: 0, second: false, from: 0, to: 3, counted: 1 },
  picto: { kind: "picto", graph: PICTO, lit: [0], showKey: true, key: true, under: "each", totals: "value" },
  plates: { kind: "plates", count: 4, size: 2, filled: 4, said: 1, total: "8" },
  drawn: {
    kind: "drawn", w: 300, h: 160, lit: 1, alt: "", taps: [[50, 80], [150, 80]], spots: [[50, 80], [150, 80]],
    parts: [
      { is: "poly", ink: "shape", pts: [[20, 20], [80, 20], [80, 80]] }, { is: "circle", ink: "ring", at: [50, 50], r: 20 },
      { is: "count", ink: "word", at: [50, 80], t: "1", from: 1 }, { is: "count", ink: "word", at: [150, 80], t: "2", from: 2 },
      { is: "text", ink: "good", at: [200, 80], t: "3/4" }, { is: "text", ink: "word", at: [240, 80], t: "🐟" },
      { is: "arrow", ink: "lit", pts: [[20, 150], [90, 150]] }, { is: "path", ink: "line", d: "M0 0 L10 10" },
      { is: "tomorrow", ink: "sparkle" },
    ],
  },
};
/** Pictures of kind "visual" that say nothing themselves. */
const SILENT = {
  sticks: PICTURES.visual,
  strips: { kind: "visual", visual: { kind: "fractionStrips", strips: [{ n: 1, d: 2, label: "1/2" }, { n: 2, d: 4, label: "2/4" }] } },
  table: { kind: "visual", visual: { kind: "table", top: "In", bottom: "Out", columns: [["1", "4"], ["2", null]] } },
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

test("very big text on a small phone: the buttons stand under the step, not over its words", async () => {
  const inScroll = (app, name) => {
    const has = (n) => !!n?.children?.some((c) => (c.props?.accessibilityLabel ?? "") === name || has(c));
    return app.all().some((n) => n.type === "ScrollView" && has(n));
  };
  const old = { ...window };
  try {
    for (const [width, height, fontScale, under] of [[375, 553, 2, true], [320, 568, 1.5, true], [667, 375, 1.3, true], [375, 553, 1, false], [667, 375, 1, false], [390, 844, 2, false], [768, 1024, 2, false]]) {
      Object.assign(window, { width, height, fontScale });
      const app = await show(lessonOf([step(null), step(null)]));
      assert.equal(inScroll(app, EN.words.next), under, `lesson ${width}x${height} at ${fontScale}`);
      await app.tap(EN.words.next);
      assert.ok(offered(app, EN.words.done) && offered(app, EN.words.again));
      await app.close();
      if (height < 480) continue; // there the whole page scrolls, with the solution in it
      const own = await atSolution(PARTS, { viewportHeight: height });
      assert.equal(inScroll(own, "Next step"), under, `solution ${width}x${height} at ${fontScale}`);
      await own.close();
    }
  } finally {
    Object.assign(window, old);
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
  const { clock: face, graph, graphPiece, plates, drawn } = PICTURES;
  const further = { ...face, rim: [...face.rim, { at: 45, n: 10 }] };
  assert.deepEqual([tapInPicture(pic(face), further, "fives"), tapInPicture(pic(face), face, "fives")], [true, false]);
  assert.equal(tapInPicture(pic(graph), graph, "side"), true);
  assert.equal(tapInPicture(pic(graphPiece), graphPiece, "line"), true);
  assert.equal(tapInPicture(pic({ ...graphPiece, counted: 3 }), graphPiece, "line"), false);
  assert.equal(tapInPicture(pic(plates), plates, "plate"), false);
  assert.equal(tapInPicture(pic(plates), plates, "sayPlate"), true);
  assert.equal(tapInPicture(pic({ ...plates, filled: 1 }), plates, "plate"), true);
  assert.equal(tapInPicture(pic(PICTURES.dots), PICTURES.dots, "turn"), true);
  assert.equal(tapInPicture(pic(drawn), drawn, "drawn"), true);
  assert.deepEqual([spotsInPicture(pic(graph)), spotsInPicture(pic(drawn)), spotsInPicture(pic({ ...drawn, spots: undefined }))], [true, true, false]);
});

test("the new things to tap are in the picture, one big place at a time", async () => {
  const { clock: face, graph, graphPiece, plates, dots, drawn } = PICTURES;
  const cases = {
    fives: [face, { ...face, rim: [...face.rim, { at: 45, n: 10 }] }], side: [graph, { ...graph, side: 3 }],
    line: [graphPiece, { ...graphPiece, counted: 2 }], plate: [{ ...plates, filled: 1, said: 0 }, { ...plates, filled: 2 }],
    sayPlate: [plates, { ...plates, said: 2 }], turn: [dots, { ...dots, rows: 6, cols: 2 }], drawn: [drawn, { ...drawn, lit: 2 }],
  };
  assert.deepEqual(Object.keys(cases).filter((x) => !TAP_ASKS.includes(x)), []);
  for (const [ask, [from, to]] of Object.entries(cases)) {
    const act = { kind: "tap", ask, say: `Tap ${ask}.`, frames: [pic(from)], taps: 1 };
    const app = await show(lessonOf([step(pic(to), { say: "That is it.", act }), step(null)]));
    await app.layout(375, 667);
    assert.equal(app.buttons().filter((b) => app.nameOf(b) === `Tap ${ask}.`).length, 1, ask);
    bigEnough(app);
    await app.tap(`Tap ${ask}.`);
    assert.ok(app.text().includes("That is it."), ask);
    await app.close();
  }
});

test("which bar? The bars themselves are the answers, and a wrong one gets a kind sentence", async () => {
  const act = {
    kind: "pick", ask: "bar", say: "Find Pears. Tap its bar.", spots: true, goOn: false, right: 1,
    before: pic({ kind: "graph", graph: GRAPH, askBar: true }),
    options: [{ text: "Apples", reply: "That is the bar of Apples." }, { text: "Pears" }],
  };
  const app = await show(lessonOf([step(pic(PICTURES.graph), { say: "That is the bar you need.", act }), step(null)]));
  await app.layout(375, 667);
  bigEnough(app);
  await app.tap("Apples");
  assert.ok(app.text().includes("That is the bar of Apples."));
  await app.tap("Pears");
  assert.ok(app.text().includes("That is the bar you need."));
  await app.close();
});

test("everything a step can point at is drawn without breaking a picture", async () => {
  const { jumps, ruler, dots, bar, chart, area, lines, stars, visual } = PICTURES;
  const strips = SILENT.strips;
  const by = {
    start: jumps, land: jumps, count: jumps, far: jumps, span: jumps, spans: ruler, rows: dots, row: dots, split: dots, all: dots,
    rest: bar, one: bar, part: bar, each: strips, open: area, heads: area, left: chart, names: chart, later: chart, worth: chart,
    called: visual, piece: lines, cols: SILENT.table, ten: stars, five: stars, sum: PICTURES.drawn,
  };
  assert.deepEqual(Object.keys(by).sort(), [...MARKS].sort());
  const more = {
    spans: { spans: [{ from: 0, to: 2, text: "MARK" }] }, rows: { by: 7 }, split: { n: 1 }, part: { n: 2 }, called: { names: ["MARK", "three"] },
    piece: { from: 0, to: 1 }, cols: { cols: [0], jumps: [{ row: "top", from: 0, to: 1, text: "+1" }] },
  };
  for (const [on, picture] of Object.entries(by)) {
    const app = await show(lessonOf([step(pic({ ...picture, mark: { on, text: "MARK", ...more[on] } })), step(null)]));
    await app.layout(375, 667);
    if (["far", "span", "spans", "row", "all", "one", "part", "each", "open", "heads", "worth", "called", "cols", "sum"].includes(on))
      assert.match(app.text(), /MARK/, on);
    if (on === "rows") assert.match(app.text(), /14/);
    await app.close();
  }
});

test("'Now you' brings back the child's own question with its picture, or the answers it needs", async () => {
  const lesson = lessonOf([step(pic(PICTURES.lines)), step(null, { say: "Now you." })]);
  const at = async (own, ownPicture) => {
    const app = await show(lesson, { own, ownPicture });
    await app.layout(375, 667);
    await app.tap("Next");
    return app;
  };
  let app = await at("How many like pears?", { visual: GRAPH, visualText: "A graph.", choices: ["3", "5"] });
  assert.equal(labelled(app, "How many like pears? A graph."), 1);
  assert.match(app.text(), /Pears/);
  await app.close();
  app = await at("Which fraction is bigger?", { choices: ["1/2", "1/4"] });
  assert.equal(labelled(app, "Which fraction is bigger? 1/2, 1/4"), 1);
  await app.close();
  app = await at("9 − 2 = □", { choices: ["7", "6"] }); // says enough without them
  assert.equal(labelled(app, "9 − 2 = □"), 1);
  await app.close();
});

const judge = {
  kind: "judge", clue: "Ice is cold.", about: "What is ___ cold?", kept: "You kept:", items: [{ text: "ice", emoji: "🧊" }, { text: "fire" }],
  buttons: [{ text: "Yes", keep: true, reply: "Now the next one." }, { text: "No", keep: false, reply: "Why not?" }, { text: "Not sure", keep: true, reply: "Keep it for now." }],
  end: { none: "Look again.", one: "Does it fit?", many: "Compare them." },
};
const clueLesson = (act, more) => ({
  band: "young", language: "en", own: true, prompt: "Use your clue", words: EN.wordLesson,
  ways: [[{ say: "Do you see it here?", count: "Step 1 of 1", act }], [{ say: "Another way.", count: "Step 1 of 1", show: ["What is cold?"], clue: "Ice is cold." }]], ...more,
});
test("use your clue: the child decides about each answer, and nothing says which one is right", async () => {
  let ended = null;
  const play = () => render(React.createElement(WordLesson, { lesson: clueLesson(judge), buddy: buddies.fox, onClose: (x) => (ended = [x]) }));
  let app = await play();
  bigEnough(app);
  assert.ok(!app.text().includes("An example"), "it is about the child's own question");
  assert.equal(labelled(app, "Ice is cold."), 1);
  assert.equal(labelled(app, "What is ... cold?"), 1);
  assert.ok(!app.text().includes(EN.wordLesson.anotherWay), "first this way");
  await app.tap("Yes");
  assert.ok(app.text().includes("Now the next one."));
  assert.equal(labelled(app, "fire"), 1);
  await app.quick("No"); // a second tap straight after is not an answer about the next one
  assert.equal(labelled(app, "fire"), 1);
  await app.tap("No");
  assert.ok(app.text().includes("Does it fit?"));
  assert.equal(labelled(app, "You kept: ice."), 1);
  assert.doesNotMatch(app.text(), /right|wrong|score|✓|✗/i);
  await app.tap(EN.wordLesson.anotherWay);
  assert.equal(labelled(app, "Ice is cold."), 1);
  await app.tap("I'm ready");
  assert.deepEqual(ended, [undefined], "no first move: nothing goes under the question");
  await app.close();
  for (const [a, b, say] of [["No", "No", "Look again."], ["Yes", "Not sure", "Compare them."]]) {
    app = await play();
    await app.tap(a);
    await app.tap(b);
    assert.ok(app.text().includes(say));
    await app.close();
  }
});

test("use your clue, in pairs: easiest first, fewer partners each time, any pair may be made", async () => {
  const pairs = { ...judge, items: [{ text: "ice" }, { text: "fire" }], partners: ["hot", "cold"], start: "Which one goes with it?", end: { one: "Take that pair away.", many: "Say each pair." } };
  const app = await render(React.createElement(WordLesson, { lesson: clueLesson(pairs), buddy: buddies.fox, onClose() {} }));
  bigEnough(app);
  await app.tap("fire");
  assert.ok(app.text().includes("Which one goes with it?"));
  await app.tap("cold"); // does not fit, and the app does not know that
  assert.ok(app.text().includes("Take that pair away."));
  assert.ok(!app.buttons().some((b) => app.nameOf(b) === "fire"));
  await app.tap("ice");
  assert.ok(!app.buttons().some((b) => app.nameOf(b) === "cold"));
  await app.tap("hot");
  assert.ok(app.text().includes("Say each pair."));
  assert.match(app.text(), /fire – cold/);
  await app.close();
});

test("a tick or a cross on a tapped card, only where the lesson has one", async () => {
  const cards = [["cherries", "yes"], ["banana", "no"], ["tomato"]].map(([text, mark]) => ({ text, mark, place: null, fits: text === "banana", reply: `${text}!` }));
  const lesson = { ...wordLesson, ways: [[{ say: "Tap.", count: "Step 1 of 1", act: { kind: "try", cards } }]] };
  const app = await render(React.createElement(WordLesson, { lesson, buddy: buddies.fox, onClose() {} }));
  assert.doesNotMatch(app.text(), /[✓✗]/);
  await app.tap("tomato");
  assert.doesNotMatch(app.text(), /[✓✗]/);
  await app.tap("cherries");
  await app.tap("banana");
  assert.match(app.text(), /✓/);
  assert.match(app.text(), /✗/);
  await app.close();
});

test("a clue lesson with a broken part is not played", () => {
  assert.ok(playableWords(clueLesson(judge)));
  const broken = [
    { clue: undefined }, { items: [] }, { items: [{}] }, { buttons: undefined }, { buttons: [{ text: "Yes" }] }, { end: {} }, { kept: null },
    { partners: ["a"], start: undefined }, { partners: [1], start: "x" }, { kind: "tomorrow" },
  ];
  for (const part of broken) assert.equal(playableWords(clueLesson({ ...judge, ...part })), null, JSON.stringify(part));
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

test("the answer takes along the way that was open last: by hand, back again, or not known", async () => {
  const words = [[{ say: "One way.", count: "Step 1 of 1" }], [{ say: "Other way.", count: "Step 1 of 1" }]];
  const lesson = lessonOf([step(pic(PICTURES.jumps))], { ways: [[step(pic(PICTURES.jumps))], [step(pic(PICTURES.dots))]] });
  const [more, back] = [EN.wordLesson.anotherWay, "Back to the first way"];
  for (const [way, taps, expected] of [
    ["lesson", 0, "lesson"], ["lesson", 1, "second_way"], ["lesson", 2, "lesson"],
    ["second_way", 0, "second_way"], ["second_way", 1, "lesson"], [undefined, 1, undefined],
  ]) for (const withWords of [false, true]) {
    let sent;
    const app = await open({
      practice: async () => (withWords ? view(tapQuestion, { wordLesson: true }) : view(number)),
      examplePractice: async () => ({
        version: 1, prompt: "x", steps: [{ say: "Old words." }], ...(way && { way }),
        ...(withWords ? { wordLesson: { ...wordLesson, ways: words } } : { lesson }),
      }),
      answerPractice: async (_token, _id, body) => ((sent = body), { version: 1, correct: true, correctAnswer: "7", workedStep: "", tutor: null, finished: false, help: null }),
    });
    if (withWords) await app.tap("Hint");
    await app.tap("Show me how");
    for (let i = 0; i < taps; i++) await app.tap([more, back][i]);
    await app.tap("I'm ready");
    if (withWords) await app.tap("snow");
    else await app.type("Your answer", "7");
    await app.tap("Check answer");
    assert.equal(sent.way, expected, `${way} ${taps} ${withWords}`);
    assert.equal("way" in sent, expected !== undefined);
    await app.close();
  }
});

test("only the plain steps in words: which way that was is not known, and nothing is told", async () => {
  let sent;
  const app = await open({
    practice: async () => view(number),
    examplePractice: async () => ({ version: 1, prompt: "x", steps: [{ say: "Old words." }], way: "second_way", lesson: { band: "young" } }),
    answerPractice: async (_token, _id, body) => ((sent = body), { version: 1, correct: true, correctAnswer: "7", workedStep: "", tutor: null, finished: false, help: null }),
  });
  await app.tap("Show me how");
  assert.ok(app.text().includes("Old words."));
  await app.type("Your answer", "7");
  await app.tap("Check answer");
  assert.equal("way" in sent, false);
  await app.close();
});

test("a shorter round: the phone says it while the round runs and at the end", async () => {
  const lengthNote = "word:shorter today";
  let app = await open({ practice: async () => ({ ...view(number), lengthNote }) });
  assert.ok(app.text().includes(lengthNote));
  await app.close();
  app = await open({ practice: async () => ({ ...view(number), completed: true, current: null, activity: "mastery", total: 7, correctCount: 7, passMark: 7, shorter: true, lengthNote }) });
  assert.ok(app.text().includes(lengthNote));
  assert.doesNotMatch(app.text(), /Challenge done|tomorrow/i);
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

/** A round with the one learner look, where a worked solution comes with the answer. */
const openCalm = (api, more) => {
  stored.clear();
  const { SketchLook } = loadScreen("SketchParts.js");
  const screen = React.createElement(LivePractice, { api, token: "child", sessionId: "p1", lang: 0, buddy: buddies.lion, onClose() {}, onExpired() {}, ...more });
  return render(React.createElement(SketchLook.Provider, { value: "senior" }, screen));
};
const SOLVED = lessonOf([], { prompt: null, yours: false, solved: true, wayFrom: 1, ways: [
  [step(pic(PICTURES.jumps), { say: "First my own 12." }), step(pic(PICTURES.dots), { say: "Then halve it." }), step(pic(PICTURES.bar), { say: "Check: 2 × 6 = 12." })],
  [step(pic(PICTURES.dots), { say: "Rows of tiles." }), step(pic(PICTURES.bar), { say: "So 2 × 6." })],
] });
const hard = { prompt: "Write 12 as a product", type: "multiple_choice", choices: ["a 2 × 6", "b 3 × 5", "c 4 × 4"], visual: null };
const fresh = { ...hard, prompt: "Write 18 as a product", choices: ["d 2 × 9", "e 3 × 5", "f 4 × 4"] };
const again = { step: "again", ruledOut: ["1"], hint: null, canShowExample: false, given: null };
const gaveUp = { correctAnswer: "2 × 6", workedStep: "Short why.", tutor: null, lesson: SOLVED };
const noModal = (app) => assert.ok(!app.all().some((n) => n.type === "Modal"));
const offered = (app, name) => app.buttons().some((b) => app.nameOf(b).includes(name));

test("give up on a worked-out kind: the answer with the first step at once, step by step, then the new one", async () => {
  const sent = [];
  const twin = { step: "twin", first: gaveUp, twin: fresh };
  let now = view(hard, { help: again });
  const api = {
    practice: async () => now,
    helpPractice: async (_t, _id, body) => {
      sent.push(body);
      if (!body.gaveUp) return { version: 1, outcome: "twin_wrong", finished: false, help: null, explained: gaveUp };
      now = view(hard, { help: twin });
      return { version: 1, outcome: "shown", finished: false, help: twin, explained: gaveUp };
    },
  };
  let app = await openCalm(api);
  // Before giving up: neither the answer as an answer, nor a step.
  assert.ok(!app.text().includes("First my own 12.") && !app.text().includes("The right answer"));
  await app.tap("Show me the answer");
  for (const words of ["Here's how it works.", "The right answer", "2 × 6", "First my own 12.", "Write 12 as a product"]) assert.ok(app.text().includes(words), words);
  noModal(app);
  // The new question waits; the way to it is there at the first step already.
  assert.ok(!app.text().includes("Write 18 as a product"));
  assert.ok(offered(app, "Try a new one"));
  assert.ok(!offered(app, "Show me the steps") && !offered(app, EN.wordLesson.anotherWay));
  await app.tap("Next step");
  assert.ok(app.text().includes("Then halve it.") && app.text().includes("The right answer"));
  await app.tap(EN.wordLesson.anotherWay);
  assert.ok(app.text().includes("Rows of tiles."));
  await app.tap("Back to the first way");
  await app.tap("Next step");
  await app.tap("Back");
  assert.ok(app.text().includes("First my own 12."));
  await app.close();
  // Opened again half-way: the same answer and first step, and nothing was sent for looking.
  app = await openCalm(api);
  assert.ok(app.text().includes("First my own 12.") && !app.text().includes("Write 18"));
  assert.deepEqual(sent, [{ index: 0, step: "again", gaveUp: true }]);
  // Skipping the steps: the new question stands alone, without the answer of the first.
  await app.tap("Try a new one");
  assert.ok(app.text().includes("Write 18 as a product") && !app.text().includes("First my own 12."));
  await app.tap("e 3 × 5");
  await app.tap("Check answer");
  assert.deepEqual(sent[1], { index: 0, step: "twin", answer: "1" });
  // Wrong again: what happened, this one worked out in the same way, and then on.
  assert.ok(app.text().includes("Not right yet. Let's keep practising it."));
  assert.ok(app.text().includes("First my own 12.") && offered(app, "Next question"));
  await app.close();
});

test("no new question to give: the answer and its first step, and on with the round", async () => {
  const app = await openCalm({
    practice: async () => view(hard, { help: again }),
    helpPractice: async () => ({ version: 1, outcome: "shown", finished: false, help: null, explained: gaveUp }),
  });
  await app.tap("Show me the answer");
  assert.ok(app.text().includes("First my own 12.") && !app.text().includes("Short why."));
  assert.ok(app.text().includes("Here's the answer. Let's keep practising it."));
  assert.ok(offered(app, "Next question") && !offered(app, "Try a new one"));
  noModal(app);
  await app.close();
});

// ---------- "Which part is confusing?" ----------
const pickStep = step(pic(PICTURES.dots), { say: "So there are two.", act: {
  kind: "pick", ask: "number", say: "How many factors does 19 have?", before: pic(PICTURES.dots), right: 1, spots: false, goOn: false,
  options: [{ text: "one", reply: "19 fits too." }, { text: "two" }, { text: "three", reply: "Only two fit." }],
} });
const last = (n) => step(pic(PICTURES.bar), { say: `For 12, ${n}.` });
/** As the server sends it: the steps once, and the last step for each way the child can come from. */
const partAt = (key, label, at, steps = pickStep) => ({
  key, label, prompt: "Which one is prime: 27 or 19?", wayFrom: 0,
  ways: [[steps], [step(pic(PICTURES.jumps), { say: "List the factors." })]],
  back: [
    { at, steps: [last("3 is prime"), last("3 is prime")] },
    { at: 0, steps: [last("one row"), last("one row")] },
  ],
});
const PARTS = { title: "Which part is confusing?", backTo: "On to your 12", items: [
  partAt("prime", "What a prime number is", 2), partAt("factors", "Finding factors", 1),
  partAt("divide", "Dividing", 2), partAt("stop", "When to stop testing", 2), { key: "unsure", label: "I'm not sure" },
] };
/** The child gave up on 12. Nothing that is done with a part may ask the server anything. */
const atSolution = (parts = PARTS, more) => {
  const first = { ...gaveUp, lesson: { ...SOLVED, ...(parts && { parts }) } };
  const never = (name) => async () => assert.fail(`${name} was called`);
  let calls = 0;
  return openCalm({
    practice: async () => (calls++ ? assert.fail("practice was called again") : view(hard, { help: { step: "twin", first, twin: fresh } })),
    answerPractice: never("answer"), helpPractice: never("help"), examplePractice: never("example"),
  }, more);
};

test("which part is confusing: offered with the other way, five choices, and one tap back", async () => {
  const app = await atSolution();
  assert.ok(!offered(app, PARTS.title)); // the first step: nothing to be confused by yet
  await app.tap("Next step");
  assert.ok(offered(app, PARTS.title));
  await app.tap(PARTS.title);
  for (const { label } of PARTS.items) assert.ok(offered(app, label), label);
  assert.ok(app.text().includes("2 × 6") && !app.text().includes("Then halve it."));
  noModal(app);
  await app.tap(PARTS.backTo);
  assert.ok(app.text().includes("Then halve it.") && offered(app, PARTS.title));
  // "I'm not sure" is the other way, from its first step; and back again from there.
  await app.tap(PARTS.title);
  await app.tap("I'm not sure");
  assert.ok(app.text().includes("Rows of tiles."));
  await app.tap(PARTS.title);
  await app.tap("I'm not sure");
  assert.ok(app.text().includes("First my own 12."));
  await app.close();
});

test("a part is played: one thing to try, and it ends at the right step of the solution", async () => {
  const app = await atSolution();
  const play = async (name, end) => {
    await app.tap(PARTS.title);
    await app.tap(name);
    assert.ok(app.text().includes("How many factors does 19 have?"));
    await app.tap("three");
    assert.ok(app.text().includes("Only two fit."));
    await app.tap("two");
    await app.tap("Next");
    assert.ok(app.text().includes(end));
    // The list behind the lesson has a button with the same words: this is the lesson's own.
    const done = app.buttons().filter((b) => app.nameOf(b) === "On to your 12");
    assert.equal(done.length, 2);
    later += 400;
    done[1].props.onPress();
    await wait(20);
    noModal(app);
  };
  // The part belongs to step 3, but this child is at step 2: nothing is jumped over.
  await app.tap("Next step");
  await play("What a prime number is", "For 12, 3 is prime.");
  assert.ok(app.text().includes("Then halve it.") && !app.text().includes("Check: 2 × 6"));
  await app.tap("Next step");
  await play("What a prime number is", "For 12, 3 is prime.");
  assert.ok(app.text().includes("Check: 2 × 6 = 12.") && !app.text().includes("Write 18"));
  await play("Finding factors", "For 12, 3 is prime.");
  assert.ok(app.text().includes("Then halve it."));
  // Closed half-way: back where the child was in the solution, never out of the round.
  await app.tap(PARTS.title);
  await app.tap("Dividing");
  await app.tap("Close");
  noModal(app);
  assert.ok(app.text().includes("Then halve it."));
  // From the second way: the last step of that way, and back to that way.
  await app.tap(EN.wordLesson.anotherWay);
  await app.tap("Next step");
  await play("When to stop testing", "For 12, one row.");
  assert.ok(app.text().includes("Rows of tiles."));
  await app.close();
});

test("a server that sends no parts, or parts this app cannot play: the solution as it was", async () => {
  const labels = { ...PARTS, items: PARTS.items.map(({ key, label }) => ({ key, label })) };
  for (const parts of [null, {}, { title: "Which part is confusing?" }, labels]) {
    const app = await atSolution(parts);
    await app.tap("Next step");
    assert.ok(offered(app, EN.wordLesson.anotherWay) && !offered(app, PARTS.title));
    await app.close();
  }
  // One part that cannot be played is left out; the others stay.
  const some = { ...PARTS, items: [{ ...PARTS.items[0], ways: [[{}]] }, ...PARTS.items.slice(1)] };
  const app = await atSolution(some);
  await app.tap("Next step");
  await app.tap(PARTS.title);
  assert.ok(!offered(app, "What a prime number is") && offered(app, "Finding factors"));
  await app.close();
});

test("a quick double tap on Next step stays in the solution; the way out works a moment later", async () => {
  const app = await atSolution();
  await app.tap("Next step");
  await app.tap("Next step");
  await app.quick("Try a new one");
  assert.ok(app.text().includes("Check: 2 × 6 = 12.") && !app.text().includes("Write 18"));
  const out = app.buttons().find((b) => app.nameOf(b) === "Try a new one");
  assert.ok(!out.props.disabled && !out.props.accessibilityState?.disabled);
  await app.tap("Try a new one");
  assert.ok(app.text().includes("Write 18 as a product"));
  await app.close();
});

test("the second way: both links at every step, in the same order as on the website", async () => {
  const app = await atSolution();
  const links = () => app.buttons().map(app.nameOf).filter((x) => [EN.wordLesson.anotherWay, "Back to the first way", PARTS.title, "Try a new one"].includes(x));
  await app.tap("Next step");
  assert.deepEqual(links(), [EN.wordLesson.anotherWay, PARTS.title, "Try a new one"]);
  await app.tap(EN.wordLesson.anotherWay);
  assert.ok(app.text().includes("Rows of tiles.") && !app.text().includes("Here's how it works."));
  assert.deepEqual(links(), ["Back to the first way", PARTS.title, "Try a new one"]);
  await app.close();
});

test("right answers, rounds without help, and the look before: no steps by themselves", async () => {
  for (const [opening, more, correct] of [[openCalm, {}, true], [openCalm, { noHints: true }, false], [open, {}, false]]) {
    const app = await opening({
      practice: async () => view(hard, more),
      answerPractice: async () => ({ version: 1, correct, finished: false, help: null, ...gaveUp }),
    });
    await app.tap("a 2 × 6");
    await app.tap("Check answer");
    assert.ok(!app.text().includes("First my own 12."));
    await app.close();
  }
});

test("who shows the example: the child's own animal all the way, and with the intelligent home off the lion first", async () => {
  const { SketchLook } = loadScreen("SketchParts.js");
  const faces = (app) =>
    app.all().filter((n) => n.type === "BuddyPortrait").map((n) => Object.keys(buddies).find((k) => buddies[k] === n.props.buddy));
  const hands = lessonOf([step(pic(PICTURES.jumps), { say: "Jump back." }), step(null, { say: "Start at 9." })]);
  const words = { ...wordLesson, ways: [[{ say: "Ask: is it cold?", count: "", show: ["ice"] }, { say: "Now you. Ask it.", count: "", show: ["Which is hot?"] }]] };
  for (const look of ["young", "middle", false])
    for (const own of ["fox", "rhino"])
      for (const [Lesson, lesson] of [[HandsOnLesson, hands], [WordLesson, words]]) {
        const app = await render(
          React.createElement(SketchLook.Provider, { value: look },
            React.createElement(Lesson, { lesson, own: "9 − 2 = □", buddy: buddies[own], lang: 0, onClose() {} })),
        );
        assert.deepEqual(faces(app), [look ? own : "lion"], `${look} ${own}: the example`);
        assert.ok(!app.text().includes("Now you"));
        await app.tap("Next");
        assert.deepEqual(faces(app), [own], `${look} ${own}: the child's turn`);
        // It is the words that say whose turn it is.
        assert.ok(app.text().includes("Now you"));
        await app.close();
      }
});

test("a main button that cannot be used yet: one look everywhere, and a screen reader hears it", async () => {
  const { SketchLook, InkButton, OFF, OFF_TEXT } = loadScreen("SketchParts.js");
  const { Action } = loadScreen("LiveCheckup.js");
  const { Question } = loadScreen("LivePractice.js");
  const h = React.createElement;
  const question = { question: number, lang: 0, busy: false, buddy: buddies.fox, onAnswer() {}, onExample() {} };
  const pages = {
    "PIN page": [h(InkButton, { label: "Go", disabled: true }), "Go"],
    "check-up": [h(Action, { label: "Go", primary: true, disabled: true }), "Go"],
    "practice test": [h(Question, question), "Check answer"],
    "practice desk": [h(Question, { ...question, assisted: true, mathsDesk: true, board: { history: [] }, onBoard() {} }), "Check answer"],
  };
  for (const [page, [screen, name]] of Object.entries(pages)) {
    const app = await render(h(SketchLook.Provider, { value: "middle" }, screen));
    const button = app.all().find((n) => n.props?.accessibilityRole === "button" && (app.nameOf(n) ?? "").includes(name));
    assert.ok(button, page);
    const style = flatten(typeof button.props.style === "function" ? button.props.style({ pressed: false }) : button.props.style);
    assert.equal(style.backgroundColor, OFF.backgroundColor, page);
    assert.equal(style.opacity ?? 1, 1, `${page}: the words do not fade`);
    const label = app.all().find((n) => n.type === "Text" && app.nameOf(n) === name);
    assert.equal(flatten(label.props.style).color, OFF_TEXT.color, page);
    assert.equal(button.props.accessibilityState?.disabled, true, page);
    await app.close();
  }
  const light = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
  };
  assert.ok(light(OFF.backgroundColor) / light(OFF_TEXT.color) >= 4.5);
});

test("a question this phone cannot show: its message stands on the white sheet, as the questions do", async () => {
  const { SketchLook } = loadScreen("SketchParts.js");
  const { Question } = loadScreen("LivePractice.js");
  const h = React.createElement;
  for (const look of ["middle", false]) {
    const app = await render(h(SketchLook.Provider, { value: look },
      h(Question, { question: { ...number, type: "hologram" }, lang: 0, busy: false, buddy: buddies.fox, onAnswer() {} })));
    assert.match(app.text(), /Your progress is saved/);
    const white = app.all().some((n) => n.type === "View" && flatten(n.props.style ?? {}).backgroundColor === "#fff");
    assert.equal(white, !!look);
    await app.close();
  }
});
