// LE8.01, LE8.25, LE8.33: the parent area on the phone. The screens are the website's dashboard
// for a phone and a tablet, in two languages. No store build contains them. The
// sign-in that opens them in a preview build has its own tests: parentSignIn.test.cjs.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const v = require("../parentView.cjs");
const { WORDS } = require("../parentWords.cjs");
const { sampleParent, SAMPLE_CHILDREN } = require("../parentSample.cjs");
const { React, loadScreen, render, window, flatten } = require("./fixtures/renderNative.cjs");

const dir = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(dir, f), "utf8");
const FILES = [
  "ParentArea.js",
  "ParentAreaPreview.js",
  "ParentParts.js",
  "ParentScreens.js",
  "parentSample.cjs",
  "parentView.cjs",
  "parentWords.cjs",
];
/** The sign-in (#83, parentSignIn.test.cjs): the one other file that opens the parent area. */
const SIGN_IN = ["ParentSignIn.js", "parentApi.cjs", "parentSignInWords.cjs"];
const [neo, lwazi, zanele] = SAMPLE_CHILDREN;
/** Parent wording rules, in both languages (as the website's parent-progress.db.test.ts). */
const FORBIDDEN =
  /%|per ?cent|persent|master|bemeester|proven|diagnos|struggl|sukkel|weak|swak|fail|behind|lazy|because of (the|our) (lesson|teaching)|thanks to|danksy/i;
const { default: ParentArea } = loadScreen("ParentArea.js");
const open = (props = {}) =>
  render(
    React.createElement(ParentArea, {
      source: sampleParent(),
      onClose() {},
      sample: true,
      ...props,
    }),
  );

// ─── No way in ───

test("only the preview app opens the parent area", () => {
  // App.js opens the preview launcher only with the preview tools on; only the launcher opens this.
  assert.match(
    read("App.js"),
    /EXPO_PUBLIC_PREVIEW_TOOLS === "1"\s*\? require\("\.\/DiaryPreviewLauncher"\)\.default\s*: MobileAccess/,
  );
  const launcher = read("DiaryPreviewLauncher.js");
  assert.match(launcher, /import ParentAreaPreview from "\.\/ParentAreaPreview";/);
  const others = fs
    .readdirSync(dir)
    .filter((f) => /\.(js|cjs)$/.test(f) && !FILES.includes(f) && !SIGN_IN.includes(f) && f !== "DiaryPreviewLauncher.js");
  for (const f of others)
    assert.doesNotMatch(
      read(f),
      /["']\.\/[Pp]arent(Area|AreaPreview|Parts|Screens|Sample|View|Words)/,
      f,
    );
  assert.doesNotMatch(launcher, /["']\.\/(ParentArea|parent\w+)(\.\w+)?["']/);
});

test("nothing a store build starts from reaches the parent area", () => {
  const seen = new Set();
  const walk = (f) => {
    if (seen.has(f)) return;
    seen.add(f);
    if (!/\.(js|cjs)$/.test(f)) return;
    for (const m of read(f).matchAll(/(?:from|import|require\()\s*["']\.\/([^"']+)["']/g)) {
      const next = [m[1], `${m[1]}.js`, `${m[1]}.cjs`].find((n) => {
        const p = path.join(dir, n);
        return fs.existsSync(p) && fs.statSync(p).isFile();
      });
      if (next && path.dirname(next) === ".") walk(next);
    }
  };
  walk("StoreApp.js");
  assert.ok(seen.has("LiveLearner.js"), "the walk finds the live app");
  for (const f of [...FILES, ...SIGN_IN]) assert.ok(!seen.has(f), f);
  // The scan of the finished store bundle refuses them too.
  const { DEV_ONLY } = require("../../scripts/review/store-bundle-scan.cjs");
  for (const f of [...FILES, ...SIGN_IN]) assert.ok(DEV_ONLY.includes(f), f);
});

test("the parent area holds no sign-in, no token, no storage and no address", () => {
  for (const f of FILES)
    assert.doesNotMatch(
      read(f).replace(/\/\*[^]*?\*\/|\/\/.*/g, ""),
      /fetch\(|SecureStore|AsyncStorage|mobileApi|liveConnection|TextInput|password|[Tt]oken|https?:|console\./,
      f,
    );
});

// ─── The replies ───

test("every sample reply passes the same check as a server reply; a broken one never shows", async () => {
  const source = sampleParent();
  for (const language of ["en", "af"]) {
    const get = async (name, p = {}) => v.CHECKS[name](await source.load(name, { ...p, language }));
    assert.equal((await get("home")).children.length, 3);
    for (const childId of SAMPLE_CHILDREN) {
      for (const period of v.PERIODS) await get("progress", { childId, period });
      for (const name of ["week", "month", "lessons", "tests"]) await get(name, { childId });
    }
    for (const { id } of (await get("tests", { childId: neo })).tests)
      await get("test", { childId: neo, testId: id });
    await get("ready", { eventId: "ev2" });
    await get("calendar", { weeks: "12" });
  }
  const good = await source.load("progress", { childId: neo, language: "en" });
  for (const wrong of [
    null,
    { ...good, version: 2 },
    { ...good, youCan: { kind: "asked" } },
    { ...good, next: { kind: "offer" } },
    { ...good, answers: { own: { right: 3, of: 2 }, helped: { right: 0, of: 0 } } },
    { ...good, tests: [{ ...good.tests[0], marks: 99 }] },
    { ...good, tests: [{ ...good.tests[0], metBefore: undefined }] },
    { ...good, alsoAsked: undefined },
    { ...good, alsoAsked: [{ kind: "chat" }] },
    { ...good, aloneBefore: undefined },
    { ...good, improved: [{ ...good.improved[0], aloneOn: "last week" }] },
    { ...good, lessons: [{ ...good.lessons[0], mixed: undefined }] },
    { ...good, subjects: [{ ...good.subjects[0], items: [{ id: "x", group: "mastered" }] }] },
  ])
    assert.throws(() => v.CHECKS.progress(wrong), /invalid_response/);
});

test("a subject and a period really change the figures", async () => {
  const get = (p) => sampleParent().load("progress", { childId: neo, language: "en", ...p });
  const all = await get({});
  const maths = await get({ subject: "MATH" });
  const week = await get({ subject: "MATH", period: "week" });
  assert.ok(
    all.answers.own.of > maths.answers.own.of && maths.answers.own.of > week.answers.own.of,
  );
  assert.deepEqual([...new Set(maths.tests.map((t) => t.subject))], ["MATH"]);
  assert.deepEqual(
    week.tests.map((t) => t.day),
    ["2027-03-01"],
  );
});

// ─── The pictures ───

const result = (id, subject, day, marks, waiting = 0, metBefore = 0) => ({
  id,
  subject,
  subjectName: subject,
  day,
  marks,
  of: 20,
  waiting,
  metBefore,
});
test("practice tests: the subject tested last, in order, no average; an unchecked one is only counted", () => {
  const r = v.testResults([
    result("a", "MATH", "2027-01-05", 9, 0, 1),
    result("b", "ENG", "2027-01-06", 12, 0, 5),
    result("c", "MATH", "2027-01-07", 7, 0, 1),
    result("d", "MATH", "2027-01-08", 3, 2),
  ]);
  assert.deepEqual(
    r.shown.map((x) => x.id),
    ["a", "c"],
  );
  assert.deepEqual([r.met, r.waiting, r.others, r.hidden], [2, 1, ["ENG"], true]);
  assert.equal(
    v.testNotes(r, WORDS[0]),
    "The tests differ, so these marks cannot be compared. 2 questions in these tests were not new to your child. 1 test has written answers for you to check. Also tested: ENG.",
  );
  const marked = v.testResults([{ ...result("a", "MATH", "2027-01-05", 9), byParent: 2 }]);
  assert.deepEqual(
    WORDS.map((w) => v.testNotes(marked, w)),
    ["A parent marked some of these answers.", "'n Ouer het sommige van hierdie antwoorde self nagesien."],
  );
  const many = v.testResults(
    Array.from({ length: 7 }, (_, i) => result(`x${i}`, "MATH", `2027-01-1${i}`, i)),
  );
  assert.deepEqual([many.shown.length, many.hidden], [5, true]);
  const one = v.testResults([result("a", "MATH", "2027-01-05", 9)]);
  assert.equal(v.testNotes(one, WORDS[0]), "", "one test is not said to differ from another");
  const none = v.testResults([result("a", "MATH", "2027-01-05", 3, 2)]);
  assert.deepEqual([none.shown, none.waiting], [[], 1]);
});

test("each topic is counted once; thin evidence has no names and is no problem", () => {
  const x = (id, group) => ({ id, title: id, group });
  const st = v.statusNow([
    {
      code: "A",
      name: "A",
      items: [x("1", "alone"), x("2", "alone"), x("3", "alone"), x("4", "alone")],
    },
    { code: "B", name: "B", items: [x("5", "unknown")] },
    { code: "C", name: "C", items: [] },
  ]);
  assert.equal(st.total, 5);
  assert.equal(st.skills, false);
  assert.equal(st.bars.length, 2);
  assert.deepEqual(st.groups, [
    { group: "alone", count: 4, names: ["1", "2", "3"], more: 1 },
    { group: "unknown", count: 1, names: [], more: 0 },
  ]);
  // Named above with that status already: only counted here.
  const twice = v.statusNow([{ code: "A", name: "A", items: [x("1", "alone"), x("2", "needs")] }], ["1"]);
  assert.deepEqual(
    twice.groups.map((g) => [g.group, g.count, g.names]),
    [
      ["alone", 1, []],
      ["needs", 1, ["2"]],
    ],
  );
});

test("a skill's steps each have their own day; one without a day in the history stays empty", () => {
  const seen = (level, aloneOn) =>
    v.stepsOf({ day: "2027-03-02", level, aloneOn }).map((s) => [s.seen, s.day]);
  assert.deepEqual(seen("can_do_alone", "2027-03-02"), [
    [false, null],
    [true, "2027-03-02"],
    [false, null],
  ]);
  assert.deepEqual(seen("remembers_it", "2027-02-20"), [
    [false, null],
    [true, "2027-02-20"],
    [true, "2027-03-02"],
  ]);
  assert.deepEqual(seen("remembers_it", null)[1], [true, null]);
  const say = (level, aloneOn) =>
    v.stepsText({ title: "Fractions", day: "2027-03-02", level, aloneOn }, "Neo", WORDS[0], 0);
  assert.equal(
    say("remembers_it", "2027-02-20"),
    "Fractions: Neo has now shown this alone (20 Feb). Fractions: Neo still remembered it at a later check (2 Mar).",
  );
  assert.equal(say("can_do_alone", "2027-03-02"), "Fractions: Neo has now shown this alone (2 Mar).");
});

/** A dashboard reply with only what "What we have seen" reads. */
const progress = (o = {}, items = []) => ({
  child: { id: "c", nickname: "Neo" },
  filter: { subject: null, period: "all" },
  practised: items.length > 0,
  aloneBefore: false,
  choices: [],
  improved: [],
  tests: [],
  journeys: [],
  moreJourneys: false,
  answers: { own: { right: 0, of: 0 }, helped: { right: 0, of: 0 } },
  subjects: items.length ? [{ code: "MATH", name: "Maths", items }] : [],
  ...o,
});
const skill = (o = {}) => ({
  id: "k",
  title: "Fractions",
  group: "learning",
  steps: true,
  slippedSince: null,
  notYetLater: null,
  ...o,
});
const answers = { own: { right: 3, of: 5 }, helped: { right: 0, of: 0 } };

test("what we have seen: a child not followed step by step sees the answers, never 'too early'", () => {
  const x = v.seen(progress({ answers }, [skill({ steps: false })]), WORDS[0], 0);
  assert.deepEqual([x.answers, x.empty, x.about], [true, null, WORDS[0].overview.noSteps]);
  // Not of a child taught in steps: "only in Grade 6 fractions" would not be true.
  for (const o of [{ journeys: [{}] }, { moreJourneys: true }]) {
    const taught = v.seen(progress({ answers, ...o }, [skill({ steps: false })]), WORDS[0], 0);
    assert.deepEqual([taught.answers, taught.about], [true, null]);
  }
  const nothing = v.seen(progress(), WORDS[0], 0);
  assert.deepEqual([nothing.answers, nothing.about, nothing.overTime], [false, null, false]);
  assert.equal(nothing.empty[0], "Nothing to show here yet");
});

test("'no skill shown alone yet' only when that is true of everything so far", () => {
  const o = WORDS[0].overview;
  const empty = (more, item = skill()) => v.seen(progress({ answers, ...more }, [item]), WORDS[0], 0).empty;
  assert.deepEqual(empty({}), [o.noneAlone, o.noneAloneNote]);
  assert.deepEqual(empty({ aloneBefore: true }), [o.noneNew, o.noneNewNote]);
  const week = { subject: null, period: "week" };
  assert.deepEqual(empty({ aloneBefore: true, filter: week }), [o.noneNew, o.noneNewPeriod]);
  assert.deepEqual(empty({ filter: week }), [o.noneAlone, o.noneAloneNote]);
});

test("a skill that went back and a poor later check are always said", () => {
  const items = Array.from({ length: 5 }, (_, i) =>
    skill({ id: `k${i}`, title: `Skill ${i}`, slippedSince: "2027-02-19" }),
  );
  items.push(skill({ notYetLater: "2027-03-01" }));
  const x = v.seen(progress({ answers }, items), WORDS[0], 0);
  assert.equal(x.again.length, 6);
  assert.equal(x.again[0], "Skill 0: shown alone on 19 Feb, but not in the latest answers.");
  assert.equal(x.again[5], "Fractions: not all right yet at a later check (1 Mar).");
  assert.equal(x.empty, null);
  assert.doesNotMatch(Object.values(v.SIGN).join(""), /[↗↑]/);
});

test("nothing to show: nothing done, only tests done, or nothing in this choice", () => {
  const w = WORDS[0];
  const choices = [{ code: "MATH", name: "Maths" }];
  assert.equal(v.nothingText(progress(), w), w.progress.nothingYet("Neo"));
  assert.equal(v.nothingText(progress({ choices }), w), w.progress.noItems);
  assert.equal(v.nothingText(progress({ choices, practised: true }), w), w.filter.nothing("Neo"));
});

test("answers alone and with help share one scale", () => {
  const [own, helped] = v.answerBars({ own: { right: 3, of: 10 }, helped: { right: 5, of: 5 } });
  assert.deepEqual([own.full, own.empty, own.rest], [0.3, 0.7, 0]);
  assert.deepEqual([helped.full, helped.empty, helped.rest], [0.5, 0, 0.5]);
  assert.equal(v.answerBars({ own: { right: 0, of: 0 }, helped: { right: 0, of: 0 } })[0].full, 0);
});

test("days in words in both languages", () => {
  assert.equal(v.shortDay("2027-03-04", 0), "4 Mar");
  assert.equal(v.shortDay("2027-05-04", 1), "4 Mei");
  assert.equal(v.recentDay("2027-03-03", "2027-03-03", WORDS[0], 0), "Today");
  assert.equal(v.recentDay("2027-03-02", "2027-03-03", WORDS[1], 1), "Gister");
  assert.equal(v.comingDay("2027-03-06", "2027-03-03", WORDS[1]), "Oor 3 dae");
});

test("the parent is asked to act only for a real reason", () => {
  assert.deepEqual(
    ["asked", "check_answers", "try_together", "chat", "nothing"].map((kind) =>
      v.asksParent({ kind }),
    ),
    [true, true, false, false, false],
  );
  assert.equal(v.youLink({ kind: "chat" }, "c", WORDS[0]), null);
  assert.equal(v.youLink({ kind: "asked" }, "c", WORDS[0]).to, "lessons");
  // More than one thing asked: each is said; skills one after the other share one link.
  const all = v.asks(
    {
      child: { id: "c", nickname: "Neo" },
      youCan: { kind: "asked", title: "A", status: "Still hard." },
      alsoAsked: [
        { kind: "asked", title: "B" },
        { kind: "check_answers", count: 2 },
      ],
    },
    WORDS[0],
  );
  assert.deepEqual(
    all.map((x) => [x.status, x.link?.to ?? null]),
    [
      ["Still hard.", null],
      [null, "lessons"],
      [null, "tests"],
    ],
  );
});

test("two columns on a tablet, one on a phone or with large text", () => {
  assert.deepEqual(
    [[390], [844], [1024], [1024, 1.6]].map(([width, font]) => v.parentLayout(width, font).wide),
    [false, true, true, false],
  );
});

// ─── The screens themselves ───

const lookAtEverything = async (app, w) => {
  const pages = [app.text()];
  const go = async (...names) => {
    for (const n of names) await app.tap(n);
    pages.push(app.text());
  };
  const o = w.overview;
  await go(w.progress.open("Neo"));
  await go(o.detail);
  await go(w.own.back, w.progress.week.link);
  await go(w.progress.week.before);
  await go(w.period.month.link);
  await go(w.own.back, w.parent.tests.title);
  await go(WORDS.indexOf(w) ? "15 uit 25" : "15 out of 25");
  await go(w.own.back, w.own.back, w.own.back, w.parent.home.openCalendar);
  await go(w.parent.calendar.show12);
  await go(WORDS.indexOf(w) ? "Breuketoets" : "Fractions test");
  await go(w.own.back, w.own.back, w.progress.open("Lwazi"));
  await go(w.progress.you.askedLink);
  await go(w.own.back, w.own.back, w.progress.open("Zanele"));
  return pages;
};

for (const [lang, w] of WORDS.entries())
  test(`every screen opens, reads calmly and has big named buttons (${lang ? "AF" : "EN"})`, async () => {
    const app = await open();
    if (lang) await app.tap(WORDS[0].own.otherLanguage);
    const check = () => {
      for (const b of app.buttons()) {
        assert.ok(app.nameOf(b).trim().length > 1, "a button without a name");
        assert.equal(b.props.accessibilityRole, "button");
        const style = flatten(
          typeof b.props.style === "function" ? b.props.style({ pressed: false }) : b.props.style,
        );
        assert.ok(
          (style.minHeight ?? (style.padding ? 48 : 0)) >= 48,
          `small button: ${app.nameOf(b)}`,
        );
      }
    };
    const tap = app.tap;
    app.tap = async (name) => {
      await tap(name);
      check();
    };
    check();
    const pages = await lookAtEverything(app, w);
    for (const page of pages) {
      assert.doesNotMatch(page, FORBIDDEN);
      assert.doesNotMatch(page, /undefined|\[object|NaN|null/);
      assert.ok(page.includes(w.own.sample), "always marked as a made-up family");
      assert.ok(!page.includes(w.own.failed), page);
      if (lang)
        assert.doesNotMatch(
          page,
          /\b(the|and|with|this|you|your|questions?|answers?|lessons?|week of|today)\b/i,
        );
    }
    await app.close();
  });

test("the dashboard: a real request first, what comes next, then the pictures, each said once in words", async () => {
  const w = WORDS[0];
  const app = await open();
  await app.tap(w.progress.open("Neo"));
  const page = app.text();
  const order = [
    w.progress.youTitle,
    w.progress.nextTitle,
    "This week",
    w.overview.now,
    w.overview.chart,
    w.overview.tests,
    w.overview.coming,
  ];
  const at = order.map((x) => page.indexOf(x));
  assert.deepEqual(
    at,
    [...at].sort((a, b) => a - b),
  );
  assert.ok(at.every((n) => n >= 0));
  assert.equal(page.split(w.overview.now).length, 2, "the status is shown once");
  assert.ok(page.includes(w.progress.you.check("Neo", 2)));
  assert.ok(page.includes(w.overview.waiting(1)), "the unchecked test is not given a mark");
  assert.ok(!page.includes("12/25"));
  assert.ok(page.includes(w.overview.met(2)));
  assert.ok(page.includes(w.overview.alsoTested("English Home Language")));
  assert.ok(page.includes(w.overview.bySkill) && page.includes(w.overview.stepsFor));
  assert.ok(page.includes("8 of 32 topics practised"));
  assert.ok(page.includes(w.overview.slipped("Taking away fractions", "19 Feb")));
  assert.ok(page.includes(w.overview.againSays("Taking away fractions", "1 Mar")));
  assert.ok(!page.includes(w.overview.allSubjects), "only said while a subject is chosen");
  const names = app.buttons().map(app.nameOf);
  assert.ok(
    names.includes("Mathematics, practice test on 1 Mar: 13 of 20 marks"),
    "a lower result is shown too",
  );
  // A bar and a skill's steps are pictures: each has its words for a screen reader.
  const labels = app.all().flatMap((n) => n.props?.accessibilityLabel ?? []);
  assert.ok(
    labels.some((x) => x.startsWith("Mathematics. 8 of 32 topics practised. Can do alone: 4, Getting there: 2")),
    labels.join("\n"),
  );
  assert.ok(
    labels.includes(
      "Equivalent fractions: Neo has now shown this alone (16 Feb). Equivalent fractions: Neo still remembered it at a later check (26 Feb).",
    ),
  );
  // The names that do not fit are one tap away, with the group said.
  await app.tap(names.find((x) => /^\d more: Can do alone$/.test(x)));
  assert.ok(app.text().includes("Reading comprehension"));
  assert.ok(app.text().includes(w.progress.mixed), "a lesson the numbers do not bear out");
  await app.tap("Taking away fractions. Getting there");
  assert.ok(app.text().includes(w.progress.slipped("19 Feb")));
  assert.ok(app.text().includes(w.progress.notYetLater("1 Mar")));
  await app.close();
});

test("every request is said, with how the teaching stands and one link", async () => {
  const w = WORDS[0];
  const app = await open();
  await app.tap(w.progress.open("Lwazi"));
  const page = app.text();
  for (const x of ["Dividing fractions", "Comparing fractions"])
    assert.ok(page.includes(w.progress.you.asked("Lwazi", x)), x);
  assert.equal(page.split("It is still hard alone.").length, 3);
  assert.equal(page.split(w.progress.you.askedLink).length, 2);
  await app.close();
});

test("the family home: every request, one small bar, and all of it for a screen reader", async () => {
  for (const [lang, w] of WORDS.entries()) {
    const app = await open();
    if (lang) await app.tap(WORDS[0].own.otherLanguage);
    const of = (name) => app.buttons().map(app.nameOf).find((n) => n.startsWith(w.progress.open(name)));
    const [breuke, vergelyk] = lang
      ? ["Breuke deel", "Breuke vergelyk"]
      : ["Dividing fractions", "Comparing fractions"];
    for (const x of [breuke, vergelyk]) {
      const ask = w.progress.you.asked("Lwazi", x);
      assert.ok(app.text().includes(ask), ask);
      assert.ok(of("Lwazi").includes(ask.replace(/\.$/, "")), of("Lwazi"));
    }
    const bars = app.all().filter((n) => n.props?.testID === "child-bar");
    assert.equal(bars.length, 1, "none for a child with nothing counted");
    const alone = `${w.progress.group.alone}: `;
    assert.ok(app.text().includes(alone) && of("Neo").includes(alone));
    assert.ok(of("Neo").includes(w.progress.counted));
    // The locked child: said on the card and in its name, with the grade and the last activity.
    const zanele = of("Zanele");
    assert.ok(app.text().includes(w.own.locked));
    assert.ok(zanele.includes(w.own.locked.replace(/\.$/, "")), zanele);
    assert.ok(zanele.includes(w.parent.grade(3)));
    assert.ok(zanele.includes(`${w.parent.home.lastActive}: ${w.parent.home.notYet}`));
    assert.ok(!of("Neo").includes(w.own.locked.slice(0, 12)));
    assert.doesNotMatch(zanele, /\.\.|undefined|null|false/);
    await app.close();
  }
});

test("the family home: short cards between children, the whole story for an only child", async () => {
  const good = sampleParent();
  const reply = await good.load("home", { language: "en" });
  const neo = reply.children.find((c) => c.nickname === "Neo");
  const named = v.namedLines(neo.learning.story);
  assert.ok(named.length > 0);
  const show = async (children) => {
    const app = await open({ source: { load: async () => ({ ...reply, children }) } });
    const seen = [app.text(), app.buttons().map(app.nameOf).find((n) => n.includes("Neo"))];
    await app.close();
    return seen;
  };
  for (const text of await show([neo])) for (const n of named) assert.ok(text.includes(n.text), text);
  for (const text of await show(reply.children))
    for (const n of named) assert.ok(!text.includes(n.heading), text);
});

test("a coming test names the first topic that is not ready, never a count of ready ones", () => {
  const w = WORDS[0];
  const t = (title, readiness) => ({ title, readiness });
  assert.equal(v.readyLine({ topics: [t("Mass", "needs_work"), t("Time", "ready")] }, w), "Mass: Needs more work");
  assert.equal(v.readyLine({ topics: [t("Time", "ready")] }, w), null);
  assert.equal(v.readyLine({ topics: [] }, w), w.parent.ready.noTopics);
});

test("nothing is announced as next on a skill the teacher is asked about", () => {
  assert.equal(v.showsNext({ next: { kind: "offer", title: "Halves", withTeacher: true } }), false);
  assert.equal(v.showsNext({ next: { kind: "offer", title: "Halves" } }), true);
  assert.equal(v.showsNext({ next: null }), false);
});

test("facts while nothing is known yet: one on a card between children, all of them on the child's page", () => {
  const a = { main: "We don't know yet.", facts: ["Today: 9.", "Stuck: 2.", "Lessons: 1."], more: ["More."] };
  assert.deepEqual(v.shortAnswer(a), ["We don't know yet.", "Today: 9."]);
  assert.deepEqual(v.answerLines(a), [a.main, ...a.facts, "More."]);
  // Without an answer and without facts, the line about what was done; an older server sends no facts.
  assert.deepEqual(v.shortAnswer({ main: null, more: ["So far: 9 questions."] }), ["So far: 9 questions."]);
  assert.deepEqual(v.shortAnswer(null), []);
});

test("the week's bars: alone and with help apart, in words too; an older server sends none", async () => {
  const d = await sampleParent().load("home", {}, 0);
  const { story } = d.children.find((c) => c.nickname === "Neo").learning;
  const bars = v.storyBars(story);
  assert.equal(bars.length, 7);
  for (const b of bars) assert.ok(b.a + b.h <= 1 && b.all === b.alone + b.helped);
  // Four questions are not drawn as a full bar.
  const few = v.storyBars({ bars: [{ alone: 3, helped: 1 }] })[0];
  assert.equal(few.a, 0.3);
  assert.equal(few.h, 0.1);
  const said = v.storyText(story);
  assert.equal(said.length, 1 + bars.filter((b) => b.all > 0).length);
  assert.match(said[1], /\d+ questions?, \d+ alone, \d+ with help or seen before/);
  for (const n of v.namedLines(story)) assert.doesNotMatch(`${n.heading} ${n.text}`, FORBIDDEN);

  const old = structuredClone(d);
  for (const c of old.children) {
    delete c.learning.story;
    delete c.learning.answer;
  }
  assert.ok(v.CHECKS.home(old), "an older server's reply still opens");
  const broken = structuredClone(d);
  broken.children[0].learning.story.bars[0].alone = -1;
  assert.throws(() => v.CHECKS.home(broken), /invalid_response/);
});

test("written answers: the button promises to show which, because marking is on the website", async () => {
  for (const [lang, w] of WORDS.entries()) {
    const app = await open();
    if (lang) await app.tap(WORDS[0].own.otherLanguage);
    await app.tap(w.progress.open("Neo"));
    assert.ok(!app.text().includes(w.progress.you.checkLink));
    await app.tap(["See which answers", "Kyk watter antwoorde dit is"][lang]);
    assert.ok(app.text().includes(w.parent.tests.title));
    await app.close();
  }
});

test("a step not there yet is dashed and dark enough to see, never only another colour", async () => {
  const contrast = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
  };
  const app = await open();
  await app.tap(WORDS[0].progress.open("Neo"));
  const row = app.all().find((n) => n.props?.accessibilityLabel?.startsWith("Adding fractions: "));
  const all = (n) => [n, ...(n.children ?? []).flatMap(all)];
  const dashed = all(row)
    .map((n) => flatten(n.props?.style ?? {}))
    .filter((x) => x.borderStyle === "dashed");
  assert.ok(dashed.length >= 3, "the stop and the line to it");
  for (const x of dashed) assert.ok(contrast(x.borderColor) >= 3, x.borderColor);
  await app.close();
});

test("teaching about a mix-up says so; the made-up family's names what is practised", () => {
  const { heading } = WORDS[0].box.journey;
  assert.equal(heading(1, "Thinks 1/8 is more.", true), "Teaching. The mix-up: Thinks 1/8 is more.");
  assert.equal(heading(1, "dividing", false), "Teaching: dividing");
  assert.equal(
    WORDS[1].box.journey.heading(2, "Die verwarring is om op te tel.", true),
    "Ons werk weer hieraan (keer 2). Die verwarring is om op te tel.",
  );
});

test("choosing a subject, a period and another child changes the page, and back goes back", async () => {
  const w = WORDS[0];
  let closed = 0;
  const app = await open({ onClose: () => closed++ });
  await app.tap(w.progress.open("Neo"));
  await app.tap("Subject: All subjects");
  await app.tap("English Home Language");
  assert.ok(app.text().includes("Verbs") && !app.text().includes("Division"));
  // The next step, a request and the coming tests are about every subject, and say so.
  assert.equal(app.text().split(w.overview.allSubjects).length, 4);
  assert.ok(!app.text().includes(w.overview.bySkill));
  await app.tap("Period: All so far");
  await app.tap("This week");
  assert.ok(!app.text().includes("Reading comprehension"));
  assert.ok(app.text().includes(w.filter.now));
  await app.tap("Child: 🦁 Neo");
  await app.tap("🐰 Zanele");
  assert.ok(app.text().includes(w.progress.nothingYet("Zanele")));
  assert.ok(!app.text().includes(w.overview.noChange), "nothing yet is said once");
  assert.ok(app.text().includes(w.progress.you.nothing));
  await app.androidBack();
  assert.ok(app.text().includes(w.parent.home.children));
  await app.androidBack();
  assert.equal(closed, 1);
  await app.close();
});

test("a page that cannot be opened says so calmly and can be tried again", async () => {
  const good = sampleParent();
  let broken = true;
  const app = await open({
    source: { load: async (...a) => (broken ? { version: 1, children: "?" } : good.load(...a)) },
  });
  assert.ok(app.text().includes(WORDS[0].own.failed));
  broken = false;
  await app.tap(WORDS[0].own.retry);
  assert.ok(app.text().includes("Neo"));
  await app.close();
});

test("on a tablet the dashboard's cards stand side by side", async () => {
  const rows = async (width) => {
    window.width = width;
    const app = await open();
    await app.tap(WORDS[0].progress.open("Neo"));
    const n = app
      .all()
      .filter(
        (x) =>
          x.type === "View" &&
          flatten(x.props.style ?? {}).alignItems === "flex-start" &&
          flatten(x.props.style).gap === 14,
      ).length;
    await app.close();
    window.width = 390;
    return n;
  };
  assert.equal(await rows(390), 0);
  assert.equal(await rows(1024), 2);
});

test("the two languages have the same words, part by part", () => {
  const keys = (x, at = "") =>
    x && typeof x === "object" && !Array.isArray(x)
      ? Object.keys(x).flatMap((k) => keys(x[k], `${at}.${k}`))
      : [at];
  assert.deepEqual(keys(WORDS[0]).sort(), keys(WORDS[1]).sort());
  assert.ok(lwazi && zanele);
});

test("under the bars at most two lines; the rest and the dated change stand behind a fold", async () => {
  const source = sampleParent();
  const kinds = { shown: ["Straight after a lesson: 14 of 16 right."], folded: ["School results: none."] };
  const changed = { title: "Why some numbers are lower now", text: "Since 27 December 2026." };
  const load = async (name, p) => {
    const d = await source.load(name, p);
    if (name === "progress") d.answers = { ...d.answers, own: { right: 0, of: 4 }, kinds };
    return { ...d, changed };
  };
  const args = { childId: neo.id ?? neo, language: "en" };
  const d = v.CHECKS.progress(await load("progress", args));
  const home = await open({ source: { load } });
  assert.ok(home.text().includes(changed.title));
  assert.ok(!home.text().includes(changed.text), "folded");
  const w = WORDS[0];
  await home.tap(w.progress.open("Neo"));
  await home.tap(w.overview.detail);
  assert.ok(home.text().includes(kinds.shown[0]), home.text());
  assert.ok(!home.text().includes(kinds.folded[0]), "folded");
  await home.tap(w.progress.how);
  assert.ok(home.text().includes(kinds.folded[0]));
  await home.close();
  // An older server sends neither; words of the wrong shape are refused.
  const older = { ...d.answers };
  delete older.kinds;
  assert.ok(v.CHECKS.progress({ ...d, answers: older, changed: undefined }));
  for (const wrong of [
    { ...d, answers: { ...d.answers, kinds: ["a line"] } },
    { ...d, changed: { title: "Why" } },
  ])
    assert.throws(() => v.CHECKS.progress(wrong), /invalid_response/);
});

test("a topic is told by its parts in the server's words; an older server's reply still opens", async () => {
  const source = sampleParent();
  const says = {
    label: "1 part needs more teaching",
    means: null,
    lines: [
      { title: "Doing well", text: "Adding." },
      { title: "Needs attention", text: "Story sums." },
    ],
    moreTitle: "See the evidence",
    more: ["Story sums, so far: 0 of 2 right alone."],
  };
  const load = async (name, p) => {
    const d = await source.load(name, p);
    if (name === "progress") Object.assign(d.subjects[0].items[0], { title: "The topic", says });
    return d;
  };
  const w = WORDS[0];
  const app = await open({ source: { load } });
  await app.tap(w.progress.open("Neo"));
  await app.tap(w.overview.detail);
  const row = app.all().find((n) => n.props?.accessibilityLabel?.startsWith("The topic. "));
  assert.match(row.props.accessibilityLabel, /1 part needs more teaching/);
  await app.tap(row.props.accessibilityLabel);
  for (const l of says.lines) assert.ok(app.text().includes(l.title) && app.text().includes(l.text));
  assert.ok(!app.text().includes(says.more[0]), "folded");
  await app.tap(says.moreTitle);
  assert.ok(app.text().includes(says.more[0]));
  await app.close();

  const d = await load("progress", { childId: neo.id ?? neo, language: "en" });
  assert.ok(v.CHECKS.progress(d));
  d.subjects[0].items[0].says = { ...says, lines: ["Adding."] };
  assert.throws(() => v.CHECKS.progress(d), /invalid_response/);
});
