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

const note = (index, hint) => ({ index, hint });

test("one entry for all practices; a finished one's part goes, then the entry itself", async () => {
  const { values, hints } = fixture();
  await hints.save("a", 2, true);
  await hints.save("a", 5, true);
  await hints.save("b", 0, false);
  assert.deepEqual([await hints.load("a"), await hints.load("b")], [note(5, true), note(0, false)]);
  assert.deepEqual([...values.keys()], [KEY]);
  await hints.finish("a");
  assert.deepEqual([await hints.load("a"), await hints.load("b")], [null, note(0, false)]);
  await hints.finish("b");
  assert.equal(values.size, 0);
  await hints.save("c", 1, true);
  await hints.clear();
  assert.equal(values.size, 0);
});

test("the older entry of a practice is still read, and removed", async () => {
  const { values, hints } = fixture();
  values.set(OLD + "a", "[1,3]");
  assert.deepEqual(await hints.load("a"), note(3, true));
  await hints.save("a", 3, true);
  assert.deepEqual([[...values.keys()], await hints.load("a")], [[KEY], note(3, true)]);
  values.set(OLD + "b", "[0]");
  await hints.finish("b");
  assert.deepEqual([...values.keys()], [KEY]);
});

test("unreadable is no note, not 'no hint', and the entry never grows without end", async () => {
  const { values, hints } = fixture();
  for (const bad of ["{bad", "7", '[["a",-1,0],["a"],null]', '[["a",0]]', '[["a",0,false]]']) {
    values.set(KEY, bad);
    assert.equal(await hints.load("a"), null);
  }
  const broken = createHintStorage({
    getItemAsync: async () => {
      throw Error("keystore");
    },
  });
  assert.equal(await broken.load("a"), null);
  const id = (i) => `00000000-0000-4000-8000-0000000000${i + 10}`;
  for (let i = 0; i < 40; i++) await hints.save(id(i), i, i % 2 === 1);
  assert.ok(values.get(KEY).length < 2048, String(values.get(KEY).length));
  assert.deepEqual(await hints.load(id(39)), note(39, true));
  // The 21st open practice pushes the oldest out: unknown, not "no hint".
  assert.deepEqual([await hints.load(id(20)), await hints.load(id(19))], [note(20, false), null]);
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

/** A practice of `total` questions on a pretend server that remembers what it was told. */
function serverRound(sessionId, total = 3) {
  const sent = [];
  const api = {
    practice: async () => {
      const index = sent.length;
      return index < total
        ? view({ sessionId, index, total })
        : view({ sessionId, index, total, completed: true, current: null });
    },
    answerPractice: async (_t, _s, body) => {
      sent.push(body);
      const finished = sent.length === total;
      return { version: 1, correct: true, finished, correctAnswer: "4", workedStep: "" };
    },
  };
  const open = (fresh) =>
    render(
      React.createElement(LivePractice, {
        api,
        token: "child",
        sessionId,
        fresh,
        lang: 0,
        buddy: buddies.lion,
        onClose() {},
        onExpired() {},
      }),
    );
  return { sent, open, told: () => sent.map((b) => b.hintShown) };
}
const answer = async (app) => {
  await app.tap("4");
  await app.tap("Check answer");
};
const next = (app) => app.tap("Continue");

test("a fresh round: every question starts as 'no hint', and stays so after closing the app", async () => {
  stored.clear();
  const r = serverRound("p1");
  let app = await r.open(true);
  assert.equal(stored.get(KEY), '[["p1",0,0]]');
  await answer(app);
  await next(app);
  assert.equal(stored.get(KEY), '[["p1",1,0]]');
  await app.close();
  // Carried on: the note says the hint of question 2 was not opened.
  app = await r.open(false);
  await answer(app);
  await next(app);
  await app.tap("Hint");
  await answer(app);
  assert.deepEqual(r.told(), [false, false, true]);
  assert.deepEqual(hintKeys(), []);
  await app.close();
});

/** What can happen to the notes between opening the hint and carrying on. */
const LOST = {
  "the child signed out in between": () => stored.clear(),
  "another child signed out on the shared phone, after a round of their own": async () => {
    const theirs = await serverRound("p2").open(true);
    assert.equal(JSON.parse(stored.get(KEY)).length, 2);
    await theirs.close();
    await createHintStorage({
      getItemAsync: async (k) => stored.get(k) ?? null,
      setItemAsync: async (k, v) => void stored.set(k, v),
      deleteItemAsync: async (k) => void stored.delete(k),
    }).clear();
  },
  "the storage became unreadable": () => stored.set(KEY, "{bad"),
  "twenty other practices were opened": async () => {
    for (let i = 0; i < 20; i++) await (await serverRound("other-" + i).open(true)).close();
  },
};
for (const [what, lose] of Object.entries(LOST))
  test(`no note is unknown, never "no hint": ${what}`, async () => {
    stored.clear();
    const r = serverRound("p1");
    let app = await r.open(true);
    await app.tap("Hint");
    await app.close();
    await lose();
    // Carried on. The child sees an ordinary question; only the server is told.
    app = await r.open(false);
    assert.ok(!app.text().includes("Count on."));
    assert.ok(app.buttons().some((b) => app.nameOf(b) === "Hint"));
    await answer(app);
    await next(app);
    // From here on it is known again.
    await answer(app);
    await next(app);
    await app.tap("Hint");
    await answer(app);
    assert.deepEqual(r.told(), [true, false, true]);
    await app.close();
  });

test("only 'resumed: false' makes a round fresh, on every screen that opens one", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
  for (const [file, starts] of [
    ["LiveLearningCentre.js", 2],
    ["LiveTutor.js", 1],
    ["LiveCentres.js", 1],
    ["Welcome.js", 2],
  ]) {
    const s = read(file);
    assert.equal(s.match(/\.resumed === false/g)?.length, starts, file);
    assert.match(s, /<LivePractice[^>]*\sfresh=\{(open|session)\.fresh\}/, file);
  }
  assert.match(read("LivePractice.js"), /fresh = false,/);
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
    stored.set(KEY, '[["p1",0,1]]');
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
