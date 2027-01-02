// LE2.14: the child's own phone screens, really opened: the home, My Calendar with the study plan
// in it, the Exam Centre, the Homework Helper and My Progress. The real signed-in app
// (LiveLearner.js) runs with made-up replies in the shape of the server's.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { React, loadScreen, render, stored } = require("./fixtures/renderNative.cjs");
const { bigEnough } = require("./fixtures/bigEnough.cjs");
const { centres, studyInCalendar } = require("../model.cjs");
const { WORDS } = require("../planWords.cjs");
const fs = require("node:fs");
const path = require("node:path");
const h = React.createElement;
const { default: LiveLearner } = loadScreen("LiveLearner.js");
const { default: MobileAccess } = loadScreen("MobileAccess.js");
const { LiveConnection } = loadScreen("liveConnection.js");
const { buddies } = loadScreen("mascotAssets.js");

const LANGS = [
  [0, "en"],
  [1, "af"],
];
const TODAY = "2027-03-03";
const days = (today = {}) =>
  [1, 2, 3, 4, 5, 6, 7].map((n) => ({
    day: `2027-03-0${n}`,
    holiday: false,
    events: [],
    suggested: [],
    ...(n === 3 && today),
    ...(n === 5 && { suggested: [{ subjectName: "Wiskunde", kind: "study", topics: ["Breuke"] }] }),
  }));
const CALENDAR = {
  version: 1,
  today: TODAY,
  week: "2027-03-01",
  previousWeek: null,
  nextWeek: "2027-03-08",
  days: days({
    events: [
      { id: "e1", kind: "homework", title: "Bladsy 12", startTime: null, endTime: null, subjectName: "Wiskunde", canTick: true, done: false, canPractise: false, check: null },
    ],
  }),
  study: {
    kind: "study",
    eventId: "ev1",
    testTitle: "Toets 1",
    testDay: "2027-03-08",
    subjectCode: "MATH",
    subjectName: "Wiskunde",
    minutes: 15,
    rounds: 2,
    roundsDone: 0,
    done: false,
    bookOnly: false,
    topics: [{ id: "t1", title: "Breuke", practise: true }],
    canPractise: false,
    check: null,
  },
  showsDraft: true,
};
const EXAMS = {
  version: 1,
  today: TODAY,
  canChooseTest: true,
  coming: [{ eventId: "ev1", title: "Toets 1", day: "2027-03-08", subjectName: "Wiskunde", canPractise: true }],
  carryOn: [],
  subjects: [{ code: "MATH", name: "Wiskunde" }],
  done: [],
  showsDraft: true,
};
const PROGRESS = {
  version: 1,
  none: null,
  subjects: [
    { code: "MATH", name: "Wiskunde", note: null, items: [{ id: "s1", topicId: "t1", title: "Breuke", state: "alone", says: "✔" }] },
  ],
  showsDraft: true,
};
const HOMEWORK_WORDS = Object.fromEntries(
  ["ask", "extraKeys", "read", "isThis", "yes", "no", "exampleTitle", "showAnother", "exampleWhy", "yourTurn", "answer", "whole", "top", "bottom", "leftOver", "check", "another", "practise"].map((k) => [k, `word:${k}`]),
);
/** The home as the server sends it (src/lib/home-view.ts; the two are compared for real in
 *  src/lib/mobile-same-as-web.db.test.ts). */
const homeReply = (lang, more = {}) => {
  const t = (en, af) => (lang ? af : en);
  const d = (id, en, af, note, ready = true) => ({ id, label: t(en, af), note, ready });
  return {
    version: 1,
    showsDraft: true,
    grades: "middle",
    avatar: "lion",
    buddyName: t("Lion", "Leeu"),
    greeting: t("Hi, Neo!", "Hallo, Neo!"),
    grade: t("Grade 6", "Graad 6"),
    board: {
      title: t("Shall we look at fractions?", "Sal ons na breuke kyk?"),
      line: t("Mathematics · Fractions", "Wiskunde · Breuke"),
      action: t("Let's try", "Kom ons probeer"),
      hook: true,
      subject: { code: "MATH", name: t("Mathematics", "Wiskunde") },
    },
    next: { kind: "topic", topicId: "t1", subjectCode: "MATH" },
    somethingElse: { label: t("Something else", "Iets anders"), name: t("Choose something else", "Kies iets anders") },
    destinations: [
      d("learn", "Learn & Practise", "Leer en oefen", "note:learn"),
      d("exams", "Exam Centre", "Eksamensentrum", "note:exams"),
      d("homework", "Homework Helper", "Huiswerkhulp", "note:homework"),
      d("world", "Wraggies World", "Wraggies-wêreld", "note:soon", false),
      d("calendar", "My Calendar", "My kalender", "note:calendar"),
      d("progress", "My Progress", "My vordering", "note:progress"),
    ],
    subjects: [{ code: "MATH", name: t("Mathematics", "Wiskunde") }],
    words: {
      ...{ homeName: "Home", logoAlt: "Wraggies", prototype: t("Prototype", "Prototipe") },
      warning: t("Prototype - content not yet teacher-reviewed", "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie"),
      ...{ pinned: "word:pinned", subjects: "word:subjects", noSubjects: "word:none" },
      ...{ later: { world: "word:laterWorld", other: "word:laterOther" }, close: "word:close", soon: "note:soon" },
      logOut: t("Log out", "Teken uit"),
    },
    ...more,
  };
};
/** A tile's button: its label, then its small line. */
const TILE = { practice: "learn", plan: "calendar", club: "progress" };
const tile = (id, lang) => {
  const x = homeReply(lang).destinations.find((y) => y.id === (TILE[id] ?? id));
  return `${x.label}. ${x.note}`;
};
const off = async () => {
  throw Error("not_available");
};
const never = () => new Promise(() => {});

/** Made-up replies; `calls` keeps what the phone asked for. */
function madeUp(more = {}) {
  const calls = [];
  const replies = {
    welcome: { version: 1, needed: false },
    next: { version: 1, next: null, skillName: null, showsDraft: false },
    calendar: CALENDAR,
    exams: EXAMS,
    progress: PROGRESS,
    homework: { version: 1, words: HOMEWORK_WORDS, signs: ["+", "-"], maxLength: 40, showsDraft: true },
    openInvitation: { version: 1, go: "activity", next: homeReply(0).next },
    startPractice: { version: 1, sessionId: "p1", resumed: false },
    startTest: { version: 1, testId: "x1" },
  };
  const api = new Proxy(more, {
    get: (own, name) => async (_token, ...args) => {
      calls.push([name, ...args]);
      if (own[name]) return own[name](...args);
      return name in replies ? replies[name] : never();
    },
  });
  return { api, calls };
}
async function openApp(lang, more) {
  const { api, calls } = madeUp({ home: async () => homeReply(lang), ...more });
  const buddy = buddies.lion;
  const signedOut = [];
  const onExpired = () => {};
  const app = await render(
    h(
      LiveConnection,
      { value: { api, token: "child", buddy, onExpired } },
      h(LiveLearner, {
        api,
        token: "child",
        buddy,
        profile: { nickname: "Neo", gradeNumber: 6, language: lang ? "af" : "en" },
        onExpired,
        onLogout: () => signedOut.push(1),
      }),
    ),
  );
  await app.layout();
  return { app, calls, signedOut };
}
const names = (app) => app.buttons().map(app.nameOf);
const headers = (app) =>
  app
    .all()
    .filter((n) => n.props?.accessibilityRole === "header")
    .map((n) => app.nameOf(n));
const title = (id, lang) => centres.find((c) => c[0] === id)[lang ? 3 : 2];

test.beforeEach(() => studyInCalendar(true));
test.after(() => studyInCalendar(false));

for (const [lang, code] of LANGS) {
  const w = WORDS[lang];
  const home = ["Home", "Tuis"][lang];

  test(`home (${code}): one invitation, an equal other choice and the six destinations`, async () => {
    const { app, calls, signedOut } = await openApp(lang);
    const reply = homeReply(lang);
    assert.deepEqual(headers(app), [reply.greeting, "word:pinned"]);
    // Nothing else can be tapped: no legacy bar, no "not connected" card (LE2-AC03, LE2.12).
    assert.deepEqual(names(app), [
      ["Log out", "Teken uit"][lang],
      reply.board.action,
      reply.somethingElse.name,
      ...["learn", "exams", "homework", "world", "calendar", "progress"].map((x) => tile(x, lang)),
    ]);
    for (const words of [reply.board.title, reply.board.line, reply.grade, reply.words.warning])
      assert.ok(app.text().includes(words), words);
    assert.doesNotMatch(app.text(), /not connected|nie gekoppel|Study plan|Studieplan|TODAY|VANDAG/);
    // The old mission question is not asked: the board has the one planner's answer.
    assert.deepEqual(calls.filter((c) => ["home", "next"].includes(c[0])), [["home"]]);
    bigEnough(app);
    await app.tap(["Log out", "Teken uit"][lang]);
    assert.equal(signedOut.length, 1);
    await app.close();
  });

  test(`home (${code}): the invitation opens exactly the planner's step, and home asks again`, async () => {
    const { app, calls } = await openApp(lang);
    await app.tap(homeReply(lang).board.action);
    assert.deepEqual(calls.find((c) => c[0] === "openInvitation").slice(0, 2), ["openInvitation", "t1"]);
    assert.ok(calls.some((c) => c[0] === "startPractice" && c[1] === "t1"));
    assert.ok(!calls.some((c) => c[0] === "next"));
    await app.close();
  });

  test(`home (${code}): the tap opens what the server says now, not what the home showed`, async () => {
    const next = { kind: "checkup", topicId: "t1", resume: false };
    const { app, calls } = await openApp(lang, {
      openInvitation: async () => ({ version: 1, go: "activity", next }),
      startCheckup: async () => ({ version: 1, sessionId: "c1" }),
    });
    await app.tap(homeReply(lang).board.action);
    assert.ok(calls.some((c) => c[0] === "startCheckup" && c[1] === "t1"));
    assert.ok(!calls.some((c) => c[0] === "startPractice"));
    await app.close();
  });

  test(`home (${code}): suggestions switched off meanwhile: the home shows anew, nothing starts`, async () => {
    let on = true;
    const plain = { ...homeReply(lang).board, title: "word:hello", line: "word:choose", action: "word:pick", hook: false };
    const { app, calls } = await openApp(lang, {
      home: async () => homeReply(lang, on ? {} : { next: { kind: "none" }, board: plain }),
      openInvitation: async () => ({ version: 1, go: "stay" }),
    });
    on = false;
    await app.tap(homeReply(lang).board.action);
    assert.equal(names(app)[1], "word:pick");
    assert.ok(!calls.some((c) => /^(start|extra)/.test(c[0])), JSON.stringify(calls));
    await app.close();
  });

  test(`home (${code}): the invitation changed: the shown topic's own page, nothing starts`, async () => {
    const { app, calls } = await openApp(lang, {
      openInvitation: async () => ({ version: 1, go: "topic", topicId: "t9", subjectCode: "MATH" }),
      topic: async () => ({
        ...{ version: 1, topic: { id: "t9", title: "Breuke", objectives: [] }, showsDraft: true },
        ...{ subject: { code: "MATH", name: "Wiskunde" }, activities: { practice: true }, objectives: [] },
      }),
    });
    await app.tap(homeReply(lang).board.action);
    assert.ok(calls.some((c) => c[0] === "topic" && c[1] === "t9"), JSON.stringify(calls));
    assert.ok(app.text().includes("Breuke"), app.text());
    assert.ok(!calls.some((c) => /^(start|extra)/.test(c[0])));
    // The way back goes through the topic's subject.
    await app.tap(["Back", "Terug"][lang]);
    assert.ok(calls.some((c) => c[0] === "subject" && c[1] === "MATH"));
    await app.close();
  });

  test(`home (${code}): a destination that is not there yet says so and is no dead end`, async () => {
    const { app, calls } = await openApp(lang);
    await app.tap(tile("world", lang));
    assert.ok(app.text().includes("word:laterWorld"));
    bigEnough(app);
    await app.tap("word:close");
    assert.ok(!app.text().includes("word:laterWorld"));
    assert.equal(calls.filter((c) => c[0] === "home").length, 1);
    await app.close();
  });

  test(`home (${code}): nothing to suggest (a rest, a holiday): one plain choice, no second button`, async () => {
    const plain = { ...homeReply(lang).board, title: "word:hello", line: "word:choose", action: "word:pick", hook: false };
    const { app, calls } = await openApp(lang, {
      home: async () => homeReply(lang, { next: { kind: "none" }, board: plain }),
    });
    assert.equal(names(app)[1], "word:pick");
    assert.ok(!names(app).includes(homeReply(lang).somethingElse.name));
    const before = calls.length;
    await app.tap("word:pick");
    assert.equal(calls.length, before, "it only shows the choices");
    await app.close();
  });

  test(`My Calendar (${code}): today's study session is there and opens from there`, async () => {
    const { app, calls } = await openApp(lang);
    await app.tap(tile("plan", lang));
    assert.ok(headers(app).includes(["My Calendar", "My kalender"][lang]));
    const text = app.text();
    // The session, the coming study days and the school dates, on one page.
    assert.ok(headers(app).includes(w.study.title), text);
    assert.ok(text.includes(w.study.minutes(15)));
    assert.ok(text.includes(`${w.plan.suggested}: Wiskunde · Breuke`), text);
    assert.ok(text.includes("Bladsy 12"));
    assert.match(text, [/Prototype - content not yet/, /Prototipe – inhoud nog nie/][lang]);
    assert.ok(names(app).includes(w.nextWeek));
    bigEnough(app);
    await app.tap("Breuke");
    assert.deepEqual(calls.at(-2), ["startPractice", "t1"]);
    assert.deepEqual(calls.at(-1), ["practice", "p1"], "the round opens");
    await app.close();
  });

  test(`My Calendar (${code}): papers close together, and a topic with its own next step (#176)`, async () => {
    const step = { kind: "topic", topicId: "t1", subjectCode: "MATH", begin: "fresh" };
    const also = {
      testTitle: "Toets 2",
      testDay: "2027-03-10",
      subjectCode: "AFRFAL",
      subjectName: "Afrikaans",
      minutes: 10,
      topics: [{ id: "t2", title: "Leesbegrip", practise: true }],
    };
    const shown = (study) => ({ calendar: async () => ({ ...CALENDAR, study: { ...CALENDAR.study, ...study } }) });
    const shared = await openApp(lang, {
      ...shown({
        topics: [{ id: "t1", title: "Breuke", practise: true, step: { title: "Your turn", open: step } }],
        also: { ...also, ifWanted: false },
      }),
      startFresh: async () => ({ version: 1, sessionId: "p1", resumed: false }),
    });
    await shared.app.tap(tile("plan", lang));
    assert.ok(shared.app.text().includes(w.plan.andThis), shared.app.text());
    assert.ok(shared.app.text().includes("Leesbegrip"));
    assert.ok(!shared.app.text().includes(w.plan.ifYouWant));
    bigEnough(shared.app);
    await shared.app.tap("Breuke · Your turn");
    assert.ok(shared.calls.some((c) => c[0] === "startFresh" && c[1] === "t1"), JSON.stringify(shared.calls));
    await shared.app.close();

    // Only some parts of it in the test, and a book the child reads in their own copy.
    const forTest = { kind: "topic", topicId: "t1", subjectCode: "MATH", forTest: "e1" };
    const parts = await openApp(lang, {
      ...shown({
        topics: [
          { id: "t1", title: "Breuke", practise: true, step: { title: w.plan.onlyParts, open: forTest } },
          { id: "w1", title: "“Die Boek”", practise: false, reads: true },
        ],
      }),
      startForTest: async () => ({ version: 1, sessionId: "p1", resumed: false }),
    });
    await parts.app.tap(tile("plan", lang));
    assert.ok(parts.app.text().includes(w.plan.read), parts.app.text());
    assert.ok(parts.app.text().includes("“Die Boek”"));
    bigEnough(parts.app);
    await parts.app.tap(`Breuke · ${w.plan.onlyParts}`);
    assert.ok(
      parts.calls.some((c) => c[0] === "startForTest" && c[1] === "t1" && c[2] === "e1"),
      JSON.stringify(parts.calls),
    );
    await parts.app.close();

    // On a paper's own day: one round for the next paper, and only if wanted.
    const day = await openApp(lang, shown({ kind: "test_day", also: { ...also, ifWanted: true } }));
    await day.app.tap(tile("plan", lang));
    assert.ok(day.app.text().includes(w.plan.ifYouWant));
    assert.ok(!day.app.text().includes(w.plan.andThis));
    await day.app.close();
  });

  test(`My Calendar (${code}): Home goes back, and the page is asked for anew`, async () => {
    const { app, calls } = await openApp(lang);
    await app.tap(tile("plan", lang));
    const fromTile = app.text();
    await app.tap(home);
    await app.layout();
    assert.ok(names(app).includes(tile("exams", lang)), "back at the home");
    assert.equal(calls.filter((c) => c[0] === "home").length, 2, "the invitation is asked again");
    await app.tap(tile("plan", lang));
    assert.ok(app.text().includes(w.study.title));
    // Everything below the page's own heading is the same.
    const below = (x) => x.slice(x.indexOf(["Prototype", "Prototipe"][lang]));
    assert.equal(below(app.text()), below(fromTile));
    assert.equal(calls.filter((c) => c[0] === "calendar").length, 2);
    await app.close();
  });

  for (const [id, replyWord, main] of [
    ["exams", w.exams.comingUp, w.test.start],
    ["homework", HOMEWORK_WORDS.ask, HOMEWORK_WORDS.read],
    ["club", "Breuke", `${w.exams.practise}: Breuke`],
  ])
    test(`${title(id, 0)} (${code}): title, main action, big buttons and a way back`, async () => {
      const { app } = await openApp(lang);
      await app.tap(tile(id, lang));
      assert.ok(headers(app).includes(title(id, lang)), headers(app).join(" | "));
      assert.ok(app.text().includes(replyWord), app.text());
      assert.ok(names(app).includes(main), names(app).join(" | "));
      bigEnough(app);
      await app.tap(home);
      await app.layout();
      assert.ok(names(app).includes(tile("practice", lang)), "back at the home");
      await app.close();
    });
}

/** A reply the test gives when it wants to. */
const later = () => {
  let give;
  const reply = new Promise((done) => (give = done));
  return { reply: () => reply, give };
};
const NOW = { version: 1, go: "activity", next: { kind: "topic", topicId: "t1", subjectCode: "MATH" } };

test("the invitation: a double tap asks and starts once", async () => {
  const wait = later();
  const { app, calls } = await openApp(0, { openInvitation: wait.reply });
  const button = app.buttons().find((b) => app.nameOf(b).includes("Let's try"));
  button.props.onPress();
  button.props.onPress();
  wait.give(NOW);
  await app.settle();
  for (const asked of ["openInvitation", "startPractice"])
    assert.equal(calls.filter((c) => c[0] === asked).length, 1, asked);
  await app.close();
});

test("the invitation: what the child chooses while it is being asked goes first", async () => {
  const wait = later();
  const { app, calls } = await openApp(0, { openInvitation: wait.reply });
  await app.tap("Let's try");
  await app.tap("My Progress");
  wait.give(NOW);
  await app.settle();
  assert.ok(headers(app).includes("My Progress"), app.text());
  assert.ok(!calls.some((c) => c[0] === "startPractice"));
  // Back home the invitation works again.
  await app.tap("Home");
  await app.layout();
  await app.tap("Let's try");
  assert.equal(calls.filter((c) => c[0] === "openInvitation").length, 2);
  await app.close();
});

test("the invitation: no connection, or a reply it cannot read, starts nothing and can be tried again", async () => {
  for (const wrong of [
    () => Promise.reject(Error("network_error")),
    async () => ({ version: 1, go: "activity", next: { kind: "none" } }),
    async () => ({ version: 1, go: "elsewhere" }),
  ]) {
    let broken = true;
    const { app, calls } = await openApp(0, { openInvitation: () => (broken ? wrong() : Promise.resolve(NOW)) });
    await app.tap("Let's try");
    assert.match(app.text(), /We can't open your page now/);
    assert.ok(!calls.some((c) => c[0] === "startPractice"));
    assert.ok(names(app).includes("My Progress. note:progress"), "the six pages stay open");
    broken = false;
    await app.tap("Try again");
    await app.tap("Let's try");
    assert.ok(calls.some((c) => c[0] === "startPractice"));
    await app.close();
  }
});

test("back in the app after a while away, the home asks again; on another page it does not", async () => {
  const { app, calls } = await openApp(0);
  const asked = () => calls.filter((c) => c[0] === "home").length;
  await app.appState("inactive");
  await app.appState("active");
  assert.equal(asked(), 1, "a glance at a notification is not leaving");
  await app.appState("background");
  await app.appState("active");
  assert.equal(asked(), 2);
  await app.tap("Let's try");
  assert.ok(calls.some((c) => c[0] === "startPractice"));
  await app.appState("background");
  await app.appState("active");
  assert.equal(asked(), 2);
  await app.close();
});

test("Wraggies World: ready only when the server has it on and this app holds the game", () => {
  const { homePage } = require("../sketchHome.cjs");
  const { gameReady } = loadScreen("PizzaShopPreview.js");
  assert.equal(gameReady, false, "the repository holds no game");
  const world = (ready) => ({ id: "world", label: "Wraggies World", note: ready ? "note:world" : "note:soon", ready });
  for (const [server, build] of [[true, true], [true, false], [false, true], [false, false]]) {
    const d = homeReply(0);
    d.destinations[3] = world(server);
    assert.deepEqual(homePage(d, build).destinations[3], world(server && build), `${server} ${build}`);
  }
});

test("My Progress: a resting piece of work has the server's line and no button", async () => {
  const items = [
    { id: "s1", topicId: "t1", title: "Breuke", state: "learning", says: "✔", resting: "word:rests" },
    { id: "s2", topicId: "t2", title: "Heelgetalle", state: "learning", says: "✔" },
  ];
  const { app } = await openApp(1, {
    progress: async () => ({ ...PROGRESS, subjects: [{ ...PROGRESS.subjects[0], items }] }),
  });
  await app.tap("My vordering");
  assert.ok(app.text().includes("Breuke") && app.text().includes("word:rests"), app.text());
  const practise = names(app).filter((n) => n.startsWith(WORDS[1].exams.practise));
  assert.deepEqual(practise, [`${WORDS[1].exams.practise}: Heelgetalle`]);
  await app.close();
});

for (const [lang, code] of LANGS) {
  const ended = (correctCount) => ({
    ...{ version: 1, sessionId: "p1", completed: true, help: null, current: null, noHints: false },
    ...{ activity: "round", index: 9, total: 10, correctCount, xpEarned: 0, passMark: null },
    topic: { id: "t1", title: "Breuke", subject: { code: "MATH" } },
  });
  for (const [right, title] of [
    [0, ["Good try!", "Mooi probeer!"]],
    [9, ["Well done! Round complete.", "Mooi so! Die rondte is klaar."]],
  ])
    test(`the end of a round (${code}), ${right} of 10 right: "${title[0]}"`, async () => {
      const { app } = await openApp(lang, { practice: async () => ended(right) });
      await app.tap(["My Progress", "My vordering"][lang]);
      await app.tap("Breuke");
      assert.ok(app.text().includes(title[lang]), app.text());
      assert.equal(/Well done|Mooi so/.test(app.text()), right === 9);
      await app.close();
    });
}

test("the end of a round: 'Look again' starts the round the server offered, beside stopping", async () => {
  const lookAgain = { line: "word:next", label: "word:look", topicId: "t1", sessionId: "p1" };
  const end = { lines: ["word:alone"], goodStop: "word:stop here", stop: "word:stop", next: null, again: null };
  const view = {
    ...{ version: 1, sessionId: "p1", completed: true, help: null, current: null, noHints: false },
    ...{ activity: "round", index: 9, total: 10, correctCount: 6, xpEarned: 0, passMark: null },
    topic: { id: "t1", title: "Breuke", subject: { code: "MATH" } },
  };
  for (const offered of [true, false]) {
    const { app, calls } = await openApp(0, {
      practice: async () => ({ ...view, end: { ...end, ...(offered && { lookAgain }) } }),
      lookAgain: async () => ({ version: 1, sessionId: "p2", resumed: false }),
    });
    await app.tap("My Progress");
    await app.tap("Breuke");
    assert.ok(app.text().includes("word:alone"));
    assert.ok(names(app).includes("word:stop"));
    assert.equal(names(app).includes("word:look"), offered);
    if (offered) {
      await app.tap("word:look");
      assert.ok(calls.some((c) => c[0] === "lookAgain" && c[1] === "t1" && c[2] === "p1"));
    }
    await app.close();
  }
});

test("the main actions do something: a practice test, a sum, a round", async () => {
  const { app, calls } = await openApp(0, {
    askHomework: async () => ({ version: 1, ok: true, shown: "24 + 13", answer: "whole" }),
  });
  await app.tap("Homework Helper");
  await app.type(HOMEWORK_WORDS.ask, "24 + 13");
  await app.tap(HOMEWORK_WORDS.read);
  assert.deepEqual(calls.at(-1), ["askHomework", { do: "read", sum: "24 + 13" }]);
  assert.ok(app.text().includes("24 + 13") && names(app).includes(HOMEWORK_WORDS.yes));
  await app.tap("Home");
  await app.layout();
  await app.tap("My Progress");
  await app.tap("Breuke");
  assert.ok(calls.some((c) => c[0] === "startPractice" && c[1] === "t1"));
  await app.close();

  const exams = await openApp(0);
  await exams.app.tap("Exam Centre");
  await exams.app.tap(WORDS[0].test.start);
  assert.ok(exams.calls.some((c) => c[0] === "startTest" && c[1] === "ev1"));
  await exams.app.close();
});

test("a day with only the school book: 'I did it' is in My Calendar too", async () => {
  const study = { ...CALENDAR.study, bookOnly: true, topics: [{ id: "t1", title: "Breuke", practise: false }] };
  const { app, calls } = await openApp(0, {
    calendar: async () => ({ ...CALENDAR, study }),
    studyDone: async () => ({ version: 1, done: true }),
  });
  await app.tap("My Calendar");
  await app.tap(WORDS[0].study.didIt);
  assert.ok(calls.some((c) => c[0] === "studyDone"));
  await app.close();
});

test("a lost connection says so and can be tried again", async () => {
  let broken = true;
  const { app } = await openApp(0, {
    calendar: async () => {
      if (broken) throw Error("network_error");
      return CALENDAR;
    },
  });
  await app.tap("My Calendar");
  assert.match(app.text(), /We can't open this now/);
  broken = false;
  await app.tap("Try again");
  assert.ok(app.text().includes(WORDS[0].study.title));
  await app.close();
});

test("the switch off: the Study plan tile and its 'not connected' page are as they were", async () => {
  studyInCalendar(false);
  for (const [lang] of LANGS) {
    const { app } = await openApp(lang, { home: off, calendar: off, exams: off, progress: off, homework: off });
    const plan = ["Study plan", "Studieplan"][lang];
    assert.ok(names(app).includes(plan));
    assert.ok(!names(app).includes(["My Calendar", "My kalender"][lang]));
    await app.tap(plan);
    assert.match(app.text(), [/Not connected yet\./, /Nog nie gekoppel nie\./][lang]);
    await app.close();
  }
});

test("two children, two buddies: each sees only their own, there and back, in both languages", async () => {
  const session = { expiresAt: "2027-03-03T12:00:00.000Z" };
  // Made-up children. Neither has the lion, which is only the stand-in for an unknown buddy.
  const kids = [
    { id: "c1", nickname: "Neo", gradeNumber: 6, avatarKey: "penguin", language: "en", buddyName: "Penguin" },
    { id: "c2", nickname: "Anele", gradeNumber: 4, avatarKey: "rhino", language: "af", buddyName: "Renoster" },
  ];
  const fetcher = async (url, options) => {
    const path = new URL(url).pathname.replace("/api/mobile/v1", "");
    const child = kids.find((k) => options?.headers?.Authorization === "Bearer " + k.id[1].repeat(43));
    const reply = {
      "/device/link": () => ({ deviceToken: "d".repeat(43) }),
      "/device/children": () => ({ children: kids, studyInCalendar: true }),
      "/session/login": () => ({
        ...session,
        sessionToken: JSON.parse(options.body).childId[1].repeat(43),
      }),
      "/session/logout": () => ({ ok: true }),
      "/profile": () => ({ version: 1, profile: child, studyInCalendar: true }),
      "/welcome": () => ({ version: 1, needed: false }),
      "/next": () => ({ version: 1, next: null, skillName: null, showsDraft: false }),
      "/home": () => ({
        ...homeReply(child.language === "af" ? 1 : 0),
        avatar: child.avatarKey,
        buddyName: child.buddyName,
        greeting: child.nickname + "!",
      }),
    }[path]?.();
    return { ok: !!reply, status: reply ? 200 : 404, url, json: async () => reply ?? { error: "not_available" } };
  };
  const pictures = (app) =>
    app
      .all()
      .filter((n) => n.type === "Image")
      .map((n) => n.props.source?.uri ?? "")
      .join(" ");
  stored.clear();
  studyInCalendar(false);
  let app = await render(h(MobileAccess, { base: "https://test.invalid", fetcher }));
  await app.type("Linking code", "AAAA-BBBB");
  await app.tap("Connect");
  const visit = async (child, other, [home, logOut]) => {
    await app.tap(child.nickname);
    // The PIN page, already in the one look, has this child's buddy only.
    assert.match(pictures(app), new RegExp(child.avatarKey));
    assert.doesNotMatch(pictures(app), new RegExp(`${other.avatarKey}|lion`));
    assert.ok(!app.text().includes(other.nickname));
    // The page speaks this child's language, and the page before it keeps its own.
    const af = child.language === "af";
    assert.ok(app.text().includes(af ? `Hallo ${child.nickname}!` : `Hi ${child.nickname}!`), app.text());
    assert.ok(app.text().includes(af ? "Tik jou PIN" : "Type your PIN"));
    await app.tap(af ? "Terug" : "Back");
    assert.match(app.text(), /Who is learning\?/);
    await app.tap(child.nickname);
    await app.type("PIN", "1234");
    await app.tap(af ? "Meld aan" : "Sign in");
    await app.layout();
    const own = () => {
      assert.ok(app.text().includes(child.nickname + "!"), app.text());
      assert.ok(app.text().includes(child.buddyName));
      assert.ok(!app.text().includes(other.nickname) && !app.text().includes(other.buddyName));
      assert.doesNotMatch(pictures(app), new RegExp(`${other.avatarKey}|lion`));
    };
    own();
    await app.tap(names(app)[3]);
    await app.tap(home);
    own();
    await app.tap(logOut);
    assert.match(app.text(), /Who is learning\?/);
  };
  const [neo, anele] = kids;
  await visit(neo, anele, ["Home", "Log out"]);
  await visit(anele, neo, ["Tuis", "Teken uit"]);
  await visit(neo, anele, ["Home", "Log out"]);
  // The app closed and opened again.
  await app.close();
  app = await render(h(MobileAccess, { base: "https://test.invalid", fetcher }));
  await visit(anele, neo, ["Tuis", "Teken uit"]);
  await app.close();
  studyInCalendar(false);
  stored.clear();
});

test("the phone is unlinked at the PIN page: the linking page speaks the picker's language, not the child's", async () => {
  for (const pickerAf of [false, true]) {
    // Made up: the child always has the other language than the picker.
    const child = { id: "c1", nickname: "Anele", gradeNumber: 4, avatarKey: "rhino", language: pickerAf ? "en" : "af" };
    const fetcher = async (url) => {
      const path = new URL(url).pathname.replace("/api/mobile/v1", "");
      const reply = {
        "/device/link": { deviceToken: "d".repeat(43) },
        "/device/children": { children: [child], studyInCalendar: true },
      }[path];
      return { ok: !!reply, status: reply ? 200 : 401, url, json: async () => reply ?? { error: "unauthorized" } };
    };
    stored.clear();
    studyInCalendar(false);
    const app = await render(h(MobileAccess, { base: "https://test.invalid", fetcher }));
    await app.type("Linking code", "AAAA-BBBB");
    await app.tap("Connect");
    if (pickerAf) await app.tap("EN");
    await app.tap("Anele");
    assert.ok(app.text().includes(pickerAf ? "Hi Anele!" : "Hallo Anele!"), app.text());
    await app.type("PIN", "1234");
    await app.tap(pickerAf ? "Sign in" : "Meld aan");
    assert.ok(names(app).includes(pickerAf ? "Koppel" : "Connect"), names(app).join());
    assert.ok(!app.text().includes("Anele"));
    await app.close();
  }
  studyInCalendar(false);
  stored.clear();
});

test("the PIN page's greeting is the website's, in both languages", () => {
  const { PIN } = require("../pinWords.cjs");
  for (const [lang, file] of LANGS) {
    const words = fs.readFileSync(path.join(__dirname, `../../src/i18n/${file}.ts`), "utf8");
    assert.ok(words.includes(`hi: (name: S) => \`${PIN[lang].hi("${name}")}\``));
    assert.ok(words.includes(`typePin: "${PIN[lang].type}"`));
  }
});

test("opening the app: plain paper until the server answers, and a way on without a connection", async () => {
  const base = "https://test.invalid";
  const child = { id: "c1", nickname: "Neo", avatarKey: "owl", language: "en" };
  let online = true;
  const fetcher = async (url) => {
    if (!online) throw new TypeError("Network request failed");
    const reply = url.endsWith("/device/link")
      ? { deviceToken: "d".repeat(43) }
      : { children: [child], studyInCalendar: true };
    return { ok: true, status: 200, url, json: async () => reply };
  };
  const pictures = (app) => app.all().filter((n) => n.type === "Image").length;
  stored.clear();
  studyInCalendar(false);
  let app = await render(h(MobileAccess, { base, fetcher }));
  // The first linking cannot know the switch yet, so it keeps the earlier page.
  assert.ok(pictures(app) > 0);
  await app.type("Linking code", "AAAA-BBBB");
  await app.tap("Connect");
  await app.close();
  // Opened again, as a new app that knows nothing of the look.
  studyInCalendar(false);
  online = false;
  app = await render(h(MobileAccess, { base, fetcher }));
  assert.equal(pictures(app), 0);
  assert.deepEqual(names(app), ["Retry connection"]);
  online = true;
  await app.tap("Retry connection");
  assert.match(app.text(), /Who is learning\?/);
  await app.close();
  studyInCalendar(false);
  stored.clear();
});

test("signing in: the server's reply decides which tile the home has, for each child anew", async () => {
  const session = { sessionToken: "s".repeat(43), expiresAt: "2027-03-03T12:00:00.000Z" };
  const child = { id: "c1", nickname: "Neo", gradeNumber: 6, avatarKey: "lion", language: "en" };
  let on = true;
  const fetcher = async (url) => {
    const path = new URL(url).pathname.replace("/api/mobile/v1", "");
    const reply = {
      "/device/link": { deviceToken: "d".repeat(43) },
      "/device/children": { children: [child] },
      "/session/login": session,
      "/session/logout": { ok: true },
      "/profile": { version: 1, profile: child, ...(on && { studyInCalendar: true }) },
      "/welcome": { version: 1, needed: false },
      "/next": { version: 1, next: null, skillName: null, showsDraft: false },
      ...(on && { "/home": homeReply(0) }),
    }[path];
    return { ok: !!reply, status: reply ? 200 : 404, url, json: async () => reply ?? { error: "not_available" } };
  };
  studyInCalendar(false);
  const app = await render(h(MobileAccess, { base: "https://test.invalid", fetcher }));
  await app.type("Linking code", "AAAA-BBBB");
  await app.tap("Connect");
  const signIn = async () => {
    await app.tap("Neo");
    await app.type("PIN", "1234");
    await app.tap("Sign in");
    await app.layout();
  };
  await signIn();
  assert.ok(names(app).includes(tile("calendar", 0)), app.text());
  assert.doesNotMatch(app.text(), /Study plan/);
  on = false;
  await app.tap("Log out");
  await signIn();
  assert.ok(names(app).includes("Study plan"), app.text());
  assert.ok(!names(app).includes("My Calendar"));
  await app.close();
});

// ─── The home's own states ───

test("home: a lost connection says so, can be tried again, and never shows the old home", async () => {
  let broken = true;
  const { app } = await openApp(0, {
    home: async () => {
      if (broken) throw Error("network_error");
      return homeReply(0);
    },
  });
  assert.match(app.text(), /We can't open your page now/);
  assert.doesNotMatch(app.text(), /Explore your subjects|not connected/);
  assert.deepEqual(names(app), ["Log out", "Try again"]);
  broken = false;
  await app.tap("Try again");
  assert.ok(names(app).includes("Let's try"));
  await app.close();
});

test("home: a reply that is not the agreed one is never guessed at", async () => {
  for (const wrong of [
    { version: 2 },
    { next: { kind: "surprise" } },
    { next: undefined },
    { destinations: homeReply(0).destinations.slice(1) },
    { board: { ...homeReply(0).board, action: "" } },
  ]) {
    const { app } = await openApp(0, { home: async () => homeReply(0, wrong) });
    assert.match(app.text(), /We can't open your page now/, JSON.stringify(wrong));
    await app.close();
  }
});

test("home, while it is asked again: an earlier invitation cannot be tapped", async () => {
  let asked = 0;
  const { app } = await openApp(0, {
    home: () => (++asked === 1 ? Promise.resolve(homeReply(0)) : new Promise(() => {})),
  });
  await app.tap("My Progress");
  await app.tap("Home");
  assert.equal(asked, 2);
  assert.ok(!names(app).includes("Let's try"), names(app).join(" | "));
  assert.ok(names(app).includes(tile("exams", 0)), "the choices stay");
  await app.close();
});

test("home, Grades 1 to 3: the subject's picture and name in place of the plan's topic line", async () => {
  const young = homeReply(0, {
    grades: "young",
    destinations: homeReply(0).destinations.map((d) => (d.ready ? { ...d, note: null } : d)),
  });
  const { app } = await openApp(0, { home: async () => young });
  assert.ok(app.text().includes("Mathematics") && !app.text().includes(young.board.line));
  assert.equal(names(app)[3], "Learn & Practise");
  bigEnough(app);
  await app.close();
});

const SUBJECT = (lang) => ({
  version: 1,
  subject: { code: "MATH", name: ["Mathematics", "Wiskunde"][lang] },
  inClassTopicId: "t1",
  offers: { quick: true, memory: false },
  terms: [
    { number: 1, topics: [{ id: "t1", title: "word:one", weeks: null, inClass: true, star: false }] },
    { number: 2, topics: [{ id: "t2", title: "word:two", weeks: null, inClass: false, star: true }] },
  ],
  page: {
    ...{ openTerm: 1, classCard: "t1", classOnly: ["word:three"] },
    words: { inClassNow: "word:now", carryOn: "word:open", none: "word:none", classOnly: "word:only", classOnlyWhy: "word:why" },
  },
  invitation: {
    ...{ title: "word:hook", line: "word:line", action: "word:do" },
    other: { short: "word:else", name: "word:somethingElse" },
    step: { kind: "topic", topicId: "t2", subjectCode: "MATH" },
  },
  showsDraft: true,
});
for (const [lang, code] of LANGS)
  test(`Learn & Practise (${code}): the subjects, then one subject as on the website`, async () => {
    const back = ["Back", "Terug"][lang];
    const { app, calls } = await openApp(lang, {
      subjects: async () => ({ version: 1, subjects: homeReply(lang).subjects, showsDraft: true }),
      subject: async () => SUBJECT(lang),
      openPractice: async () => ({ version: 1, open: [] }),
      topic: async () => ({ version: 1, topic: { title: "word:two" }, objectives: [], activities: {}, showsDraft: true }),
      topicSteps: off,
    });
    await app.tap(tile("practice", lang));
    assert.deepEqual(headers(app), ["word:subjects"]);
    assert.deepEqual(names(app), [["Home", "Tuis"][lang], SUBJECT(lang).subject.name]);
    bigEnough(app);
    await app.tap(SUBJECT(lang).subject.name);
    // One way back at a time; the invitation, its equal other choice, the class topic, the terms.
    assert.deepEqual(names(app).slice(0, 6), [
      ...[back, "word:do", "word:somethingElse", "word:open: word:one"],
      ...[`${["Term", "Kwartaal"][lang]} 1`, "word:one, word:now"],
    ]);
    bigEnough(app);
    await app.tap(`${["Term", "Kwartaal"][lang]} 2`);
    await app.tap("word:two");
    assert.ok(calls.some((c) => c[0] === "topic" && c[1] === "t2"));
    await app.tap(back);
    await app.tap("word:only");
    assert.ok(app.text().includes("word:three") && app.text().includes("word:why"));
    await app.tap(back);
    assert.deepEqual(headers(app), ["word:subjects"]);
    await app.close();
  });

test("a subject's invitation is asked again at the tap: opened, changed, or passed by", async () => {
  const kept = { version: 1, go: "activity", next: SUBJECT(0).invitation.step };
  const wait = later();
  let now = async () => kept;
  const { app, calls } = await openApp(0, {
    subjects: async () => ({ version: 1, subjects: homeReply(0).subjects, showsDraft: true }),
    subject: async () => SUBJECT(0),
    openPractice: async () => ({ version: 1, open: [] }),
    topic: async () => ({ version: 1, topic: { title: "word:two" }, objectives: [], activities: {}, showsDraft: true }),
    topicSteps: off,
    openInvitation: () => now(),
  });
  const times = (name) => calls.filter((c) => c[0] === name).length;
  await app.tap(tile("practice", 0));
  await app.tap("Mathematics");
  // No longer the one: the page is asked for anew and says so; nothing starts.
  now = async () => ({ version: 1, go: "stay" });
  await app.tap("word:do");
  assert.deepEqual(calls.find((c) => c[0] === "openInvitation"), ["openInvitation", "t2", "MATH"]);
  assert.match(app.text(), /That one is not open just now/);
  assert.equal(times("subject"), 2);
  assert.equal(times("startPractice"), 0);
  // The child opens a topic while it is being asked: that goes first.
  now = wait.reply;
  await app.tap("word:do");
  await app.tap("word:one, word:now");
  wait.give(kept);
  await app.settle();
  assert.equal(times("startPractice"), 0);
  assert.ok(calls.some((c) => c[0] === "topic" && c[1] === "t1"));
  // Still the one: it opens.
  await app.tap("Back");
  now = async () => kept;
  await app.tap("word:do");
  assert.equal(times("startPractice"), 1);
  await app.close();
});

test("a long name on a note gets smaller letters, never below 14 and never bigger than asked", () => {
  const { labelSize } = require("../sketchHome.cjs");
  assert.equal(labelSize("Learn", 140, 17), 17);
  // The longest word counts, not the whole name.
  assert.equal(labelSize("My Calendar", 140, 17), 17);
  assert.equal(labelSize("Eksamensentrum", 130, 17), 15);
  assert.equal(labelSize("Eksamensentrum", 60, 17), 14);
  // Before the note is measured.
  assert.equal(labelSize("Eksamensentrum", 0, 17), 17);
});

test("wrong PINs on the phone: calm words, the server's minutes, and the phone's clock plays no part (#127)", async () => {
  const child = { id: "00000000-0000-4000-8000-000000000001", nickname: "Neo", avatarKey: "lion", language: "en" };
  stored.clear(); // a phone that was never linked
  // "until" lies in the past, as on a phone whose clock is a day ahead: only waitMinutes is read.
  const answers = [
    { error: "wrong_pin", triesLeft: 2 },
    { error: "wrong_pin", triesLeft: 1 },
    { error: "locked", until: "2020-01-01T00:00:00Z", waitMinutes: 60 },
    { error: "device_busy" },
  ];
  const fetcher = async (url) => {
    const path = new URL(url).pathname.replace("/api/mobile/v1", "");
    if (path === "/session/login") {
      const body = answers.shift();
      return { ok: false, status: 429, url, json: async () => body };
    }
    const reply = { "/device/link": { deviceToken: "d".repeat(43) }, "/device/children": { children: [child] } }[path];
    return { ok: !!reply, status: reply ? 200 : 404, url, json: async () => reply ?? { error: "not_available" } };
  };
  const app = await render(h(MobileAccess, { base: "https://test.invalid", fetcher }));
  await app.type("Linking code", "AAAA-BBBB");
  await app.tap("Connect");
  await app.tap("Neo");
  for (const says of [
    "Not quite. Try again.",
    "Not quite. One more try, then a break.",
    "Closed for now. Ask a grown-up, or try again in 1 hour.",
    "Lots of tries on this phone. Please wait 15 minutes, or ask a grown-up.",
  ]) {
    await app.type("PIN", "9999");
    await app.tap("Sign in");
    assert.ok(app.text().includes(says), app.text());
  }
  // The other children are one tap away all the time.
  await app.tap("Back");
  await app.tap("Neo");
  await app.close();
});
