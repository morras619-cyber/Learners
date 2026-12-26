// RG3B.2: exact, reviewed source and question identity. Never infer from title or verse shape.
const reviewed = require("./poetryReview.json");

function poetryForQuestion(question, allowed) {
  if (allowed !== true || question?.type !== "tap") return null;
  const tap = question.tap;
  if (!tap?.passage || typeof question.prompt !== "string") return null;
  const matches = reviewed.filter(
    (entry) =>
      entry.title === tap.passage.title &&
      entry.text === tap.passage.text &&
      entry.questions.some((q) => q.prompt === question.prompt && q.format === tap.format),
  );
  if (matches.length !== 1) return null;
  return { neutralHeader: matches[0].neutralHeader };
}

function poetryStanzas(paragraphs) {
  return paragraphs.map((paragraph) => paragraph.raw);
}

module.exports = { poetryForQuestion, poetryStanzas };
