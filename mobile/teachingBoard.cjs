// Smart Teaching Board on the phone (docs/specs/wraggies-smart-teaching-board.md). The server
// owns every step; this file only maps the child's taps to the quantities the server placed in
// the prompt, and chooses what the chalkboard writes. It never works anything out itself.

function starts(parts) {
  const at = [];
  let offset = 0;
  for (const part of parts) {
    at.push(offset);
    offset += part.length;
  }
  return at;
}

// All visible tokens of the quantity that token `index` belongs to, or null if none.
function quantityOf(board, parts, index) {
  const at = starts(parts);
  const q = board.quantities.find((g) => at[index] >= g.start && at[index] < g.end);
  if (!q) return null;
  return parts
    .map((part, i) => i)
    .filter((i) => at[i] >= q.start && at[i] < q.end && parts[i].trim());
}

// The marked quantities, in the prompt's order (so the same marks always ask the same thing).
function boardIds(board, parts, marks) {
  const at = starts(parts);
  return board.quantities
    .filter((q) => marks.some((i) => at[i] >= q.start && at[i] < q.end))
    .map((q) => q.id);
}

// What the chalkboard shows: nothing marked (null: the ready words or the child's working),
// the marked quantities alone, the steps the server gave, or the neutral "mark what you need".
function boardDisplay(board, ids, reveal) {
  if (!ids.length) return null;
  if (reveal && reveal.steps.length) {
    return {
      text: reveal.steps.map((step) => step.text).join("\n"),
      say: reveal.steps[reveal.steps.length - 1].say,
      more: !!reveal.more,
    };
  }
  if (reveal && reveal.notEnough) return { text: board.words.notEnough, say: "", more: false };
  const labels = board.quantities.filter((q) => ids.includes(q.id)).map((q) => q.label);
  return { text: labels.join(", "), say: "", more: false };
}

module.exports = { quantityOf, boardIds, boardDisplay };
