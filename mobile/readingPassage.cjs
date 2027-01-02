// Reading and comprehension layout (docs/mobile/integration/17-reading-comprehension-redesign.md).
//
// Presentation only. The server sends a reading passage as { title, text }, where text is the
// stored passage with paragraphs separated by one blank line. This module splits that text into
// paragraphs for display and recognises exactly two kinds of paragraph by their stored form:
//   - a byline: the first paragraph, one short line starting "Deur " or "By ";
//   - a picture description: one line of the form "[Foto: ...]", "[Photo: ...]", "[Prent: ...]"
//     or "[Picture: ...]".
// Nothing is added, removed, reworded or reordered: joinPassage(parsePassage(p)) must give back
// the stored text character for character, or the passage is not eligible and the screen keeps
// its earlier, unchanged layout. Other bracketed lines (graphs, forms, notices) are ordinary
// paragraphs, shown exactly as stored. This module knows nothing about answers or marking.

const { dramaForQuestion } = require("./dramaPresentation.cjs");
const { storyEntryForQuestion } = require("./storyPresentation.cjs");
const { illustrationForQuestion } = require("./storyIllustrations.cjs");
const { diaryForQuestion } = require("./diaryPresentation.cjs");
const { poetryForQuestion } = require("./poetryPresentation.cjs");
const { newspaperForQuestion } = require("./newspaperPresentation.cjs");
const { informationForQuestion } = require("./informationPresentation.cjs");
const { instructionsForQuestion } = require("./instructionsPresentation.cjs");

const SEPARATOR = "\n\n";
const BYLINE = /^(Deur|By) [^\n]{1,60}(?<![.!?])$/;
const PICTURE = /^\[(Foto|Photo|Prent|Picture): ([^[\]\n]+)\]$/;

// Formats whose question can sit next to its passage. Every format the practice screen already
// supports for passages keeps its own input; only its surroundings change.
const READING_FORMATS = new Set([
  "choose_one",
  "best_explanation",
  "true_false",
  "word_bank",
  "choose_all",
  "order",
  "match",
]);

function parsePassage(passage) {
  if (!passage || typeof passage !== "object") return null;
  const { title, text } = passage;
  if (typeof text !== "string" || !text.trim() || text.includes("\r")) return null;
  if (title !== undefined && title !== null && typeof title !== "string") return null;
  const paragraphs = text.split(SEPARATOR).map((raw, i) => {
    if (i === 0 && BYLINE.test(raw)) return { kind: "byline", raw, text: raw };
    const picture = PICTURE.exec(raw);
    if (picture) return { kind: "picture", raw, label: picture[1], text: picture[2] };
    return { kind: "text", raw, text: raw };
  });
  // Empty paragraphs (three or more line breaks in a row) are not a verified text format.
  if (paragraphs.some((p) => !p.raw.trim())) return null;
  const layout = { title: title || "", paragraphs, script: isScript(title, text) };
  return joinPassage(layout) === text ? layout : null;
}

// Explicit script marker plus a cast line: no guessing from ordinary dialogue or poems.
function isScript(title, text) {
  return (
    typeof title === "string" &&
    /\((?:toneel|play|drama)\)\s*$/i.test(title) &&
    /^(?:KARAKTERS|CHARACTERS): /m.test(text)
  );
}

function scriptLines(text) {
  return text.split("\n").map((line) => {
    const match = /^([\p{Lu}][\p{Lu} .'-]*:)(.*)$/u.exec(line);
    return {
      speaker: match ? match[1] : "",
      rest: match ? match[2] : line,
      stage: /^\([^\n]*\)$/.test(line),
    };
  });
}

// Rebuilds the stored text from the display parts (the round-trip check).
function joinPassage(layout) {
  return layout.paragraphs
    .map((p) => (p.kind === "picture" ? "[" + p.label + ": " + p.text + "]" : p.text))
    .join(SEPARATOR);
}

// The two-view layout for this question, or null for the unchanged screen.
function readingLayout(
  question,
  { allowDrama = false, allowStory = false, allowIllustration = false, allowDiary = false, allowPoetry = false, allowNewspaper = false, newspaperAssetsReady = false, allowInformation = false, informationAssetsReady = false, allowInstructions = false } = {},
) {
  const tap = question?.type === "tap" ? question.tap : null;
  if (!tap?.passage || !READING_FORMATS.has(tap.format)) return null;
  const layout = parsePassage(tap.passage);
  if (layout && dramaForQuestion(question, allowDrama)) layout.drama = true;
  if (layout && !layout.drama && !layout.script) {
    const diary = diaryForQuestion(question, allowDiary);
    if (diary) layout.diary = diary;
    const poetry = !diary && poetryForQuestion(question, allowPoetry);
    if (poetry) {
      layout.poetry = poetry;
      return layout;
    }
    const newspaper = !diary && newspaperForQuestion(question, allowNewspaper, newspaperAssetsReady);
    if (newspaper) {
      layout.newspaper = newspaper;
      return layout;
    }
    const information = !diary && informationForQuestion(question, allowInformation, informationAssetsReady);
    if (information) {
      layout.information = information;
      return layout;
    }
    const instructions = !diary && instructionsForQuestion(question, allowInstructions);
    if (instructions) {
      layout.instructions = instructions;
      return layout;
    }
    const story = !diary && storyEntryForQuestion(question, allowStory);
    if (story) {
      layout.story = true;
      layout.storyLanguage = story.language;
    }
    const illustration = illustrationForQuestion(question, allowIllustration);
    if (illustration) {
      if (!diary) layout.story = true;
      layout.illustration = illustration;
    }
    if (story && !layout.illustration) layout.storyPlaceholder = true;
  }
  return layout;
}

// Interface words only (never content). lang: 0 English, 1 Afrikaans.
const CHROME = {
  board: ["Read and look", "Lees en kyk"],
  storyBoard: ["Short story", "Kortverhaal"],
  diaryBoard: ["Diary", "Dagboek"],
  poetryBoard: ["Poetry", "Poësie"],
  newspaperBoard: ["Newspaper", "Koerant"],
  informationBoard: ["Information", "Inligting"],
  instructionsBoard: ["Instructions", "Instruksies"],
  instruction: [
    "Read the passage and answer the question.",
    "Lees die leesstuk en beantwoord die vraag.",
  ],
  readingTab: ["Reading", "Leesstuk"],
  questionTab: ["Question", "Vraag"],
  questionBadge: ["Comprehension question", "Begripsvraag"],
  goToQuestion: ["Go to question", "Gaan na die vraag"],
  readAgain: ["Read the passage again", "Lees die leesstuk weer"],
  readAgainNote: [
    "You can go back to the passage whenever you want to look again.",
    "Jy kan teruggaan na die leesstuk as jy weer wil kyk.",
  ],
  confirm: ["Confirm answer", "Bevestig my antwoord"],
  pictureNote: ["Picture description", "Beskrywing van die prent"],
};
const chrome = (lang) =>
  Object.fromEntries(Object.entries(CHROME).map(([k, v]) => [k, v[lang ? 1 : 0]]));

module.exports = { parsePassage, joinPassage, readingLayout, chrome, READING_FORMATS, scriptLines };
