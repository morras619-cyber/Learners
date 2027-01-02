// The shared skill step on the phone (FD-0127): an answer that is only kept, and the answers at the end.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { React, loadScreen, render, stored } = require("./fixtures/renderNative.cjs");
const { default: LivePractice } = loadScreen("LivePractice.js");
const { default: LiveLearningCentre } = loadScreen("LiveLearningCentre.js");
const { buddies } = loadScreen("mascotAssets.js");

const WORDS = [
  {
    later: "After the last question we look at all your answers.",
    title: "Your answers",
    did: "You did 1 of these on your own.",
    stop: "Stop for now",
    grownUp: "A grown-up can help you now.",
    check: "Check answer",
  },
  {
    later: "Ná die laaste vraag kyk ons saam na al jou antwoorde.",
    title: "Jou antwoorde",
    did: "Jy het 1 hiervan op jou eie gedoen.",
    stop: "Stop vir eers",
    grownUp: "'n Grootmens kan jou nou help.",
    check: "Kontroleer antwoord",
  },
];
const choice = (index) => ({
  prompt: `Question ${index + 1}`,
  type: "multiple_choice",
  choices: ["87\u00a0000", "80\u00a0000"],
  visual: null,
});

/** A pretend server: a check of two questions, in the shape of src/lib/mobile-practice.ts. */
function server(w, { lose = false } = {}) {
  const sent = [];
  let lost = lose;
  const view = () => {
    const index = sent.length;
    const base = { version: 1, sessionId: "c1", topic: { id: "t1", title: "Rounding" } };
    const all = { ...base, activity: "round", noHints: true, help: null, index, total: 2 };
    if (index < 2)
      return { ...all, completed: false, correctCount: 0, xpEarned: 0, explainedLater: w.later, current: choice(index) };
    return {
      ...all,
      completed: true,
      correctCount: 1,
      xpEarned: 0,
      current: null,
      explained: {
        title: w.title,
        answers: [
          { question: "1. Question 1", correct: true, said: "SAID 87\u00a0000" },
          { question: "2. Question 2", correct: false, said: "SAID 80\u00a0000", rightAnswer: "RIGHT 87\u00a0000", workedStep: "HOW it is done" },
        ],
      },
      end: { lines: [w.grownUp, w.did], goodStop: "GOOD STOP", stop: w.stop, next: null, again: null },
    };
  };
  return {
    sent,
    api: {
      audio: () => null,
      practice: async () => view(),
      answerPractice: async (_t, _s, body) => {
        sent.push(body);
        if (lost) {
          lost = false;
          throw Error("network_error");
        }
        return { version: 1, replayed: false, kept: true };
      },
    },
  };
}

for (const [lang, w] of WORDS.entries())
  test(`a check on your own: no right or wrong in between, all of it at the end (${lang ? "af" : "en"})`, async () => {
    stored.clear();
    const s = server(w);
    let stopped = 0;
    const app = await render(
      React.createElement(LivePractice, {
        api: s.api, token: "child", sessionId: "c1", lang, buddy: buddies.lion,
        onClose() {}, onStop: () => stopped++, onNext() {}, onExpired() {},
      }),
    );
    assert.ok(app.text().includes(w.later));
    await app.tap("80\u00a0000");
    await app.tap(w.check);
    // Straight to the next question: no verdict, no answer, nothing to tap first.
    assert.ok(app.text().includes("Question 2"), app.text());
    assert.doesNotMatch(app.text(), /Well done|Mooi so|Here is how|Hier is hoe|SAID|RIGHT|✓/);
    assert.ok(!app.buttons().some((b) => ["Continue", "Gaan voort", "Hint", "Wenk"].includes(app.nameOf(b))));
    await app.tap("80\u00a0000");
    await app.tap(w.check);
    const end = app.text();
    for (const line of [w.title, w.did, w.grownUp, "✓ ", "SAID 87\u00a0000", "RIGHT 87\u00a0000", "HOW it is done", "GOOD STOP"])
      assert.ok(end.includes(line), `${line} in ${end}`);
    assert.ok(!end.includes(w.later));
    assert.equal(s.sent.length, 2);
    await app.tap(w.stop);
    assert.equal(stopped, 1);
    // Every button a child's finger needs is at least 48 high.
    for (const b of app.buttons()) {
      const style = Object.assign({}, ...[b.props.style].flat(9).filter(Boolean));
      if (app.nameOf(b) === w.stop) assert.ok(style.minHeight >= 48);
    }
    await app.close();
  });

test("the reply is lost: the round is loaded again and goes on, still without a word about right or wrong", async () => {
  stored.clear();
  const s = server(WORDS[0], { lose: true });
  const app = await render(
    React.createElement(LivePractice, {
      api: s.api, token: "child", sessionId: "c1", lang: 0, buddy: buddies.lion,
      onClose() {}, onNext() {}, onExpired() {},
    }),
  );
  await app.tap("87\u00a0000");
  await app.tap("Check answer");
  await app.tap("Reload round");
  assert.ok(app.text().includes("Question 2"));
  assert.doesNotMatch(app.text(), /Well done|Here is how|✓/);
  await app.close();
});

for (const ready of [true, false])
  test(`the topic's own page: ${ready ? "the questions that are ready now, by the server's one door" : "a grown-up can help, and no such button"}`, async () => {
    stored.clear();
    const calls = [];
    const offer = { title: "On your own: Rounding", action: "Let's try" };
    const topic = { id: "t1", title: "Rounding" };
    const base = { version: 1, showsDraft: false };
    const replies = {
      subjects: { ...base, subjects: [{ code: "MATH", name: "Mathematics" }] },
      subject: { ...base, subject: { code: "MATH", name: "Mathematics" }, terms: [{ number: 1, topics: [topic] }] },
      topic: { ...base, topic, objectives: [], activities: { practice: true }, ...(ready ? { fresh: offer } : { grownUp: "GROWN-UP" }) },
      startFresh: { version: 1, sessionId: "c1", resumed: false },
    };
    const api = new Proxy({}, {
      get: (_, name) => async (_token, ...args) => {
        calls.push([name, ...args]);
        return replies[name] ?? new Promise(() => {});
      },
    });
    const app = await render(
      React.createElement(LiveLearningCentre, {
        api, token: "child", buddy: buddies.lion, onExpired() {},
        profile: { gradeNumber: 5, language: "en", nickname: "Neo", avatarKey: "lion" },
      }),
    );
    await app.layout();
    for (const name of ["Mathematics", "Term 1", "Rounding"]) await app.tap(name);
    assert.ok(app.text().includes(ready ? offer.title : "GROWN-UP"), app.text());
    assert.ok(app.text().includes("Start practice"));
    const button = app.buttons().find((b) => app.nameOf(b) === `${offer.action}: ${offer.title}`);
    assert.equal(!!button, ready);
    if (ready) {
      await app.tap(`${offer.action}: ${offer.title}`);
      assert.deepEqual(calls.find(([n]) => n === "startFresh"), ["startFresh", "t1"]);
      assert.ok(!calls.some(([n]) => n === "startPractice"));
    }
    await app.close();
  });
