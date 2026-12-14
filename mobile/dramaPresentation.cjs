// R3 is opt-in by exact, reviewed source text AND question prompt/format.
// These snapshots are not replacement content. A changed/unknown item stays in the old renderer.
const reviewed = require("./dramaReview.json");

function dramaForQuestion(question, allowDrama) {
  if (allowDrama !== true || question?.type !== "tap") return false;
  const tap = question.tap;
  if (!tap?.passage || typeof question.prompt !== "string") return false;
  return reviewed.some(
    (entry) =>
      entry.title === tap.passage.title &&
      entry.text === tap.passage.text &&
      entry.questions.some((q) => q.prompt === question.prompt && q.format === tap.format),
  );
}

// Split only the existing text; all pieces reconstruct each line exactly.
function dramaRows(text) {
  return text.split("\n").map((raw) => {
    const match = /^([\p{Lu}][\p{Lu} .'-]*:)(.*)$/u.exec(raw);
    const speaker = match ? match[1] : "";
    const rest = match ? match[2] : raw;
    const kind = /^(CHARACTERS|KARAKTERS):$/.test(speaker)
      ? "cast"
      : /^(SETTING|SCENE|TONEEL|PLEK):$/.test(speaker) || /^\([^\n]*\)$/.test(raw)
        ? "stage"
        : speaker
          ? "speech"
          : "plain";
    return { raw, speaker, rest, kind };
  });
}

function dramaSegments(text) {
  return text
    .split(/(\([^()\n]*\))/u)
    .filter(Boolean)
    .map((value) => ({
      text: value,
      direction: /^\([^()\n]*\)$/.test(value),
    }));
}

module.exports = { dramaForQuestion, dramaRows, dramaSegments };
