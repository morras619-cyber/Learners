// Founder-approved pilot: illustration is normal reading material, not an answer aid flag.
const entries = require("./storyIllustrationRegistry.json");

function illustrationForQuestion(question, allowIllustration) {
  if (allowIllustration !== true || question?.type !== "tap") return null;
  const tap = question.tap;
  if (!tap?.passage || typeof question.prompt !== "string") return null;
  const matches = entries.filter(
    (entry) =>
      entry.title === tap.passage.title &&
      entry.text === tap.passage.text &&
      entry.questions.some((q) => q.prompt === question.prompt && q.format === tap.format),
  );
  return matches.length === 1 ? matches[0].filename : null;
}

module.exports = { illustrationForQuestion };
