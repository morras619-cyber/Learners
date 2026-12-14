// R4.1: exact reviewed passage and question match, never a guess from the title.
const reviewed = require("./storyReview.json");

function storyForQuestion(question, allowStory) {
  if (allowStory !== true || question?.type !== "tap") return false;
  const tap = question.tap;
  if (!tap?.passage || typeof question.prompt !== "string") return false;
  return reviewed.some(
    (entry) =>
      entry.title === tap.passage.title &&
      entry.text === tap.passage.text &&
      entry.questions.some((q) => q.prompt === question.prompt && q.format === tap.format),
  );
}

module.exports = { storyForQuestion };
