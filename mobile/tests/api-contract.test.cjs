const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createMobileApi, MobileApiError } = require("../mobileApi.cjs");

// Independent request expectations from integration API v1, commit 85fe636.
// Fixtures are synthetic. These tests exercise the real client, not the server.
const base = "https://example.com";
const root = base + "/api/mobile/v1";
const device = "d".repeat(43);
const child = "c".repeat(43);
const id = "00000000-0000-4000-8000-000000000001";
const skill = "00000000-0000-4000-8000-000000000002";
const answer = { index: 2, answer: "a,c", hintShown: true };
const fraction = { index: 3, answer: "2 3/4", hintShown: false };
const unsure = { index: 4, answer: "", notSure: true };
const help = { index: 3, step: "twin", gaveUp: true };
const cases = [
  ["link", ["ABCDE-FGHJK"], "POST", "/device/link", null, { code: "ABCDE-FGHJK" }],
  ["children", [device], "GET", "/device/children", device],
  ["login", [device, id, "0123"], "POST", "/session/login", device, { childId: id, pin: "0123" }],
  ["profile", [child], "GET", "/profile", child],
  ["logout", [child], "POST", "/session/logout", child],
  ["subjects", [child], "GET", "/subjects", child],
  ["subject", [child, "math"], "GET", "/subjects/math", child],
  ["topic", [child, id], "GET", "/topics/" + id, child],
  ["startPractice", [child, id], "POST", "/practice", child, { topicId: id }],
  ["lookAgain", [child, id, id], "POST", "/practice", child, { topicId: id, lookAgain: id }],
  ["startForTest", [child, id, id], "POST", "/practice", child, { topicId: id, forTest: id }],
  ["startWithLesson", [child, id], "POST", "/practice", child, { topicId: id, lesson: true }],
  ["startFresh", [child, id], "POST", "/practice", child, { topicId: id, fresh: true }],
  ["openPractice", [child], "GET", "/practice/open", child],
  ["practice", [child, id], "GET", "/practice/" + id, child],
  ["answerPractice", [child, id, answer], "POST", "/practice/" + id + "/answer", child, answer],
  ["helpPractice", [child, id, help], "POST", "/practice/" + id + "/help", child, help],
  ["examplePractice", [child, id], "POST", "/practice/" + id + "/example", child, {}],
  [
    "partPractice",
    [child, id, { index: 0, part: "stop", second: true }],
    "POST",
    "/practice/" + id + "/part",
    child,
    { index: 0, part: "stop", second: true },
  ],
  [
    "boardPractice",
    [child, id, { index: 0, marks: ["q1", "q2"], next: 0 }],
    "POST",
    "/practice/" + id + "/board",
    child,
    { index: 0, marks: ["q1", "q2"], next: 0 },
  ],
  ["next", [child], "GET", "/next", child],
  ["home", [child], "GET", "/home", child],
  ["openInvitation", [child, id, "MATH"], "POST", "/home", child, { topicId: id, subjectCode: "MATH" }],
  ["calendar", [child, "2026-03-02"], "GET", "/calendar?week=2026-03-02", child],
  ["calendarDone", [child, id, true], "POST", "/calendar/done", child, { eventId: id, done: true }],
  ["studyDone", [child], "POST", "/study/done", child, {}],
  ["exams", [child], "GET", "/exams", child],
  ["examSubject", [child, "MATH"], "GET", "/exams/MATH", child],
  ["examStart", [child, "MATH", 4], "GET", "/exams/MATH/4", child],
  ["startChosenTest", [child, { againTestId: id }], "POST", "/exams", child, { againTestId: id }],
  ["startTest", [child, id], "POST", "/tests", child, { eventId: id, kind: "full" }],
  ["progress", [child], "GET", "/progress", child],
  ["homework", [child], "GET", "/homework", child],
  [
    "askHomework",
    [child, { do: "read", sum: "24 + 13" }],
    "POST",
    "/homework",
    child,
    { do: "read", sum: "24 + 13" },
  ],
  ["test", [child, id], "GET", "/tests/" + id, child],
  [
    "answerTest",
    [child, id, { index: 1, answer: "leaves" }],
    "POST",
    "/tests/" + id + "/answer",
    child,
    { index: 1, answer: "leaves" },
  ],
  ["testResult", [child, id], "GET", "/tests/" + id + "/result", child],
  ["welcome", [child], "GET", "/welcome", child],
  ["welcomePicks", [child, { hard: [] }], "POST", "/welcome", child, { hard: [] }],
  ["welcomeFirst", [child], "GET", "/welcome/first", child],
  ["welcomeGame", [child], "GET", "/welcome/game", child],
  ["welcomeDone", [child], "POST", "/welcome/done", child, {}],
  ["pizza", [child, { op: "view", gameId: id }], "POST", "/pizza", child, { op: "view", gameId: id }],
  ["startQuick", [child, "MATH"], "POST", "/practice/quick", child, { subjectCode: "MATH" }],
  ["startMemory", [child, "MATH"], "POST", "/practice/memory", child, { subjectCode: "MATH" }],
  ["startMastery", [child, id], "POST", "/practice/mastery", child, { topicId: id }],
  ["startPuzzles", [child, id], "POST", "/practice/puzzles", child, { topicId: id }],
  ["topicSteps", [child, id], "GET", "/topics/" + id + "/steps", child],
  ["startCheckup", [child, id], "POST", "/checkups", child, { topicId: id }],
  [
    "startLearningStep",
    [child, id, skill, "guided"],
    "POST",
    "/topics/" + id + "/steps",
    child,
    { skillId: skill, kind: "guided" },
  ],
  ["checkup", [child, id], "GET", "/checkups/" + id, child],
  ["answerCheckup", [child, id, unsure], "POST", "/checkups/" + id + "/answer", child, unsure],
  ["helpCheckup", [child, id, help], "POST", "/checkups/" + id + "/help", child, help],
  [
    "reasonCheckup",
    [child, id, 2, "guessed"],
    "POST",
    "/checkups/" + id + "/reason",
    child,
    { index: 2, code: "guessed" },
  ],
  ["lesson", [child, skill], "GET", "/lessons/" + skill + "?way=1", child],
  [
    "completeLesson",
    [child, skill, 2],
    "POST",
    "/lessons/" + skill + "/complete",
    child,
    { explanation: 2 },
  ],
  ["startJourney", [child, skill], "POST", "/journeys", child, { skillId: skill }],
  ["extraJourney", [child, skill], "POST", "/journeys/extra", child, { skillId: skill }],
  ["journey", [child, id], "GET", "/journeys/" + id, child],
  ["answerJourney", [child, id, fraction], "POST", "/journeys/" + id + "/answer", child, fraction],
  ["helpJourney", [child, id, help], "POST", "/journeys/" + id + "/help", child, help],
  [
    "completeJourneyLesson",
    [child, id, 1],
    "POST",
    "/journeys/" + id + "/lesson-done",
    child,
    { explanation: 1 },
  ],
  ["stopJourney", [child, id], "POST", "/journeys/" + id + "/stop", child, {}],
  [
    "journeyScene",
    [child, id, { frameId: "look-1", choiceId: null }],
    "POST",
    "/journeys/" + id + "/scene",
    child,
    { frameId: "look-1", choiceId: null },
  ],
];

test("every public client method has a contract case", () => {
  assert.deepEqual(Object.keys(createMobileApi(base)).sort(), ["audio", ...cases.map(([name]) => name)].sort());
});

test("a recording's address: only our own server's, only a clip id, and nothing is fetched for it", () => {
  const api = createMobileApi(base + "/", () => assert.fail("nothing may be fetched"));
  const good = "/audio/en/en-0123456789abcdef.mp3";
  assert.equal(api.audio(good), base + good);
  for (const bad of [undefined, "", "/audio/af/en-0123456789abcdef.mp3", "https://x.test" + good, good + "?child=1", "/audio/en/../x.mp3", "@x.test/a.mp3"])
    assert.equal(api.audio(bad), null, bad);
});

for (const [name, args, method, path, token, body] of cases) {
  test("API v1 request: " + name, async () => {
    let calls = 0;
    const reply = { version: 1, fixture: name };
    const api = createMobileApi(base + "/", async (url, opts) => {
      calls++;
      assert.equal(url, root + path);
      assert.equal(opts.method, method);
      assert.equal(opts.redirect, "error");
      assert.equal(opts.credentials, "omit");
      assert.deepEqual(opts.headers, {
        Accept: "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      });
      assert.equal(opts.body, body === undefined ? undefined : JSON.stringify(body));
      assert.equal(opts.signal.aborted, false);
      return { ok: true, status: 200, url, json: async () => reply };
    });
    // The Pizza Shop call keeps the status so the game can be told what happened.
    assert.deepEqual(await api[name](...args), name === "pizza" ? { status: 200, body: reply } : reply);
    assert.equal(calls, 1);
  });
}

test("alternate lesson explanation and encoded path segments", async () => {
  const api = createMobileApi(base, async (url) => {
    assert.equal(url, root + "/lessons/skill%2Ftest?way=2");
    return { ok: true, json: async () => ({ version: 1 }) };
  });
  await api.lesson(child, "skill/test", 2);
});

test("server replay and learning evidence fields survive transport unchanged", async () => {
  const reply = {
    version: 1,
    replayed: true,
    finished: false,
    feedback: null,
    help: null,
    xp: null,
  };
  const api = createMobileApi(base, async () => ({ ok: true, json: async () => reply }));
  assert.deepEqual(await api.answerCheckup(child, id, unsure), reply);
  assert.deepEqual(await api.answerJourney(child, id, fraction), reply);
});

for (const [error, status] of [
  ["unauthorized", 401],
  ["not_found", 404],
  ["not_available", 404],
  ["already_answered", 409],
  ["help_open", 409],
  ["done_today", 409],
  ["not_unlocked", 409],
  ["not_next", 409],
  ["in_journey", 409],
  ["wait", 409],
  ["lesson_first", 409],
  ["no_lesson", 409],
  ["not_a_fraction", 422],
  ["not_a_number", 422],
  ["bad_choice", 422],
  ["cannot_mark", 422],
]) {
  test("API v1 preserves refusal: " + error, async () => {
    const api = createMobileApi(base, async () => ({
      ok: false,
      status,
      json: async () => ({ error, on: "2026-12-20" }),
    }));
    await assert.rejects(
      api.startJourney(child, skill),
      (e) => e instanceof MobileApiError && e.message === error && e.status === status,
    );
  });
}

test("wait date and PIN lockout metadata survive transport", async () => {
  for (const details of [
    { error: "wait", on: "2026-12-20" },
    { error: "locked", until: "2026-12-13T19:15:00Z", waitMinutes: 60 },
    { error: "wrong_pin", triesLeft: 2 },
  ]) {
    const api = createMobileApi(base, async () => ({
      ok: false,
      status: 409,
      json: async () => details,
    }));
    await assert.rejects(api.startJourney(child, skill), (e) => {
      assert.equal(e.message, details.error);
      for (const key of ["on", "until", "waitMinutes", "triesLeft"]) assert.equal(e[key], details[key]);
      return true;
    });
  }
});

test("invalid successful JSON shapes are rejected", async () => {
  for (const value of [null, [], "text", 42, true]) {
    const api = createMobileApi(base, async () => ({ ok: true, json: async () => value }));
    await assert.rejects(api.profile(child), { message: "invalid_response" });
  }
});

test("unexpected response origin is rejected even without redirect flag", async () => {
  const api = createMobileApi(base, async () => ({
    ok: true,
    url: "https://other.example.com/api/mobile/v1/profile",
    json: async () => ({ version: 1 }),
  }));
  await assert.rejects(api.profile(child), { message: "unexpected_redirect" });
});

test("unknown server error text is not exposed", async () => {
  const api = createMobileApi(base, async () => ({
    ok: false,
    status: 500,
    json: async () => ({ error: "private server detail" }),
  }));
  await assert.rejects(api.profile(child), { message: "request_failed", status: 500 });
});

test("lost write reply is not automatically resubmitted by transport", async () => {
  let calls = 0;
  const api = createMobileApi(base, async () => {
    calls++;
    throw Error("lost reply");
  });
  await assert.rejects(api.answerJourney(child, id, fraction), { message: "network_error" });
  assert.equal(calls, 1);
});

test("Pizza Shop call reports a refusal instead of throwing", async () => {
  const api = createMobileApi(base, async (url) => ({
    ok: false,
    status: 409,
    url,
    json: async () => ({ error: "not_answered" }),
  }));
  assert.deepEqual(await api.pizza(child, { op: "served", gameId: id, slot: 0 }), {
    status: 409,
    body: { error: "request_failed" },
  });
  const offline = createMobileApi(base, async () => {
    throw new Error("offline");
  });
  assert.deepEqual(await offline.pizza(child, { op: "start" }), {
    status: 0,
    body: { error: "network_error" },
  });
});
