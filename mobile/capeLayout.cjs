// Centres correspond to the six painted tile positions, independent of list order.
const slots = ["practice", "exams", "homework", "world", "plan", "club"];
function capeLayout(width, fontScale, centres, available = Infinity) {
  if (centres.length !== slots.length) return null;
  const ordered = slots.map((id) => centres.find((c) => c[0] === id));
  if (ordered.includes(undefined)) return null;
  // Trim foliage above the sign and spare boards below the tiles before
  // reducing artwork width. Never stretch the art or crop a control.
  const split = width >= 520 && available < width * 1.12;
  const footer = Math.min(74, Math.max(52, Math.round(width * 0.15)));
  const size = Math.floor(
    split
      ? Math.min(width / 2, available / 0.91, (available - footer) / 0.56)
      : Math.min(width, (available - footer) / 1.47),
  );
  if (size < 270 || fontScale > 1.15) return { compact: true, width, available };
  const height = size * 1.09;
  const heroHeight = Math.min((size * 2) / 3, available - footer - (split ? 0 : size * 0.91));
  const deckHeight = Math.min(height, split ? available : available - footer - heroHeight);
  const tilesStart = height * 0.302;
  const actionHeight = Math.max(48, height * 0.12);
  const actionTop = Math.min(height * 0.197 - actionHeight / 2, tilesStart - actionHeight);
  const tiles = ordered.map((centre, index) => ({
    centre,
    left: size * [0.069, 0.365, 0.659][index % 3],
    top: height * (index < 3 ? 0.302 : 0.564),
    width: size * 0.27,
    height: height * (index < 3 ? 0.25 : 0.256),
  }));
  return { size, height, tiles, split, heroHeight, deckHeight, footer, actionTop, actionHeight };
}
module.exports = { capeLayout };
