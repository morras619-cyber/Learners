// #83: a parent signs in to the phone's parent area through the website in the phone's browser. The
// server's side is src/lib/parent-phone.db.test.ts; here, what the phone sends, keeps and forgets.
const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { sampleParent, SAMPLE_CHILDREN } = require("../parentSample.cjs");
const { SIGN_IN_WORDS } = require("../parentSignInWords.cjs");
const { createParentApi } = require("../parentApi.cjs");
const { React, loadScreen, render, opened, stored } = require("./fixtures/renderNative.cjs");
const { default: ParentSignIn } = loadScreen("ParentSignIn.js");

const BASE = "https://preview.example.test";
const REQUEST = "r".repeat(22);
const SECRET = "s".repeat(43);
const TOKEN = "t".repeat(43);
const [w, af] = SIGN_IN_WORDS;
beforeEach(() => (opened.length = 0));

/** The website, in small: it answers as src/lib/mobile-parent-api.ts does. */
function website(over = {}) {
  const calls = [];
  const reply = (status, body) => ({ ok: status < 300, status, url: "", json: async () => body });
  const site = { calls, over: false, started: 0 };
  const sample = sampleParent();
  site.fetcher = async (url, init) => {
    const { pathname, searchParams } = new URL(url);
    const at = pathname.replace("/api/mobile/v1/parent", "");
    calls.push({ at, auth: init.headers.Authorization, body: init.body && JSON.parse(init.body), url });
    if (over[at]) return reply(...over[at]);
    if (at === "/sign-in/start") {
      site.started++;
      return reply(201, { request: REQUEST, secret: SECRET, path: "/ignored" });
    }
    if (at === "/sign-in/finish")
      return JSON.parse(init.body).code === "123456"
        ? reply(200, { parentToken: TOKEN, seconds: 20 })
        : reply(400, { error: "bad_code" });
    if (at === "/sign-in/end") return reply(200, { ok: true });
    if (site.over || init.headers.Authorization !== `Parent ${TOKEN}`)
      return reply(401, { error: "unauthorized" });
    return reply(200, await sample.load("home", { language: searchParams.get("language") }));
  };
  return site;
}
const show = async (site, onClose = () => {}) =>
  render(React.createElement(ParentSignIn, { base: BASE, fetcher: site.fetcher, onClose }));
async function signedIn(site, onClose) {
  const screen = await show(site, onClose);
  await screen.tap(w.open);
  await screen.type(w.code, "123456");
  await screen.tap(w.enter);
  assert.match(screen.text(), /Neo/);
  return screen;
}

test("the way in: the website's page, the code, the parent's own family", async () => {
  const site = website();
  const screen = await signedIn(site);
  // The browser gets the request number alone: never the secret, and no way back into the app.
  assert.deepEqual(opened, [`${BASE}/account/phone-sign-in?request=${REQUEST}`]);
  const finish = site.calls.find((c) => c.at === "/sign-in/finish");
  assert.deepEqual(finish.body, { request: REQUEST, secret: SECRET, code: "123456" });
  assert.equal(finish.auth, undefined);
  const home = site.calls.at(-1);
  assert.deepEqual([home.at, home.auth], ["/home", `Parent ${TOKEN}`]);
  for (const c of site.calls) for (const s of [SECRET, TOKEN]) assert.ok(!c.url.includes(s));
  assert.equal(stored.size ?? Object.keys(stored).length, 0, "nothing is kept on the phone");
  await screen.close();
});

test("waiting in the browser keeps the request; leaving the open area closes it at once", async () => {
  const site = website();
  const screen = await show(site);
  await screen.tap(w.open);
  await screen.appState("background");
  await screen.appState("active");
  await screen.type(w.code, "12 34-56");
  await screen.tap(w.enter);
  assert.match(screen.text(), /Neo/);
  await screen.appState("background");
  assert.doesNotMatch(screen.text(), /Neo/);
  assert.ok(screen.text().includes(w.ended));
  assert.deepEqual([site.calls.at(-1).at, site.calls.at(-1).auth], ["/sign-in/end", `Parent ${TOKEN}`]);
  await screen.appState("active");
  assert.doesNotMatch(screen.text(), /Neo/);
  await screen.close();
});

test("leaving the app while the code is being checked: it does not open by itself", async () => {
  const site = website();
  let answer;
  const held = new Promise((done) => (answer = done));
  const quick = site.fetcher;
  site.fetcher = async (url, init) => {
    const reply = await quick(url, init);
    if (url.endsWith("/sign-in/finish")) await held;
    return reply;
  };
  const screen = await show(site);
  await screen.tap(w.open);
  await screen.type(w.code, "123456");
  await screen.tap(w.enter);
  await screen.appState("background");
  answer();
  await screen.settle();
  await screen.appState("active");
  assert.doesNotMatch(screen.text(), /Neo/);
  assert.ok(screen.text().includes(w.ended));
  assert.deepEqual(
    [site.calls.at(-1).at, site.calls.at(-1).auth],
    ["/sign-in/end", `Parent ${TOKEN}`],
  );
  await screen.close();
});

test("closing it tells the server; an ended sign-in shows the way in again, no old pages", async () => {
  let closed = 0;
  const one = website();
  const first = await signedIn(one, () => closed++);
  await first.tap("Close");
  assert.equal(closed, 1);
  assert.equal(one.calls.at(-1).at, "/sign-in/end");
  await first.close();

  const two = website();
  const second = await signedIn(two);
  two.over = true;
  await second.tap("Wys in Afrikaans");
  assert.doesNotMatch(second.text(), /Neo/);
  assert.ok(second.text().includes(w.ended));
  await second.close();
});

test("refusals in plain words, in both languages; an old request starts again", async () => {
  const wrong = await show(website());
  await wrong.tap(w.open);
  await wrong.type(w.code, "999999");
  await wrong.tap(w.enter);
  assert.ok(wrong.text().includes(w.errors.bad_code));
  await wrong.tap(w.otherLanguage);
  assert.ok(wrong.text().includes(af.errors.bad_code));
  await wrong.close();

  for (const [at, answer, message, starts] of [
    ["/sign-in/start", [404, { error: "not_available" }], "not_available"],
    ["/sign-in/start", [429, { error: "busy" }], "busy"],
    ["/sign-in/start", [500, { error: "boom" }], "other"],
    ["/sign-in/start", [201, { request: "../../evil", secret: SECRET }], "other"],
    ["/sign-in/finish", [404, { error: "not_found" }], "not_found", true],
  ]) {
    const before = opened.length;
    const screen = await show(website({ [at]: answer }));
    await screen.tap(w.open);
    if (starts) {
      await screen.type(w.code, "123456");
      await screen.tap(w.enter);
      assert.ok(screen.buttons().some((b) => screen.nameOf(b).includes(w.open)));
    } else assert.equal(opened.length, before, "no browser is opened");
    assert.ok(screen.text().includes(w.errors[message]), message);
    await screen.close();
  }
});

test("each reply has its own address, with its choices and nothing else", async () => {
  const urls = [];
  const source = createParentApi(BASE, async (url) => {
    urls.push(url.replace(`${BASE}/api/mobile/v1/parent`, ""));
    return { ok: true, status: 200, url: "", json: async () => ({}) };
  }).source(TOKEN, () => {});
  const childId = SAMPLE_CHILDREN[0];
  for (const [name, p] of [
    ["home", {}],
    ["calendar", { weeks: "12" }],
    ["ready", { eventId: "e/1" }],
    ["progress", { childId, period: "week", subject: "MATH" }],
    ["week", { childId, week: "2027-01-18" }],
    ["month", { childId, month: "2027-01" }],
    ["lessons", { childId }],
    ["tests", { childId }],
    ["test", { childId, testId: "t1" }],
  ])
    await source.load(name, { ...p, language: "af" });
  const c = `/children/${childId}`;
  assert.deepEqual(urls, [
    "/home?language=af",
    "/calendar?language=af&weeks=12",
    "/events/e%2F1/ready?language=af",
    `${c}/progress?language=af&subject=MATH&period=week`,
    `${c}/week?language=af&week=2027-01-18`,
    `${c}/month?language=af&month=2027-01`,
    `${c}/lessons?language=af`,
    `${c}/tests?language=af`,
    `${c}/tests/t1?language=af`,
  ]);
});

test("nothing is stored or logged, and the password is never typed in the app", () => {
  for (const f of ["ParentSignIn.js", "parentApi.cjs"])
    assert.doesNotMatch(
      fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/\/\*[^]*?\*\/|\/\/.*/g, ""),
      /SecureStore|AsyncStorage|[Pp]assword|console\./,
      f,
    );
});
