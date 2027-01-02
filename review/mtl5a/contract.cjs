// Provisional review profile. Validate data before passing anything to React.
const version = "1.0.0-rc.2";
const record = (x) =>
  !!x &&
  typeof x === "object" &&
  !Array.isArray(x) &&
  Object.getPrototypeOf(x) === Object.prototype;
const text = (x) => typeof x === "string" && x.length <= 1024 && x.trim().length > 0;
const id = (x) => text(x) && /^[a-zA-Z][a-zA-Z0-9_-]{0,79}$/.test(x);
const list = (x, min = 0, max = 40) =>
  Array.isArray(x) && x.length >= min && x.length <= max && Object.keys(x).length === x.length;
function shape(x, keys) {
  const fields = keys.split(" ");
  return (
    record(x) && Object.keys(x).length === fields.length && fields.every((k) => Object.hasOwn(x, k))
  );
}
const common = "schema interfaceVersion locale mode taskRef frameRef prompt input";
const assisted =
  common +
  " subject struggleId skillId lessonId lessonRevision stepId moment elicitation chalkPolicy";
const visual = assisted + " look math objects attention action";
const number = (x) => typeof x === "string" && /^(?:[0-9]{1,6}|\?)$/.test(x);
const symbol = (x) => ["+", "−", "×", "÷", "=", "<", ">", "?"].includes(x);
function members(m, row) {
  return m.components?.filter((c) => c.id.startsWith(m.id + "." + row + ".")) || [];
}
function checkMath(m, add) {
  if (!record(m) || !id(m.id) || !add(m.id, "math")) return false;
  if (shape(m, "id symbol")) return symbol(m.symbol);
  if (!shape(m, "id n d") && !shape(m, "id n d components")) return false;
  if (Object.hasOwn(m, "components") && !list(m.components, 3, 10)) return false;
  for (const c of m.components || []) {
    if (
      !shape(c, "id value") ||
      !text(c.id) ||
      !["n", "d"].some(
        (k) => c.id.startsWith(m.id + "." + k + ".") && id(c.id.slice(m.id.length + 3)),
      ) ||
      !add(c.id, "math")
    )
      return false;
  }
  return ["n", "d"].every((row) => {
    if (!add(m.id + "." + row, "math")) return false;
    const parts = members(m, row);
    if (!parts.length) return number(m[row]) && (row !== "d" || !/^0+$/.test(m.d));
    return (
      parts.length >= 3 &&
      parts.length % 2 === 1 &&
      parts.every((c, i) => (i % 2 ? ["+", "−", "×", "÷"].includes(c.value) : number(c.value))) &&
      parts.map((c) => c.value).join(" ") === m[row]
    );
  });
}
const pieceId = (x) => text(x) && /^[a-zA-Z][a-zA-Z0-9_.-]{0,79}$/.test(x);
function choices(a) {
  if (
    !shape(a, "id kind label choices") ||
    a.kind !== "choose" ||
    !id(a.id) ||
    !text(a.label) ||
    !list(a.choices, 2, 8)
  )
    return false;
  const ids = new Set(),
    labels = new Set();
  return a.choices.every(
    (c) =>
      shape(c, "id label") &&
      id(c.id) &&
      !ids.has(c.id) &&
      text(c.label) &&
      !labels.has(c.label.trim()) &&
      ids.add(c.id) &&
      labels.add(c.label.trim()),
  );
}
function screenFor(f) {
  if (
    !record(f) ||
    f.schema !== "mtl.frame/1" ||
    f.interfaceVersion !== version ||
    !["en", "af"].includes(f.locale) ||
    !id(f.taskRef) ||
    !id(f.frameRef)
  )
    return null;
  if (f.mode === "independent")
    return shape(f, common) && text(f.prompt) && f.input === "fraction" ? "independent" : null;
  if (
    !["teaching", "guided"].includes(f.mode) ||
    f.subject !== "MATH" ||
    f.chalkPolicy !== "manual" ||
    ![f.struggleId, f.skillId, f.lessonId, f.lessonRevision, f.stepId].every(id) ||
    !["look", "why", "do", "check"].includes(f.moment)
  )
    return null;
  const targets = new Map(),
    pieces = new Set(),
    slots = new Map();
  const add = (key, type) => !targets.has(key) && targets.set(key, type);
  if (
    !list(f.prompt, 1) ||
    !f.prompt.every((r) => shape(r, "id text") && id(r.id) && text(r.text) && add(r.id, "prompt"))
  )
    return null;
  if (f.elicitation === "prediction") {
    if (f.mode !== "teaching") return null;
    if (f.input === "choice" && shape(f, assisted + " action") && choices(f.action))
      return "prediction";
    return shape(f, assisted) && f.input === "integer" ? "prediction" : null;
  }
  const comparison = f.presentation === "comparison-only";
  if (
    comparison &&
    (!list(f.comparisonObjects, 2, 2) ||
      !list(f.objects, 1, 8) ||
      f.objects[0]?.kind !== "sectors" ||
      !["choose", "continue"].includes(f.action?.kind))
  )
    return null;
  const preview = f.elicitation === "visual-prediction";
  if (
    !shape(f, comparison ? visual + " presentation comparisonObjects" : visual) ||
    !text(f.look) ||
    !list(f.math, 0, 16) ||
    !list(f.objects, 0, 8) ||
    !list(f.attention, 0, 20)
  )
    return null;
  if (!f.math.every((m) => checkMath(m, add))) return null;
  for (const o of comparison ? [...f.objects, ...f.comparisonObjects] : f.objects) {
    if (
      !shape(o, "id kind whole label parts slots") ||
      !id(o.id) ||
      !add(o.id, "object") ||
      !text(o.label) ||
      !id(o.whole) ||
      !["bar", "sectors", "liquid"].includes(o.kind) ||
      o.kind !== f.objects[0].kind ||
      o.whole !== f.objects[0].whole ||
      !Number.isInteger(o.parts) ||
      o.parts < 2 ||
      o.parts > 16 ||
      !list(o.slots, o.parts, o.parts)
    )
      return null;
    for (const [i, piece] of o.slots.entries()) {
      const key = o.id + ".part." + i;
      if (!add(key, "slot") || (piece !== null && (!pieceId(piece) || pieces.has(piece))))
        return null;
      slots.set(key, { piece, o });
      if (piece) pieces.add(piece);
    }
  }
  const used = new Map();
  for (const g of f.attention) {
    if (
      !shape(g, "role targets why") ||
      !text(g.why) ||
      !["focus", "hold", "clue"].includes(g.role) ||
      !list(g.targets, 1)
    )
      return null;
    for (const key of g.targets) {
      const type = targets.get(key);
      if (!type || type === "object" || used.has(key) || (g.role === "clue" && type !== "prompt"))
        return null;
      used.set(key, g.role);
    }
  }
  for (const m of f.math)
    for (const c of m.components || []) {
      if (used.has(c.id) && used.has(c.id.slice(0, c.id.lastIndexOf(".")))) return null;
    }
  const a = f.action;
  if (!record(a) || !text(a.label) || !id(a.id)) return null;
  if (a.kind === "choose") {
    if (f.input !== "choice" || !choices(a)) return null;
    if (preview)
      return !comparison &&
        f.mode === "teaching" &&
        f.attention.length === 0 &&
        f.objects.length > 0 &&
        f.math.every((m) => !m.components && m.symbol !== "=")
        ? "visual-prediction"
        : null;
    return f.elicitation === "scaffolded" ? "assisted" : null;
  }
  if (f.elicitation !== "instruction" || f.input !== "none") return null;
  if (a.kind === "moveOne") {
    if (!shape(a, "id kind label pieceId from to") || !pieceId(a.pieceId)) return null;
    const src = slots.get(a.from),
      dst = slots.get(a.to);
    if (
      src?.piece !== a.pieceId ||
      dst?.piece !== null ||
      src.o.id === "reference" ||
      dst.o.id === "reference" ||
      src.o.whole !== dst.o.whole ||
      src.o.parts !== dst.o.parts ||
      used.get(a.from) !== "focus"
    )
      return null;
  } else if (a.kind === "split") {
    if (
      !shape(a, "id kind label object factor lineage") ||
      targets.get(a.object) !== "object" ||
      !Number.isInteger(a.factor) ||
      a.factor < 2 ||
      f.objects.find((o) => o.id === a.object).parts * a.factor > 16
    )
      return null;
    const parents = new Set(f.objects.find((o) => o.id === a.object).slots.filter(Boolean));
    if (!parents.size || !list(a.lineage, parents.size, parents.size)) return null;
    for (const row of a.lineage) {
      if (
        !shape(row, "parentId childIds") ||
        !parents.delete(row.parentId) ||
        !list(row.childIds, a.factor, a.factor)
      )
        return null;
      for (const child of row.childIds) {
        if (!pieceId(child) || pieces.has(child)) return null;
        pieces.add(child);
      }
    }
  } else if (!["continue", "finishTeaching"].includes(a.kind) || !shape(a, "id kind label"))
    return null;
  return "assisted";
}
// Never reconstruct a moved piece from the destination index. Every untouched
// position and both endpoints must agree with the next authoritative snapshot.
function transition(f, next, kind) {
  return Boolean(
    screenFor(f) &&
    screenFor(next) &&
    f.action?.kind === kind &&
    ["locale", "taskRef", "lessonRevision", "lessonId", "skillId", "struggleId"].every(
      (key) => f[key] === next[key],
    ) &&
    next.frameRef !== f.frameRef &&
    f.objects.length === next.objects?.length,
  );
}
function checkMove(f, next) {
  if (!transition(f, next, "moveOne")) return false;
  const a = f.action;
  return f.objects.every((o) => {
    const dest = next.objects.find((n) => n.id === o.id);
    return (
      dest?.kind === o.kind &&
      dest.parts === o.parts &&
      dest.whole === o.whole &&
      o.slots.every((piece, i) => {
        const key = o.id + ".part." + i;
        return dest.slots[i] === (key === a.from ? null : key === a.to ? a.pieceId : piece);
      })
    );
  });
}
function checkSplit(f, next) {
  if (!transition(f, next, "split")) return false;
  const { object, factor } = f.action;
  return f.objects.every((o) => {
    const dest = next.objects.find((n) => n.id === o.id);
    if (dest?.kind !== o.kind || dest.whole !== o.whole) return false;
    if (object !== o.id)
      return o.parts === dest.parts && dest.slots.every((p, i) => p === o.slots[i]);
    return (
      dest.parts === factor * o.parts &&
      dest.slots.every((p, i) => {
        const parent = o.slots[Math.floor(i / factor)];
        return (
          p ===
          (parent ? f.action.lineage.find((r) => r.parentId === parent).childIds[i % factor] : null)
        );
      })
    );
  });
}
module.exports = { version, screenFor, members, checkMove, checkSplit };
