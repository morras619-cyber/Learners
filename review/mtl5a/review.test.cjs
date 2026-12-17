const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { build, source, library } = require("./project.cjs");
const { screenFor, members, checkMove, checkSplit } = require("./contract.cjs");
const { advance } = require("./synthetic.cjs");
const data = build(),
  allWalks = library();
const get = (name, lang = "en") =>
  structuredClone(
    data[lang].coach.find(
      (f) => f.frameRef === "view" + source.frames.findIndex((x) => x.id === name),
    ),
  );
for (const lang of ["en", "af"]) {
  test(lang + " • authored walks cover all states and both independent tasks", () => {
    const all = new Set();
    for (const frames of Object.values(allWalks).flatMap((w) => Object.values(w[lang]))) {
      for (const [index, f] of frames.entries()) {
        assert.ok(screenFor(f), f.frameRef);
        assert.equal(advance(frames, index, f.frameRef), index + 1);
        assert.equal(advance(frames, index + 1, f.frameRef), index + 1);
        if (f.lessonId === source.lessonId) all.add(f.frameRef);
      }
    }
    assert.equal(all.size, 21);
    for (const route of Object.values(data[lang])) {
      assert.deepEqual(
        route.slice(-2).map((f) => f.mode),
        ["independent", "independent"],
      );
      assert.notEqual(route.at(-1).taskRef, route.at(-2).taskRef);
    }
  });
  test(lang + " • stock returns to its exact original slots with the same pieces", () => {
    const start = get("remove-0", lang);
    assert.deepEqual(start.objects, get("restored", lang).objects);
    const after = get("remove-1", lang);
    assert.equal(after.objects.find((o) => o.id === "tray").slots[0], start.action.pieceId);
    const inventory = get("restore-0", lang);
    assert.equal(inventory.action.pieceId, get("remove-1", lang).action.pieceId);
    assert.equal(get("restore-1", lang).action.pieceId, start.action.pieceId);
    after.objects[2].slots[0] = "other";
    assert.ok(screenFor(after));
    assert.equal(checkMove(start, after), false);
  });
  test(lang + " • sealed, visual, scaffolded and independent shapes are disjoint", () => {
    const blind = allWalks.words[lang].direct[0],
      visual = get("predict", lang),
      guided = get("guided-answer", lang),
      solo = data[lang].direct.at(-1);
    assert.equal(screenFor(blind), "prediction");
    assert.equal(screenFor(visual), "visual-prediction");
    assert.equal(guided.elicitation, "scaffolded");
    assert.equal(screenFor(solo), "independent");
    assert.equal(solo.input, "fraction");
    for (const f of [blind, solo])
      for (const field of [
        "attention",
        "math",
        "action",
        "objects",
        "look",
        "answer",
        "accessibilityLabel",
        "nextFrame",
      ])
        assert.equal(screenFor({ ...f, [field]: "leak" }), null, field);
    assert.equal(screenFor({ ...visual, attention: guided.attention }), null);
    assert.equal(screenFor({ ...visual, math: [{ id: "eq", symbol: "=" }] }), null);
    assert.equal(screenFor({ ...visual, chalkPolicy: "literal" }), null);
  });
}
test("component-level targeting preserves repeated factors and signs", () => {
  const f = get("renamed"),
    m = f.math.find((x) => x.id === "scaled");
  assert.deepEqual(
    members(m, "n").map((c) => c.value),
    ["1", "×", "2"],
  );
  assert.deepEqual(
    members(m, "d").map((c) => c.value),
    ["3", "×", "2"],
  );
  assert.deepEqual(f.attention[0].targets.sort(), [
    "scaled.d.factor",
    "scaled.d.operator",
    "scaled.n.factor",
    "scaled.n.operator",
  ]);
  f.attention[0].targets = ["scaled.d.factor"];
  assert.ok(screenFor(f));
  f.attention[0].targets.push("scaled.d");
  assert.equal(screenFor(f), null);
});
test("reject malformed nested values without throwing", () => {
  for (const [key, mutate] of [
    ["predict", (f) => (f.action.choices[0].correct = true)],
    ["predict", (f) => (f.action.choices[0] = null)],
    ["predict", (f) => (f.action.choices[0].id = f.action.choices[1].id)],
    ["predict", (f) => (f.look = {})],
    ["predict", (f) => (f.prompt[0].description = "leak")],
    ["predict", (f) => (f.objects[0].slots[1] = {})],
    ["remove-0", (f) => (f.objects[2].slots[0] = f.action.pieceId)],
    ["remove-0", (f) => (f.action.pieceId = "swapped")],
    ["remove-0", (f) => (f.action.to = "reference.part.3")],
    ["remove-0", (f) => (f.objects[0].parts = Infinity)],
    ["renamed", (f) => (f.math[2].components[0] = null)],
    ["renamed", (f) => (f.math[2].components[0].value = "8")],
    ["renamed", (f) => (f.math[2].components[2].id = "unrelated")],
    ["renamed", (f) => (f.attention[0].targets = ["2"])],
    ["renamed", (f) => (f.attention[0].why = {})],
    ["renamed", (f) => (f.interfaceVersion = "unsupported")],
    ["split", (f) => (f.action.factor = -1)],
    ["split", (f) => (f.action.object = "unknown")],
    ["split", (f) => (f.math[0].d = "0")],
    ["split", (f) => (f.action.nextFrame = "leak")],
  ]) {
    const f = get(key);
    mutate(f);
    assert.equal(screenFor(f), null, String(mutate));
  }
});
test("pizza lineage and comparison stock are distinct", () => {
  const frames = structuredClone(allWalks.pizza.en.coach);
  const i = frames.findIndex((f) => f.action?.kind === "split");
  assert.ok(checkSplit(frames[i], frames[i + 1]));
  frames[i].action.lineage[0].childIds[0] = "extra";
  assert.equal(screenFor(frames[i]), null);
  const j = frames.findIndex((f) => f.comparisonObjects?.[0]?.id === "halfComparison");
  assert.ok(j > 0);
  assert.deepEqual(frames[j - 1].objects, frames[j].objects);
  assert.deepEqual(frames[j].objects, frames[j + 2].objects);
  frames[j].comparisonObjects[0].slots[0] = "half.0";
  assert.equal(screenFor(frames[j]), null);
});
test("stories suppress cues until release and preserve authored phrase IDs", () => {
  for (const lang of ["en", "af"]) {
    const [blind, explain] = allWalks.words[lang].direct;
    assert.equal(screenFor(blind), "prediction");
    assert.ok(!blind.math && !blind.attention && !blind.look);
    assert.ok(
      explain.attention.some(
        (g) => g.targets.includes("actionPhrase") && g.targets.includes("operator"),
      ),
    );
    assert.ok(explain.attention.some((g) => g.role === "hold" && g.targets.includes("unit1")));
  }
});
test("no grading, private transitions, manifests or storage reach display frames", () => {
  assert.doesNotMatch(
    JSON.stringify(allWalks),
    /"(correct|answer|onOther|onCorrect|nextFrame|taskKey|canonicalQuestionId|historicalTasks|releaseAllowed)":/,
  );
  for (const file of [
    "TeachingScene.js",
    "Sectors.js",
    "index.js",
    "contract.cjs",
    "synthetic.cjs",
  ]) {
    const s = readFileSync(join(__dirname, file), "utf8");
    assert.doesNotMatch(
      s,
      /require\(["']\.\/project|fetch\(|SecureStore|AsyncStorage|markLessonTask|supportPriorities/,
    );
  }
});

test("published removal example matches the authored projection", () => {
  const doc = readFileSync(
    join(__dirname, "../../docs/mobile/integration/26-mtl-practice-desk-interface.md"),
    "utf8",
  );
  assert.deepEqual(JSON.parse(doc.split("```json")[1].split("```")[0]), get("remove-0"));
});

test("movement and splits reject stale or unrelated snapshots", () => {
  for (const [kind, check] of [
    ["split", checkSplit],
    ["moveOne", checkMove],
  ]) {
    const frames = data.en.coach;
    const index = frames.findIndex((f) => f.action?.kind === kind);
    const before = frames[index],
      after = frames[index + 1];
    assert.ok(check(before, after));
    for (const change of [
      { frameRef: before.frameRef },
      { locale: "af" },
      { lessonRevision: "other" },
      { skillId: "other" },
    ]) {
      const changed = { ...after, ...change };
      assert.ok(screenFor(changed));
      assert.equal(check(before, changed), false);
    }
  }
});
