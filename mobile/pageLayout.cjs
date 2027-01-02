// Keep controls inside the safe rectangle. The illustration fills the window.
function pageLayout(width, height, fontScale, insets) {
  const usable = Math.max(0, width - insets.left - insets.right);
  const availableHeight = height - insets.top - insets.bottom;
  const short = availableHeight < 500 && usable > height;
  const split = fontScale <= 1.2 && usable >= 560 && (short || usable >= 800);
  const compact = fontScale <= 1.2 && availableHeight < 855 && usable < 560;
  const padding = short ? 8 : usable >= 700 ? 20 : 12;
  const content = Math.min(1100, usable);
  const board = split
    ? Math.floor(Math.min(320, (content - padding * 2) * 0.32))
    : Math.min(compact ? Math.max(170, availableHeight * 0.31) : 340, Math.max(160, usable - 48));
  const dock = Math.min(usable - 12, short ? height * 1.6 : 900);
  return { usable, short, compact, split, padding, board, dock };
}
module.exports = { pageLayout };
