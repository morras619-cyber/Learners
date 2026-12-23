// RG3B.5 pilot: exact frozen source and question match, no inferred genres.
const instructionEntries = require("./instructionsReview.json");

function instructionsForQuestion(question, allowed) {
  if (allowed !== true || question?.type !== "tap" || !question.tap?.passage) return null;
  const { title, text } = question.tap.passage;
  const matches = instructionEntries.filter((entry) => entry.title === title && entry.text === text &&
    entry.questions.some((q) => q.prompt === question.prompt && q.format === question.tap.format));
  return matches.length === 1 ? { language: matches[0].language } : null;
}

// Presentation only: keep each paragraph, original numeral, punctuation and separator.
// Never generate step numbers or a materials heading when the source does not contain them.
function instructionParts(layout) {
  return layout.paragraphs.map((p) => {
    const raw = p.raw;
    const materials = /^(You need:|You will need:|Jy benodig:|Jy het nodig:|Benodigdhede:)([\s\S]*)$/i.exec(raw);
    if (materials) return { kind: "materials", raw, label: materials[1], body: materials[2] };
    const lines = raw.split("\n");
    const steps = lines.map((line) => /^(\d+[.)])(\s+)(\S[\s\S]*)$/u.exec(line));
    if (steps.every(Boolean)) return { kind: "steps", raw, rows: steps.map((m) => ({ number: m[1], separator: m[2], body: m[3] })) };
    return { kind: "plain", raw };
  });
}
function joinInstructionParts(parts) {
  return parts.map((p) => p.kind === "materials" ? p.label + p.body :
    p.kind === "steps" ? p.rows.map((r) => r.number + r.separator + r.body).join("\n") : p.raw).join("\n\n");
}
module.exports = { instructionEntries, instructionsForQuestion, instructionParts, joinInstructionParts };
