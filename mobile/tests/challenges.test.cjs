const test = require("node:test");
const assert = require("node:assert/strict");
const {
  CHALLENGES,
  subjectChallenges,
  masteryState,
  finishTitle,
  roundNotYet,
  celebrates,
  isChallenge,
} = require("../challengeWords.cjs");

test("a challenge shows only when the server offers it (older servers and the switch off: none)", () => {
  assert.deepEqual(subjectChallenges({ challenges: { quick: true, memory: true } }), ["quick", "memory"]);
  assert.deepEqual(subjectChallenges({ challenges: { quick: false, memory: true } }), ["memory"]);
  // `offers` alone is the older contract: nothing new appears on the phone.
  assert.deepEqual(subjectChallenges({ offers: { quick: true, memory: true } }), []);
  assert.deepEqual(subjectChallenges(null), []);
  assert.equal(masteryState({ challenges: { mastery: true, masteryTriedToday: false } }), "ready");
  assert.equal(masteryState({ challenges: { mastery: false, masteryTriedToday: true } }), "tomorrow");
  assert.equal(masteryState({ activities: { mastery: true } }), null);
});

test("the end says what happened: a mastery challenge not passed is never called done", () => {
  const end = (activity, correctCount, passMark = null) => ({ activity, correctCount, passMark });
  assert.equal(finishTitle(end("mastery", 6, 7), 0), CHALLENGES[0].masteryNotYet);
  assert.equal(finishTitle(end("mastery", 7, 7), 1), CHALLENGES[1].masteryPassed);
  assert.equal(finishTitle(end("mastery", 8), 0), CHALLENGES[0].masteryNotYet);
  assert.equal(finishTitle(end("memory", 3), 0), "You remembered 3 things from earlier!");
  assert.equal(finishTitle(end("round", 3), 0), null);
  assert.equal(finishTitle(end("quick", 3), 0), null);
  // Fewer than half right is no reason to celebrate; nor is a mastery challenge not passed.
  const round = (correctCount, more) => ({ activity: "round", total: 10, correctCount, ...more });
  assert.deepEqual([0, 4, 5, 10].map((n) => roundNotYet(round(n))), [true, true, false, false]);
  assert.deepEqual([0, 4, 5, 10].map((n) => celebrates(round(n))), [false, false, true, true]);
  assert.equal(celebrates(round(8, { activity: "mastery", passMark: 9 })), false);
  assert.equal(celebrates(round(9, { activity: "mastery", passMark: 9 })), true);
  // A challenge that became shorter is never "done" and never "not yet": the server's line says it.
  const shorter = { ...round(7, { activity: "mastery", passMark: 7 }), total: 7, shorter: true };
  assert.equal(finishTitle(shorter, 0), null);
  assert.equal(celebrates(shorter), true);
  assert.equal(isChallenge({ activity: "memory" }), true);
  assert.equal(isChallenge({ activity: "quick" }), false);
});
