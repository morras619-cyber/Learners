const { test } = require("node:test");
const assert = require("node:assert/strict");
const { previewOrigin, previewFetch } = require("../previewTransport.cjs");
test("preview origin rejects non-Vercel hosts, paths and insecure URLs", () => {
  for (const x of [
    "http://a.vercel.app",
    "https://a.vercel.app.evil.com",
    "https://a.vercel.app/path",
    "https://user@a.vercel.app",
  ])
    assert.throws(() => previewOrigin(x));
});
test("preview transport adds key only to the selected mobile origin", async () => {
  const f = previewFetch("https://a.vercel.app", "test-key", async (url, o) => {
    assert.equal(o.headers["x-vercel-protection-bypass"], "test-key");
    assert.equal(o.headers.Authorization, "Bearer token");
    assert.equal(o.redirect, "error");
    return { ok: true };
  });
  await f("https://a.vercel.app/api/mobile/v1/profile", {
    headers: { Authorization: "Bearer token" },
  });
  assert.throws(() => f("https://b.vercel.app/api/mobile/v1/profile"));
  assert.throws(() => f("https://a.vercel.app/other"));
});
