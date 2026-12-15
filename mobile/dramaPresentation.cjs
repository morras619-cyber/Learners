// R3 is opt-in by exact, reviewed source text AND question prompt/format.
// These snapshots are not replacement content. A changed/unknown item stays in the old renderer.
const dramaEntries = [
  ...require("./drama-enghl.json"),
  ...require("./drama-engfal.json"),
  ...require("./drama-afrhl.json"),
  ...require("./drama-afrfal.json"),
];

function dramaForQuestion(question, allowDrama) {
  if (allowDrama !== true || question?.type !== "tap") return false;
  const tap = question.tap;
  if (!tap?.passage || typeof question.prompt !== "string") return false;
  return [...dramaEntries, ...require("./bmr3ReadingVariants.json").drama].filter(
    (entry) =>
      entry.title === tap.passage.title &&
      entry.text === tap.passage.text &&
      entry.questions.some((q) => q.prompt === question.prompt && q.format === tap.format),
  ).length === 1;
}

// Split only the existing text; all pieces reconstruct each line exactly.
function dramaRows(text) {
  return text.split("\n").map((raw) => {
    // Accept exact source conventions: title-case cast labels and shared speech ("LEBO and KIM").
    const match = /^(Characters:|Karakters:|[\p{Lu}][\p{Lu} .'-]*(?:(?:and|en) [\p{Lu}][\p{Lu} .'-]*)?:)(.*)$/u.exec(raw);
    const speaker = match ? match[1] : "";
    const rest = match ? match[2] : raw;
    const kind = /^(CHARACTERS|KARAKTERS):$/i.test(speaker)
      ? "cast"
      : /^(SOUND|KLANKEFFEK):$/.test(speaker)
        ? "sound"
        : /^(SETTING|SCENE|TONEEL|PLEK):$/.test(speaker) || /^\([^\n]*\)$/.test(raw) || /^(?:TONEEL|SCENE) \d+$/.test(raw)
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

module.exports = { dramaEntries, dramaForQuestion, dramaRows, dramaSegments };
