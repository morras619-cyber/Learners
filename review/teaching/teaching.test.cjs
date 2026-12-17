// WUI5d review harness tests. Maintainer-side: this file reads the private library through
// walks.cjs and is never staged in the review bundle.
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  compile,
  projectFrame,
} = require("../../docs/specs/master-teaching-library/mtl5b/consolidate.cjs");
const { screenFor, leaks, PRIVATE, INPUTS } = require("./envelope.cjs");
const { applyAction, touched, PHYSICAL } = require("./transitions.cjs");
const { build } = require("./walks.cjs");
const { FORMATS, EXTRA, MIN_TOUCH, layout } = require("./layout.cjs");
const inputs = require("./inputs.cjs");

const library = compile();
const walks = build();
const LOCALES = ["en", "af"];
const routes = (l, locale) => [...l[locale].direct, ...l[locale].coach];
const clone = (x) => structuredClone(x);

test("the library is the authoritative eleven lessons and 188 frames", () => {
  assert.equal(library.lessons.length, 11);
  assert.equal(
    library.lessons.reduce((n, l) => n + l.frames.length, 0),
    188,
  );
  assert.equal(walks.lessons.length, 11);
});

for (const locale of LOCALES) {
  test(locale + " • every authored frame and independent task is accepted", () => {
    const kinds = {};
    for (const lesson of library.lessons)
      for (const f of lesson.frames) {
        const kind = screenFor(projectFrame(lesson, f.id, locale));
        assert.ok(kind, `${lesson.lessonId}/${f.id}`);
        kinds[kind] = (kinds[kind] ?? 0) + 1;
      }
    assert.deepEqual(kinds, { assisted: 183, "neutral-prediction": 4, "visual-prediction": 1 });
  });

  test(locale + " • the two routes of every lesson reach every frame", () => {
    for (const [i, l] of walks.lessons.entries()) {
      const lesson = library.lessons[i];
      const seen = new Set(routes(l, locale).map((f) => f.frameId ?? "task:" + f.taskId));
      assert.equal(seen.size, lesson.frames.length + lesson.independentTaskIds.length, l.key);
      for (const route of [l[locale].direct, l[locale].coach]) {
        const solo = route.filter((f) => f.mode === "independent");
        assert.equal(solo.length, lesson.independentTaskIds.length);
        assert.deepEqual(route.slice(-solo.length), solo, "independent tasks come last");
        for (const f of route) assert.equal(f.locale, locale);
      }
    }
  });
}

test("Afrikaans is authored text, not a copy of the English", () => {
  for (const l of walks.lessons) {
    const en = routes(l, "en"),
      af = routes(l, "af");
    assert.equal(en.length, af.length);
    en.forEach((f, i) => {
      const words = (x) => JSON.stringify([x.prompt, x.look ?? "", x.action?.label ?? ""]);
      // A prompt made only of numbers and symbols is the same in both languages.
      if (/^[\["\]0-9 /+\-−×÷=?,.]*$/.test(words(f))) return;
      assert.notEqual(words(f), words(af[i]), `${l.key}/${f.frameId ?? f.taskId}`);
    });
  }
});

test("all four independent input kinds occur and are supported", () => {
  const used = new Set(
    walks.lessons.flatMap((l) => routes(l, "en").filter((f) => f.input).map((f) => f.input)),
  );
  used.delete("choice");
  assert.deepEqual([...used].sort(), [...INPUTS].sort());
});

test("no route, answer key or authoring data reaches the storyboards", () => {
  const text = JSON.stringify(walks);
  for (const key of PRIVATE)
    if (key !== "source") assert.ok(!text.includes(`"${key}":`), key);
  // `source` appears only as the start slot of a physical move.
  const sources = text.match(/"source":/g)?.length ?? 0;
  const moves = walks.lessons
    .flatMap((l) => LOCALES.flatMap((loc) => routes(l, loc)))
    .filter((f) => f.action?.kind === "movePiece").length;
  assert.equal(sources, moves);
  for (const banned of ["correctOptionId", "onCorrect", "onOther", "acceptance", "nextFrame"])
    assert.ok(!text.includes(banned), banned);
});

test("tampered envelopes are refused", () => {
  const frames = walks.lessons.flatMap((l) => routes(l, "en"));
  const assisted = frames.find((f) => screenFor(f) === "assisted" && f.action.kind === "choose");
  const neutral = frames.find((f) => screenFor(f) === "neutral-prediction");
  const solo = frames.find((f) => f.mode === "independent");
  const move = frames.find((f) => f.action?.kind === "movePiece");
  const bad = [
    { ...clone(assisted), route: { kind: "finish" } },
    { ...clone(assisted), action: { ...clone(assisted.action), correctOptionId: "option-1" } },
    { ...clone(solo), answer: "3/4" },
    { ...clone(solo), input: "free-text" },
    { ...clone(neutral), attention: [] },
    { ...clone(neutral), models: [] },
    { ...clone(move), source: "private" },
    { ...clone(move), reviewOnly: false },
    { ...clone(move), locale: "zu" },
  ];
  const wrongSlot = clone(move);
  wrongSlot.action.source.index = (wrongSlot.action.source.index + 1) % 2;
  wrongSlot.action.pieceId = "missing.piece";
  bad.push(wrongSlot);
  const unknownTarget = clone(assisted);
  unknownTarget.attention = [{ role: "focus", targets: ["nowhere"], why: "x" }];
  bad.push(unknownTarget);
  for (const [i, f] of bad.entries()) assert.equal(screenFor(f), null, "case " + i);
  assert.ok(leaks({ a: [{ b: { onCorrect: "x" } }] }));
});

test("every physical action lands exactly on the next authored picture", () => {
  let checked = 0;
  for (const lesson of library.lessons)
    for (const locale of LOCALES)
      for (const f of lesson.frames) {
        if (!PHYSICAL.includes(f.action.kind)) continue;
        const now = projectFrame(lesson, f.id, locale);
        const after = projectFrame(lesson, f.route.frameId, locale);
        const strip = (m) => m.map(({ label, ...rest }) => rest);
        assert.deepEqual(strip(applyAction(now.models, now.action)), strip(after.models));
        assert.ok(touched(now.action).length > 0);
        checked++;
      }
  assert.equal(checked, 114);
});

test("transitions never change the frame they were given", () => {
  const f = walks.lessons[0].en.direct.find((x) => x.action?.kind === "splitParts");
  const before = JSON.stringify(f.models);
  applyAction(f.models, f.action);
  assert.equal(JSON.stringify(f.models), before);
});

test("the library uses only models, actions and moments the renderer draws", () => {
  const frames = walks.lessons.flatMap((l) => routes(l, "en")).filter((f) => f.models);
  const kinds = new Set(frames.flatMap((f) => f.models.map((o) => o.kind)));
  const geometries = new Set(
    frames.flatMap((f) => f.models.filter((o) => o.kind === "pieces").map((o) => o.geometry)),
  );
  const actions = new Set(frames.map((f) => f.action.kind));
  assert.deepEqual([...kinds].sort(), ["counters", "grid", "groups", "numberLine", "pieces"]);
  assert.deepEqual([...geometries].sort(), ["liquid", "sector", "strip"]);
  for (const a of actions)
    assert.ok(
      [...PHYSICAL, "choose", "continue", "newExample", "finishTeaching"].includes(a),
      a,
    );
});

test("answer entry is neutral and covers whole numbers, fractions, mixed numbers and yes/no", () => {
  let s = inputs.start("fraction");
  for (const d of "12") s = inputs.reduce(s, { type: "digit", digit: d });
  assert.equal(inputs.complete(s), false);
  s = inputs.reduce(s, { type: "focus", slot: "d" });
  s = inputs.reduce(s, { type: "digit", digit: "4" });
  assert.equal(inputs.describe(s), "12/4");
  assert.equal(inputs.complete(s), true);
  s = inputs.reduce(s, { type: "erase" });
  s = inputs.reduce(s, { type: "erase" });
  assert.equal(s.active, "n", "an empty box steps back");

  let m = inputs.start("mixed-or-fraction");
  m = inputs.reduce(m, { type: "focus", slot: "whole" });
  m = inputs.reduce(m, { type: "digit", digit: "2" });
  assert.equal(inputs.complete(m), false);
  m = inputs.reduce(m, { type: "focus", slot: "n" });
  m = inputs.reduce(m, { type: "digit", digit: "1" });
  m = inputs.reduce(m, { type: "focus", slot: "d" });
  m = inputs.reduce(m, { type: "digit", digit: "3" });
  assert.equal(inputs.describe(m), "2 1/3");
  assert.equal(inputs.complete(m), true);

  let n = inputs.start("integer");
  for (const d of "12345678") n = inputs.reduce(n, { type: "digit", digit: d });
  assert.equal(n.values.value, "123456");
  assert.equal(inputs.reduce(n, { type: "digit", digit: "x" }), n);

  let y = inputs.start("yes-no");
  y = inputs.reduce(y, { type: "digit", digit: "1" });
  assert.equal(inputs.complete(y), false);
  y = inputs.reduce(y, { type: "choose", value: "no" });
  assert.equal(inputs.describe(y, "af"), "Nee");
  assert.equal(inputs.describe(y, "en"), "No");
  assert.equal(inputs.complete(y), true);
  assert.throws(() => inputs.start("free-text"));
  // Nothing in the reducer can see or compare an answer.
  const source = require("node:fs")
    .readFileSync(require.resolve("./inputs.cjs"), "utf8")
    .replace(/\/\/.*$/gm, "");
  assert.doesNotMatch(source, /correct|accept|expected|mark\(|\.answer/i);
});

test("layouts fit all six principal formats and the extra sizes", () => {
  const seen = new Set();
  for (const [name, size] of Object.entries({ ...FORMATS, ...EXTRA })) {
    const l = layout(size);
    if (FORMATS[name]) assert.equal(l.format, name);
    seen.add(l.arrangement);
    const used = l.columns.reduce((n, c) => n + c.width, 0) + l.gutter * (l.columns.length - 1);
    assert.ok(used <= l.width - 2 * l.pad, name + " overflows");
    assert.equal(used, l.content, name);
    for (const c of l.columns) assert.ok(c.width >= 230, `${name} column ${c.role} too narrow`);
    assert.ok(l.key >= MIN_TOUCH && l.touch >= MIN_TOUCH, name);
    assert.ok(l.modelHeight <= l.height * 0.6, name + " picture too tall");
    assert.ok(l.type.body >= 17, name);
    // Landscape screens never fall back to a tall portrait stack.
    if (size.width > size.height && size.width >= 560) assert.notEqual(l.arrangement, "stack");
    // Large screens use the space instead of leaving wide blank side rails.
    if (size.width >= 1280) assert.ok(l.content / l.width >= 0.75, name + " rails");
    // The picture, its reasons and the action share one lesson card that fits its column.
    const lesson = l.columns.at(-1).width - 26;
    assert.ok(l.card.row ? l.card.visual + l.card.side + l.gutter === lesson : l.card.visual === lesson, name + " card");
    if (l.card.row) assert.ok(l.card.side >= 280 && l.card.visual >= 480, name + " card parts");
    // A slim desk on narrow portrait screens keeps the maths near the top.
    if (size.width < 600 && size.height > size.width) assert.equal(l.desk, "slim", name);
  }
  assert.deepEqual([...seen].sort(), ["split", "stack", "wide"]);
});
