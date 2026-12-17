const version = "1.0.0-rc.2";
const exact = (value, fields) => Object.keys(value).every((k) => fields.includes(k));
const common = [
  "schema",
  "interfaceVersion",
  "locale",
  "taskRef",
  "frameRef",
  "mode",
  "prompt",
  "input",
];
const assisted = [
  "skillId",
  "struggleId",
  "lessonId",
  "lessonRevision",
  "stepId",
  "moment",
  "chalkPolicy",
  "elicitation",
  "subject",
];
// Review subset only. Unknown shapes have no renderer. Prose still requires
// bilingual review upstream, since structural checks cannot certify its meaning.
function screenFor(f) {
  if (
    !f ||
    f.schema !== "mtl.frame/1" ||
    f.interfaceVersion !== version ||
    !["en", "af"].includes(f.locale) ||
    !f.taskRef ||
    !f.frameRef
  )
    return null;
  if (f.mode === "independent")
    return exact(f, common) && typeof f.prompt === "string" && f.input === "fraction"
      ? "independent"
      : null;
  if (
    !["teaching", "guided"].includes(f.mode) ||
    f.subject !== "MATH" ||
    f.chalkPolicy !== "manual" ||
    !assisted.every((k) => typeof f[k] === "string" && f[k]) ||
    !["look", "why", "do", "check"].includes(f.moment) ||
    !Array.isArray(f.prompt) ||
    !f.prompt.length ||
    !f.prompt.every((r) => r && r.id && typeof r.text === "string" && exact(r, ["id", "text"]))
  )
    return null;
  const ids = new Set(f.prompt.map((r) => r.id));
  if (ids.size !== f.prompt.length) return null;
  if (f.elicitation === "prediction")
    return f.mode === "teaching" && exact(f, [...common, ...assisted]) && f.input === "integer"
      ? "prediction"
      : null;
  if (
    f.mode === "guided"
      ? f.elicitation !== "scaffolded" || f.input !== "fraction"
      : f.elicitation !== "instruction" || f.input !== "none"
  )
    return null;
  if (
    !exact(f, [...common, ...assisted, "objects", "math", "attention", "action"]) ||
    !Array.isArray(f.objects) ||
    !Array.isArray(f.math) ||
    !Array.isArray(f.attention) ||
    !f.action?.id ||
    !f.action.label
  )
    return null;
  const add = (id) => id && !ids.has(id) && ids.add(id);
  for (const x of f.math) {
    if (!x || !add(x.id)) return null;
    if (!x.symbol && (!x.n || !x.d || !add(x.id + ".n") || !add(x.id + ".d"))) return null;
  }
  const slots = new Map(),
    pieces = new Set();
  for (const o of f.objects) {
    if (
      o?.kind !== "bar" ||
      !add(o.id) ||
      !Array.isArray(o.slots) ||
      o.slots.length !== o.parts ||
      !o.parts
    )
      return null;
    for (const [i, id] of o.slots.entries()) {
      const pos = o.id + ".part." + i;
      if (!add(pos) || (id !== null && (typeof id !== "string" || !id || pieces.has(id))))
        return null;
      if (id) pieces.add(id);
      slots.set(pos, id);
    }
  }
  const used = new Set();
  for (const g of f.attention) {
    if (
      !g?.why ||
      !["focus", "hold", "clue"].includes(g.role) ||
      !Array.isArray(g.targets) ||
      !g.targets.length
    )
      return null;
    for (const id of g.targets) {
      if (!ids.has(id) || used.has(id)) return null;
      used.add(id);
    }
  }
  const a = f.action;
  if (a.kind === "moveOne") {
    if (
      !a.pieceId ||
      slots.get(a.from) !== a.pieceId ||
      slots.get(a.to) !== null ||
      !f.attention.some((g) => g.role === "focus" && g.targets.includes(a.from))
    )
      return null;
  } else if (!["continue", "split", "enter"].includes(a.kind)) return null;
  return "assisted";
}
module.exports = { version, screenFor };
