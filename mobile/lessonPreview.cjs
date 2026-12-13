const fixture = require("./lessonFixture.json");
function getLesson(lang, method) {
  return fixture.lessons.find(
    (l) => l.language === (lang ? "af" : "en") && l.explanation === method,
  );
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
module.exports = { getLesson, visualSupported };
