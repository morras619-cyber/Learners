const { subjectArtKey } = require("./subjectCarousel.cjs");
const { centres } = require("./practiceSubjectGrid.cjs");
function resumeArtKey(round) {
  const code = round?.topic?.subject?.code;
  if (typeof code !== "string") return null;
  const key = code === "EMS" ? "ems" : subjectArtKey(code);
  return Object.hasOwn(centres, key) ? key : null;
}
function progressFraction(index, total) {
  if (!Number.isFinite(index) || !Number.isFinite(total) || total <= 0) return 0;
  return Math.max(0, Math.min(1, index / total));
}
module.exports = { resumeArtKey, progressFraction };
