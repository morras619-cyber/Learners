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

// frameWidth includes outer gutters. The diary card has 8dp padding + border
// on each side. A split layout is optional and only used when both columns fit.
function diaryGeometry(frameWidth, gutter, fontScale, hasImage) {
  const available = Math.max(0, Math.floor(frameWidth - 2 * gutter - 18));
  const split = !!hasImage && available >= 620 && fontScale <= 1.2;
  const imageWidth = hasImage
    ? Math.max(0, Math.min(split ? 240 : 360, available - (split ? 0 : 32)))
    : 0;
  return { split, imageSize: { width: imageWidth, height: imageWidth / 2 } };
}

module.exports = { diaryForQuestion, diaryBlocks, joinDiaryBlocks, diaryGeometry };
