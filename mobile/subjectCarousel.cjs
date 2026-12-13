function geometry(width) {
  const viewport = Math.max(1, width);
  const card = Math.min(420, Math.max(1, viewport * 0.78));
  return { card, step: card + 12, inset: (viewport - card) / 2 };
}
function indexAt(offset, step, count) {
  return Math.max(0, Math.min(Math.max(0, count - 1), Math.round(offset / step)));
}
// Artwork keys are presentation only. Never change a server subject code used in an API call.
const liveArt = {
  MATH: "math",
  ENGHL: "english",
  ENGFAL: "english",
  AFRHL: "afrikaans",
  AFRFAL: "afrikaans",
  NST: "science",
  NS: "science",
  SSG: "geography",
  SSH: "history",
  LS: "life",
  LO: "life",
  CADANCE: "creative",
  CADRAMA: "creative",
  CAMUSIC: "creative",
  CAVISUAL: "creative",
  TECH: "technology",
};
function subjectArtKey(code) {
  return Object.hasOwn(liveArt, code) ? liveArt[code] : code;
}
module.exports = { geometry, indexAt, subjectArtKey };
