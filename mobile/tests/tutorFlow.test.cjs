const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { tutorNext, tutorWords, sessionView, leaveSitting, endLines } = require("../tutorFlow.cjs");

// Made-up replies in the shape of GET /api/mobile/v1/next (src/lib/mobile-tutor.ts).
const topicId = "00000000-0000-4000-8000-000000000001";
const skillId = "00000000-0000-4000-8000-000000000002";
const reply = (next, skillName = null) => ({ version: 1, next, skillName, showsDraft: true });

test("accepts each kind of next step and refuses anything else", () => {
  for (const next of [
    { kind: "none" },
    { kind: "checkup", topicId, resume: false, why: "discover" },
    { kind: "journey", topicId, skillId, why: "teach" },
    { kind: "step", topicId, skillId, step: "lesson", explanation: 1, why: "first" },
    { kind: "practice", topicId, skillId, why: "until", on: "2027-03-04" },
    { kind: "rest", topicId, on: null },
  ])
    assert.equal(tutorNext(reply(next)).next.kind, next.kind);
  for (const bad of [
    null,
    { version: 2, next: { kind: "none" }, skillName: null, showsDraft: false },
    reply({ kind: "mastery" }),
    reply({ kind: "journey", topicId, why: "teach" }),
    reply({ kind: "step", topicId, skillId, step: "skip", explanation: 1 }),
  ])
    assert.throws(() => tutorNext(bad), /invalid_response/);
});

test("the shared planner's invitation: the website board's own words, and practice on a topic", () => {
  const board = { title: "Want to practise?", line: "Practise: Poems", action: "Practise" };
  const invited = tutorNext({ ...reply({ kind: "topic", topicId }), board });
  assert.deepEqual(tutorWords(invited, 0), { status: board.line, label: board.action, go: true });
  const none = { title: "Nothing waiting", line: "Choose anything you like", action: "Choose" };
  assert.equal(tutorWords(tutorNext({ ...reply({ kind: "none" }), board: none }), 0).go, false);
  // Never without the board (the switch is off), and never with broken words.
  assert.throws(() => tutorNext(reply({ kind: "topic", topicId })), /invalid_response/);
  assert.throws(() => tutorNext({ ...invited, board: { title: "x" } }), /invalid_response/);
});

test("different evidence gives different words; never a label such as 'needs help'", () => {
  const fresh = tutorWords(reply({ kind: "checkup", topicId, resume: false, why: "discover" }), 0);
  const taught = tutorWords(
    reply({ kind: "journey", topicId, skillId, why: "teach" }, "Adding fractions"),
    0,
  );
  const memory = tutorWords(
    reply({ kind: "journey", topicId, skillId, why: "memory_check" }, "Adding fractions"),
    0,
  );
  assert.match(fresh.status, /find out what you already know/);
  assert.match(taught.status, /learn this together: Adding fractions/);
  assert.match(memory.status, /remember/);
  for (const w of [fresh, taught, memory]) {
    assert.equal(w.go, true);
    assert.doesNotMatch(w.status, /needs help|struggl|weak|score|mark/i);
  }
  const rest = tutorWords(reply({ kind: "rest", topicId, on: null }), 1);
  assert.equal(rest.go, false);
  assert.equal(rest.label, "Verken jou vakke");
  assert.equal(tutorWords(reply({ kind: "none" }), 0).go, false);
});

test("P0.1: looking back, a week-later check-up, well done and a grown-up have their own kind words", () => {
  const w = (next, lang = 0) => tutorWords(reply(next), lang);
  const back = w({ kind: "checkup", topicId, resume: false, why: "look_back", skillIds: [skillId] });
  const memory = w({ kind: "checkup", topicId, resume: false, why: "memory_check" });
  const well = w({ kind: "rest", topicId, on: "2027-03-08", why: "well_done" });
  const grown = w({ kind: "rest", topicId, on: null, why: "grown_up" });
  const today = w({ kind: "rest", topicId, on: null, why: "today" });
  assert.match(back.status, /comes before this/);
  assert.match(memory.status, /still remember/);
  assert.match(well.status, /know your fractions well/);
  assert.match(grown.status, /grown-up will help/);
  assert.equal(today.status, "Done for today. Well done!");
  assert.equal(back.go && memory.go, true);
  assert.equal(well.go || grown.go, false);
  for (const x of [back, memory, well, grown])
    assert.doesNotMatch(x.status, /needs help|struggl|weak|score|mark|fail/i);
  assert.match(
    w({ kind: "rest", topicId, on: null, why: "grown_up" }, 1).status,
    /Grootmens sal jou/,
  );
});

test("Afrikaans words for an Afrikaans child", () => {
  const w = tutorWords(
    reply(
      { kind: "step", topicId, skillId, step: "lesson", explanation: 2, why: "another_way" },
      "Breuke optel",
    ),
    1,
  );
  assert.equal(w.status, "Leer dit op 'n ander manier: Breuke optel");
  assert.equal(w.label, "Begin leer");
});

test("a journey sitting: the lesson first, then questions; the end says when to come back", () => {
  const id = "00000000-0000-4000-8000-000000000003";
  const lesson = { title: "Adding", explanation: 1, steps: [{ text: "Look", visual: null }] };
  const first = sessionView(
    {
      version: 1,
      sessionId: id,
      index: 0,
      completed: false,
      lesson,
      lessonExplanation: 1,
      current: null,
    },
    id,
    "journey",
  );
  assert.equal(first.lesson, lesson);
  const done = sessionView(
    {
      version: 1,
      sessionId: id,
      index: 3,
      completed: true,
      current: null,
      lesson: null,
      answered: 3,
      end: { finished: null, nextOn: "2027-03-02T10:00:00.000Z", memoryCheck: false },
    },
    id,
    "journey",
  );
  const lines = endLines(done, 0);
  assert.equal(lines[0], "Done for today. Well done!");
  assert.equal(lines[1], "You answered 3 questions today.");
  assert.match(lines[2], /^Next time: /);
  assert.throws(() =>
    sessionView({ version: 1, sessionId: "other", index: 0, completed: true }, id, "journey"),
  );
});

test("planned steps: practice shows right or wrong, a re-check does not", () => {
  const id = "00000000-0000-4000-8000-000000000004";
  const q = { type: "numeric", prompt: "1 + 1" };
  const base = { version: 1, sessionId: id, index: 0, completed: false, current: q };
  assert.equal(sessionView({ ...base, kind: "guided" }, id, "step").feedback, true);
  assert.equal(sessionView({ ...base, kind: "retest" }, id, "step").feedback, false);
  assert.throws(() => sessionView({ ...base, kind: "checkup" }, id, "step"), /invalid_response/);
});

test("a sitting stopped for today opens as stopped, never as an error", () => {
  const id = "00000000-0000-4000-8000-000000000004";
  const base = { version: 1, sessionId: id, index: 0, completed: false, lesson: null, current: null };
  assert.equal(sessionView({ ...base, stopped: true }, id, "journey").stopped, true);
  // Nothing to show and not stopped is still a broken reply, and only journeys can be stopped.
  assert.throws(() => sessionView(base, id, "journey"), /invalid_response/);
  assert.throws(() => sessionView({ ...base, stopped: true }, id, "step"), /invalid_response/);
});

test("a journey teaching scene is one frame from the server, nothing more", () => {
  const id = "00000000-0000-4000-8000-000000000004";
  const frame = { frameId: "look-1", locale: "en", moment: "look", prompt: [] };
  const base = { version: 1, sessionId: id, index: 0, completed: false, lesson: null, current: null };
  const v = sessionView({ ...base, scene: { why: "another-way", step: 2, frame } }, id, "journey");
  assert.deepEqual(v.scene, { why: "another-way", step: 2, frame });
  // An unknown reason or a frame without an id is not a scene, and then there is nothing to show.
  assert.throws(() => sessionView({ ...base, scene: { why: "later", frame } }, id, "journey"));
  assert.throws(() => sessionView({ ...base, scene: { why: "lesson", frame: {} } }, id, "journey"));
  // Planned steps never carry scenes.
  const step = sessionView(
    { ...base, kind: "guided", current: { type: "numeric" }, scene: { why: "lesson", frame } },
    id,
    "checkup",
  );
  assert.equal(step.scene, null);
});

test("closing a sitting stops it for today only where the server says so", async () => {
  const id = "00000000-0000-4000-8000-000000000004";
  const q = { type: "numeric", prompt: "1 + 1" };
  const base = { version: 1, sessionId: id, index: 0, completed: false, current: q };
  let stops = 0;
  const stop = async () => void stops++;
  // Not allowed (every sitting before "v4.3-b51", and planned steps): the child just leaves.
  await leaveSitting(sessionView(base, id, "journey"), stop);
  await leaveSitting(sessionView({ ...base, kind: "guided", canStop: true }, id, "step"), stop);
  await leaveSitting(null, stop);
  assert.equal(stops, 0);
  const open = sessionView({ ...base, canStop: true }, id, "journey");
  await leaveSitting(open, stop);
  assert.equal(stops, 1);
  // Just finished or changed: the child leaves. A lost connection is shown, never hidden.
  await leaveSitting(open, async () => {
    throw Error("not_available");
  });
  await assert.rejects(
    leaveSitting(open, async () => {
      throw Error("network");
    }),
    /network/,
  );
});

test("an offered step is shown only when the phone can open it; otherwise it is left out", () => {
  const { offeredStep } = require("../tutorFlow.cjs");
  const offer = (step) => ({ title: "Let's learn", line: "Learn about it", action: "Start", step });
  const good = [
    { kind: "topic", topicId: "t", subjectCode: "ENGHL" },
    { kind: "checkup", topicId: "t", resume: false },
    { kind: "journey", topicId: "t", skillId: "s" },
    { kind: "step", topicId: "t", skillId: "s", step: "lesson", explanation: 1 },
    { kind: "practice", topicId: "t", skillId: "s" },
  ];
  for (const step of good) assert.equal(offeredStep(offer(step)).step, step);
  const wrong = [undefined, { kind: "none" }, { kind: "rest", topicId: "t" }, { kind: "exam" }];
  for (const step of [...wrong, { kind: "journey", topicId: "t" }])
    assert.equal(offeredStep(offer(step)), null);
  assert.equal(offeredStep(null), null);
  assert.equal(offeredStep({ step: good[0] }), null);
});

test("the calm end is only where the child is free to stop: not in the welcome", () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
  assert.match(read("LivePractice.js"), /const end = onNext &&/);
  assert.doesNotMatch(read("Welcome.js"), /onNext/);
  for (const f of ["LiveTutor.js", "LiveCentres.js", "LiveLearningCentre.js"])
    assert.match(read(f), /onNext=/);
});
