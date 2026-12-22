// A1: where Astra's 440 x 420 layer sits over a still pose drawn "contain" in a w x h box (her
// 400-square painting at (20, 12)). Shared by the web canvas and the phone (Skia) view.
function layerBox(w, h) {
  const d = Math.min(w, h);
  const s = d / 400;
  return { left: (w - d) / 2 - 20 * s, top: (h - d) / 2 - 12 * s, width: 440 * s, height: 420 * s };
}
module.exports = { layerBox };
