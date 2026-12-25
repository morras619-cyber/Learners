// LE2.14: the child's own phone screens, really opened: the home, My Calendar with the study plan
// in it, the Exam Centre, the Homework Helper and My Progress. The real signed-in app
// (LiveLearner.js) runs with made-up replies in the shape of the server's.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { React, loadScreen, render, flatten } = require("./fixtures/renderNative.cjs");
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
const styleOf = (b) =>
  flatten(typeof b.props.style === "function" ? b.props.style({ pressed: false }) : b.props.style);

/** Every button is at least 48 high, and 48 wide where a width is set. */
function bigEnough(app, except = {}) {
  for (const b of app.buttons()) {
    const style = styleOf(b);
    // The bottom row's buttons fill the row.
    if (style.height === "100%")
      style.height = styleOf(app.all().find((n) => n.children?.includes(b))).height;
    const name = app.nameOf(b);
    const least = except[name] ?? { width: 48, height: 48 };
    const size = (a, m) => [a, m].filter((x) => typeof x === "number");
    const high = size(style.height, style.minHeight);
    assert.ok(high.length && Math.max(...high) >= least.height, `${name}: ${high} high`);
    const wide = size(style.width, style.minWidth);
    if (wide.length) assert.ok(Math.max(...wide) >= least.width, `${name}: ${wide} wide`);
  }
}
// Two buttons in PINNED home files (wraggies-dashboard-baseline.json) are a little under 48. They
// are named here, at their real size, so nothing else can be small and they cannot get smaller.
const PINNED = {
  Home: { width: 44, height: 48 },
  Tuis: { width: 44, height: 48 },
  "Sign out": { width: 48, height: 44 },
  "Meld af": { width: 48, height: 44 },
};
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
