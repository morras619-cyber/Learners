// LE8.01, LE8.25, LE8.33: the parent area on the phone. The screens are the website's dashboard
// for a phone and a tablet, in two languages; there is no way in for a real parent yet (D2), so
// they open only in a preview build, with a made-up family.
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

test("only the preview app opens the parent area, and only with the made-up family", () => {
  // App.js opens the preview launcher only with the preview tools on; only the launcher opens this.
  assert.match(
    read("App.js"),
    /EXPO_PUBLIC_PREVIEW_TOOLS === "1"\s*\? require\("\.\/DiaryPreviewLauncher"\)\.default\s*: MobileAccess/,
  );
  const launcher = read("DiaryPreviewLauncher.js");
  assert.match(launcher, /import ParentAreaPreview from "\.\/ParentAreaPreview";/);
  const others = fs
    .readdirSync(dir)
    .filter((f) => /\.(js|cjs)$/.test(f) && !FILES.includes(f) && f !== "DiaryPreviewLauncher.js");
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
  for (const f of FILES) assert.ok(!seen.has(f), f);
  // The scan of the finished store bundle refuses them too.
  const { DEV_ONLY } = require("../../scripts/review/store-bundle-scan.cjs");
  for (const f of FILES) assert.ok(DEV_ONLY.includes(f), f);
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

test("practice tests stand apart: own marks, no average, no line; an unchecked one is only counted", () => {
  const t = (id, subject, day, marks, waiting = 0) => ({
    id,
    subject,
    subjectName: subject,
    day,
    marks,
    of: 20,
    waiting,
  });
  const c = v.testColumns([
    t("a", "MATH", "2027-01-05", 9),
    t("b", "ENG", "2027-01-06", 12),
    t("c", "MATH", "2027-01-07", 7),
    t("d", "MATH", "2027-01-08", 3, 2),
  ]);
  assert.deepEqual(
    c.subjects.map((s) => s.tests.map((x) => x.id)),
    [["a", "c"], ["b"]],
  );
  assert.deepEqual([c.several, c.waiting, c.hidden], [true, 1, false]);
  const many = Array.from({ length: 7 }, (_, i) => t(`x${i}`, "MATH", `2027-01-1${i}`, i));
  assert.equal(v.testColumns(many).subjects[0].tests.length, 5);
  assert.equal(v.testColumns(many).hidden, true);
  assert.deepEqual(v.testColumns([]).subjects, []);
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
  assert.equal(st.bars.length, 2);
  assert.deepEqual(st.groups, [
    { group: "alone", count: 4, names: ["1", "2", "3"], more: 1 },
    { group: "unknown", count: 1, names: [], more: 0 },
  ]);
});

test("a skill's steps: 'still knows it' only when a later check was right", () => {
  const seen = (level) => v.stepsOf({ day: "2027-03-02", level }).map((s) => [s.seen, s.day]);
  assert.deepEqual(seen("can_do_alone"), [
    [false, null],
    [true, "2027-03-02"],
    [false, null],
  ]);
  assert.deepEqual(seen("remembers_it"), [
    [false, null],
    [true, null],
    [true, "2027-03-02"],
  ]);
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

test("the dashboard: a real request first, then the pictures, each said once in words", async () => {
  const w = WORDS[0];
  const app = await open();
  await app.tap(w.progress.open("Neo"));
  const page = app.text();
  const order = [
    w.progress.youTitle,
    w.overview.chart,
    w.overview.now,
    w.progress.nextTitle,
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
  assert.ok(!page.includes("12 of 25"));
  const names = app.buttons().map(app.nameOf);
  assert.ok(
    names.includes("Practice test on 1 Mar: 13 of 20 marks"),
    "a lower result is shown too",
  );
  // A bar and a skill's steps are pictures: each has its words for a screen reader.
  const labels = app.all().flatMap((n) => n.props?.accessibilityLabel ?? []);
  assert.ok(
    labels.some((x) => x.startsWith("Mathematics. Can do alone: 4, Getting there: 1")),
    labels.join("\n"),
  );
  assert.ok(
    labels.includes("Equivalent fractions: Neo still remembered it at a later check (26 Feb)."),
  );
  await app.close();
});

test("choosing a subject, a period and another child changes the page, and back goes back", async () => {
  const w = WORDS[0];
  let closed = 0;
  const app = await open({ onClose: () => closed++ });
  await app.tap(w.progress.open("Neo"));
  await app.tap("Subject: All subjects");
  await app.tap("English Home Language");
  assert.ok(app.text().includes("Verbs") && !app.text().includes("Division"));
  await app.tap("Period: Everything so far");
  await app.tap("This week");
  assert.ok(!app.text().includes("Reading comprehension"));
  assert.ok(app.text().includes(w.filter.now));
  await app.tap("Child: 🦁 Neo");
  await app.tap("🐰 Zanele");
  assert.ok(app.text().includes(w.progress.nothingYet("Zanele")));
  assert.ok(app.text().includes(w.overview.noChange));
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
