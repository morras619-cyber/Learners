// STB1 (founder, December 2026): every mascot stands behind the wooden desk ledge, never above it.
//
// The ten neutral portraits have different transparent margins under the body. Drawn into a
// square box with "contain", each leaves `gap` (fraction of the box side) of empty space between
// its visible bottom and the bottom of the box. Wide portraits (1312x1199) also gain letterbox
// space. `half` is half the width of the visible base row, used to check how far a tilt lifts
// a corner. Measured from each file's alpha channel (alpha > 16); `blob` pins the measured file
// by its git hash, so a replaced portrait fails the test until it is measured again.
const MASCOT_BASE = {
  lion: { gap: 0.0283, half: 0.3822, blob: "0a5a6a657b1377b948a30b8b6e102c5d87a83d44" },
  rhino: { gap: 0.0659, half: 0.3994, blob: "33c7b797a4997ae7e8e47bf5fa1284fd10cec538" },
  elephant: { gap: 0.0431, half: 0.3841, blob: "064423fdf8cfac5a120c4009d6d8b7a4e1d74a6d" },
  fox: { gap: 0, half: 0.3716, blob: "4b584a539c495085021a6bf5eb17cbd8bcbfd062" },
  giraffe: { gap: 0, half: 0.3038, blob: "1a26e96bc9a11941505a71648fee3f5b48ed3d0c" },
  owl: { gap: 0.0431, half: 0.3727, blob: "ca6fabd7525c385faf55e64ef997cc4e05bf396f" },
  panda: { gap: 0, half: 0.4274, blob: "6a21fdd125f5476f5dd26921ad42d483978fd55a" },
  penguin: { gap: 0, half: 0.4346, blob: "2857e644da83de1c78d4569a062eccff364a335c" },
  rabbit: { gap: 0.0431, half: 0.2919, blob: "e3c46883616601ab9ec4d141cabf4c170f151155" },
  zebra: { gap: 0.0067, half: 0.3614, blob: "811fd4f6b091eef4adc92ff34223991d9baca990" },
};

// How much of the visible body hides behind the ledge, as a fraction of the box side. The same
// for every mascot, so all ten sit at the same depth. Large enough that idle breathing (1.5
// points up) never shows a gap, even in the smallest box (the slim strip).
const SINK = 0.1;
const BREATH = 1.5;

// Distance from the clipping edge (the top of the ledge) to the bottom of the box, as a
// fraction of the box side: negative means the box extends below the ledge.
function boxBottom(name) {
  const base = MASCOT_BASE[name];
  return -(SINK + (base ? base.gap : 0));
}

// The full desk (PracticeDesk Scene): the scene is 3:2, the clipping area ends `ledge` above
// the bottom, and the mascot box is `width` of the scene's width. React Native resolves a
// percentage `bottom` against the clipping area's height, so convert box units to that.
const DESK = { aspect: 1.5, ledge: 0.113, width: 0.38 };
function deskBottomPercent(name) {
  const boxInArea = (DESK.width * DESK.aspect) / (1 - DESK.ledge);
  return `${(boxBottom(name) * boxInArea * 100).toFixed(2)}%`;
}

// The slim strip: a square box of `size` points, positioned in points.
function slimBottom(name, size) {
  return Math.round(boxBottom(name) * size);
}

module.exports = { MASCOT_BASE, SINK, BREATH, DESK, boxBottom, deskBottomPercent, slimBottom };
