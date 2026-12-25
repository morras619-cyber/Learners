// LE4.02 on the phone, really opened from the child's home: the Exam Centre, a subject, the start
// page of a practice exam, the test and its result. The real signed-in app (LiveLearner.js) runs
// with made-up replies in the shape of the server's (src/lib/mobile-calendar.db.test.ts).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { React, loadScreen, render, flatten } = require("./fixtures/renderNative.cjs");
const { centres } = require("../model.cjs");
const { WORDS } = require("../planWords.cjs");
const h = React.createElement;
const { default: LiveLearner } = loadScreen("LiveLearner.js");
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
      "This is only practice. It does not tell you what will be in your school's exam.",
      "Your school's exam can be different. Ask your teacher what it is about.",
    ],
    draft: /Prototype - content not yet teacher-reviewed/,
    back: "Back",
  },
  {
    subject: "Wiskunde",
    title: "Jaareinde-oefeneksamen",
    covers: "Vrae uit die hele jaar se werk",
    carryOn: "Gaan aan: 1 van 2 beantwoord",
    lines: [
      "Nie elke onderwerp is in hierdie vraestel nie.",
      "Ons het nog geen vrae vir: Deel C.",
      "Dit is net oefening. Dit sê nie vir jou wat in jou skool se eksamen gaan wees nie.",
      "Jou skool se eksamen kan anders wees. Vra jou onderwyser waaroor dit gaan.",
    ],
    draft: /Prototipe – inhoud nog nie/,
    back: "Terug",
  },
];
const off = async () => {
  throw Error("not_available");
};
const never = () => new Promise(() => {});

function replies(lang) {
  const { subject, title, covers, lines } = SAID[lang];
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
    onPaper: [],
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
      { value: { api, token: "child", buddy, onExpired } },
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
  /** Every button of these pages is at least 48 high and grows with the child's text size. */
  const bigEnough = () => {
    for (const b of app.buttons().filter((x) => typeof x.props.style !== "function")) {
      const style = flatten(b.props.style);
      if (style.minHeight === undefined) continue; // the app's own frame (childScreens.test.cjs)
      assert.ok(style.minHeight >= 48 && style.height === undefined, app.nameOf(b));
    }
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
    ])
      assert.ok(text.includes(line), `${line}\nin:\n${text}`);
    assert.match(text, said.draft);
    assert.ok(names().includes(w.exam.notNow) && names().includes(said.back));
    bigEnough();
    assert.ok(!calls.some((c) => c[0] === "startChosenTest"), "looking starts nothing");

    await app.tap(w.exam.open);
    assert.deepEqual(calls.at(-2), ["startChosenTest", { subjectCode: "MATH", examTerm: 4 }]);
    assert.deepEqual(calls.at(-1), ["test", "x1"]);
    assert.ok(headers().includes(said.title), "the test goes by its own name");
    assert.ok(app.text().includes(`Part A · ${w.test.worth(2)}`));

    // Leaving it: the Exam Centre's front page, asked for again.
    await app.tap(said.back);
    assert.ok(app.text().includes(w.exams.choose), app.text());
    assert.equal(calls.at(-1)[0], "exams");
    await app.close();
  });

  test(`"Not now" goes back to the subject and starts nothing (${code})`, async () => {
    const { app, calls } = await examCentre(lang);
    await app.tap(said.subject);
    await app.tap(said.title);
    await app.tap(w.exam.notNow);
    assert.ok(app.text().includes(w.exams.pickTopics), app.text());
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
    await app.tap(`${said.subject} · ${said.title}`);
    assert.ok(headers().includes(said.title), headers().join(" | "));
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
