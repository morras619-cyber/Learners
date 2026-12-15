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
  const body = raw.slice(1, -1);
  // Only expose a dateline that actually occurs at the start of the source.
  const location = /^([\p{Lu}][\p{Lu} .'-]{1,48})\s+[-–—]\s+/u.exec(body[0] || "")?.[1].trim() || "";
  return { byline: raw[0], body, location, caption: raw.at(-1), captionText: layout.paragraphs.at(-1).text };
}
function joinNewspaperParts(parts) {
  return [parts.byline, ...parts.body, parts.caption].join("\n\n");
}
function newspaperGeometry(width, fontScale) {
  // All dimensions are native layout points. Account for both the paper and
  // photo-frame padding/border; never let intrinsic bitmap size drive flex layout.
  const innerWidth = Math.max(1, Math.floor(width) - 28);
  const beside = innerWidth >= 302 && fontScale <= 1.1;
  const gap = 12;
  const frameWidth = beside ? Math.floor((innerWidth - gap) * 0.46) : Math.min(innerWidth, 320);
  const bitmapWidth = Math.max(1, frameWidth - 12);
  const bitmapHeight = Math.round(bitmapWidth * 656 / 546);
  const textWidth = beside ? innerWidth - gap - frameWidth : innerWidth;
  return { beside, frameWidth, bitmapWidth, bitmapHeight, textWidth, innerWidth, gap };
}
// Consume measured native lines in order, matching every non-space character
// against the exact source. A split is allowed only at a word boundary.
// The returned slices reconstruct the original body without any lost characters.
function newspaperFlow(body, lines, availableHeight) {
  const source = body.join("\n\n");
  const firstParagraphEnd = body[0]?.length || 0;
  const fallback = body.slice(0, Math.min(2, body.length)).join("\n\n").length;
  let offset = 0;
  let split = 0;
  const whitespace = (ch) => ch !== undefined && /\s/u.test(ch);
  for (const line of lines || []) {
    if (typeof line.text !== "string" || !Number.isFinite(line.y) || !Number.isFinite(line.height)) break;
    if (line.y + line.height > availableHeight + 2) break;
    for (const ch of line.text) {
      if (whitespace(ch)) continue;
      while (whitespace(source[offset])) offset++;
      if (source[offset] !== ch) {
        const end = split || fallback;
        return { lead: source.slice(0, end), rest: source.slice(end), measured: false };
      }
      offset++;
    }
    if (offset === source.length || whitespace(source[offset])) split = offset;
  }
  const end = Math.min(source.length, split || (lines?.length ? firstParagraphEnd : fallback));
  return { lead: source.slice(0, end), rest: source.slice(end), measured: split > 0 };
}
module.exports = { newspaperForQuestion, newspaperParts, joinNewspaperParts, newspaperGeometry, newspaperFlow };
