// LE4.02 on the phone, really opened from the child's home: the Exam Centre, a subject, the start
// page of a practice exam, the test and its result. The real signed-in app (LiveLearner.js) runs
// with made-up replies in the shape of the server's (src/lib/mobile-calendar.db.test.ts).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { React, loadScreen, render, flatten } = require("./fixtures/renderNative.cjs");
const { bigEnough: bigButtons, PINNED } = require("./fixtures/bigEnough.cjs");
const { centres } = require("../model.cjs");
const { WORDS } = require("../planWords.cjs");
const h = React.createElement;
const { default: LiveLearner } = loadScreen("LiveLearner.js");
const { default: MobileAccess } = loadScreen("MobileAccess.js");
const { LiveConnection } = loadScreen("liveConnection.js");
const { buddies } = loadScreen("mascotAssets.js");

/** What the server says, in each language. */
const SAID = [
  {
    subject: "Mathematics",
    title: "End-of-year practice exam",
    covers: "Questions from the whole year's work",
    carryOn: "Carry on: 1 of 2 answered",
    lines: [
      "Not every topic is in this paper.",
      "We have no questions yet for: Part C.",
      "This is only practice. Your school's paper can be different. Ask your teacher what it is about.",
    ],
    tips: ["Take your time. The clock never stops you.", "Every answer is saved."],
    day: "Monday 1 March",
    draft: /Prototype - content not yet teacher-reviewed/,
    back: "Back",
  },
  {
    subject: "Wiskunde",
    title: "Jaareinde-oefeneksamen",
    covers: "Vrae uit die hele jaar se werk",
    carryOn: "Gaan voort: 1 van 2 beantwoord",
    lines: [
      "Nie elke onderwerp is in hierdie vraestel nie.",
      "Ons het nog geen vrae vir: Deel C.",
      "Dit is net oefening. Jou skool se vraestel kan anders wees. Vra jou onderwyser waaroor dit gaan.",
    ],
    tips: ["Vat jou tyd. Die horlosie keer jou nooit nie.", "Elke antwoord word gestoor."],
    day: "Maandag 1 Maart",
    draft: /Prototipe – inhoud nog nie/,
    back: "Terug",
  },
];
const off = async () => {
  throw Error("not_available");
};
const never = () => new Promise(() => {});

function replies(lang) {
  const { subject, title, covers, lines, tips } = SAID[lang];
  return {
    welcome: async () => ({ version: 1, needed: false }),
    next: async () => ({ version: 1, next: null, skillName: null, showsDraft: false }),
    exams: async () => ({
      version: 1,
      today: "2027-03-03",
      canChooseTest: true,
      coming: [],
      carryOn: [],
      subjects: [{ code: "MATH", name: subject }],
      done: [],
      showsDraft: true,
    }),
    examSubject: async () => ({
      version: 1,
      subject: { code: "MATH", name: subject },
      exams: [{ term: 4, title, line: covers }],
      terms: [{ number: 1, topics: [{ id: "t1", title: "Topic 1", inClass: false }] }],
      showsDraft: true,
    }),
    examStart: async () => ({
      version: 1,
      subjectCode: "MATH",
      term: 4,
      title,
      covers,
      carryOn: null,
      paper: {
        questions: 2,
        marks: 3,
        minutes: 5,
        sections: [
          { title: "A", questions: 1, marks: 1 },
          { title: "B", questions: 1, marks: 2 },
        ],
        lines,
        tips,
      },
      showsDraft: true,
    }),
    startChosenTest: async () => ({ version: 1, testId: "x1" }),
    test: async (id) => ({
      version: 1,
      id,
      subjectCode: "MATH",
      title: null,
      index: 0,
      total: 2,
      completed: false,
      kind: "full",
      minutes: 5,
      showsDraft: true,
      onPaper: [],
      exam: { title, section: "Part A", marks: 2 },
      current: { type: "written", written: { prompt: "12 + 13", format: "short", maxLength: 20, marks: 2 } },
    }),
  };
}
const finished = (lang) => ({
  test: async (id) => ({
    version: 1,
    id,
    subjectCode: "MATH",
    title: null,
    index: 2,
    total: 2,
    completed: true,
    kind: "full",
    showsDraft: true,
    exam: { title: SAID[lang].title, section: null, marks: null },
    current: null,
  }),
  testResult: async (id) => ({
    version: 1,
    id,
    subjectCode: "MATH",
    title: null,
    kind: "full",
    exam: { term: 4, title: SAID[lang].title },
    marksAwarded: 2,
    marksTotal: 3,
    previous: null,
    xpEarned: 0,
    onPaper: ["Paragraph writing"],
    after: { score: "2 / 3", lines: ["..."], notYet: null, next: null },
    answers: [],
  }),
});

/** The child's home, then the Exam Centre's own tile. */
async function examCentre(lang, more = {}, gradeNumber = 6) {
  const calls = [];
  const all = { ...replies(lang), ...more };
  const api = new Proxy(
    {},
    {
      get:
        (_, name) =>
        async (_token, ...args) => {
          calls.push([name, ...args]);
          return all[name] ? all[name](...args) : never();
        },
    },
  );
  const buddy = buddies.lion;
  const onExpired = () => {};
  const app = await render(
    h(
      LiveConnection,
      {
        value: {
          api,
          token: "child",
          profile: { nickname: "Neo", gradeNumber, language: lang ? "af" : "en" },
          buddy,
          onExpired,
        },
      },
      h(LiveLearner, {
        api,
        token: "child",
        buddy,
        profile: { nickname: "Neo", gradeNumber, language: lang ? "af" : "en" },
        onExpired,
        onLogout: () => {},
      }),
    ),
  );
  await app.layout();
  await app.tap(centres.find((c) => c[0] === "exams")[lang ? 3 : 2]);
  const names = () => app.buttons().map(app.nameOf);
  const headers = () =>
    app
      .all()
      .filter((n) => n.props?.accessibilityRole === "header")
      .map((n) => app.nameOf(n));
  /** Every button on the page, the app's own frame included: one without a height fails. */
  const bigEnough = () => {
    bigButtons(app, PINNED);
    // And nothing on the page itself has a fixed height: it grows with the child's text size.
    for (const b of app.buttons().filter((x) => !PINNED[app.nameOf(x)]))
      assert.equal(flatten(b.props.style).height, undefined, app.nameOf(b));
  };
  return { app, calls, names, headers, bigEnough };
}

for (const lang of [0, 1]) {
  const w = WORDS[lang];
  const said = SAID[lang];
  const code = ["en", "af"][lang];

  test(`from the home to a practice exam's first question (${code})`, async () => {
    const { app, calls, names, headers, bigEnough } = await examCentre(lang);
    await app.tap(said.subject);
    assert.ok(headers().includes(w.exam.heading), headers().join(" | "));
    assert.ok(app.text().includes(w.exam.onlyIfYouWant));
    bigEnough();
    await app.tap(said.title);
    assert.deepEqual(calls.at(-1), ["examStart", "MATH", 4]);

    // What it is, before it starts: how long, what is in it, what is not, and that it is practice.
    assert.ok(headers().includes(said.title) && headers().includes(w.exam.parts));
    const text = app.text();
    for (const line of [
      [w.exam.questions(2), w.test.worth(3), w.study.minutes(5)].join(" · "),
      `${said.covers}.`,
      `B: ${w.exam.questions(1)}, ${w.test.worth(2)}`,
      ...said.lines,
      ...said.tips.map((tip) => `•  ${tip}`),
    ])
      assert.ok(text.includes(line), `${line}\nin:\n${text}`);
    assert.match(text, said.draft);
    assert.ok(text.includes(`${said.subject}\n${said.title}`), "the subject stands above the title");
    assert.ok(names().includes(w.exam.notNow) && names().includes(said.back));
    bigEnough();
    assert.ok(!calls.some((c) => c[0] === "startChosenTest"), "looking starts nothing");

    await app.tap(w.exam.open);
    assert.deepEqual(calls.at(-2), ["startChosenTest", { subjectCode: "MATH", examTerm: 4 }]);
    assert.deepEqual(calls.at(-1), ["test", "x1"]);
    assert.ok(headers().includes(said.title), "the test goes by its own name");
    const asking = app.text();
    assert.ok(asking.includes(`${said.subject}\n${said.title}`), asking);
    // A practice exam is not "just like the real test"; a written question says its marks once.
    assert.ok(asking.includes(`${w.exam.noHints} ${w.study.minutes(5)}.`), asking);
    assert.ok(!asking.includes(w.test.noHints));
    assert.ok(asking.includes("Part A") && asking.split(w.test.worth(2)).length === 2, asking);

    // Leaving it: the Exam Centre's front page, asked for again.
    await app.tap(said.back);
    assert.ok(app.text().includes(w.exams.choose), app.text());
    assert.equal(calls.at(-1)[0], "exams");
    await app.close();
  });

  test(`"Not now" goes back to the subject and starts nothing (${code})`, async () => {
    const { app, calls, names } = await examCentre(lang);
    await app.tap(said.subject);
    await app.tap("Topic 1");
    await app.tap(said.title);
    await app.tap(w.exam.notNow);
    assert.ok(app.text().includes(w.exams.pickTopics), app.text());
    assert.ok(names().includes("✓ Topic 1"), "the ticked topic is still ticked");
    assert.ok(!calls.some((c) => c[0] === "startChosenTest"));
    await app.close();
  });

  test(`an unfinished practice exam is carried on with, from both pages (${code})`, async () => {
    const base = replies(lang);
    const { app, calls, names, headers } = await examCentre(lang, {
      exams: async () => ({
        ...(await base.exams()),
        carryOn: [
          { testId: "x7", title: said.title, examTerm: 4, subjectName: said.subject, answered: 1, total: 2 },
        ],
      }),
      examStart: async () => ({
        ...(await base.examStart()),
        carryOn: { testId: "x7", answered: 1, total: 2, line: said.carryOn },
      }),
    });
    const listed = `${said.subject} · ${said.title} · ${w.exams.answered(1, 2)}`;
    await app.tap(listed);
    assert.deepEqual(calls.at(-1), ["test", "x7"]);
    await app.tap(said.back);
    // The subject's own button, not the unfinished exam above it.
    const subject = app.buttons().find((b) => app.nameOf(b) === said.subject);
    subject.props.onPress();
    await app.settle();
    await app.tap(said.title);
    assert.ok(app.text().includes(w.exam.startNew) && names().includes(w.exam.open));
    await app.tap(said.carryOn);
    assert.deepEqual(calls.at(-1), ["test", "x7"]);
    assert.ok(!calls.some((c) => c[0] === "startChosenTest"));
    assert.ok(headers().includes(said.title));
    await app.close();
  });

  test(`the result names it, and another one goes to its start page first (${code})`, async () => {
    const base = replies(lang);
    const { app, calls, names, headers, bigEnough } = await examCentre(lang, {
      ...finished(lang),
      exams: async () => ({
        ...(await base.exams()),
        done: [{ testId: "x9", title: said.title, examTerm: 4, subjectName: said.subject, day: "2027-03-01" }],
      }),
    });
    // The day tells two papers of one kind apart, for a screen reader too.
    const listed = `${said.subject} · ${said.title} · ${said.day}`;
    assert.ok(names().includes(listed), names().join(" | "));
    await app.tap(listed);
    assert.ok(headers().includes(said.title), headers().join(" | "));
    assert.ok(app.text().includes(`${said.subject}\n${said.title}`), app.text());
    assert.ok(app.text().includes(w.exam.onPaper) && !app.text().includes(w.test.onPaper));
    assert.ok(names().includes(w.exam.another) && !names().includes(w.test.again));
    assert.match(app.text(), said.draft);
    bigEnough();
    await app.tap(w.exam.another);
    assert.ok(calls.some((c) => c[0] === "examStart" && c[1] === "MATH" && c[2] === 4));
    assert.ok(names().includes(w.exam.open));
    assert.ok(!calls.some((c) => c[0] === "startChosenTest"), "nothing starts by itself");
    // Back goes to that subject, though it was not open before.
    await app.tap(said.back);
    assert.ok(app.text().includes(w.exams.pickTopics), app.text());
    await app.close();
  });

  test(`none here: said calmly, with something to do (${code})`, async () => {
    const base = replies(lang);
    // A subject with no pattern.
    const none = await examCentre(lang, {
      examSubject: async () => ({ ...(await base.examSubject()), exams: [] }),
    });
    await none.app.tap(said.subject);
    assert.ok(none.app.text().includes(w.exam.noneForSubject));
    assert.ok(none.app.text().includes(w.exams.pickTopics));
    await none.app.close();
    // Gone between looking and opening, or since the list was made.
    for (const more of [{ examStart: off }, { startChosenTest: off }]) {
      const { app, names } = await examCentre(lang, more);
      await app.tap(said.subject);
      await app.tap(said.title);
      if (more.startChosenTest) await app.tap(w.exam.open);
      assert.ok(app.text().includes(w.exam.none), app.text());
      assert.ok(!names().includes(w.exam.open));
      await app.tap(w.exam.chooseTopics);
      assert.ok(app.text().includes(w.exams.pickTopics));
      await app.close();
    }
    // Grades 1 to 3.
    const small = await examCentre(
      lang,
      { exams: async () => ({ ...(await base.exams()), canChooseTest: false }) },
      2,
    );
    assert.ok(small.app.text().includes(w.exam.noneForGrade), small.app.text());
    assert.ok(!small.names().includes(said.subject));
    await small.app.close();
  });
}

const without = (key, reply) =>
  Object.fromEntries(Object.entries(reply).filter(([k]) => k !== key));

test("an older server, without practice exams: the Exam Centre is as it was", async () => {
  const base = replies(0);
  const { app, names } = await examCentre(0, {
    examSubject: async () => without("exams", await base.examSubject()),
    exams: async () => ({
      ...(await base.exams()),
      done: [{ testId: "x3", title: "Test 1", subjectName: "Mathematics", day: "2027-03-01" }],
    }),
    ...finished(0),
    testResult: async (id) => without("exam", await finished(0).testResult(id)),
    test: async (id) => without("exam", await finished(0).test(id)),
  });
  await app.tap("Mathematics");
  assert.ok(app.text().includes(WORDS[0].exams.pickTopics));
  assert.ok(!app.text().includes(WORDS[0].exam.heading));
  await app.tap("Back");
  await app.tap("Test 1");
  // An ordinary test keeps its own words.
  assert.ok(app.text().includes(WORDS[0].test.onPaper) && !app.text().includes("Mathematics"));
  assert.ok(names().includes(WORDS[0].test.again) && !names().includes(WORDS[0].exam.another));
  await app.close();
});

test("a lost connection while opening a practice exam can be tried again", async () => {
  let broken = true;
  const base = replies(0);
  const { app } = await examCentre(0, {
    startChosenTest: async () => {
      if (broken) throw Error("network_error");
      return base.startChosenTest();
    },
  });
  await app.tap("Mathematics");
  await app.tap("End-of-year practice exam");
  await app.tap(WORDS[0].exam.open);
  assert.match(app.text(), /We can't open this now/);
  broken = false;
  await app.tap("Try again");
  await app.tap(WORDS[0].exam.open);
  assert.ok(app.text().includes("12 + 13"));
  await app.close();
});

test("a tap question says its part and its marks", async () => {
  const base = replies(0);
  const { app } = await examCentre(0, {
    test: async (id) => ({
      ...(await base.test(id)),
      current: { type: "multiple_choice", prompt: "2 + 2", choices: ["4", "5"], visual: null, visualText: null, tap: null, written: null },
    }),
  });
  await app.tap("Mathematics");
  await app.tap("End-of-year practice exam");
  await app.tap(WORDS[0].exam.open);
  assert.ok(app.text().includes("Part A · 2 marks"), app.text());
  await app.close();
});

test("two taps on Open, one after the other, open one practice exam", async () => {
  const { app, calls } = await examCentre(0);
  await app.tap("Mathematics");
  await app.tap("End-of-year practice exam");
  const open = app.buttons().find((b) => app.nameOf(b) === WORDS[0].exam.open);
  open.props.onPress();
  open.props.onPress();
  await app.settle();
  assert.equal(calls.filter((c) => c[0] === "startChosenTest").length, 1);
  assert.ok(app.text().includes("12 + 13"));
  await app.close();
});

test("a reply that comes after the child went Home changes nothing", async () => {
  const base = replies(0);
  for (const late of ["examStart", "startChosenTest"]) {
    let arrive;
    const { app, calls } = await examCentre(0, {
      [late]: () => new Promise((resolve) => (arrive = resolve)),
    });
    await app.tap("Mathematics");
    await app.tap("End-of-year practice exam");
    if (late === "startChosenTest") await app.tap(WORDS[0].exam.open);
    await app.tap("Home");
    await app.layout();
    await app.tap("Exam Centre");
    const before = app.text();
    arrive(await base[late]());
    await app.settle();
    assert.equal(app.text(), before, late);
    assert.ok(!calls.some((c) => c[0] === "test"), late);
    await app.close();
  }
});

test("opening took too long: opening again gives the same paper", async () => {
  // The server made it the first time; it answers again with the same untouched paper
  // (src/lib/mobile-calendar.db.test.ts, "opens it, carries on...").
  let asked = 0;
  const { app, calls } = await examCentre(0, {
    startChosenTest: async () => {
      if (++asked === 1) throw Error("timeout");
      return { version: 1, testId: "x1" };
    },
  });
  await app.tap("Mathematics");
  await app.tap("End-of-year practice exam");
  await app.tap(WORDS[0].exam.open);
  assert.match(app.text(), /We can't open this now/);
  await app.tap("Try again");
  assert.ok(app.text().includes("End-of-year practice exam"));
  await app.tap(WORDS[0].exam.open);
  const starts = calls.filter((c) => c[0] === "startChosenTest");
  assert.equal(starts.length, 2);
  assert.deepEqual(starts[0], starts[1]);
  assert.deepEqual(calls.at(-1), ["test", "x1"]);
  await app.close();
});

test("the button check fails for a button with no height, or a small one", () => {
  const page = (style) => {
    const button = { props: { style } };
    return { buttons: () => [button], all: () => [button], nameOf: () => "Open" };
  };
  assert.throws(() => bigButtons(page({})), /Open/);
  assert.throws(() => bigButtons(page({ minHeight: 40 })), /Open/);
  bigButtons(page([{ padding: 2 }, { minHeight: 48 }]));
});

test("a late 'session ended' of the child before never signs out the next child", async () => {
  const kids = [
    { id: "c1", nickname: "Neo", gradeNumber: 6, avatarKey: "lion", language: "en" },
    { id: "c2", nickname: "Zanele", gradeNumber: 6, avatarKey: "owl", language: "en" },
  ];
  const token = { c1: "a".repeat(43), c2: "b".repeat(43) };
  const base = replies(0);
  let endSession;
  let logins = 0;
  const reply = (status, url, body) => ({ ok: status === 200, status, url, json: async () => body });
  const ended = (url) => reply(401, url, { error: "unauthorized" });
  let secondEnded = false;
  const fetcher = async (url, opts) => {
    const path = new URL(url).pathname.replace("/api/mobile/v1", "");
    const isSecond = (opts.headers?.Authorization ?? opts.headers?.authorization)?.endsWith(token.c2);
    if (path === "/session/login") {
      logins++;
      const { childId } = JSON.parse(opts.body);
      return reply(200, url, { sessionToken: token[childId], expiresAt: "2027-03-03T12:00:00.000Z" });
    }
    // The first child's subject page hangs until the test lets it end.
    if (path === "/exams/MATH" && !isSecond)
      return new Promise((resolve) => (endSession = () => resolve(ended(url))));
    if (isSecond && secondEnded && path === "/exams/MATH") return ended(url);
    const body = {
      "/device/link": { deviceToken: "d".repeat(43) },
      "/device/children": { children: kids },
      "/session/logout": { ok: true },
      "/profile": { version: 1, profile: kids[isSecond ? 1 : 0] },
      "/welcome": { version: 1, needed: false },
      "/next": { version: 1, next: null, skillName: null, showsDraft: false },
      "/exams": await base.exams(),
    }[path];
    return body ? reply(200, url, body) : reply(404, url, { error: "not_available" });
  };
  const app = await render(h(MobileAccess, { base: "https://test.invalid", fetcher }));
  await app.type("Linking code", "AAAA-BBBB");
  await app.tap("Connect");
  const signIn = async (name) => {
    await app.tap(name);
    await app.type("PIN", "1234");
    await app.tap("Sign in");
    await app.layout();
  };
  await signIn("Neo");
  await app.tap("Exam Centre");
  await app.tap("Mathematics");
  assert.ok(endSession, "the first child's page was asked for");
  await app.tap("Sign out");
  await signIn("Zanele");
  assert.match(app.text(), /Hi, Zanele!/);

  endSession();
  await app.settle();
  assert.match(app.text(), /Hi, Zanele!/);
  assert.equal(logins, 2);

  // Her own session ending still signs her out.
  secondEnded = true;
  await app.tap("Exam Centre");
  await app.tap("Mathematics");
  assert.match(app.text(), /Who is learning\?/);
  await app.close();
});

// #105: Grades 1 to 3 have no marked test, but a coming test always has something to do.
for (const lang of [0, 1]) {
  const w = WORDS[lang];
  const code = ["en", "af"][lang];
  const coming = (more) => ({
    exams: async () => ({
      ...(await replies(lang).exams()),
      canChooseTest: false,
      coming: [
        { eventId: "e1", title: "Quiz", day: "2027-03-05", subjectName: null, canPractise: false, ...more },
      ],
    }),
  });

  test(`a young child's coming test offers the short check (${code})`, async () => {
    const { app, calls, names, bigEnough } = await examCentre(
      lang,
      { ...coming({ check: { offered: true, continueTestId: null }, toLearn: false }), startTest: off },
      2,
    );
    assert.ok(names().includes(w.test.checkStart) && !names().includes(w.exams.toSubject));
    assert.ok(!names().includes(w.test.start));
    bigEnough();
    await app.tap(w.test.checkStart);
    assert.ok(calls.some((c) => c[0] === "startTest" && c[1] === "e1" && c[2] === "check"));
    await app.close();
  });

  test(`with no check now it leads to the child's next step (${code})`, async () => {
    const { app, calls, names, bigEnough } = await examCentre(
      lang,
      coming({ check: null, toLearn: true }),
      2,
    );
    assert.ok(names().includes(w.exams.toSubject) && !names().includes(w.test.checkStart));
    bigEnough();
    const before = calls.filter((c) => c[0] === "next").length;
    await app.tap(w.exams.toSubject);
    assert.ok(calls.filter((c) => c[0] === "next").length > before, "the tutor is asked");
    await app.close();
  });

  test(`with nothing to offer next, it opens the subjects, never the same card again (${code})`, async () => {
    const { app, calls, names } = await examCentre(
      lang,
      {
        ...coming({ check: null, toLearn: true }),
        // The server's own reply with the daily mission off.
        next: async () => ({
          version: 1,
          next: { kind: "none" },
          board: { title: "T", line: "L", action: "Choose" },
          skillName: null,
          showsDraft: false,
        }),
        subjects: async () => ({
          version: 1,
          subjects: [{ code: "MATH", name: SAID[lang].subject }],
          showsDraft: true,
        }),
      },
      2,
    );
    await app.tap(w.exams.toSubject);
    await app.tap("Choose");
    assert.ok(calls.some((c) => c[0] === "subjects"), "the subjects are asked for");
    await app.layout(); // the grid of subjects needs a width
    assert.ok(!names().includes(w.exams.toSubject), names().join(" | "));
    assert.ok(names().some((n) => n?.includes(SAID[lang].subject)), names().join(" | "));
    await app.tap(SAID[lang].back);
    assert.ok(names().includes(w.exams.toSubject));
    await app.close();
  });

  // #95: a question taken out while the check was open.
  test(`an answer says which screen it was given on; an older one shows the test again (${code})`, async () => {
    let screen = 1;
    let refused = true;
    const { app, calls } = await examCentre(lang, {
      ...coming({ check: { offered: true, continueTestId: "x1" }, toLearn: false }),
      test: async (id) => ({
        version: 1,
        id,
        subjectCode: "MATH",
        title: null,
        index: 0,
        total: 2,
        completed: false,
        kind: "check",
        showsDraft: true,
        onPaper: [],
        screen,
        current: { type: "multiple_choice", prompt: "Pick", choices: ["4", "9"], visual: null },
      }),
      answerTest: async () => {
        if (refused) {
          refused = false;
          screen = 2;
          throw Error("not_found");
        }
        return { version: 1, finished: false, replayed: false };
      },
    });
    await app.tap(w.test.checkContinue);
    for (const at of [1, 2]) {
      await app.tap("9");
      if (app.buttons().some((b) => app.nameOf(b) === w.test.next)) await app.tap(w.test.next);
      const sent = calls.filter((c) => c[0] === "answerTest").at(-1);
      assert.deepEqual(sent, ["answerTest", "x1", { index: 0, answer: "1", screen: at }]);
      assert.ok(app.text().includes("Pick"), app.text());
    }
    await app.close();
  });
}
