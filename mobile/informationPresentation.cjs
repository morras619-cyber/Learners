// Exact source and question matching. Never infer informational genre from text alone.
const entries = [
  ...require("./informationReview.json"), // approved Baobab pilot and its explicit holds
  ...require("./information-enghl.json"),
  ...require("./information-engfal.json"),
  ...require("./information-afrhl.json"),
  ...require("./information-afrfal.json"),
];

function informationMetadata(entry) {
  return { art: entry.art, headings: entry.headings, language: entry.language, subtype: entry.subtype || null };
}

function informationForQuestion(question, allowed, artworkReady) {
  if (allowed !== true || artworkReady !== true || question?.type !== "tap") return null;
  const tap = question.tap;
  if (!tap?.passage) return null;
  const matches = entries.filter((e) => e.title === tap.passage.title && e.text === tap.passage.text &&
    e.questions.some((q) => q.prompt === question.prompt && q.format === tap.format));
  return matches.length === 1 ? informationMetadata(matches[0]) : null;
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

// Display-only capitalisation; original raw description is preserved.
function informationCaption(text) {
  return text ? text.replace(/^\p{Ll}/u, (ch) => ch.toUpperCase()) : "";
}

// Fill the side column using measured native lines, then continue underneath.
// A heading is never separated from its first body line. Split at word boundaries only.
function informationFlow(sections, measurements, height) {
  const lead = [];
  const rest = [];
  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    const m = measurements[i];
    if (!m || !Number.isFinite(m.top) || !Number.isFinite(m.bottom) || !Number.isFinite(m.bodyY) || !Array.isArray(m.lines)) {
      // On first layout use a complete first section, then refine once measured.
      return { lead: sections.slice(0, 1), rest: sections.slice(1) };
    }
    if (m.bottom <= height + 1) {
      lead.push(section);
      continue;
    }
    let offset = 0;
    let split = 0;
    let valid = true;
    for (const line of m.lines) {
      if (typeof line.text !== "string" || !Number.isFinite(line.y) || !Number.isFinite(line.height)) { valid = false; break; }
      // A line that starts beside the picture may finish below its bottom.
      // This avoids leaving an empty line beside the caption before full-width text.
      if (m.top + m.bodyY + line.y >= height + 1) break;
      for (const ch of line.text) {
        if (/\s/u.test(ch)) continue;
        while (offset < section.body.length && /\s/u.test(section.body[offset])) offset++;
        if (section.body.slice(offset, offset + ch.length) !== ch) { valid = false; break; }
        offset += ch.length;
      }
      if (!valid) break;
      if (offset === section.body.length || /\s/u.test(section.body[offset])) split = offset;
    }
    if (valid && split > 0) {
      lead.push({ ...section, body: section.body.slice(0, split) });
      if (split < section.body.length) rest.push({ ...section, heading: "", body: section.body.slice(split), continuation: true });
    } else if (lead.length === 0) {
      // No room for a heading plus a line: keep the first section readable.
      lead.push(section);
    } else {
      rest.push(section);
    }
    rest.push(...sections.slice(i + 1));
    return { lead, rest };
  }
  return { lead, rest };
}
module.exports = { informationEntries: entries, informationMetadata, informationForQuestion, informationParts, joinInformationParts, informationGeometry, informationCaption, informationFlow };
