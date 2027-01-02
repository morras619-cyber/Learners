// D2: a reviewed genre, never inferred from title or greeting alone.
const reviewed = require("./diaryReview.json");

function diaryForQuestion(question, allowed) {
  if (allowed !== true || question?.type !== "tap") return null;
  const tap = question.tap;
  if (!tap?.passage || typeof question.prompt !== "string") return null;
  const matches = reviewed.filter(
    (entry) =>
      entry.title === tap.passage.title &&
      entry.text === tap.passage.text &&
      entry.questions.some((q) => q.prompt === question.prompt && q.format === tap.format),
  );
  return matches.length === 1 ? matches[0].kind : null;
}

// These recognisers style lines only after exact reviewed identity matching.
// Never infer the genre or manufacture a date, greeting or signature.
const DAY =
  /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Maandag|Dinsdag|Woensdag|Donderdag|Vrydag|Saterdag|Sondag)(?:, \d{1,2} [\p{L}]+)?$/u;
const GREETING = /^(Dear Diary|Liewe Dagboek)$/;
const SIGNATURES = new Set(["Mia", "Nomsa", "Zinhle"]);

function diaryBlocks(paragraphs, kind) {
  return paragraphs.map((p, index) => {
    const lines = p.raw.split("\n");
    return lines.map((raw, lineIndex) => {
      let role = "body";
      if (kind === "personal") {
        if (DAY.test(raw)) role = "date";
        else if (GREETING.test(raw)) role = "greeting";
        else if (
          index === paragraphs.length - 1 &&
          lineIndex === lines.length - 1 &&
          SIGNATURES.has(raw)
        ) {
          role = "signature";
        }
      }
      return { raw, role };
    });
  });
}

function joinDiaryBlocks(blocks) {
  return blocks.map((lines) => lines.map((line) => line.raw).join("\n")).join("\n\n");
}

// Width budget includes card, cover, paper and binding padding. Preserve a readable
// text column before placing the portrait inside the notebook.
function diaryGeometry(frameWidth, gutter, fontScale, hasImage) {
  const available = Math.max(0, Math.floor(frameWidth - 2 * gutter - 80));
  const width = hasImage
    ? Math.max(0, Math.min(190, Math.floor(available * 0.34)))
    : 0;
  const split = !!hasImage && fontScale <= 1.2 && available - width - 22 >= 150;
  const imageWidth = split ? width : Math.max(0, Math.min(180, available - 12));
  return {
    split,
    imageSize: { width: hasImage ? imageWidth : 0, height: hasImage ? Math.round(imageWidth * 1.25) : 0 },
  };
}

// Keep each original paragraph intact. A standard date/greeting opening uses the
// first body paragraph alongside the photograph; later paragraphs return to full width.
function diaryOpeningCount(blocks) {
  const firstBody = blocks.findIndex((lines) => lines.some((line) => line.role === "body"));
  return firstBody === -1 ? blocks.length : firstBody + 1;
}

// Rules follow native wrapped line boxes, never a page-wide fixed grid.
// Invalid or overlapping boxes are omitted rather than drawing through text.
function diaryRuleOffsets(lines) {
  if (!Array.isArray(lines)) return [];
  const valid = (line) =>
    line && Number.isFinite(line.y) && Number.isFinite(line.height) &&
    line.y >= 0 && line.height > 0;
  if (!lines.every(valid) || lines.some((line, i) => i > 0 && line.y < lines[i - 1].y)) return [];
  const offsets = [];
  for (let i = 0; i < lines.length; i += 1) {
    const bottom = lines[i].y + lines[i].height;
    const next = lines[i + 1];
    if (!Number.isFinite(bottom) || (next && next.y < bottom)) continue;
    if (lines.some((line) => line.y < bottom && bottom < line.y + line.height)) continue;
    if (offsets.length && bottom <= offsets[offsets.length - 1]) continue;
    // The rule ends at the next line boundary; it never enters its box.
    offsets.push(bottom);
  }
  return offsets;
}

module.exports = { diaryForQuestion, diaryBlocks, joinDiaryBlocks, diaryGeometry, diaryOpeningCount, diaryRuleOffsets };
