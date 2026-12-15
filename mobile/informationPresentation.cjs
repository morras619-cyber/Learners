// Exact source and question matching. Never infer informational genre from text alone.
const entries = require("./informationReview.json");

function informationForQuestion(question, allowed, artworkReady) {
  if (allowed !== true || artworkReady !== true || question?.type !== "tap") return null;
  const tap = question.tap;
  if (!tap?.passage) return null;
  const matches = entries.filter((e) => e.title === tap.passage.title && e.text === tap.passage.text &&
    e.questions.some((q) => q.prompt === question.prompt && q.format === tap.format));
  return matches.length === 1 ? { art: matches[0].art, headings: matches[0].headings, language: matches[0].language } : null;
}

function informationParts(layout) {
  const raw = layout.paragraphs.map((p) => p.raw);
  const picture = layout.paragraphs[0]?.kind === "picture" ? layout.paragraphs[0] : null;
  const sections = (picture ? raw.slice(1) : raw).map((p, index) => {
    const newline = p.indexOf("\n");
    const heading = newline >= 0 ? p.slice(0, newline) : "";
    return heading && layout.information.headings[index] === heading
      ? { raw: p, heading, body: p.slice(newline + 1) }
      : { raw: p, heading: "", body: p };
  });
  return { picture, sections };
}

function joinInformationParts(parts) {
  return [...(parts.picture ? [parts.picture.raw] : []), ...parts.sections.map((s) => s.heading ? s.heading + "\n" + s.body : s.body)].join("\n\n");
}

function informationGeometry(width, fontScale) {
  const innerWidth = Math.max(1, Math.floor(width) - 28);
  const gap = 12;
  const beside = innerWidth >= 302 && fontScale <= 1.1;
  const frameWidth = beside ? Math.floor((innerWidth - gap) * 0.46) : Math.min(innerWidth, 400);
  const bitmapWidth = Math.max(1, frameWidth - 12);
  const bitmapHeight = Math.round(bitmapWidth * 480 / 600);
  return { beside, innerWidth, gap, frameWidth, bitmapWidth, bitmapHeight, textWidth: beside ? innerWidth - gap - frameWidth : innerWidth };
}

// Prefer the closest whole-section boundary. No heading/body split.
function informationLeadCount(sectionBottoms, pictureHeight, count) {
  if (!count) return 0;
  if (sectionBottoms.length !== count || !sectionBottoms.every(Number.isFinite) || !Number.isFinite(pictureHeight)) return 1;
  let best = 0;
  for (let i = 1; i < count; i++) {
    if (Math.abs(sectionBottoms[i] - pictureHeight) < Math.abs(sectionBottoms[best] - pictureHeight)) best = i;
  }
  return best + 1;
}

// Visual review only. These are complete sentences already in the source, not new facts.
function informationReviewFacts(parts) {
  return parts.sections.map((section) => {
    const end = section.body.indexOf(". ");
    return end >= 0 ? section.body.slice(0, end + 1) : section.body;
  });
}
module.exports = { informationForQuestion, informationParts, joinInformationParts, informationGeometry, informationLeadCount, informationReviewFacts };
