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
