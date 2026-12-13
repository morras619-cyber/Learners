function geometry(width) {
  const viewport = Math.max(1, width);
  const card = Math.min(420, Math.max(1, viewport * 0.78));
  return { card, step: card + 12, inset: (viewport - card) / 2 };
}
function indexAt(offset, step, count) {
  return Math.max(0, Math.min(Math.max(0, count - 1), Math.round(offset / step)));
}
module.exports = { geometry, indexAt };
