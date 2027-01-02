// SS1/SS2: exact frozen registry passage AND question matching; no inferred genres.
const storyEntries = [
  ...require("./story-enghl.json"),
  ...require("./story-engfal.json"),
  ...require("./story-afrhl.json"),
  ...require("./story-afrfal.json"),
];

function storyEntryForQuestion(question, allowStory) {
  if (allowStory !== true || question?.type !== "tap") return null;
  const tap = question.tap;
  if (!tap?.passage || typeof question.prompt !== "string") return null;
  const matches = [...storyEntries, ...require("./bmr3ReadingVariants.json").story, ...require("./bmr6StoredStoryVariants.json")].filter((entry) =>
    entry.title === tap.passage.title && entry.text === tap.passage.text &&
    entry.questions.some((q) => q.prompt === question.prompt && q.format === tap.format));
  return matches.length === 1 ? matches[0] : null;
}
function storyForQuestion(question, allowStory) {
  return !!storyEntryForQuestion(question, allowStory);
}

module.exports = { storyEntries, storyEntryForQuestion, storyForQuestion };
