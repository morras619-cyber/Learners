// Pure model changes for the six physical teaching actions (WUI5d). The renderer animates
// toward the result; the review harness then shows the next authored snapshot. Tests check
// that this result equals the authored snapshot for every physical action in the library,
// so the picture a child sees after acting never disagrees with the authored lesson.
// Nothing here decides whether an action was right: teaching frames route by the author's
// script, and marking stays with the one existing evidence system.

const clone = (x) => JSON.parse(JSON.stringify(x));

function applyAction(models, action) {
  const next = clone(models);
  const find = (id) => next.find((o) => o.id === id);
  switch (action.kind) {
    case "movePiece": {
      const from = find(action.source.objectId);
      const to = find(action.destination.objectId);
      from.slots[action.source.index] = null;
      to.slots[action.destination.index] = action.pieceId;
      return next;
    }
    case "splitParts": {
      for (const split of action.splits) {
        const o = find(split.objectId);
        const slots = [];
        const weights = [];
        o.slots.forEach((piece, i) => {
          const children = piece
            ? split.lineage.find((r) => r.parentId === piece).childIds
            : Array(split.factor).fill(null);
          slots.push(...children);
          for (let k = 0; k < split.factor; k++) weights.push(o.weights[i]);
        });
        // A shaded piece stays shaded: its children inherit the selection.
        o.selectedIndices = o.selectedIndices
          .flatMap((i) => Array.from({ length: split.factor }, (_, k) => i * split.factor + k))
          .sort((a, b) => a - b);
        o.slots = slots;
        o.weights = weights;
      }
      for (const s of action.selectionAfter) find(s.objectId).selectedIndices = [...s.indices];
      return next;
    }
    case "select": {
      const o = find(action.objectId);
      const key = { pieces: "selectedIndices", grid: "selectedIds", counters: "selectedIds" }[
        o.kind
      ];
      const field = key ?? "selectedGroupIds";
      const base = action.selectionMode === "add" ? o[field] : [];
      o[field] = [...new Set([...base, ...action.values])];
      return next;
    }
    case "regroup": {
      const o = find(action.objectId);
      o.groups = clone(action.groups);
      o.selectedGroupIds = [];
      return next;
    }
    case "repartition": {
      const o = find(action.objectId);
      o.weights = [...action.weights];
      o.selectedIndices = [...action.selectedIndices];
      return next;
    }
    case "refineLine": {
      const o = find(action.objectId);
      o.intervals = action.intervals;
      o.marks = [...o.marks, ...clone(action.addMarks)];
      for (const u of action.updateLabels) o.marks.find((k) => k.id === u.id).label = u.label;
      return next;
    }
    default:
      return next;
  }
}

const PHYSICAL = ["movePiece", "splitParts", "select", "regroup", "repartition", "refineLine"];

// The objects an action changes. Used to animate only what the child touched.
function touched(action) {
  if (action.kind === "movePiece")
    return [...new Set([action.source.objectId, action.destination.objectId])];
  if (action.kind === "splitParts")
    return [...new Set([...action.splits, ...action.selectionAfter].map((s) => s.objectId))];
  return PHYSICAL.includes(action.kind) ? [action.objectId] : [];
}

// The on-screen targets a child can tap to carry out the action (the button always works too).
// For a teaching frame these are part of the instruction ("shade these three"), never an answer.
function actionTargets(action) {
  switch (action.kind) {
    case "movePiece":
      return [action.source.objectId + ".part." + action.source.index];
    case "select":
      return action.selectionType === "positions"
        ? action.values.map((i) => action.objectId + ".part." + i)
        : [...action.values];
    case "splitParts":
      return action.splits.map((s) => s.objectId);
    case "regroup":
    case "repartition":
    case "refineLine":
      return [action.objectId];
    default:
      return [];
  }
}

module.exports = { applyAction, touched, actionTargets, PHYSICAL };
