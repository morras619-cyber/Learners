// Privacy: which question had a hint stays on the phone only while the practice is unfinished.
// It goes when the practice is finished, when the child signs out and when the phone is unlinked.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHintStorage } = require("../hintStorage.cjs");
const { React, loadScreen, render, stored } = require("./fixtures/renderNative.cjs");
const { default: LivePractice } = loadScreen("LivePractice.js");
const { default: MobileAccess } = loadScreen("MobileAccess.js");
const { buddies } = loadScreen("mascotAssets.js");
const KEY = "learners.practice.hints.v1";
const OLD = "learners.practice.hints.";
const hintKeys = () => [...stored.keys()].filter((k) => k.startsWith(OLD));

function fixture() {
  const values = new Map();
  const only = (o) => assert.equal(o.keychainAccessible, "device-only");
  return {
    values,
    hints: createHintStorage({
      WHEN_UNLOCKED_THIS_DEVICE_ONLY: "device-only",
      getItemAsync: async (k) => values.get(k) ?? null,
      setItemAsync: async (k, v, o) => (only(o), void values.set(k, v)),
      deleteItemAsync: async (k) => void values.delete(k),
    }),
  };
}

test("one entry for all practices; a finished one's part goes, then the entry itself", async () => {
  const { values, hints } = fixture();
  await hints.save("a", 2);
  await hints.save("a", 5);
  await hints.save("b", 0);
  assert.deepEqual([await hints.load("a"), await hints.load("b")], [[5], [0]]);
  assert.deepEqual([...values.keys()], [KEY]);
  await hints.finish("a");
  assert.deepEqual([await hints.load("a"), await hints.load("b")], [[], [0]]);
  await hints.finish("b");
  assert.equal(values.size, 0);
  await hints.save("c", 1);
  await hints.clear();
  assert.equal(values.size, 0);
});

test("the older entry of a practice is still read, and removed", async () => {
  const { values, hints } = fixture();
  values.set(OLD + "a", "[1,3]");
  assert.deepEqual(await hints.load("a"), [1, 3]);
  await hints.save("a", 3);
  assert.deepEqual([[...values.keys()], await hints.load("a")], [[KEY], [3]]);
  values.set(OLD + "b", "[0]");
  await hints.finish("b");
  assert.deepEqual([...values.keys()], [KEY]);
});

test("something unreadable counts as nothing, and the entry never grows without end", async () => {
  const { values, hints } = fixture();
  for (const bad of ["{bad", "7", '[["a",-1],["a"],null]']) {
    values.set(KEY, bad);
    assert.deepEqual(await hints.load("a"), []);
  }
  for (let i = 0; i < 40; i++) await hints.save(`00000000-0000-4000-8000-0000000000${i + 10}`, i);
  assert.ok(values.get(KEY).length < 2048, String(values.get(KEY).length));
  assert.deepEqual(await hints.load("00000000-0000-4000-8000-000000000049"), [39]);
});

const question = {
  prompt: "2 + 2",
  type: "tap",
  tap: {
    format: "choose_one",
    hint: "Count on.",
    options: [
      { key: "a", text: "4" },
      { key: "b", text: "5" },
    ],
  },
};
const view = (more) => ({
  version: 1,
  sessionId: "p1",
  topic: { id: "t1", title: "Adding" },
  kind: "practice",
  index: 0,
  total: 1,
  completed: false,
  noHints: false,
  help: null,
  current: question,
  xpEarned: 0,
  ...more,
});

test("a real round: the hint is kept while it is open, told with the answer, and gone at the end", async () => {
  stored.clear();
  const sent = [];
  let done = false;
  const api = {
    practice: async () => view(done ? { completed: true, current: null } : {}),
    answerPractice: async (_t, _s, body) => {
      sent.push(body);
      done = true;
      return { version: 1, correct: true, finished: true, correctAnswer: "4", workedStep: "" };
    },
  };
  const open = () =>
    render(
      React.createElement(LivePractice, {
        api,
        token: "child",
        sessionId: "p1",
        lang: 0,
        buddy: buddies.lion,
        onClose() {},
        onExpired() {},
      }),
    );
  let app = await open();
  await app.tap("Hint");
  assert.deepEqual(hintKeys(), [KEY]);
  await app.close();
  // Closed and opened again: the hint is still known.
  app = await open();
  assert.ok(app.text().includes("Count on."));
  await app.tap("4");
  await app.tap("Check answer");
  assert.equal(sent[0].hintShown, true);
  assert.deepEqual(hintKeys(), []);
  await app.close();
});

test("a child who signs out, and a phone that is unlinked, leave no hint behind", async () => {
  stored.clear();
  const child = { id: "c1", nickname: "Neo", gradeNumber: 6, avatarKey: "lion", language: "en" };
  let linked = true;
  const fetcher = async (url) => {
    const path = new URL(url).pathname.replace("/api/mobile/v1", "");
    const reply = {
      "/device/link": { deviceToken: "d".repeat(43) },
      "/device/children": linked && { children: [child] },
      "/session/login": { sessionToken: "s".repeat(43), expiresAt: "2027-03-03T12:00:00.000Z" },
      "/session/logout": { ok: true },
      "/profile": { version: 1, profile: child },
      "/welcome": { version: 1, needed: false },
      "/next": { version: 1, next: null, skillName: null, showsDraft: false },
    }[path];
    const status = reply ? 200 : linked ? 404 : 401;
    return {
      ok: !!reply,
      status,
      url,
      json: async () => reply || { error: linked ? "not_available" : "unauthorized" },
    };
  };
  const app = await render(
    React.createElement(MobileAccess, { base: "https://test.invalid", fetcher }),
  );
  await app.type("Linking code", "AAAA-BBBB");
  await app.tap("Connect");
  const signIn = async () => {
    await app.tap("Neo");
    await app.type("PIN", "1234");
    await app.tap("Sign in");
    await app.layout();
    stored.set(KEY, '[["p1",0]]');
  };
  await signIn();
  await app.tap("Sign out");
  assert.deepEqual(hintKeys(), []);
  assert.ok(stored.has("learners.device.v1"), "the phone stays linked");
  // The parent removed the phone: nothing of ours stays on it.
  await signIn();
  linked = false;
  await app.tap("Sign out");
  stored.has(KEY) && assert.fail("hint left");
  assert.equal(stored.size, 0);
  await app.close();
});
