const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
test("pizza preview entry and production gate", () => {
  assert.match(read("App.js"), /process\.env\.EXPO_PUBLIC_PREVIEW_TOOLS === "1"\s*\? require\("\.\/PizzaShopPreview"\)/);
  assert.match(read("DiaryPreviewLauncher.js"), /Play Pizza Shop/);
  const live = read("LiveLearner.js");
  // Founder, 18 December 2026: every learner sees the Pizza Shop where the test environment turns it on;
  // production builds set neither flag and leave it out.
  assert.match(
    live,
    /process\.env\.EXPO_PUBLIC_PREVIEW_TOOLS === "1" \|\| process\.env\.EXPO_PUBLIC_PIZZA_SHOP === "1"\s*\? require\("\.\/PizzaShopPreview"\)/,
  );
  assert.match(live, /page === "world" && PizzaShopPreview/);
  assert.match(live, /onPress=\{\(\) => setPage\("pizza-preview"\)\}/);
  assert.match(live, /<PizzaShopPreview\s+api=\{api\}\s+token=\{token\}\s+topicId=\{pizzaTopic\}\s+onClose=\{\(\) => setPage\(welcome \? "welcome" : "world"\)\}/);
  assert.equal((live.match(/<PizzaShopPreview\b/g) || []).length, 1);
});
test("pizza shop has only the checked bridge and no external navigation", () => {
  const source = read("PizzaShopPreview.js");
  assert.match(source, /incognito/);
  assert.match(source, /request\.url === "about:blank"/);
  assert.match(source, /allowFileAccess=\{false\}/);
  // Founder-approved bridge (PS3): every message goes through bridgeRequest; the sign-in stays here.
  assert.match(source, /onMessage=\{onMessage\}/);
  assert.match(source, /bridgeRequest\(event\.nativeEvent\.data, topicId\)/);
  assert.doesNotMatch(source, /postMessage|SecureStore|AsyncStorage|fetch\(|injectedJavaScript/);
  assert.doesNotMatch(source, /No learner rewards/);
});
test("pizza preview payload is stub or CSP-protected local HTML", () => {
  const payload = JSON.parse(read("pizzaShopPreviewPayload.json"));
  if (payload.html !== null) {
    assert.match(payload.html, /Content-Security-Policy/);
    assert.match(payload.html, /connect-src 'none'/);
    assert.match(payload.html, /Wraggies Pizza Shop/);
    assert.match(payload.html, /linkExpectedStars/);
    assert.doesNotMatch(payload.html, /mathsFirstChoices/);
    assert.match(payload.html, /mf-baking-centre/);
    assert.match(payload.html, /completePizzaBase/);
    assert.doesNotMatch(payload.html, /Smeer die sous|Strooi die kaas/);
  } else assert.equal(payload.html, null);
});

test("prepared preview keeps the baking timer and progress synchronized at 4.5 seconds", () => {
  const payload = JSON.parse(read("pizzaShopPreviewPayload.json"));
  if (payload.html === null) return;
  const html = payload.html;
  assert.match(html, /<progress id="heat" max="4\.5"/);
  const clock = html.match(/function clock\(s,dt,paused=false\)\{[\s\S]*?\n\}\nfunction bill\(s\)/);
  assert.ok(clock, "original engine clock must remain identifiable");
  const vm = require("node:vm");
  const runClock = vm.runInNewContext(clock[0].replace(/\nfunction bill\(s\)$/, "") + "\nclock", {ensure(condition) { assert.ok(condition); }});
  for (const rush of [false,true]) for (const dt of [0.125,0.25,0.5,1.5]) {
    const state = {phase:"oven",bake:0,rush,clock:0,wait:0};
    runClock(state,3);
    assert.equal(state.phase,"oven");
    runClock(state,100,true);
    assert.equal(state.bake,3);
    for (let t=0;t<1.5;t+=dt) runClock(state,dt);
    assert.equal(state.bake,4.5);
    assert.equal(state.phase,"cut");
  }
});
