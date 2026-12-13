// Logical units, measured inside the safe-area container.
function layout(width, fontScale = 1) {
  const w = Math.max(1, Math.min(1100, width));
  const scale = Math.max(1, fontScale);
  const columns = scale > 1.35 ? 1 : w < 340 ? 1 : w < 600 ? 2 : w < 900 ? 3 : 4;
  const padding = w >= 600 ? 20 : 12;
  const inner = Math.max(1, w - 2 * padding);
  const gap = 12;
  return {
    width: w,
    padding,
    columns,
    gap,
    cardWidth: Math.max(1, (inner - gap * (columns - 1)) / columns),
    stacked: w < 340 || scale > 1.3,
    mascotHeight: w >= 600 ? 180 : 148,
    artHeight: w >= 600 ? 150 : 112,
  };
}
function homeLayout(width, fontScale = 1) {
  const w = layout(width, fontScale).width;
  const columns = fontScale > 1.6 ? 1 : width < 350 || fontScale > 1.25 ? 2 : w >= 600 ? 3 : 3;
  return {
    columns,
    stacked: w < 340 || fontScale > 1.3,
    wide: w >= 600,
    tileWidth: 100 / columns - (columns === 1 ? 0 : columns === 2 ? 2 : 1.6333333333),
  };
}
module.exports = { layout, homeLayout };
