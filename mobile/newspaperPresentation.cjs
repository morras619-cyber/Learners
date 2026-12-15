// Exact, frozen source match; reviewed bottle-garden pilot only.
const entries = require("./newspaperReview.json");

function newspaperForQuestion(question, allowed, artworkReady) {
  if (allowed !== true || artworkReady !== true || question?.type !== "tap") return null;
  const tap = question.tap;
  if (!tap?.passage) return null;
  const matches = entries.filter(
    (e) =>
      e.title === tap.passage.title &&
      e.text === tap.passage.text &&
      e.questions.some((q) => q.prompt === question.prompt && q.format === tap.format),
  );
  return matches.length === 1 ? { art: matches[0].art } : null;
}

// Source text, not an image of text. Keep the literal byline and picture caption.
function newspaperParts(layout) {
  const raw = layout.paragraphs.map((p) => p.raw);
  if (layout.paragraphs[0]?.kind !== "byline" || layout.paragraphs.at(-1)?.kind !== "picture") {
    return null;
  }
  return { byline: raw[0], body: raw.slice(1, -1), caption: raw.at(-1) };
}
function joinNewspaperParts(parts) {
  return [parts.byline, ...parts.body, parts.caption].join("\n\n");
}
function newspaperGeometry(width, fontScale) {
  const innerWidth = Math.max(1, width - 28);
  const beside = innerWidth >= 302 && fontScale <= 1.1;
  const imageWidth = beside ? Math.floor((innerWidth - 12) * 0.48) : innerWidth;
  return { beside, imageWidth, leadCount: innerWidth >= 510 && beside ? 5 : 2 };
}
module.exports = { newspaperForQuestion, newspaperParts, joinNewspaperParts, newspaperGeometry };
