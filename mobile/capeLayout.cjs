// Centres correspond to the six painted tile positions, independent of list order.
const slots = ["practice", "exams", "homework", "world", "plan", "club"];
function capeLayout(width, fontScale, centres) {
  if (width < 340 || fontScale > 1.15 || centres.length !== slots.length) return null;
  const ordered = slots.map((id) => centres.find((c) => c[0] === id));
  if (ordered.includes(undefined)) return null;
  const size = Math.min(width, 580);
  // Coordinates within the 1254px deck illustration, including the full tile faces.
  const height = Math.round(size * 1.09);
  const tiles = ordered.map((centre, index) => ({
    centre,
    left: size * [0.069, 0.365, 0.659][index % 3],
    top: height * (index < 3 ? 0.302 : 0.564),
    width: size * 0.27,
    height: height * (index < 3 ? 0.25 : 0.256),
  }));
  return { size, height, tiles };
}
module.exports = { capeLayout };
