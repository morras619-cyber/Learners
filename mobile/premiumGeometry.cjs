// Normalized positions measured from the approved 760 x 746 tile PNG.
// The caption stays on the raised plaque; image fills only the recessed window.
const GOLD_BUTTON_RATIO = 760 / 205;
const MISSION_BUTTON_MAX_WIDTH = 220;
const TILE_RATIO = 1.10;
function tileSlots(width, height) {
  const art = { left: width * .085, top: height * .08, width: width * .83, height: height * .58, borderRadius: width * .12 };
  const caption = { left: width * .065, top: height * .665, width: width * .87, height: height * .22 };
  return { art, caption, image: { width: art.width, height: art.height } };
}
module.exports = { GOLD_BUTTON_RATIO, MISSION_BUTTON_MAX_WIDTH, TILE_RATIO, tileSlots };

// Explicit sizes for the actual artwork: recessed well spans y=8–66%;
// the raised plaque spans y=65–88%. All layout children remain in flow.
// Screen content is capped at 1100, padded 12 on each side, with 7pt grid gaps.
function dashboardTileMetrics(windowWidth, columns, fontScale = 1) {
  if (!Number.isFinite(windowWidth) || ![1, 2, 3].includes(columns) || fontScale > 1.25) return null;
  const inner = Math.min(1100, windowWidth) - 24;
  const width = Math.floor((inner - 7 * (columns - 1)) / columns);
  if (width < 96) return null;
  const height = Math.max(116, Math.round(width * .94));
  const wellWidth = Math.round(width * .82);
  const top = Math.round(height * .085);
  const wellHeight = Math.round(height * .575);
  const captionHeight = Math.round(height * .225);
  return {
    frame: { width, height, minHeight: height, padding: 0, paddingTop: top },
    well: { width: wellWidth, height: wellHeight, borderRadius: Math.round(width * .12) },
    image: { width: wellWidth, height: wellHeight },
    caption: { width: Math.round(width * .87), height: captionHeight },
  };
}
module.exports.dashboardTileMetrics = dashboardTileMetrics;

// Approved calendar artwork: 1100 × 390, including the two ropes.
// Keep its aspect ratio, center at 90% of the previous width, and tuck
// the upper rope ends behind the grid (which has a higher sibling zIndex).
// The dashboard gap is 10pt; overlap scales with the graphic height.
function calendarBoardMetrics(windowWidth, columns, fontScale = 1) {
  if (!Number.isFinite(windowWidth) || columns !== 3 || fontScale > 1.25) return null;
  const available = Math.floor(Math.min(1100, windowWidth) - 24);
  if (available < 326) return null;
  const width = Math.round(available * .90);
  const height = Math.round(width * 390 / 1100);
  const ropeOverlap = Math.round(height * .10);
  return {
    frame: { width, height, marginTop: -(10 + ropeOverlap), paddingLeft: Math.round(width * .35),
      paddingRight: Math.round(width * .23), paddingTop: Math.round(height * .27),
      paddingBottom: Math.round(height * .12) },
    image: { width, height },
  };
}
module.exports.calendarBoardMetrics = calendarBoardMetrics;
