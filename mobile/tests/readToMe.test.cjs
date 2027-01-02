// "Read to me" on the phone (#109). This app cannot play sound yet, so the player gets a made-up
// sound here: no recording, no voice, nothing fetched.
const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { React, flatten, loadScreen, render, stored } = require("./fixtures/renderNative.cjs");
const { createReadPlayer, player, readOf } = require("../readPlayer.cjs");
const { createMobileApi } = require("../mobileApi.cjs");
const lessonWords = require("./fixtures/lessonWords.json");
const { default: LivePractice, Question } = loadScreen("LivePractice.js");
const { default: HandsOnLesson } = loadScreen("HandsOnLesson.js");
const { default: WordLesson } = loadScreen("WordLesson.js");
const { default: LiveLesson } = loadScreen("LiveLesson.js");
const { buddies } = loadScreen("mascotAssets.js");
const h = React.createElement;
const none = () => {};

const clip = (n, l = "en") => `/audio/${l}/${l}-${String(n).padStart(16, "0")}.mp3`;
const { audio } = createMobileApi("https://test.invalid", none);
const settle = () => new Promise((r) => setTimeout(r, 2));

/** A made-up sound: remembers what was asked of it. */
let made, refuse;
const fake = (url, on) => {
  const x = {
    url, on, plays: 0, playing: false,
    play: async () => {
      if (refuse) throw Error("no sound");
      x.plays++;
      x.playing = true;
    },
    stop: () => void (x.playing = false),
  };
  made.push(x);
  return x;
};
beforeEach(() => {
  made = [];
  refuse = false;
});
afterEach(() => player.use(null));

test("the player: nothing before a tap, stop, again from the same download, one at a time", async () => {
  const p = createReadPlayer(fake);
  const [a, b] = [clip(1), clip(2)];
  assert.equal(made.length, 0);
  p.start(a);
  assert.deepEqual(p.now(), { url: a, state: "loading" });
  await settle();
  assert.deepEqual(p.now(), { url: a, state: "playing" });
  p.stop();
  assert.equal(made[0].playing, false);
  p.start(a);
  await settle();
  assert.equal(made.length, 1);
  assert.equal(made[0].plays, 2);
  p.start(b);
  await settle();
  assert.deepEqual(made.map((x) => x.playing), [false, true]);
  made[0].on.onEnd(); // a late end of the first
  p.stop(a); // or its line leaving the screen
  assert.deepEqual(p.now(), { url: b, state: "playing" });
  made[1].on.onEnd();
  assert.equal(p.now(), null);
});

test("the player: stopped before it began stays silent; one that does not play is not offered again", async () => {
  const p = createReadPlayer(fake);
  p.start(clip(1));
  p.stop();
  await settle();
  assert.equal(made[0].plays, 0);
  assert.equal(p.isBroken(clip(1)), false);
  refuse = true;
  p.start(clip(1));
  await settle();
  assert.equal(p.isBroken(clip(1)), true);
  assert.equal(p.now(), null);
  const throws = createReadPlayer(() => {
    throw Error("no");
  });
  throws.start(clip(3));
  assert.equal(throws.isBroken(clip(3)), true);
});

const view = (current, more) => ({
  version: 1, sessionId: "p1", topic: { id: "t1", title: "Adding" }, kind: "practice", index: 0, total: 2,
  completed: false, noHints: false, help: null, xpEarned: 0, current, ...more,
});
const story = { prompt: "Sipho has 16 oranges. Sipho gets 3 more. How many now?", type: "numeric", visual: null, askToRead: true };
const fal = {
  prompt: "Kies die kat.", type: "tap", askToRead: true, read: clip(5, "af"),
  tap: { format: "choose_one", language: "af", options: [{ key: "a", text: "kat" }, { key: "b", text: "hond" }] },
};
const open = (current, more, lang = 0) => {
  stored.clear();
  const api = { audio, practice: async () => view(current, more) };
  return render(h(LivePractice, { api, token: "child", sessionId: "p1", lang, buddy: buddies.lion, onClose: none, onExpired: none }));
};
const has = (app, id) => app.all().filter((n) => n.props?.testID === id).length;

test("as the app is now, without sound: no button, also when the server has a recording, and the ask line is there", async () => {
  assert.equal(player.ready(), false);
  for (const [lang, line] of [[0, "Ask someone to read with you."], [1, "Vra iemand om saam met jou te lees."]])
    for (const q of [story, fal]) {
      const app = await open(q, {}, lang);
      assert.equal(has(app, "read-to-me"), 0);
      assert.equal(has(app, "ask-to-read"), 1);
      assert.ok(app.text().includes(line));
      await app.close();
    }
});

test("no line where the server gives none, in a challenge, or from an older server", async () => {
  for (const [q, more] of [[{ ...story, askToRead: undefined }], [story, { noHints: true }], [story, { activity: "mastery" }]]) {
    const app = await open(q, more);
    assert.equal(has(app, "ask-to-read"), 0);
    await app.close();
  }
});

test("with sound: the button in place of the line; Stop; and when it does not play the line comes back", async () => {
  player.use(fake);
  const app = await open(fal);
  assert.equal(has(app, "ask-to-read"), 0);
  assert.equal(made.length, 0, "nothing is fetched for having the button there");
  assert.ok(flatten(app.buttons().find((b) => b.props.testID === "read-to-me").props.style({})).minHeight >= 48);
  await app.tap("Read to me: Kies die kat.");
  assert.equal(made[0].url, "https://test.invalid" + fal.read);
  await app.tap("Stop: Kies die kat.");
  assert.equal(made[0].playing, false);
  refuse = true;
  await app.tap("Read to me: Kies die kat.");
  assert.equal(has(app, "read-to-me"), 0);
  assert.equal(has(app, "ask-to-read"), 1);
  await app.close();
});

test("the sound stops when the child leaves the screen", async () => {
  player.use(fake);
  const app = await open(fal);
  await app.tap("Read to me");
  assert.equal(made[0].playing, true);
  await app.close();
  assert.equal(made[0].playing, false);
});

test("lessons: a button only for a line with a recording, never for an answer", async () => {
  player.use(fake);
  const step = { count: "Step 1 of 2", part: "I show you", show: null };
  const hands = {
    band: "young", heading: "An example", prompt: "6 − 1 = □", yours: true, headings: lessonWords.en.headings,
    words: lessonWords.en.words, ways: [[{ ...step, say: "Look here." }, { ...step, say: "No recording." }]],
    reads: { "Look here.": clip(7) },
  };
  let app = await render(h(HandsOnLesson, { lesson: hands, own: "9 − 2 = □", buddy: buddies.fox, lang: 0, audio, onClose: none }));
  await app.tap("Read to me: Look here.");
  await new Promise((r) => setTimeout(r, 400));
  await app.tap("Next");
  assert.equal(made[0].playing, false, "the next line stops the one before");
  assert.equal(has(app, "read-to-me"), 0);
  await app.close();

  const words = {
    band: "young", language: "af", prompt: "Wat is koud?", words: lessonWords.en.wordLesson, reads: { "Vuur is warm.": clip(8, "af") },
    ways: [[{ say: "Probeer.", count: "1", act: { kind: "try", cards: [{ text: "vuur", place: null, fits: false, reply: "Vuur is warm." }] } }]],
  };
  app = await render(h(WordLesson, { lesson: words, buddy: buddies.fox, audio, onClose: none }));
  assert.equal(has(app, "read-to-me"), 0);
  await app.tap("vuur");
  await app.tap("Lees vir my: Vuur is warm.");
  await app.close();

  const lesson = { title: "Halves", steps: [{ text: "Half is one of two." }], reads: { "Half is one of two.": clip(9) } };
  app = await render(h(LiveLesson, { lesson, lang: 0, buddy: buddies.lion, audio, onDone: none, onClose: none }));
  await app.tap("Read to me: Half is one of two.");
  await app.close();
});

test("a test, a check-up and a guided adventure show the same question without reading or asking", async () => {
  player.use(fake);
  const app = await render(h(Question, { question: fal, noHints: false, lang: 0, onAnswer: none }));
  assert.equal(has(app, "read-to-me") + has(app, "ask-to-read"), 0);
  await app.close();
  for (const file of ["LiveTest.js", "LiveCheckup.js"])
    assert.doesNotMatch(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), /audio=|ReadToMe/, file);
  const session = fs.readFileSync(path.join(__dirname, "../LiveSession.js"), "utf8");
  assert.equal(session.split("audio=").length, 2, "only its lesson");
});

test("only the exact words have a recording, and the player keeps and sends nothing", () => {
  const reads = { "Look.": clip(1) };
  assert.equal(readOf(reads, " Look. "), clip(1));
  for (const text of ["Look!", "", undefined, "constructor"]) assert.equal(readOf(reads, text), undefined);
  for (const file of ["readPlayer.cjs", "ReadToMe.js"])
    assert.doesNotMatch(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), /fetch\(|Storage|SecureStore|expo-speech|https?:/);
});
