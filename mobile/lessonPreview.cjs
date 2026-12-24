const fixture = require("./lessonFixture.json");
function getLesson(lang, method) {
  return fixture.lessons.find(
    (l) => l.language === (lang ? "af" : "en") && l.explanation === method,
  );
}
// The explanations this build carries for a language. A held explanation (FR6-EQUIV/2, A-SAF-1)
// (data/approval/hold-list.json) is left out of lessonFixture.json, so the screen offers only what
// is here. Every language must keep at least one explanation (tests/lessonPreview.test.cjs).
function methods(lang) {
  return fixture.lessons
    .filter((l) => l.language === (lang ? "af" : "en"))
    .map((l) => l.explanation)
    .sort((a, b) => a - b);
}
function visualSupported(v) {
  return (
    !!v &&
    ((v.kind === "fractionStrips" &&
      Array.isArray(v.strips) &&
      v.strips.length > 0 &&
      v.strips.every(
        (f) =>
          Number.isInteger(f.d) &&
          f.d > 0 &&
          f.d <= 100 &&
          Number.isInteger(f.n) &&
          f.n >= 0 &&
          f.n <= f.d,
      )) ||
      (v.kind === "dots" &&
        Number.isInteger(v.rows) &&
        Number.isInteger(v.cols) &&
        v.rows > 0 &&
        v.cols > 0 &&
        v.rows <= 10 &&
        v.cols <= 10))
  );
}
module.exports = { getLesson, methods, visualSupported };
