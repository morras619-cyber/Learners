// The frame is the measured outer width, including its horizontal gutters.
// The white reading card has 12dp padding and a 1dp border on each side.
// Explicit dimensions prevent intrinsic WebP size from expanding a native ScrollView.
function bannerSize(frameWidth, gutter) {
  const width = Math.max(0, Math.min(480, Math.floor(frameWidth - 2 * gutter - 26)));
  return { width, height: width / 2 };
}
module.exports = { bannerSize };
