// Issue #51, question 336: the guided-journey card on the phone's own topic page and the "What's
// next" card, really opened, with replies as cardForPhone and GET next send them
// (src/lib/mobile-checkups.ts, src/lib/mobile-stop-practice.db.test.ts). Extra practice is there
// after today's sitting, and not there at all after the child stops; other topics stay open.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { React, loadScreen, render } = require("./fixtures/renderNative.cjs");
const { dayText, journeyCard } = require("../tutorFlow.cjs");
const { default: LiveLearningCentre } = loadScreen("LiveLearningCentre.js");
const { default: LiveTutor } = loadScreen("LiveTutor.js");
const { buddies } = loadScreen("mascotAssets.js");

const LANGS = [
  [0, "en"],
  [1, "af"],
];
const ON = "2027-03-04T00:00:00.000Z";
const card = (lang, more = {}) => ({
  skillId: "s1",
  name: ["Adding fractions", "Breuke optel"][lang],
  state: "wait",
  on: ON,
  memoryCheck: false,
  finished: null,
  ...more,
});
const MORE = ["Practise more", "Oefen nog"];
const names = (app) => app.buttons().map(app.nameOf);

/** The Practice Centre, opened on the fractions topic; `calls` keeps what the phone asked for. */
async function topicPage(lang, card) {
  const calls = [];
  const topic = (id, title) => ({ id, title, inClass: false, star: false });
  const replies = {
    subjects: { version: 1, subjects: [{ code: "MATH", name: "Wiskunde" }], showsDraft: false },
    subject: {
      version: 1,
      subject: { code: "MATH", name: "Wiskunde" },
      terms: [{ number: 1, topics: [topic("t1", "Breuke"), topic("t2", "Heelgetalle")] }],
      showsDraft: false,
    },
    topic: {
      version: 1,
      topic: { id: "t1", title: "Breuke" },
      objectives: [],
      activities: { practice: true },
      showsDraft: false,
    },
    topicSteps: (id) => ({
      version: 1,
      topicId: id,
      showsDraft: false,
      checkup: { doneToday: true, unfinished: false, firstTime: false },
      journeys: id === "t1" ? [card] : [],
      steps: [],
    }),
    startPractice: { version: 1, sessionId: "p1", resumed: false },
    extraJourney: { version: 1, sessionId: "j1" },
    startJourney: { version: 1, sessionId: "j1" },
  };
  const api = new Proxy(
    {},
    {
      get:
        (_, name) =>
        async (_token, ...args) => {
          calls.push([name, ...args]);
          const r = replies[name];
          return r ? (typeof r === "function" ? r(...args) : r) : new Promise(() => {});
        },
    },
  );
  const app = await render(
    React.createElement(LiveLearningCentre, {
      api,
      token: "child",
      profile: { nickname: "Neo", gradeNumber: 6, language: lang ? "af" : "en" },
      buddy: buddies.lion,
      onExpired() {},
    }),
  );
  await app.layout();
  await app.tap("Wiskunde");
  await app.tap(["Term 1", "Kwartaal 1"][lang]);
  await app.tap("Breuke");
  return { app, calls };
}

for (const [lang, code] of LANGS) {
  test(`today's sitting is done: extra practice is shown and starts (${code})`, async () => {
    const { app, calls } = await topicPage(lang, card(lang));
    const page = app.text();
    assert.ok(page.includes(["Adding fractions", "Breuke optel"][lang]));
    assert.ok(
      page.includes(
        ["Done for today. Come back tomorrow.", "Klaar vir vandag. Kom môre terug."][lang],
      ),
    );
    assert.doesNotMatch(page, /website|webwerf|coming later|volg later|undefined/);
    await app.tap(MORE[lang]);
    assert.deepEqual(
      calls.find(([n]) => n === "extraJourney"),
      ["extraJourney", "s1"],
    );
    assert.deepEqual(calls.at(-1), ["journey", "j1"], "the sitting opens");
    await app.close();
  });

  test(`the child stopped: no extra practice at all, and other topics stay open (${code})`, async () => {
    const { app, calls } = await topicPage(lang, card(lang, { stopped: true }));
    assert.ok(app.text().includes(["Adding fractions", "Breuke optel"][lang]));
    assert.ok(!app.text().includes(MORE[lang]));
    assert.ok(!names(app).some((n) => n.includes(MORE[lang])));
    await app.tap(["Back", "Terug"][lang]);
    await app.tap("Heelgetalle");
    assert.ok(!app.text().includes(MORE[lang]));
    await app.tap(["Start practice", "Begin oefening"][lang]);
    assert.deepEqual(
      calls.find(([n]) => n === "startPractice"),
      ["startPractice", "t2"],
    );
    assert.ok(!calls.some(([n]) => n === "extraJourney" || n === "startJourney"));
    await app.close();
  });

  test(`"What's next" after the sitting and after a stop (${code})`, async () => {
    const open = async (after) => {
      const calls = [];
      let asked = 0;
      const next = (n, more) => ({
        version: 1,
        next: n,
        skillName: null,
        showsDraft: false,
        ...more,
      });
      const api = {
        // The first activity can no longer be opened (done today), so the card shows what follows.
        next: async () =>
          asked++ === 0 ? next({ kind: "journey", topicId: "t1", skillId: "s1" }) : next(...after),
        startJourney: async () => {
          await new Promise(setImmediate); // a reply over the network never comes at once
          throw Error("wait");
        },
        extraJourney: async (_t, id) => {
          calls.push(["extra", id]);
          return { version: 1, sessionId: "j1" };
        },
        startPractice: async (_t, id) => {
          calls.push(["practice", id]);
          return { version: 1, sessionId: "p1" };
        },
        journey: () => new Promise(() => {}),
        practice: () => new Promise(() => {}),
      };
      const app = await render(
        React.createElement(LiveTutor, {
          api,
          token: "child",
          lang,
          buddy: buddies.lion,
          onClose() {},
          onExpired() {},
          onOpenPractice: () => calls.push(["centre"]),
        }),
      );
      return { app, calls };
    };
    const done = await open([
      { kind: "practice", topicId: "t1", skillId: "s1", why: "until", on: ON },
    ]);
    await done.app.tap(MORE[lang]);
    assert.deepEqual(done.calls, [["extra", "s1"]]);
    await done.app.close();

    const rest = await open([{ kind: "rest", topicId: "t1", on: null, why: "today" }]);
    assert.ok(!rest.app.text().includes(MORE[lang]));
    await rest.app.tap(["Explore your subjects", "Verken jou vakke"][lang]);
    assert.deepEqual(rest.calls, [["centre"]]);
    await rest.app.close();

    // With the shared planner another topic is offered instead.
    const board = { title: "Heelgetalle", line: "Heelgetalle", action: "Heelgetalle" };
    const other = await open([{ kind: "topic", topicId: "t2", subjectCode: "MATH" }, { board }]);
    assert.ok(!other.app.text().includes(MORE[lang]));
    await other.app.tap("Heelgetalle");
    assert.deepEqual(other.calls, [["practice", "t2"]]);
    await other.app.close();
  });
}

test("the card's line and action for every state, as on the website's card", () => {
  const see = (more) => {
    const c = journeyCard(card(0, more), "t1", 0);
    return [c.line, c.action && [c.action.label, c.action.step.kind]];
  };
  assert.deepEqual(see({ state: "start", on: null }), [null, ["Let's learn this", "journey"]]);
  assert.deepEqual(see({ state: "resume", on: null }), [null, ["Carry on", "journey"]]);
  assert.deepEqual(see({ state: "ready", on: null }), [null, ["Today's learning", "journey"]]);
  assert.deepEqual(see({ memoryCheck: true }), [
    `On ${dayText(ON, 0)}, let's see what you remember.`,
    ["Practise more", "practice"],
  ]);
  assert.deepEqual(see({ stopped: true, pause: "earlier-first", on: null }), [
    "First, something that helps with this one.",
    null,
  ]);
  for (const pause of ["daily-limit", "rest"]) assert.equal(see({ stopped: true, pause })[1], null);
  assert.deepEqual(see({ state: "finished", finished: "grown-up" }), [
    "Let's do this one with a grown-up next.",
    null,
  ]);
  assert.equal(journeyCard({ skillId: "s1" }, "t1", 0), null);
});
