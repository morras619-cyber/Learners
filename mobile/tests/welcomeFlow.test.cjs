const test = require("node:test");
const assert = require("node:assert/strict");
const {
  MAX_PICKS,
  WORDS,
  words,
  tourStops,
  togglePick,
  welcomeReply,
  firstActivity,
  gameTopic,
} = require("../welcomeFlow.cjs");

const subjects = [
  { code: "MATH", name: "Mathematics" },
  { code: "ENGHL", name: "English Home Language" },
  { code: "NST", name: "Natural Sciences and Technology" },
  { code: "SS", name: "Social Sciences" },
];

test("a child picks up to three subjects, and can take a pick back", () => {
  let picks = [];
  for (const s of subjects) picks = togglePick(picks, s.code);
  assert.equal(picks.length, MAX_PICKS);
  assert.deepEqual(togglePick(picks, "MATH"), ["ENGHL", "NST"]);
});

test("only a real welcome reply opens the welcome; picks are kept to the child's subjects", () => {
  assert.equal(welcomeReply(null).needed, false);
  assert.equal(welcomeReply({ version: 1, needed: false }).needed, false);
  assert.equal(welcomeReply({ version: 1, needed: true, subjects: [] }).needed, false);
  const r = welcomeReply({
    version: 1,
    needed: true,
    subjects: [...subjects, { code: "bad code", name: "x" }],
    said: { avatarKey: "owl", enjoys: ["MATH", "OTHER"], hard: ["NST"] },
  });
  assert.equal(r.needed, true);
  assert.equal(r.subjects.length, 4);
  assert.deepEqual([r.avatarKey, r.enjoys, r.hard], ["owl", ["MATH"], ["NST"]]);
});

test("first questions and the game are what the server names, nothing else", () => {
  assert.deepEqual(firstActivity({ version: 1, first: { kind: "checkup", topicId: "t1" } }), {
    kind: "checkup",
    topicId: "t1",
  });
  assert.equal(firstActivity({ version: 1, first: { kind: "exam", topicId: "t1" } }), null);
  assert.equal(firstActivity({ version: 1, first: null }), null);
  assert.deepEqual(gameTopic({ version: 1, game: { topicId: "t2", subjectCode: "MATH" } }), {
    topicId: "t2",
    subjectCode: "MATH",
  });
  assert.deepEqual(gameTopic({ version: 1, game: { topicId: "t2" } }), { topicId: "t2", subjectCode: null });
  assert.equal(gameTopic({ version: 1, game: null }), null);
});

test("the buddy's words: English and Afrikaans, short, kind, never a label or a score", () => {
  for (const lang of [0, 1]) {
    const w = words(lang);
    assert.equal(w.hello("Thabo")[0].includes("Thabo"), true);
    // The connection error is not the buddy talking about the child.
    const said = { ...w, hello: w.hello("Thabo") };
    delete said.failed;
    const all = JSON.stringify(said);
    // Never tell a child they struggle, are behind or failed, and no buddy claiming to be a person.
    assert.doesNotMatch(all, /struggl|behind|fail|weak|bad at|been there|sukkel|agter|druip|swak/i);
    for (const [, , text] of w.tour) assert.ok(text.length <= 70, text);
  }
  assert.equal(WORDS[0].tour.length, WORDS[1].tour.length);
  assert.notEqual(words(1).enjoysAsk, words(0).enjoysAsk);
});

test("the look around only points at tiles the home has, by the same name", () => {
  const { centres, studyInCalendar } = require("../model.cjs");
  for (const inCalendar of [false, true]) {
    studyInCalendar(inCalendar);
    for (const lang of [0, 1]) {
      const tiles = centres.map((c) => c[lang ? 3 : 2].toLowerCase());
      const stops = tourStops(lang, centres).map(([id, title]) => [id, title.toLowerCase()]);
      assert.equal(stops.some(([id]) => id === "plan"), !inCalendar);
      // Without the switch My calendar is the bar under the tiles, not a tile.
      for (const [id, title] of stops)
        if (id !== "calendar" || inCalendar) assert.ok(tiles.includes(title), title);
    }
  }
  studyInCalendar(false);
});
