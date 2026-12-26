// The phone's topic page: a child's next steps and interactive lessons really open, through the
// server's own route (GET and POST topics/{id}/steps, src/lib/mobile-checkups.ts) and LiveTutor.
// Where the server has none, that is said calmly, with one other thing to do. In both languages.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { React, loadScreen, render } = require("./fixtures/renderNative.cjs");
const { stepCard, topicWork, WORDS } = require("../tutorFlow.cjs");
const { default: LiveLearningCentre } = loadScreen("LiveLearningCentre.js");
const { buddies } = loadScreen("mascotAssets.js");

const KINDS = ["lesson", "guided", "independent", "retest"];
/** A skill's four steps with `now` as the step that is open (or a status for the last one). */
const plan = (lang, now, more = {}) => ({
  skillId: "s1",
  name: ["Adding fractions", "Breuke optel"][lang],
  why: null,
  whyText: null,
  explanation: 1,
  steps: KINDS.map((kind, i) => ({
    kind,
    status: kind === now ? "next" : i < KINDS.indexOf(now) || now === "tomorrow" ? "done" : "later",
  })).map((s) => (now === "tomorrow" && s.kind === "retest" ? { ...s, status: "tomorrow" } : s)),
  ...more,
});
const OLD = /not connected|nie gekoppel|coming later|volg later|website|webwerf|undefined|null/i;

/** The topic page. `steps`: the server's steps reply, an error name, or null for "never asked". */
async function topicPage(lang, { steps, practice = true, grade = 6, start, learn }) {
  const calls = [];
  const topic = (id, title) => ({ id, title, inClass: false, star: false });
  const subject = { code: "MATH", name: "Wiskunde" };
  const replies = {
    subjects: { version: 1, subjects: [subject], showsDraft: false },
    subject: {
      version: 1,
      subject,
      terms: [{ number: 1, topics: [topic("t1", "Breuke"), topic("t2", "Heelgetalle")] }],
      showsDraft: false,
    },
    topic: {
      version: 1,
      topic: { id: "t1", title: "Breuke" },
      objectives: [],
      activities: { practice },
      showsDraft: false,
    },
    topicSteps: () => {
      if (typeof steps === "string") throw Error(steps);
      return {
        version: 1,
        topicId: "t1",
        showsDraft: false,
        checkup: { doneToday: true, unfinished: false, firstTime: false, ...steps.checkup },
        journeys: steps.journeys ?? [],
        steps: steps.steps ?? [],
      };
    },
    startLearningStep: start ?? { version: 1, kind: "session", sessionId: "g1" },
    lesson: learn ?? {
      version: 1,
      skillId: "s1",
      explanation: 1,
      title: "L",
      steps: [{ text: "Quarters first." }],
    },
    completeLesson: { version: 1, done: true, replayed: false },
  };
  const api = new Proxy(
    {},
    {
      get:
        (_, name) =>
        async (_token, ...args) => {
          calls.push([name, ...args]);
          const r = replies[name];
          if (!r) return new Promise(() => {});
          // A reply never comes in the same moment as the tap.
          await new Promise(setImmediate);
          return typeof r === "function" ? r(...args) : r;
        },
    },
  );
  const app = await render(
    React.createElement(LiveLearningCentre, {
      api,
      token: "child",
      profile: { nickname: "Neo", gradeNumber: grade, language: lang ? "af" : "en" },
      buddy: buddies.lion,
      onExpired() {},
    }),
  );
  await app.layout();
  await app.tap("Wiskunde");
  await app.tap(["Term 1", "Kwartaal 1"][lang]);
  await app.tap("Breuke");
  await app.settle();
  return { app, calls, asked: (name) => calls.filter(([n]) => n === name) };
}
const has = (app, name) => app.buttons().some((b) => app.nameOf(b).includes(name));

for (const [lang, code] of [
  [0, "en"],
  [1, "af"],
]) {
  const w = WORDS[lang];
  const start = ["Start practice", "Begin oefening"][lang];

  test(`the lesson opens, is finished, and the page asks again what comes next (${code})`, async () => {
    const { app, asked } = await topicPage(lang, {
      steps: { steps: [plan(lang, "lesson")] },
      start: { version: 1, kind: "lesson", skillId: "s1", explanation: 1 },
    });
    assert.ok(app.text().includes(w.steps.title));
    assert.doesNotMatch(app.text(), OLD);
    assert.ok(!has(app, w.steps.guided), "only the step that is open now has a button");
    await app.tap(w.steps.lesson);
    assert.deepEqual(asked("startLearningStep"), [["startLearningStep", "t1", "s1", "lesson"]]);
    assert.deepEqual(asked("lesson"), [["lesson", "s1", 1]]);
    assert.ok(app.text().includes("Quarters first."));
    await app.tap(["I've finished", "Ek is klaar"][lang]);
    assert.deepEqual(asked("completeLesson"), [["completeLesson", "s1", 1]]);
    await app.settle();
    assert.equal(asked("topicSteps").length, 2);
    assert.ok(app.text().includes(w.steps.title), "back on the topic page");
    await app.close();
  });

  for (const kind of ["guided", "independent", "retest"])
    test(`"${kind}" opens its own session (${code})`, async () => {
      const { app, calls, asked } = await topicPage(lang, { steps: { steps: [plan(lang, kind)] } });
      await app.tap(w.steps[kind]);
      assert.deepEqual(asked("startLearningStep"), [["startLearningStep", "t1", "s1", kind]]);
      assert.deepEqual(calls.at(-1), ["checkup", "g1"], "the session opens");
      await app.close();
    });

  test(`the second explanation has its own name and note (${code})`, async () => {
    const whyText = ["Let's try another way.", "Kom ons probeer anders."][lang];
    const { app } = await topicPage(lang, {
      steps: { steps: [plan(lang, "lesson", { explanation: 2, whyText })] },
    });
    assert.ok(app.text().includes(whyText));
    assert.ok(has(app, w.steps.otherWay));
    await app.close();
  });

  test(`tomorrow's step has no button; practice is the one other thing (${code})`, async () => {
    const { app, asked } = await topicPage(lang, { steps: { steps: [plan(lang, "tomorrow")] } });
    assert.ok(app.text().includes(w.steps.tomorrow));
    assert.ok(!has(app, w.steps.retest));
    assert.ok(app.text().includes(`${w.topic.nothingNow} ${w.topic.practise}`));
    assert.ok(!has(app, w.topic.chooseButton));
    assert.doesNotMatch(app.text(), OLD);
    await app.tap(start);
    assert.deepEqual(asked("startPractice"), [["startPractice", "t1"]]);
    await app.close();
  });

  test(`the daily limit: nothing more is offered, and it is said once (${code})`, async () => {
    for (const checkup of [
      { dailyLimit: true },
      { dailyLimit: true, doneToday: false, unfinished: true },
    ]) {
      const { app } = await topicPage(lang, { steps: { checkup, steps: [plan(lang, "guided")] } });
      assert.ok(!has(app, w.steps.guided));
      assert.equal(app.text().split(w.card["daily-limit"]).length, 2);
      assert.ok(!app.text().includes(w.topic.practise));
      await app.close();
    }
  });

  test(`stopped or resting: not offered here again today, another topic is (${code})`, async () => {
    for (const pause of [undefined, "rest", "daily-limit"]) {
      const card = {
        skillId: "s1",
        name: ["Adding fractions", "Breuke optel"][lang],
        state: "wait",
        on: "2027-03-04T00:00:00.000Z",
        memoryCheck: false,
        finished: null,
        stopped: true,
        ...(pause && { pause }),
      };
      const { app } = await topicPage(lang, { steps: { journeys: [card] } });
      assert.ok(!has(app, w.card.practiseMore));
      assert.ok(app.text().includes(`${w.topic.nothingNow} ${w.topic.choose}`));
      await app.tap(w.topic.chooseButton);
      assert.ok(app.text().includes("Heelgetalle"), "the list of topics");
      await app.close();
    }
  });

  test(`no lesson on the server: said honestly, with one other thing to do (${code})`, async () => {
    for (const o of [{ steps: "not_available" }, { steps: "not_available", grade: 5 }]) {
      const { app, asked } = await topicPage(lang, o);
      assert.ok(app.text().includes(`${w.topic.none} ${w.topic.practise}`), app.text());
      assert.ok(has(app, start));
      assert.doesNotMatch(app.text(), OLD);
      assert.equal(asked("topicSteps").length, o.grade ? 0 : 1);
      await app.close();
    }
    const { app } = await topicPage(lang, { steps: "not_available", practice: false });
    assert.ok(app.text().includes(`${w.topic.none} ${w.topic.choose}`));
    await app.tap(w.topic.chooseButton);
    assert.ok(app.text().includes("Heelgetalle"));
    await app.close();
  });

  test(`a lost connection is never told as "no lesson" (${code})`, async () => {
    const { app } = await topicPage(lang, { steps: "network_error" });
    assert.ok(!app.text().includes(w.topic.none));
    assert.ok(has(app, ["Try again", "Probeer weer"][lang]));
    await app.close();
  });

  test(`a step that closed in the meantime: back on the page, said calmly (${code})`, async () => {
    for (const error of ["not_next", "in_journey", "done_today", "not_available"]) {
      const { app, asked } = await topicPage(lang, {
        steps: { steps: [plan(lang, "guided")] },
        start: () => {
          throw Error(error);
        },
      });
      await app.tap(w.steps.guided);
      await app.settle();
      assert.ok(app.text().includes(w.topic.changed), error);
      assert.equal(asked("topicSteps").length, 2, "the page is read again");
      await app.close();
    }
  });
}

test("a check-up that is open needs no other suggestion; a broken step never shows", () => {
  const reply = (checkup, steps) => ({ checkup, journeys: [], steps });
  assert.equal(topicWork(reply({ doneToday: false }, []), "t1", 0, true).other, null);
  assert.equal(topicWork(reply({ doneToday: true }, []), "t1", 0, false).other.how, "choose");
  for (const bad of [null, {}, { skillId: "s1", name: "x" }, { ...plan(0, "lesson"), name: "" }])
    assert.equal(stepCard(bad, "t1", 0), null);
  const odd = { ...plan(0, "lesson"), steps: [{ kind: "exam", status: "next" }] };
  assert.equal(stepCard(odd, "t1", 0).action, null);
});
