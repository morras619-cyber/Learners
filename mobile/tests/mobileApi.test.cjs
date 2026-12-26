const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createMobileApi } = require("../mobileApi.cjs");
test("rejects insecure and missing backend URLs", () => {
  for (const u of [undefined, "http://example.com", "https://example.com/path"])
    assert.throws(() => createMobileApi(u));
});
test("uses bearer header and never URL credentials", async () => {
  const api = createMobileApi("https://example.com", async (url, opts) => {
    assert.equal(url, "https://example.com/api/mobile/v1/profile");
    assert.equal(opts.headers.Authorization, "Bearer token");
    assert.equal(opts.redirect, "error");
    return { ok: true, json: async () => ({ profile: { nickname: "Test" } }) };
  });
  assert.equal((await api.profile("token")).profile.nickname, "Test");
});
test("logout is POST", async () => {
  const api = createMobileApi("https://example.com", async (url, opts) => {
    assert.equal(opts.method, "POST");
    return { ok: true, json: async () => ({ ok: true }) };
  });
  await api.logout("token");
});

test("curriculum methods use the server routes and child bearer token", async () => {
  const paths = [];
  const api = createMobileApi("https://example.com/", async (url, opts) => {
    paths.push(url);
    assert.equal(opts.method, "GET");
    assert.equal(opts.headers.Authorization, "Bearer child-token");
    assert.equal(opts.credentials, "omit");
    return { ok: true, json: async () => ({ version: 1 }) };
  });
  await api.subjects("child-token");
  await api.subject("child-token", "math");
  await api.topic("child-token", "topic/1");
  assert.deepEqual(paths, [
    "https://example.com/api/mobile/v1/subjects",
    "https://example.com/api/mobile/v1/subjects/math",
    "https://example.com/api/mobile/v1/topics/topic%2F1",
  ]);
});
test("non-JSON preview protection response is a typed error", async () => {
  const api = createMobileApi("https://example.com", async () => ({
    ok: false,
    status: 401,
    json: async () => {
      throw Error("html");
    },
  }));
  await assert.rejects(
    api.subjects("token"),
    (e) => e.message === "invalid_response" && e.status === 401,
  );
});
test("PIN failure retains safe metadata", async () => {
  const api = createMobileApi("https://example.com", async () => ({
    ok: false,
    status: 401,
    json: async () => ({ error: "wrong_pin", triesLeft: 3 }),
  }));
  await assert.rejects(
    api.login("device", "child", "1234"),
    (e) => e.message === "wrong_pin" && e.triesLeft === 3,
  );
});
test("network error does not disclose underlying error text", async () => {
  const api = createMobileApi("https://example.com", async () => {
    throw Error("sensitive request information");
  });
  await assert.rejects(api.profile("token"), { message: "network_error" });
});
test("redirected responses are rejected", async () => {
  const api = createMobileApi("https://example.com", async () => ({
    ok: true,
    status: 200,
    redirected: true,
    json: async () => ({}),
  }));
  await assert.rejects(api.profile("token"), { message: "unexpected_redirect" });
});

test("practice calls preserve server ids, answer strings and help evidence", async () => {
  const calls = [];
  const api = createMobileApi("https://example.com", async (url, opts) => {
    assert.equal(opts.headers.Authorization, "Bearer child-token");
    calls.push([url.split("/v1")[1], opts.method, opts.body && JSON.parse(opts.body)]);
    return { ok: true, json: async () => ({ version: 1 }) };
  });
  await api.startPractice("child-token", "topic");
  // After a check-up: the server decides again whether this topic can be practised now.
  await api.startPractice("child-token", "topic", "checkup");
  await api.openPractice("child-token");
  await api.practice("child-token", "round");
  await api.answerPractice("child-token", "round", { index: 0, answer: "a,c", hintShown: true });
  await api.helpPractice("child-token", "round", { index: 0, step: "twin", gaveUp: true });
  await api.examplePractice("child-token", "round");
  assert.deepEqual(calls, [
    ["/practice", "POST", { topicId: "topic" }],
    ["/practice", "POST", { topicId: "topic", after: "checkup" }],
    ["/practice/open", "GET", undefined],
    ["/practice/round", "GET", undefined],
    ["/practice/round/answer", "POST", { index: 0, answer: "a,c", hintShown: true }],
    ["/practice/round/help", "POST", { index: 0, step: "twin", gaveUp: true }],
    ["/practice/round/example", "POST", {}],
  ]);
});
test("practice validation and replay errors retain their codes", async () => {
  for (const error of ["cannot_mark", "already_answered", "help_open", "not_available"]) {
    const api = createMobileApi("https://example.com", async () => ({
      ok: false,
      status: 409,
      json: async () => ({ error }),
    }));
    await assert.rejects(api.answerPractice("token", "round", {}), { message: error });
  }
});
