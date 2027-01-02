// Maintainer-only comparison. Read pinned authoring data locally, never stage
// this script or any authoring data (including private transitions) in Expo.
const { execFileSync } = require("node:child_process");
const assert = require("node:assert/strict");
const revision = "9eb0e137d3109b63947287621632a351a4f18245";
function read(name, blob) {
  const ref = revision + ":docs/specs/master-teaching-library/mtl5b/" + name + ".json";
  const git = (...args) => execFileSync("git", args, { cwd: __dirname, encoding: "utf8" });
  assert.equal(git("rev-parse", ref).trim(), blob);
  const data = JSON.parse(git("show", ref));
  assert.equal(data.releaseAllowed, false);
  return data;
}
const sources = {
  scissors: read("fr-006.scissors-review-2", "b5085bc7b099308a32fb1b73ee00ae36a7dbd54a"),
  pizza: read("fr-005.pizza-review-1", "a73070581a84cc988b3a0bb8bef1f676dee5c1b1"),
  words: read("fr-010.word-problems-review-1", "69a75054db2acc12696e9d2259bc5ec4903722df"),
};
const { screenFor, checkMove, checkSplit, version } = require("./contract.cjs");
const { writeFileSync } = require("node:fs");
const labels = {
  remaining: ["Ribbon", "Lint"],
  reference: ["Guide", "Gids"],
  tray: ["Tray", "Bakkie"],
};
function objectsFor(f, previous, lang) {
  const models = f.objects;
  return models.map(({ id, whole, parts, kind, occupied, slots: explicit, label }) => {
    if (explicit)
      return {
        id,
        whole,
        parts,
        kind: kind === "sector" ? "sectors" : kind,
        slots: explicit,
        label: label[lang],
      };
    const prior = previous?.objects.find((o) => o.id === id);
    const move = previous?.action.kind === "moveOne" ? previous.action : null;
    const slots = Array.from({ length: parts }, (_, i) => {
      const key = id + ".part." + i;
      if (move?.from === key) return null;
      if (move?.to === key) return move.pieceId;
      if (prior && prior.parts === parts) return prior.slots[i];
      // Materialise stable parent/child identities for an authored subdivision.
      if (prior) {
        const factor = previous.action.factor;
        assert.equal(previous.action.object, id);
        assert.equal(prior.parts * factor, parts);
        const parent = prior.slots[Math.floor(i / factor)];
        return parent ? parent + "s" + (i % factor) : null;
      }
      return occupied.includes(i) ? id + "P" + i : null;
    });
    assert.deepEqual(
      slots.flatMap((p, i) => (p ? [i] : [])),
      occupied,
      f.id + " occupancy",
    );
    return { id, whole, parts, kind, slots, label: labels[id][lang === "af" ? 1 : 0] };
  });
}
function project(source, f, lang, previous) {
  const taskRef = "task" + source.tasks.findIndex((t) => t.id === f.task);
  assert.notEqual(taskRef, "task-1");
  const objects = objectsFor(f, previous?.taskRef === taskRef ? previous : null, lang);
  const a = f.action;
  const action = { kind: a.kind, id: a.id, label: a.label[lang] };
  if (a.kind === "choose")
    action.choices = a.choices.map((c, i) => ({ id: "option" + i, label: c.label[lang] }));
  if (a.kind === "split") {
    const slots = objects.find((o) => o.id === a.object).slots;
    const lineage =
      a.lineage ??
      slots.filter(Boolean).map((parentId) => ({
        parentId,
        childIds: Array.from({ length: a.factor }, (_, i) => parentId + "s" + i),
      }));
    Object.assign(action, {
      object: a.object,
      factor: a.factor,
      lineage: lineage.map(({ parentId, childIds }) => ({ parentId, childIds })),
    });
  }
  if (a.kind === "moveOne") {
    const [object, , index] = a.from.split(".");
    if (a.pieceId) assert.equal(a.pieceId, objects.find((o) => o.id === object).slots[index]);
    Object.assign(action, {
      from: a.from,
      to: a.to,
      pieceId: objects.find((o) => o.id === object).slots[index],
    });
  }
  const frame = {
    schema: "mtl.frame/1",
    interfaceVersion: version,
    locale: lang,
    mode: f.mode,
    taskRef,
    frameRef: "view" + source.frames.indexOf(f),
    subject: "MATH",
    struggleId: source.struggleId,
    skillId: source.skillId,
    lessonId: source.lessonId,
    lessonRevision: source.lessonRevision,
    stepId: f.stepId,
    moment: f.moment,
    elicitation: {
      none: "instruction",
      prediction: objects.length ? "visual-prediction" : "prediction",
      "guided-question": "scaffolded",
    }[f.questionKind],
    chalkPolicy: f.chalkPolicy,
    input: a.kind === "choose" ? "choice" : "none",
    look: f.look[lang],
    prompt: f.prompt.map((r) => ({ id: r.id, text: r.text[lang] })),
    math: f.math.map((m) =>
      m.symbol
        ? { id: m.id, symbol: m.symbol }
        : {
            id: m.id,
            n: m.n,
            d: m.d,
            ...(m.components
              ? { components: m.components.map(({ id, value }) => ({ id, value })) }
              : {}),
          },
    ),
    objects,
    ...(f.presentation === "comparison-only"
      ? {
          presentation: f.presentation,
          comparisonObjects: objectsFor({ objects: f.comparisonObjects }, null, lang),
        }
      : {}),
    attention: f.attention.map((g) => ({ role: g.role, targets: g.targets, why: g.why[lang] })),
    action,
  };
  if (frame.elicitation === "prediction") {
    assert.equal(f.math.length + f.attention.length + f.objects.length, 0);
    delete frame.math;
    delete frame.objects;
    delete frame.look;
    delete frame.attention;
  }
  assert.ok(screenFor(frame), "invalid projection: " + f.id);
  if (previous?.presentation || frame.presentation)
    assert.deepEqual(previous.objects, frame.objects);
  if (previous?.action.kind === "split") assert.ok(checkSplit(previous, frame));
  if (previous?.action.kind === "moveOne") assert.ok(checkMove(previous, frame));
  return frame;
}
// Walk authored branches at build time only. Neither choices nor entered
// values select a route. Only a reviewer chooses which storyboard to inspect.
function walk(source, lang, coach) {
  const result = [],
    seen = new Set();
  let cursor = source.entryFrame;
  while (cursor) {
    assert(!seen.has(cursor));
    seen.add(cursor);
    const f = source.frames.find((x) => x.id === cursor);
    assert.ok(f, cursor);
    result.push(project(source, f, lang, result.at(-1)));
    const a = f.action;
    if (a.kind === "finishTeaching") break;
    cursor =
      a.kind === "choose"
        ? coach
          ? a.onOther
          : a.onCorrect
        : a.kind === "moveOne"
          ? a.nextFrame
          : a.to;
    assert.ok(cursor);
  }
  for (const key of source.independentTasks) {
    const i = source.tasks.findIndex((t) => t.id === key);
    const task = source.tasks[i];
    assert.equal(task.responseFormat, "fraction-equivalent");
    result.push({
      schema: "mtl.frame/1",
      interfaceVersion: version,
      locale: lang,
      mode: "independent",
      taskRef: "task" + i,
      frameRef: "solo" + i,
      input: "fraction",
      prompt: task.prompt[lang],
    });
  }
  return result;
}
function build(source = sources.scissors) {
  const data = {};
  for (const lang of ["en", "af"]) {
    const direct = walk(source, lang, false),
      coach = walk(source, lang, true);
    const refs = new Set([...direct, ...coach].map((f) => f.frameRef));
    assert.equal(refs.size, source.frames.length + source.independentTasks.length);
    data[lang] = { direct, coach };
  }
  return data;
}
function library() {
  return Object.fromEntries(Object.entries(sources).map(([name, source]) => [name, build(source)]));
}
if (require.main === module) writeFileSync(process.argv[2], JSON.stringify(library()));
module.exports = { build, library, sources, source: sources.scissors };
