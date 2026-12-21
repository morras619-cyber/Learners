// MIF3.2 DRAFT (founder review only): a copy of the approved envelope.cjs with the D1 additions
// (tensOnes and jumpLine models; bundle, jump, countOut and take actions done on the model).
// The approved renderer and its byte-identical phone copy (mobile/teaching) are unchanged.
// Adopting these additions needs founder approval and Astra's visual design.
// Reviewed validator for the MTL5B.5 renderer envelopes `mtl.review-frame/1` and
// `mtl.review-independent/1` (WUI5d). Plain data in, a screen kind out, or null. The renderer
// draws nothing that this function has not accepted. It is review-only: passing it certifies
// shape and internal references, never educational wording, provenance or release.
// Bundled with the review harness; it never reads the private library or any answer data.
const FRAME = "mtl.review-frame/1";
const INDEPENDENT = "mtl.review-independent/1";
const INPUTS = ["fraction", "mixed-or-fraction", "integer", "yes-no"];
// Keys that would reveal a route, answer key or private authoring data. Never accepted.
const PRIVATE = new Set([
  "route",
  "routes",
  "correct",
  "correctOptionId",
  "onCorrect",
  "onOther",
  "answer",
  "answers",
  "acceptance",
  "response",
  "facts",
  "tasks",
  "frames",
  "entryFrame",
  "independentTaskIds",
  "historicalTaskIds",
  "canonicalStatus",
  "releaseAllowed",
  "source",
  "blob",
  "demand",
  "nextFrame",
  "frameIdNext",
]);

const record = (x) =>
  !!x && typeof x === "object" && !Array.isArray(x) && Object.getPrototypeOf(x) === Object.prototype;
const text = (x) => typeof x === "string" && x.length <= 1024 && x.trim().length > 0;
const short = (x) => typeof x === "string" && x.length <= 40 && x.trim().length > 0;
const ident = (x) => typeof x === "string" && /^[A-Za-z][A-Za-z0-9_.+-]{0,119}$/.test(x);
const int = (x, min = 0, max = 10000) => Number.isInteger(x) && x >= min && x <= max;
const list = (x, min = 0, max = 200) =>
  Array.isArray(x) && x.length >= min && x.length <= max && Object.keys(x).length === x.length;
function shape(x, keys) {
  const fields = keys.split(" ");
  return (
    record(x) && Object.keys(x).length === fields.length && fields.every((k) => Object.hasOwn(x, k))
  );
}
// Deep scan: no private key anywhere, at any depth. The one exception is the start position of
// a physical move (`action.source`), which is a slot reference, not provenance.
function leaks(x, moving = false) {
  if (Array.isArray(x)) return x.some((v) => leaks(v));
  if (!record(x)) return false;
  return Object.entries(x).some(
    ([k, v]) => (PRIVATE.has(k) && !(moving && k === "source" && record(v))) || leaks(v),
  );
}
const frameLeaks = (f) =>
  Object.entries(f).some(
    ([k, v]) => PRIVATE.has(k) || leaks(v, k === "action" && v?.kind === "movePiece"),
  );
const unique = (values) => new Set(values).size === values.length;

function checkMath(m, add) {
  if (!record(m) || !ident(m.id) || !add(m.id, "math")) return false;
  const parts = m.components ?? [];
  if (Object.hasOwn(m, "components")) {
    if (!list(parts, 2, 12)) return false;
    for (const c of parts)
      if (!shape(c, "id value") || !ident(c.id) || !short(c.value) || !add(c.id, "math"))
        return false;
  }
  if (Object.hasOwn(m, "symbol"))
    return (shape(m, "id symbol") || shape(m, "id symbol components")) && short(m.symbol);
  if (!(shape(m, "id n d") || shape(m, "id n d components")) || !short(m.n) || !short(m.d))
    return false;
  // Components belong to the numerator or denominator row they are drawn in.
  if (!parts.every((c) => c.id.startsWith(m.id + ".n.") || c.id.startsWith(m.id + ".d.")))
    return false;
  return add(m.id + ".n", "math") && add(m.id + ".d", "math");
}

const USAGE = ["selection", "reference", "inventory", "comparison", "coordinate"];
function checkModel(o, add, state) {
  const common = (keys) => shape(o, "id label usage kind " + keys) && USAGE.includes(o.usage);
  if (!record(o) || !ident(o.id) || !text(o.label) || !add(o.id, "object")) return false;
  if (o.kind === "pieces") {
    if (
      !common("geometry whole weights slots selectedIndices") ||
      !["strip", "sector", "liquid"].includes(o.geometry) ||
      !ident(o.whole) ||
      !list(o.slots, 1, 24) ||
      !list(o.weights, 1, 24) ||
      !o.weights.every((w) => int(w, 1, 100)) ||
      !list(o.selectedIndices, 0, 24) ||
      !o.selectedIndices.every((i) => int(i, 0, o.slots.length - 1)) ||
      !unique(o.selectedIndices)
    )
      return false;
    // Equal partitions carry one weight per slot; a two-way repartition can carry two weights.
    if (o.weights.length !== o.slots.length) return false;
    for (const [i, piece] of o.slots.entries()) {
      if (!add(o.id + ".part." + i, "slot")) return false;
      if (piece !== null && (!ident(piece) || state.pieces.has(piece))) return false;
      if (piece !== null) state.pieces.add(piece);
    }
    return true;
  }
  if (o.kind === "counters") {
    if (!common("whole items selectedIds") || !ident(o.whole) || !list(o.items, 1, 60))
      return false;
    for (const it of o.items)
      if (
        !shape(it, "id shape color") ||
        !ident(it.id) ||
        !["circle", "square"].includes(it.shape) ||
        !["red", "blue"].includes(it.color) ||
        !add(it.id, "item")
      )
        return false;
    const ids = new Set(o.items.map((i) => i.id));
    return list(o.selectedIds, 0, 60) && o.selectedIds.every((x) => ids.has(x));
  }
  if (o.kind === "groups") {
    if (
      !common("unit unitValue groups selectedGroupIds") ||
      !["counter", "ZAR"].includes(o.unit) ||
      !int(o.unitValue, 1, 1000) ||
      !list(o.groups, 1, 24)
    )
      return false;
    const members = new Set();
    for (const g of o.groups) {
      if (!shape(g, "id members") || !ident(g.id) || !add(g.id, "group")) return false;
      if (!list(g.members, 1, 100)) return false;
      for (const m of g.members) if (!ident(m) || members.has(m) || !members.add(m)) return false;
    }
    const ids = new Set(o.groups.map((g) => g.id));
    return list(o.selectedGroupIds, 0, 24) && o.selectedGroupIds.every((x) => ids.has(x));
  }
  if (o.kind === "numberLine") {
    if (
      !common("start end intervals marks") ||
      !short(o.start) ||
      !short(o.end) ||
      !int(o.intervals, 1, 24) ||
      !list(o.marks, 0, 24)
    )
      return false;
    for (const k of o.marks)
      if (
        !shape(k, "id n den label") ||
        !ident(k.id) ||
        !int(k.den, 1, 24) ||
        !int(k.n, 0, k.den) ||
        !short(k.label) ||
        !add(o.id + ".mark." + k.id, "mark")
      )
        return false;
    return true;
  }
  // MIF3.2 (D1 draft): base-ten blocks the child bundles into tens, and a number line the
  // child jumps along. Each names the parts a frame may highlight.
  if (o.kind === "tensOnes") {
    if (!common("tens ones") || !int(o.tens, 0, 9) || !int(o.ones, 0, 60)) return false;
    return ["tens", "ones", "tray"].every((p) => add(o.id + "." + p, "part"));
  }
  if (o.kind === "jumpLine") {
    if (
      !common("start end labelsEvery at jumps") ||
      !int(o.start, 0, 100) ||
      !int(o.end, o.start + 1, 100) ||
      !int(o.labelsEvery, 1, 50) ||
      !int(o.at, o.start, o.end) ||
      !list(o.jumps, 0, 30) ||
      !o.jumps.every((j) => shape(j, "size") && int(j.size, 1, 50))
    )
      return false;
    if (o.jumps.reduce((n, j) => n + j.size, o.start) !== o.at) return false;
    return ["big", "small", "at"].every((p) => add(o.id + "." + p, "part"));
  }
  if (o.kind === "grid") {
    if (
      !common("rows columns cells selectedIds") ||
      !int(o.rows, 1, 20) ||
      !int(o.columns, 1, 20) ||
      !list(o.cells, o.rows * o.columns, o.rows * o.columns)
    )
      return false;
    for (const c of o.cells) if (!ident(c) || !add(c, "cell")) return false;
    const ids = new Set(o.cells);
    return list(o.selectedIds, 0, 400) && o.selectedIds.every((x) => ids.has(x));
  }
  return false;
}

function checkChoices(a) {
  if (!shape(a, "id label kind choices") || !list(a.choices, 2, 8)) return false;
  const ids = a.choices.map((c) => c.id),
    labels = a.choices.map((c) => c.label?.trim?.());
  return (
    a.choices.every((c) => shape(c, "id label") && ident(c.id) && short(c.label)) &&
    unique(ids) &&
    unique(labels)
  );
}

// Physical actions must name objects and positions that exist in this frame.
function checkAction(a, models) {
  if (!record(a) || !ident(a.id) || !text(a.label)) return false;
  const model = (id, kind) => models.find((o) => o.id === id && (!kind || o.kind === kind));
  switch (a.kind) {
    case "choose":
      return checkChoices(a);
    case "continue":
    case "newExample":
    case "finishTeaching":
      return shape(a, "id label kind");
    case "movePiece": {
      if (!shape(a, "id label kind pieceId source destination")) return false;
      const end = (e) => shape(e, "objectId index") && model(e.objectId, "pieces");
      if (!end(a.source) || !end(a.destination)) return false;
      const from = model(a.source.objectId).slots,
        to = model(a.destination.objectId).slots;
      return from[a.source.index] === a.pieceId && to[a.destination.index] === null;
    }
    case "splitParts": {
      if (!shape(a, "id label kind splits selectionAfter") || !list(a.splits, 1, 8)) return false;
      for (const s of a.splits) {
        const o = shape(s, "objectId factor lineage") && model(s.objectId, "pieces");
        if (!o || !int(s.factor, 2, 12) || o.slots.length * s.factor > 24) return false;
        const parents = o.slots.filter(Boolean);
        if (!list(s.lineage, parents.length, parents.length)) return false;
        if (!s.lineage.every((r, i) => shape(r, "parentId childIds") && r.parentId === parents[i]))
          return false;
        if (!s.lineage.every((r) => list(r.childIds, s.factor, s.factor) && r.childIds.every(ident)))
          return false;
      }
      return a.selectionAfter.every(
        (x) => shape(x, "objectId indices") && model(x.objectId, "pieces") && x.indices.every(int),
      );
    }
    case "select": {
      if (!shape(a, "id label kind objectId selectionType selectionMode values")) return false;
      const o = model(a.objectId);
      const type = { positions: "pieces", cells: "grid", counters: "counters", groups: "groups" };
      if (!o || type[a.selectionType] !== o.kind || !["replace", "add"].includes(a.selectionMode))
        return false;
      return list(a.values, 1, 400);
    }
    case "regroup":
      return (
        shape(a, "id label kind objectId groups") &&
        !!model(a.objectId, "groups") &&
        list(a.groups, 1, 24) &&
        a.groups.every((g) => shape(g, "id members") && ident(g.id) && list(g.members, 1, 100))
      );
    case "repartition":
      return (
        shape(a, "id label kind objectId weights selectedIndices") &&
        !!model(a.objectId, "pieces") &&
        list(a.weights, 2, 2) &&
        a.weights.every((w) => int(w, 1, 100)) &&
        a.selectedIndices.every((i) => int(i, 0, 1))
      );
    case "bundle": {
      const o = shape(a, "id label kind objectId times each") && model(a.objectId, "tensOnes");
      return (
        !!o &&
        int(a.times, 1, 9) &&
        ["cube", "ten"].includes(a.each) &&
        o.ones >= 10 * a.times &&
        o.tens + a.times <= 9
      );
    }
    case "jump": {
      const o = shape(a, "id label kind objectId size times") && model(a.objectId, "jumpLine");
      return !!o && int(a.size, 1, 50) && int(a.times, 1, 20) && o.at + a.size * a.times <= o.end;
    }
    case "makeTens": {
      // There must be at least one ten to make, and room for every ten.
      const o = shape(a, "id label kind objectId") && model(a.objectId, "tensOnes");
      return !!o && o.ones >= 10 && o.tens + Math.floor(o.ones / 10) <= 9;
    }
    case "countOn": {
      const o = shape(a, "id label kind objectId") && model(a.objectId, "tensOnes");
      return !!o && o.tens + o.ones >= 1;
    }
    case "jumpTo": {
      // Jumps of 10, of 1, or both; the target must be ahead, on the line and reachable.
      const o = shape(a, "id label kind objectId target sizes") && model(a.objectId, "jumpLine");
      const sizes = ["10", "1", "10,1"];
      return (
        !!o &&
        Array.isArray(a.sizes) &&
        sizes.includes(a.sizes.join(",")) &&
        int(a.target, o.at + 1, o.end) &&
        (a.sizes.includes(1) || (a.target - o.at) % 10 === 0) &&
        o.jumps.length +
          (a.sizes.includes(10)
            ? Math.floor((a.target - o.at) / 10) + ((a.target - o.at) % 10)
            : a.target - o.at) <=
          30
      );
    }
    case "countOut":
      return shape(a, "id label kind objectId") && !!model(a.objectId, "counters");
    case "take": {
      const o = shape(a, "id label kind objectId count") && model(a.objectId, "counters");
      return !!o && int(a.count, 1, o.items.length);
    }
    case "refineLine":
      return (
        shape(a, "id label kind objectId intervals addMarks updateLabels") &&
        !!model(a.objectId, "numberLine") &&
        int(a.intervals, 1, 24) &&
        a.addMarks.every((k) => shape(k, "id n den label") && ident(k.id) && short(k.label)) &&
        a.updateLabels.every((u) => shape(u, "id label") && ident(u.id) && short(u.label))
      );
    default:
      return false;
  }
}

const BASE =
  "schema reviewOnly lessonId lessonRevision struggleId frameId stepId locale mode elicitation assistance chalkPolicy prompt";
const VISUAL = BASE + " moment look math models attention action";

function screenFor(f) {
  if (!record(f) || frameLeaks(f) || f.reviewOnly !== true || !["en", "af"].includes(f.locale))
    return null;
  if (![f.lessonId, f.lessonRevision].every(ident)) return null;
  if (f.schema === INDEPENDENT)
    return shape(f, "schema reviewOnly lessonId lessonRevision taskId locale mode input prompt") &&
      ident(f.taskId) &&
      f.mode === "independent" &&
      INPUTS.includes(f.input) &&
      text(f.prompt)
      ? "independent"
      : null;
  if (
    f.schema !== FRAME ||
    ![f.struggleId, f.frameId, f.stepId].every(ident) ||
    !["teaching", "guided"].includes(f.mode) ||
    f.assistance !== "teaching" ||
    f.chalkPolicy !== "manual"
  )
    return null;
  const targets = new Map();
  const add = (key, type) => !targets.has(key) && !!targets.set(key, type);
  if (
    !list(f.prompt, 1, 12) ||
    !f.prompt.every((r) => shape(r, "id text") && ident(r.id) && text(r.text) && add(r.id, "prompt"))
  )
    return null;
  // An unrevealed prediction carries only the question and its choices.
  if (f.elicitation === "neutral-prediction")
    return f.mode === "teaching" &&
      shape(f, BASE + " input action") &&
      f.input === "choice" &&
      f.action?.kind === "choose" &&
      checkChoices(f.action)
      ? "neutral-prediction"
      : null;
  if (
    !["visual-prediction", "scaffolded", "instruction"].includes(f.elicitation) ||
    !shape(f, VISUAL) ||
    !["look", "why", "do", "check"].includes(f.moment) ||
    !text(f.look) ||
    !list(f.math, 0, 16) ||
    !list(f.models, 0, 8) ||
    !list(f.attention, 0, 24)
  )
    return null;
  if (!f.math.every((m) => checkMath(m, add))) return null;
  const state = { pieces: new Set() };
  if (!f.models.every((o) => checkModel(o, add, state))) return null;
  const roles = new Map();
  for (const g of f.attention) {
    if (
      !shape(g, "role targets why") ||
      !["focus", "hold", "clue"].includes(g.role) ||
      !text(g.why) ||
      !list(g.targets, 1, 120)
    )
      return null;
    for (const key of g.targets) {
      if (!targets.has(key) || (roles.has(key) && roles.get(key) !== g.role)) return null;
      roles.set(key, g.role);
    }
  }
  if (!checkAction(f.action, f.models)) return null;
  const choosing = f.action.kind === "choose";
  if (f.elicitation === "visual-prediction")
    return choosing && f.mode === "teaching" && f.attention.length === 0 && f.models.length > 0
      ? "visual-prediction"
      : null;
  if (f.elicitation === "scaffolded") return choosing ? "assisted" : null;
  return choosing ? null : "assisted";
}

// Every target a frame can highlight, by type. The renderer uses it to style elements.
function roleMap(f) {
  const roles = new Map();
  for (const g of f.attention ?? []) for (const t of g.targets) roles.set(t, g.role);
  return roles;
}

module.exports = { FRAME, INDEPENDENT, INPUTS, PRIVATE, screenFor, roleMap, leaks };
