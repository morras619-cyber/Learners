const { test } = require("node:test");
const assert = require("node:assert/strict");
const { termArt, resumeForSubject } = require("../subjectOverview.cjs");

test("each term has its own decorative illustration", () => {
  assert.equal(new Set([1, 2, 3, 4].map((n) => termArt(n).icon)).size, 4);
  assert.equal(termArt(0), termArt(1));
});
test("continue learning uses the first real unfinished round for the current subject", () => {
  const rounds = [
    { sessionId: "other", topic: { title: "Plants", subject: { code: "NST" } } },
    { sessionId: "math-new", topic: { title: "Fractions", subject: { code: "MATH" } } },
    { sessionId: "math-old", topic: { title: "Numbers", subject: { code: "MATH" } } },
  ];
  assert.equal(resumeForSubject(rounds, "MATH").sessionId, "math-new");
  assert.equal(resumeForSubject(rounds, "ENGHL"), null);
  assert.equal(resumeForSubject([], "MATH"), null);
  assert.equal(resumeForSubject([{}, { topic: { subject: { code: "MATH" } } }], "MATH"), null);
});
