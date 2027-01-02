const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const { bridgeRequest, bridgeReply, MAX_MESSAGE } = require("../pizzaBridge.cjs");
const { linkMessage, linkSlot, linkExpectedStars, linkEscape } = require("../../scripts/pizza-preview/connected.js");
const game = "00000000-0000-4000-8000-000000000001";
const topic = "00000000-0000-4000-8000-000000000002";

test("the game's messages pass the bridge unchanged, and the app names the topic", () => {
  assert.deepEqual(bridgeRequest(linkMessage(1, { op: "start" }), topic), {
    id: 1,
    body: { op: "start", topicId: topic },
  });
  // The game cannot name a topic itself.
  assert.equal(bridgeRequest(linkMessage(2, { op: "start", topicId: topic }), null), null);
  const answer = { op: "answer", gameId: game, slot: 3, choiceId: "b" };
  assert.deepEqual(bridgeRequest(linkMessage(3, answer), topic), { id: 3, body: answer });
  // Maths in the kitchen: the number the child made (the server checks it again).
  const made = { op: "answer", gameId: game, slot: 3, value: 7400 };
  assert.deepEqual(bridgeRequest(linkMessage(4, made), topic), { id: 4, body: made });
});

test("the bridge refuses anything else", () => {
  for (const raw of [
    null,
    "not json",
    "[]",
    JSON.stringify({ type: "pizza", id: 0, call: { op: "view", gameId: game } }),
    JSON.stringify({ type: "pizza", id: 1, call: { op: "stars", gameId: game } }),
    JSON.stringify({ type: "pizza", id: 1, call: { op: "view", gameId: game, token: "x" } }),
    JSON.stringify({ type: "pizza", id: 1, call: { op: "view", gameId: game, url: "https://x" } }),
    JSON.stringify({ type: "pizza-open", kind: "check", sessionId: "../../x" }),
    JSON.stringify({ type: "pizza-open", kind: "web", url: "https://example.com" }),
    "x".repeat(MAX_MESSAGE + 1),
  ])
    assert.equal(bridgeRequest(raw, topic), null);
  assert.deepEqual(bridgeRequest(JSON.stringify({ type: "pizza-open", kind: "check", sessionId: game })), {
    open: "check",
    sessionId: game,
  });
  assert.deepEqual(bridgeRequest(JSON.stringify({ type: "pizza-open", kind: "practice", topicId: topic })), {
    open: "practice",
    topicId: topic,
  });
});

test("the reply script hands back the server's answer and cannot close the script", () => {
  const got = [];
  const script = bridgeReply(4, 200, { note: "</script><b>" });
  assert.doesNotMatch(script, /<\/script/i);
  vm.runInNewContext(script, { window: { __pizzaReply: (r) => got.push(r) } });
  assert.deepEqual(JSON.parse(JSON.stringify(got)), [{ id: 4, status: 200, body: { note: "</script><b>" } }]);
});

test("the game shows the next unserved order and never more stars than today allows", () => {
  const view = (served, today) => ({
    orders: [0, 1, 2, 3, 4].map((slot) => ({ slot, served: slot < served })),
    stars: { today, dailyCap: 50 },
  });
  assert.equal(linkSlot(view(0, 0)), 0);
  assert.equal(linkSlot(view(3, 0)), 3);
  assert.equal(linkSlot(view(5, 0)), -1);
  assert.equal(linkExpectedStars(view(0, 0)), 2);
  assert.equal(linkExpectedStars(view(0, 49)), 1);
  assert.equal(linkExpectedStars(view(0, 50)), 0);
  assert.equal(linkEscape('<img src=x onerror="a">'), "&lt;img src=x onerror=&quot;a&quot;&gt;");
});
