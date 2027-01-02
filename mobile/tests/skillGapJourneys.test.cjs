// D1, D2 and D3 skill-gap journeys on the phone: every lesson picture the server sends is drawn
// (never dropped), the website's finish words, the check-up reason question, and the fraction
// explorer kept to fractions lessons. Synthetic data and the repository's own draft content.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pictureFits, looseGroups, barWidth, JOURNEY_KINDS } = require("../lessonPictures.cjs");
const { endLines, endTitle, notYetToday, sessionView, dayText } = require("../tutorFlow.cjs");
const { reasonAskOf, REASON_WORDS } = require("../liveCheckup.cjs");

const root = path.join(__dirname, "..", "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
// D1-D3 are data-driven journey files since rc/journeys (22 December 2026): each lesson has
// screens with the English and Afrikaans words, a picture and (for tables) an Afrikaans picture.
const FILES = {
  D1: "data/journeys/grade2-place-value.json",
  D2: "data/journeys/grade6-decimals.json",
  D3: "data/journeys/grade7-operations.json",
};
/** The lesson rows the server imports from a journey file (src/learning/journeys/load.ts). */
const lessonRows = (file) =>
  file.lessons.flatMap((l) =>
    ["en", "af"].map((language) => ({
      skill: l.skill,
      explanation: l.explanation,
      language,
      steps: l.screens.map((s) => ({
        text: s[language],
        visual: language === "af" ? (s.pictureAf ?? s.picture) : s.picture,
      })),
    })),
  );

// The server's lessonScreen (src/diagnosis/import.ts): the file's short forms as the phone gets them.
function screen(v) {
  if (v.kind === "decimalBars")
    return { kind: "bars", bars: v.bars.map((b) => ({ label: b.label, length: b.h / 10 })) };
  if (v.kind !== "hundredGrid") return v;
  const cells = Array.from({ length: v.coloured }, (_, i) =>
    v.byColumn ? [Math.floor(i / 10), i % 10] : [i % 10, Math.floor(i / 10)],
  );
  return { kind: "grid", width: 10, height: 10, cells };
}

test("every D1, D2 and D3 lesson picture, A and B, English and Afrikaans, is drawn on the phone", () => {
  for (const [d, file] of Object.entries(FILES)) {
    const lessons = lessonRows(JSON.parse(read(file)));
    assert.ok(lessons.length >= 4, d);
    const kinds = new Set();
    for (const l of lessons)
      for (const step of l.steps) {
        if (!step.visual) continue;
        const v = screen(step.visual);
        kinds.add(v.kind);
        assert.ok(JOURNEY_KINDS.includes(v.kind), `${d} ${v.kind}`);
        assert.equal(
          pictureFits(v),
          true,
          `${d} ${l.skill} ${l.language}${l.explanation}: ${JSON.stringify(v)}`,
        );
      }
    const want = {
      D1: ["bundles", "numberLine", "placeValue"],
      D2: ["bars", "grid", "placeValue"],
      D3: ["dots", "table"],
    }[d];
    for (const k of want) assert.ok(kinds.has(k), `${d} has ${k}`);
  }
});

test("every picture of every journey file, all grades, is drawn on the phone", () => {
  // The website's column sums and counting pictures have their own case in PracticeVisual.js.
  const drawn = /export const nativeKinds = \[([^\]]*)\]/.exec(read("mobile/PracticeVisual.js"))[1];
  const dir = path.join(root, "data/journeys");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  let pictures = 0;
  for (const f of files)
    for (const l of lessonRows(JSON.parse(read(`data/journeys/${f}`))))
      for (const step of l.steps) {
        if (!step.visual) continue;
        const v = screen(step.visual);
        pictures++;
        assert.ok(drawn.includes(`"${v.kind}"`), `${f} ${v.kind}`);
        if (JOURNEY_KINDS.includes(v.kind))
          assert.equal(pictureFits(v), true, `${f} ${JSON.stringify(v)}`);
        else if (v.kind === "columns")
          assert.equal(
            String(v.a).length,
            String(v.b).length,
            `${f}: digits stand under each other`,
          );
        else assert.equal(v.kind, "objects", f);
      }
  assert.ok(files.length >= 14 && pictures > 100, `${files.length} files, ${pictures} pictures`);
});

test("sticks stand in groups of five and every stick is one stick", () => {
  assert.deepEqual(looseGroups(0), []);
  assert.deepEqual(looseGroups(3), [3]);
  assert.deepEqual(looseGroups(10), [5, 5]);
  assert.deepEqual(looseGroups(12), [5, 5, 2]);
  for (let n = 0; n <= 30; n++)
    assert.equal(
      looseGroups(n).reduce((a, b) => a + b, 0),
      n,
    );
  assert.equal(pictureFits({ kind: "bundles", tens: 4, ones: 25 }), true);
  assert.equal(pictureFits({ kind: "bundles", tens: 4, ones: 31 }), false);
});

test("decimal bars use one fixed scale like the website: 0,5 is half of one whole", () => {
  assert.equal(barWidth(10), "90%");
  assert.equal(barWidth(5), "45%");
  assert.equal(barWidth(2.5), "22.5%");
  assert.equal(barWidth(0), "0%");
  assert.equal(barWidth(50), "100%");
  assert.equal(pictureFits({ kind: "bars", bars: [{ label: "0", length: 0 }] }), true);
  assert.equal(pictureFits({ kind: "bars", bars: [] }), false);
  assert.equal(pictureFits({ kind: "dots", rows: 6, cols: 7 }), true);
  assert.equal(pictureFits({ kind: "dots", rows: 13, cols: 1 }), false);
  assert.equal(
    pictureFits({ kind: "table", top: "Terms", bottom: "Number", columns: [["6 × 4", null]] }),
    true,
  );
  assert.equal(pictureFits({ kind: "grid", width: 10, height: 10, cells: [[10, 0]] }), false);
});

const id = "00000000-0000-4000-8000-000000000009";
const finished = (end, extra = {}) =>
  sessionView(
    {
      version: 1,
      sessionId: id,
      index: 4,
      completed: true,
      current: null,
      answered: 4,
      end,
      ...extra,
    },
    id,
    "journey",
  );

test("finish words match the website: on your own, good try, another way", () => {
  const alone = finished({
    finished: null,
    nextOn: "2027-03-08T00:00:00.000Z",
    memoryCheck: true,
    howItWent: "alone",
  });
  assert.equal(endTitle(alone, 0), "Great work!");
  const lines = endLines(alone, 0);
  assert.match(
    lines[0],
    /^You did these on your own\. We'll check again on Monday,? 0?8 March to see if it stays\.$/,
  );
  assert.deepEqual(lines.slice(1), ["You answered 4 questions today."]);
  assert.match(
    endLines(alone, 1)[0],
    /^Jy het dit op jou eie gedoen\. Op [Mm]aandag,? 0?8 Maart kyk ons of jy dit nog onthou\.$/,
  );

  const other = finished({
    finished: null,
    nextOn: "2027-03-02T00:00:00.000Z",
    memoryCheck: false,
    howItWent: "another-way",
  });
  assert.equal(endTitle(other, 0), "Good try!");
  assert.equal(endTitle(other, 1), "Mooi probeer!");
  const o = endLines(other, 0);
  assert.deepEqual(o.slice(0, 2), [
    "Done for today. Thank you for trying!",
    "You answered 4 questions today.",
  ]);
  assert.match(o[2], /^Next time \(Tuesday,? 0?2 March\): another way\.$/);

  const notYet = finished({
    finished: null,
    nextOn: "2027-03-02T00:00:00.000Z",
    memoryCheck: false,
    howItWent: "not-yet",
  });
  assert.equal(endTitle(notYet, 0), "Good try!");
  assert.match(endLines(notYet, 0)[2], /^Next time: Tuesday,? 0?2 March$/);

  const done = finished({ finished: "alone", nextOn: null, memoryCheck: false, howItWent: null });
  assert.equal(endTitle(done, 0), "Great work!");
  assert.equal(endLines(done, 0)[0], "You can do this on your own. Well done!");
  assert.equal(endLines(done, 0).length, 2);
});

test("a journey that ends with a grown-up or 'not yet', and extra practice that went badly: good try", () => {
  const ended = (how) =>
    finished({ finished: how, nextOn: null, memoryCheck: false, howItWent: null });
  const lines = [
    [
      "grown-up",
      "Let's do this one with a grown-up next.",
      "Kom ons doen hierdie een saam met 'n grootmens.",
    ],
    [
      "not-yet",
      "We'll come back to this one another time.",
      "Ons kom later weer na hierdie een terug.",
    ],
  ];
  for (const [how, ...line] of lines)
    for (const lang of [0, 1]) {
      assert.equal(endTitle(ended(how), lang), ["Good try!", "Mooi probeer!"][lang]);
      assert.equal(endLines(ended(how), lang)[0], line[lang]);
      assert.equal(notYetToday(ended(how)), true);
    }
  assert.equal(notYetToday(ended("alone")), false);
  const extra = (howItWent) =>
    finished({ finished: null, nextOn: null, memoryCheck: false, howItWent }, { extra: true });
  assert.equal(endTitle(extra("not-yet"), 0), "Good try!");
  assert.equal(endLines(extra("not-yet"), 0)[0], "Done for today. Thank you for trying!");
  assert.equal(endTitle(extra(null), 0), "Great work!");
  assert.equal(endLines(extra(null), 0)[0], "You practised well. Well done!");
});

test("a planned step ends in the server's words; without them (an older server) as before", () => {
  const step = (end) =>
    sessionView(
      { version: 1, sessionId: id, kind: "retest", index: 3, completed: true, end },
      id,
      "step",
    );
  const said = step({
    title: "Good effort!",
    lines: ["Not yet, and that's OK."],
    celebrate: false,
  });
  assert.equal(endTitle(said, 0), "Good effort!");
  assert.deepEqual(endLines(said, 0), ["Not yet, and that's OK."]);
  assert.equal(notYetToday(said), true);
  assert.equal(endTitle(step(undefined), 1), "Puik werk!");
  assert.deepEqual(endLines(step(undefined), 1), ["Klaar vir vandag. Mooi so!"]);
  assert.equal(notYetToday(step(undefined)), false);
});

test("a stored day from the server is that same South African day", () => {
  assert.match(dayText("2027-03-08T00:00:00.000Z", 0), /^Monday,? 0?8 March$/);
  assert.equal(dayText("2027-03-08T00:00:00.000Z", 0), dayText("2027-03-08", 0));
});

test("the check-up reason question: checked choices only, never right or wrong", () => {
  const ask = reasonAskOf(
    {
      reasonAsk: {
        choices: [
          { code: "guessed", label: "I guessed" },
          { code: "counted_pieces", label: "I counted" },
        ],
      },
    },
    3,
  );
  assert.deepEqual(ask, {
    index: 3,
    choices: [
      { code: "guessed", label: "I guessed" },
      { code: "counted_pieces", label: "I counted" },
    ],
  });
  assert.equal(reasonAskOf({ reasonAsk: null }, 0), null);
  assert.equal(reasonAskOf({}, 0), null);
  assert.equal(reasonAskOf({ reasonAsk: { choices: [{ code: "<b>", label: "x" }] } }, 0), null);
  // Same words as the website (src/i18n/reason-en.ts, reason-af.ts).
  for (const [i, f] of [
    [0, "src/i18n/reason-en.ts"],
    [1, "src/i18n/reason-af.ts"],
  ]) {
    const src = read(f);
    for (const w of Object.values(REASON_WORDS[i])) assert.ok(src.includes(JSON.stringify(w)), w);
  }
  const screen = read("mobile/LiveCheckup.js");
  assert.ok(screen.includes("api.reasonCheckup(token, sessionId, ask.index, code)"));
  assert.ok(screen.includes("chooseReason(null)"));
});

test("finish words are the website's own (journey-en.ts and journey-af.ts)", () => {
  const { WORDS } = require("../tutorFlow.cjs");
  for (const [i, f] of [
    [0, "src/i18n/journey-en.ts"],
    [1, "src/i18n/journey-af.ts"],
  ]) {
    const src = read(f);
    for (const k of ["goodTry", "notYetDone", "sittingDone", "extraDone"])
      assert.ok(src.includes(JSON.stringify(WORDS[i][k])), `${f} ${k}`);
    for (const w of Object.values(WORDS[i].card)) assert.ok(src.includes(JSON.stringify(w)), w);
    const d = "DAY";
    for (const k of ["improvedAlone", "anotherWayOn"]) {
      const text = WORDS[i][k](d).replace(d, "${date}");
      assert.ok(src.replace(/\s+/g, " ").includes(text), `${f} ${k}: ${text}`);
    }
  }
});

test("the topic page's step words are the website's own (dx-en.ts and dx-af.ts)", () => {
  const { WORDS } = require("../tutorFlow.cjs");
  for (const [i, f] of [
    [0, "src/i18n/dx-en.ts"],
    [1, "src/i18n/dx-af.ts"],
  ]) {
    const src = read(f);
    const { steps } = WORDS[i];
    for (const [k, name] of Object.entries({
      title: "nextSteps",
      lesson: "stepLesson",
      otherWay: "learnOtherWay",
      guided: "stepGuided",
      independent: "stepIndependent",
      retest: "stepRetest",
      tomorrow: "stepRetestTomorrow",
    }))
      assert.ok(src.includes(`${name}: ${JSON.stringify(steps[k])}`), `${f} ${k}`);
    assert.equal(Object.keys(steps).length, 7);
  }
});

test("the fraction explorer opens only in lessons the server marks as fractions", () => {
  const lesson = read("mobile/LiveLesson.js");
  assert.ok(lesson.includes("lesson.explore === true"));
  const server = read("src/lib/mobile-checkups.ts");
  assert.ok(server.includes("explore,"));
});
