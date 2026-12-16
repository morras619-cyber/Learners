const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
test("pizza preview entry and production gate", () => {
  assert.match(read("App.js"), /process\.env\.EXPO_PUBLIC_PREVIEW_TOOLS === "1"\s*\? require\("\.\/PizzaShopPreview"\)/);
  assert.match(read("DiaryPreviewLauncher.js"), /Play Pizza Shop/);
  assert.doesNotMatch(read("LiveLearner.js"), /PizzaShopPreview/);
});
test("pizza preview has no native bridge or external navigation", () => {
  const source = read("PizzaShopPreview.js");
  assert.match(source, /incognito/);
  assert.match(source, /request\.url === "about:blank"/);
  assert.match(source, /allowFileAccess=\{false\}/);
  assert.doesNotMatch(source, /onMessage|postMessage|SecureStore|AsyncStorage|fetch\(/);
});
test("pizza preview payload is stub or CSP-protected local HTML", () => {
  const payload = JSON.parse(read("pizzaShopPreviewPayload.json"));
  if (payload.html !== null) {
    assert.match(payload.html, /Content-Security-Policy/);
    assert.match(payload.html, /connect-src 'none'/);
    assert.match(payload.html, /Wraggies Pizza Shop/);
  } else assert.equal(payload.html, null);
});
