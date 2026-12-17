const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { screenFor } = require("./contract.cjs");
const { order, frame, advance } = require("./synthetic.cjs");

for (const locale of ["en", "af"]) {
  const get = (step) => frame(step, locale);
  test(locale + " • every frame is renderable and retries cannot double-move", () => {
    for (const step of order) {
      assert.ok(screenFor(get(step)), step);
      const next = advance(step, step);
      assert.equal(advance(next, step), next);
    }
  });
  test(locale + " • sealed prediction, explanatory guidance and neutral independent entry", () => {
    const prediction = get("predict"),
      independent = get("alone");
    assert.equal(screenFor(prediction), "prediction");
    assert.equal(
      prediction.prompt[0].text,
      locale === "en" ? "How many sixths fit into one third?" : "Hoeveel sesdes pas in een derde?",
    );
    assert.equal(get("guided").elicitation, "scaffolded");
    assert.ok(get("guided").attention.length);
    assert.equal(screenFor(independent), "independent");
    assert.equal(independent.input, "fraction");
    for (const x of [prediction, independent]) {
      for (const key of [
        "why",
        "objects",
        "attention",
        "accessibilityLabel",
        "math",
        "answer",
        "action",
        "hint",
        "nextFrame",
      ])
        assert.equal(screenFor({ ...x, [key]: "leak" }), null, key);
    }
    assert.equal(screenFor({ ...prediction, chalkPolicy: "literal" }), null);
    assert.equal(
      screenFor({ ...prediction, prompt: [{ ...prediction.prompt[0], description: "leak" }] }),
      null,
    );
    assert.equal(screenFor({ ...independent, lessonId: "leak" }), null);
  });
  test(locale + " • stable inventory, two removals, two physical inverse moves", () => {
    const journey = ["cut1", "cut2", "compare", "return1", "return2", "checked"].map(get);
    const positions = (f) =>
      Object.fromEntries(
        f.objects.flatMap((o) => o.slots.map((piece, i) => [o.id + ".part." + i, piece])),
      );
    for (const [i, f] of journey.entries()) {
      const map = positions(f);
      assert.deepEqual(Object.values(map).filter(Boolean).sort(), ["a", "b", "c", "d", "e"]);
      assert.equal(f.objects[1].slots.filter(Boolean).length, [0, 1, 2, 2, 1, 0][i]);
      if (f.action.kind === "moveOne") {
        const { from, to, pieceId } = f.action;
        assert.equal(map[from], pieceId);
        assert.equal(map[to], null);
        map[to] = pieceId;
        map[from] = null;
        assert.deepEqual(map, positions(journey[i + 1]));
      }
    }
    assert.deepEqual(positions(journey[0]), positions(journey.at(-1)));
  });
}
test("unknown targets, duplicate occupants, version drift and impossible moves are rejected", () => {
  for (const mutate of [
    (f) => f.attention[0].targets.push("6"),
    (f) => f.attention[0].targets.push("first.d"),
    (f) => (f.objects[1].slots[1] = "a"),
    (f) => (f.action.to = "remaining.part.0"),
    (f) => (f.action.pieceId = "x"),
    (f) => (f.interfaceVersion = "1.0.0-rc.1"),
    (f) => (f.objects[0].parts = 7),
  ]) {
    const f = frame("cut1", "en");
    mutate(f);
    assert.equal(screenFor(f), null);
  }
});
test("same semantic slots across languages and separately addressable repeated sixes", () => {
  for (const step of order) {
    const [en, af] = ["en", "af"].map((locale) => frame(step, locale));
    for (const f of [en, af]) assert.equal(f.taskRef, en.taskRef);
    assert.deepEqual(
      en.attention?.map((x) => x.targets),
      af.attention?.map((x) => x.targets),
    );
  }
  const check = frame("checked", "en");
  check.attention = [{ role: "hold", targets: ["removed.d"], why: "Keep this six." }];
  assert.equal(screenFor(check), "assisted");
  assert.deepEqual(
    check.math.filter((x) => x.d === "6").map((x) => x.id),
    ["left", "removed", "original"],
  );
});
test("renderer never imports fixture selection or learning services", () => {
  const ui = readFileSync(join(__dirname, "TeachingScene.js"), "utf8");
  assert.doesNotMatch(
    ui,
    /synthetic|FR-006|chalkExpression|fetch\(|SecureStore|AsyncStorage|markLessonTask|supportPriorities/,
  );
});
test("published rc.2 removal example matches the running fixture", () => {
  const doc = readFileSync(
    join(__dirname, "../../docs/mobile/integration/26-mtl-practice-desk-interface.md"),
    "utf8",
  );
  assert.deepEqual(JSON.parse(doc.split("```json")[1].split("```")[0]), frame("cut1", "en"));
});
test("restore shows remaining plus pending before revealing the full reverse check", () => {
  for (const [step, left, pending] of [
    ["return1", "3", "2"],
    ["return2", "4", "1"],
  ]) {
    const f = frame(step, "en");
    assert.deepEqual(
      f.math.map((x) => x.symbol || x.n),
      [left, "+", pending],
    );
    assert.equal(f.objects[0].slots.filter(Boolean).length, Number(left));
    assert.equal(f.objects[1].slots.filter(Boolean).length, Number(pending));
  }
  assert.deepEqual(
    frame("checked", "en").math.map((x) => x.symbol || x.n),
    ["3", "+", "2", "=", "5"],
  );
});
