// LE2.14: the child's own phone screens, really opened: the home, My Calendar with the study plan
// in it, the Exam Centre, the Homework Helper and My Progress. The real signed-in app
// (LiveLearner.js) runs with made-up replies in the shape of the server's.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { React, loadScreen, render, stored } = require("./fixtures/renderNative.cjs");
const { bigEnough, PINNED } = require("./fixtures/bigEnough.cjs");
const { centres, studyInCalendar } = require("../model.cjs");
const { WORDS } = require("../planWords.cjs");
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
  const { api, calls } = madeUp(more);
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

  test(`home (${code}): the greeting, one main action, My Calendar and no Study plan tile`, async () => {
    const { app, signedOut } = await openApp(lang);
    assert.deepEqual(headers(app), [["Hi, Neo!", "Hallo, Neo!"][lang]]);
    const all = names(app);
    assert.ok(
      all.some((n) => n.includes(["Explore your subjects", "Verken jou vakke"][lang])),
      all.join(" | "),
    );
    for (const tile of [
      ["Practice Centre", "Oefensentrum"],
      ["Exam Centre", "Eksamensentrum"],
      ["Homework Helper", "Huiswerkhulp"],
      ["Wraggies World", "Wraggies-wêreld"],
      ["My Calendar", "My kalender"],
      ["My Progress", "My vordering"],
    ])
      assert.equal(all.filter((n) => n === tile[lang]).length, 1, tile[lang]);
    assert.doesNotMatch(app.text(), /Study plan|Studieplan/);
    bigEnough(app, PINNED);
    await app.tap(["Sign out", "Meld af"][lang]);
    assert.equal(signedOut.length, 1);
    await app.close();
  });

  test(`My Calendar (${code}): today's study session is there and opens from there`, async () => {
    const { app, calls } = await openApp(lang);
    await app.tap(title("plan", lang));
    assert.ok(headers(app).includes(["My Calendar", "My kalender"][lang]));
    const text = app.text();
    // The session, the coming study days and the school dates, on one page.
    assert.ok(headers(app).includes(w.study.title), text);
    assert.ok(text.includes(w.study.minutes(15)));
    assert.ok(text.includes(`${w.plan.suggested}: Wiskunde · Breuke`), text);
    assert.ok(text.includes("Bladsy 12"));
    assert.match(text, [/Prototype - content not yet/, /Prototipe – inhoud nog nie/][lang]);
    assert.ok(names(app).includes(w.nextWeek));
    bigEnough(app, PINNED);
    await app.tap("Breuke");
    assert.deepEqual(calls.at(-2), ["startPractice", "t1"]);
    assert.deepEqual(calls.at(-1), ["practice", "p1"], "the round opens");
    await app.close();
  });

  test(`My Calendar (${code}): the calendar bar opens the same page, and Home goes back`, async () => {
    const { app, calls } = await openApp(lang);
    await app.tap(title("plan", lang));
    const fromTile = app.text();
    await app.tap(home);
    await app.layout();
    assert.ok(names(app).includes(title("exams", lang)), "back at the home");
    await app.tap(["Upcoming school tests", "Komende skooltoetse"][lang]);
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
      await app.tap(title(id, lang));
      assert.ok(headers(app).includes(title(id, lang)), headers(app).join(" | "));
      assert.ok(app.text().includes(replyWord), app.text());
      assert.ok(names(app).includes(main), names(app).join(" | "));
      bigEnough(app, PINNED);
      await app.tap(home);
      await app.layout();
      assert.ok(names(app).includes(title("practice", lang)), "back at the home");
      await app.close();
    });
}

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
    [9, ["Well done! Round complete.", "Mooi so! Rondte voltooi."]],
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
    const { app } = await openApp(lang, { calendar: off, exams: off, progress: off, homework: off });
    const plan = ["Study plan", "Studieplan"][lang];
    assert.ok(names(app).includes(plan));
    assert.ok(!names(app).includes(["My Calendar", "My kalender"][lang]));
    await app.tap(plan);
    assert.match(app.text(), [/Not connected yet\./, /Nog nie gekoppel nie\./][lang]);
    await app.close();
  }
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
  assert.ok(names(app).includes("My Calendar"), app.text());
  assert.doesNotMatch(app.text(), /Study plan/);
  on = false;
  await app.tap("Sign out");
  await signIn();
  assert.ok(names(app).includes("Study plan"), app.text());
  assert.ok(!names(app).includes("My Calendar"));
  await app.close();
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
    "Not quite. One more try, then a short break.",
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
