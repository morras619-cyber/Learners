/**
 * LE9.26 and LE7.29: the child's and the parent's main screens on phones, a tablet, a computer
 * and a phone on its side, with big text, and on a slow or broken connection. It runs on the
 * server with the new screens on (port 3102), with one made-up family shared by every test.
 *
 * A test browser is not a phone: real devices are still to be tried (#35). The waiting times
 * are measurements only, never pass or fail: no limit has been approved (question 395).
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Browser, type Locator, type Page } from "@playwright/test";
import type { Stored } from "./stored-answers";
import {
  doubleText,
  freshVisitor,
  logIn,
  signUpConfirmedParent,
  topicInItsTerm,
  uniqueEmail,
} from "./helpers";

// One worker, in order: one family for the whole file.
test.describe.configure({ mode: "default" });
test.use({ baseURL: "http://localhost:3102", actionTimeout: 20_000 });

const SIZES = [
  ["small phone", 320, 568],
  ["phone", 360, 740],
  ["large phone", 390, 844],
  ["phone on its side", 740, 360],
  ["tablet", 768, 1024],
  ["computer", 1280, 800],
] as const;
/** Something a child taps is at least this big, both ways (CLAUDE.md). */
const TOUCH = 48;
const ANY = /./;

type Session = Awaited<ReturnType<ReturnType<Page["context"]>["storageState"]>>;
/** The one family: who is signed in, and the addresses of the screens. */
let parent: Session;
let child: Session;
let childId = "";
let eventPath = "";
let topicPath = "";

const visible = (l: Locator) => l.filter({ visible: true }).first();
const button = (page: Page, name: string | RegExp) => visible(page.getByRole("button", { name }));
const link = (page: Page, name: string | RegExp) => visible(page.getByRole("link", { name }));
const answers = (page: Page) =>
  visible(page.getByTestId("choices").or(page.getByTestId("number-pad"))).getByRole("button");
const inDays = (n: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(
    new Date(Date.now() + n * 86_400_000),
  );

async function openAs(browser: Browser, storageState?: Session) {
  const context = await browser.newContext({ storageState });
  const page = await context.newPage();
  await freshVisitor(page);
  return page;
}

test.beforeAll(async ({ browser }) => {
  test.setTimeout(120_000);
  const page = await openAs(browser);
  const email = uniqueEmail("devices");
  await signUpConfirmedParent(page, email);
  await page.goto("/account/children/new");
  // The longest nickname a child may have, so the names on the screens are tested too.
  const name = page.getByLabel("Nickname", { exact: true });
  await name.fill("Nomthandazo Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption("6");
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  // Real answers over three days: progress to show, and a teaching sitting that is ready.
  execFileSync("npx", ["tsx", "e2e/seed-journey.ts", email, "Nomthandazo Lindi"], {
    stdio: "inherit",
  });
  // A maths test next week, on the child's calendar.
  await page.goto("/account/calendar");
  const add = page.getByRole("link", { name: /^Add for/ });
  childId = (await add.getAttribute("href"))!.split("/").pop()!;
  await page.goto(`/account/calendar/add/${childId}`);
  const field = (label: string) => visible(page.getByLabel(label, { exact: true }));
  await field("Short name").fill("Maths test");
  await field("Date").fill(inDays(5));
  await field("Subject").selectOption({ label: "Mathematics" });
  await page.getByText("Term 1", { exact: true }).click();
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Add to the calendar" }).click();
  await expect(page.getByText("Added to the calendar.")).toBeVisible();
  eventPath = (await link(page, /Maths test/).getAttribute("href"))!;

  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Nomthandazo/ }).click();
  for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home/);

  await page.goto("/kids/subjects/MATH");
  topicPath = (await link(page, "COMMON FRACTIONS").getAttribute("href"))!;
  child = await page.context().storageState();
  await page.context().close();

  // Setting up the children's device signed the parent out: the parent signs in again.
  const mine = await openAs(browser);
  await logIn(mine, email);
  await expect(mine).toHaveURL(/\/account$/);
  parent = await mine.context().storageState();
  await mine.context().close();
});

/**
 * What a person would notice on this screen at this size: the page moves sideways, words are cut
 * off or off the screen, or (for a child) something to tap is too small.
 */
async function layoutProblems(page: Page, forChild: boolean) {
  return page.evaluate(
    ({ touch }) => {
      const found: string[] = [];
      const width = document.documentElement.clientWidth;
      const over = document.documentElement.scrollWidth - width;
      if (over > 0) found.push(`the page is ${over}px wider than the screen`);
      const shown = (el: Element) =>
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      // The home invitation is held to a few lines on purpose (see KNOWN).
      const held = (el: Element) =>
        el.closest("[data-board]") && getComputedStyle(el).webkitLineClamp !== "none"
          ? "the held invitation: "
          : "";
      const say = (el: Element) =>
        `${held(el)}${el.tagName} "${(el.textContent ?? "").trim().slice(0, 40)}"`;
      const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = words.nextNode(); n; n = words.nextNode()) {
        const el = n.parentElement!;
        if (!n.textContent?.trim() || !shown(el) || el.closest("svg, script, style")) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        let r = range.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        for (let box: Element | null = el; box; box = box.parentElement) {
          const cs = getComputedStyle(box);
          const b = box.getBoundingClientRect();
          const clipX = /hidden|clip/.test(cs.overflowX);
          const clipY = /hidden|clip/.test(cs.overflowY);
          // Words for screen readers only, or a part that is meant to scroll by itself.
          if ((clipX || clipY) && (b.width <= 2 || b.height <= 2)) break;
          if (/auto|scroll/.test(cs.overflowX + cs.overflowY)) {
            r = b;
            continue;
          }
          if (box === document.body || box === document.documentElement) continue;
          if (clipX && (r.right > b.right + 2 || r.left < b.left - 2)) {
            found.push(`words cut off at the side: ${say(el)}`);
            break;
          }
          if (clipY && (r.bottom > b.bottom + 4 || r.top < b.top - 4)) {
            found.push(`words cut off at the top or bottom: ${say(el)}`);
            break;
          }
          if (box.parentElement === document.body && (r.right > width + 1 || r.left < -1))
            found.push(`words off the screen: ${say(el)}`);
        }
      }
      if (touch)
        for (const el of document.querySelectorAll("a, button, summary, input, select, textarea")) {
          if (!shown(el)) continue;
          // A tick box or hidden radio is tapped by its label.
          const target = el.matches("[type=checkbox], [type=radio]")
            ? (el.closest("label") ?? el)
            : el;
          const r = target.getBoundingClientRect();
          if (r.width <= 2 || r.height <= 2) continue;
          if (Math.round(r.height) < touch || Math.round(r.width) < touch)
            found.push(
              `too small to tap: ${say(el)} ${Math.round(r.width)}x${Math.round(r.height)}`,
            );
        }
      return [...new Set(found)];
    },
    { touch: forChild ? TOUCH : 0 },
  );
}

/** Can a finger reach it: scrolled into view, not covered by something else, and working. */
const reachable = async (main: Locator) =>
  main.click({ trial: true, timeout: 5_000 }).then(
    () => null,
    (e: Error) => `the main button cannot be reached: ${e.message.split("\n")[0]}`,
  );

async function settled(page: Page) {
  await expect(page.getByText(/^Loading/).filter({ visible: true })).toHaveCount(0);
  await page.waitForLoadState("networkidle");
  // A dialog or bubble may fade in: look at the page when it stands still.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ).then(() => undefined),
  );
}

/** One screen, opened once and then looked at in every size. */
async function fitsEverySize(page: Page, name: string, main: Locator, forChild: boolean) {
  await expect(main, `${name}: its main button`).toBeVisible();
  await settled(page);
  const all: string[] = [];
  for (const [size, width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
    );
    const found = [...(await layoutProblems(page, forChild)), await reachable(main)];
    for (const f of found) if (f) all.push(`${name}, ${size} (${width}x${height}): ${f}`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  if (process.env.DEVICE_SHOTS)
    await page.screenshot({ path: `${process.env.DEVICE_SHOTS}/${name.replace(/\W+/g, "-")}.png` });
  expect.soft(all, all.join("\n")).toEqual([]);
}

async function startPractice(page: Page) {
  await page.goto("/kids/subjects/MATH");
  await (await topicInItsTerm(page, /multiplication/i)).click();
  await expect(page).toHaveURL(/\/kids\/topics\//);
  await button(page, "Start practice").click();
  await expect(page).toHaveURL(/\/kids\/practice\//, { timeout: 60_000 });
}

async function startTest(page: Page) {
  await page.goto("/kids/exams/MATH");
  await page.getByRole("checkbox").first().check();
  await button(page, "Start a practice test").click();
  await expect(page).toHaveURL(/\/kids\/test\//);
}

/** The example of the first question on a new topic: a real lesson opens by itself, the old steps
    wait for "Show me how". Seen, and closed again. */
async function closeExample(page: Page) {
  const example = page.getByRole("dialog", { name: "Let's learn!" });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1_000);
  if (!(await example.isVisible())) await button(page, "Show me how").click();
  await expect(example).toBeVisible();
  await example.getByRole("button", { name: "Close" }).click();
  await expect(example).toBeHidden();
}

/** Give one answer: tap a choice, or type a number and send it. */
async function giveAnswer(page: Page, timeout?: number) {
  const choice = visible(page.locator('[data-testid="choices"] button:not([data-tried])'));
  const pad = visible(page.getByTestId("number-pad"));
  await expect(choice.or(pad)).toBeVisible();
  if (await pad.isVisible()) {
    const box = page.getByLabel("Your answer").filter({ visible: true });
    if ((await box.inputValue()) === "")
      await pad.getByRole("button", { name: "1", exact: true }).click();
    await button(page, /^(Next|Finish|Check answer)$/).click({ timeout });
  } else await choice.click({ timeout });
}

// First, because homework waits while a test is open.
test("homework on a dropped connection: the sum stays in the box (LE9.26)", async ({ browser }) => {
  const page = await openAs(browser, child);
  const context = page.context();
  await page.goto("/kids/homework");
  const box = page.getByLabel("Type one sum from your homework");
  await box.fill("345 + 267");
  await context.setOffline(true);
  await button(page, "Look at my sum").click();
  await expect(waitNote(page)).toBeVisible();
  await calm(page);
  await expect(box).toHaveValue("345 + 267");
  await context.setOffline(false);
  await button(page, "Look at my sum").click();
  await expect(page.getByTestId("homework-sum")).toContainText("345 + 267");
  // A lost "Yes" says so; after "No" that line is gone.
  await context.setOffline(true);
  await button(page, "Yes, help me").click();
  await expect(waitNote(page)).toBeVisible();
  await context.setOffline(false);
  await button(page, /^No/).click();
  await expect(box).toBeVisible();
  await expect(waitNote(page)).toHaveCount(0);
  await context.close();
});

test("the child's main screens fit every size (LE9.26)", async ({ browser }) => {
  test.setTimeout(150_000);
  const page = await openAs(browser, child);
  const go = async (path: string) => expect((await page.goto(path))!.status(), path).toBe(200);
  const look = (name: string, main: Locator) => fitsEverySize(page, name, main, true);

  await go("/kids/home");
  await look("home", visible(page.locator("[data-board-choices] :is(a, button)")));
  await go("/kids/subjects/MATH");
  await look("subject", visible(page.locator('main a[href^="/kids/topics/"]')));
  await go(topicPath);
  await look("topic", visible(page.getByTestId("journey-cards").getByRole("button")));
  await go("/kids/progress");
  await look("my progress", visible(page.getByRole("main").getByRole("link")));
  await go("/kids/calendar");
  await look("calendar", button(page, /^(Quick check|Try a practice test)/));
  await go("/kids/exams");
  await look("exam centre", link(page, /Mathematics/));
  await go("/kids/exams/MATH");
  await look("exam topics", button(page, "Start a practice test"));
  // Homework before the practice test: homework waits while a test is open.
  await go("/kids/homework");
  const box = page.getByLabel("Type one sum from your homework");
  await box.fill("345 + 267");
  await look("homework helper", button(page, "Look at my sum"));
  await button(page, "Look at my sum").click();
  await button(page, "Yes, help me").click();
  await expect(page.getByText("One like yours")).toBeVisible();
  await look("homework example", button(page, /^Next/));
  await button(page, "Close").click();
  await look("homework, my turn", page.getByLabel("My answer"));

  await startTest(page);
  await look("practice test question", answers(page).last());

  await startPractice(page);
  await closeExample(page);
  await look("practice question", answers(page).last());

  // A teaching sitting: the lesson, then a question on my own.
  await go(topicPath);
  await button(page, /Let's learn this/).click();
  await expect(page).toHaveURL(/\/kids\/lesson\/.+\?journey=/);
  const next = button(page, /^(Next|I've got it!)/);
  await look("lesson", next);
  for (let i = 0; i < 10 && !(await button(page, "I've got it!").isVisible()); i++) {
    await next.click();
    // The step with the picture is the fullest one.
    if (i === 0) await look("lesson, next step", next);
  }
  await button(page, "I've got it!").click();
  await expect(page).toHaveURL(/\/kids\/journey\//);
  await look("teaching question", button(page, "I'm not sure yet"));

  // The game's own page; the game inside its frame is checked by pizza-shop.spec.ts.
  await go("/kids/world/pizza");
  await look("pizza shop", page.getByRole("link", { name: "Back" }));
  await page.context().close();
});

test("the parent's main pages fit every size (LE9.26)", async ({ browser }) => {
  test.setTimeout(120_000);
  const page = await openAs(browser, parent);
  const kid = `/account/children/${childId}`;
  const main = page.getByRole("main");
  const PAGES: [string, string, Locator][] = [
    ["account", "/account", button(page, "Set up this device for my children")],
    ["the child's page", kid, link(page, /is getting on/)],
    ["how it is going", `${kid}/progress`, link(page, "Topics, answers and lessons")],
    ["topics and answers", `${kid}/progress/details`, visible(main.locator("summary"))],
    ["the week", `${kid}/week`, visible(main.getByRole("link"))],
    ["the month", `${kid}/month`, visible(main.getByRole("link"))],
    ["homework", `${kid}/homework`, visible(main.getByRole("link"))],
    ["tests", `${kid}/tests`, visible(main.getByRole("link"))],
    ["class topics", `${kid}/class`, button(page, /Save/)],
    ["child's profile", `${kid}/edit`, button(page, /Save/)],
    ["calendar", "/account/calendar", link(page, /^Add for/)],
    [
      "add to the calendar",
      `/account/calendar/add/${childId}`,
      button(page, "Add to the calendar"),
    ],
    ["a calendar event", eventPath, button(page, "Save changes")],
    ["notifications", "/account/notifications", button(page, ANY)],
  ];
  for (const [name, path, target] of PAGES) {
    expect((await page.goto(path))!.status(), path).toBe(200);
    await fitsEverySize(page, `parent: ${name}`, target, false);
  }
  await page.context().close();
});

/**
 * Known and still open: the home invitation is held to three lines, so that its two buttons stay on
 * the first screen of a phone (LE2.16). With text twice as large a long sentence ends in "...".
 */
const KNOWN = /^\/kids\/home: words cut off at the top or bottom: the held invitation: /;

test("text twice as large: nothing is cut off or out of reach (LE9.26)", async ({ browser }) => {
  test.setTimeout(90_000);
  const all: string[] = [];
  for (const [session, path, target] of [
    [child, "/kids/home", (p: Page) => visible(p.locator("[data-board-choices] :is(a, button)"))],
    [child, "/kids/progress", (p: Page) => visible(p.getByRole("main").getByRole("link"))],
    [child, "/kids/exams/MATH", (p: Page) => button(p, "Start a practice test")],
    [child, "/kids/homework", (p: Page) => button(p, "Look at my sum")],
    [parent, "/account", (p: Page) => button(p, "Set up this device for my children")],
    [
      parent,
      `/account/children/${childId}/progress`,
      (p: Page) => link(p, "Topics, answers and lessons"),
    ],
  ] as const) {
    const page = await openAs(browser, session);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await expect(target(page)).toBeVisible();
    await settled(page);
    await doubleText(page);
    if (process.env.DEVICE_SHOTS)
      await page.screenshot({
        path: `${process.env.DEVICE_SHOTS}/big${path.replace(/\W+/g, "-").slice(0, 30)}.png`,
      });
    const found = [...(await layoutProblems(page, false)), await reachable(target(page))];
    for (const f of found) if (f && !KNOWN.test(`${path}: ${f}`)) all.push(`${path}: ${f}`);
    await page.context().close();
  }
  // A question, in practice and in a practice test: what a child reads most.
  for (const [name, start] of [
    ["practice question", async (p: Page) => startPractice(p).then(() => closeExample(p))],
    ["practice test question", startTest],
  ] as const) {
    const page = await openAs(browser, child);
    await page.setViewportSize({ width: 390, height: 844 });
    await start(page);
    await expect(answers(page).last()).toBeVisible();
    await settled(page);
    await doubleText(page);
    const found = [...(await layoutProblems(page, false)), await reachable(answers(page).last())];
    for (const f of found) if (f) all.push(`${name}: ${f}`);
    await page.context().close();
  }
  expect(all, all.join("\n")).toEqual([]);
});

/** The answers the page sends to the server (each is a POST of a server action). */
function countSends(page: Page) {
  const sent = { count: 0 };
  page.on("request", (r) => {
    if (r.method() === "POST" && r.headers()["next-action"]) sent.count++;
  });
  return sent;
}

const waitNote = (page: Page) => visible(page.getByTestId("answer-wait"));
const calm = async (page: Page) => {
  await expect(page.getByTestId("kids-error-screen")).toHaveCount(0);
  await expect(
    page.getByText(/something went wrong|error|failed/i).filter({ visible: true }),
  ).toHaveCount(0);
};

test("a cheap phone on slow data: screens work, and a slow answer is sent once (LE9.26, LE7.29)", async ({
  browser,
}) => {
  test.setTimeout(240_000);
  const page = await openAs(browser, child);
  await page.setViewportSize({ width: 360, height: 740 });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  // About slow 3G (400 kbit/s, 2 seconds to answer) on a processor five times slower.
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 2000,
    downloadThroughput: 50_000,
    uploadThroughput: 50_000,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 5 });
  const measured: string[] = [];
  let bytes = 0;
  cdp.on("Network.loadingFinished", (e) => void (bytes += e.encodedDataLength));
  const timed = async (
    name: string,
    act: () => Promise<unknown>,
    ready: () => Promise<unknown>,
  ) => {
    const from = Date.now();
    bytes = 0;
    await act();
    await ready();
    measured.push(
      `${name}: ${((Date.now() - from) / 1000).toFixed(1)} s, ${Math.round(bytes / 1000)} kB`,
    );
  };
  const slow = { timeout: 90_000 };
  const usable = (l: Locator) => l.click({ trial: true, ...slow });

  await timed(
    "home, first visit",
    () => page.goto("/kids/home", { waitUntil: "commit", ...slow }),
    () => usable(visible(page.locator("[data-board-choices] :is(a, button)"))),
  );
  await timed(
    "exam topics",
    () => page.goto("/kids/exams/MATH", { waitUntil: "commit", ...slow }),
    () => usable(button(page, "Start a practice test")),
  );
  await page.getByRole("checkbox").first().check();
  await timed(
    "practice test, first question",
    () => button(page, "Start a practice test").click(),
    async () => {
      await page.waitForURL(/\/kids\/test\//, { waitUntil: "commit", ...slow });
      await usable(answers(page).first());
    },
  );
  await expect(page.getByText(/^Question 1 of \d+$/)).toBeVisible();

  const sent = countSends(page);
  // The question can be read before the phone has finished getting it ready. A calm line says so; a
  // tap in those seconds does nothing yet, so a child taps again. The first tap that works shows a calm word.
  await expect(page.getByTestId("getting-ready")).toBeVisible();
  await timed(
    "practice test, until a tap on an answer works",
    () =>
      expect(async () => {
        await giveAnswer(page, 1_000);
        await expect(waitNote(page)).toBeVisible({ timeout: 2_500 });
      }).toPass(slow),
    async () => undefined,
  );
  await timed(
    "that answer, until the next question",
    async () => {
      // While it is on its way, a second tap does nothing.
      await calm(page);
      const choices = visible(page.getByTestId("choices"));
      const again = (await choices.isVisible())
        ? choices.getByRole("button").last()
        : button(page, "Next");
      await expect(again).toBeDisabled();
      await again.dispatchEvent("click");
    },
    () => expect(page.getByText(/^Question 2 of \d+$/)).toBeVisible(slow),
  );
  expect(sent.count, "the answer was sent once").toBe(1);
  expect(stored(page)).toMatchObject({ answered: 1, attempts: [{ index: 0 }] });
  await expect(page.getByTestId("getting-ready")).toHaveCount(0);
  await expect(waitNote(page)).toHaveCount(0);

  // Measurements, not limits: this computer slowed down, not a real phone.
  console.log(`Slow phone, measured (no limit set):\n  ${measured.join("\n  ")}`);
  test.info().annotations.push({ type: "measured", description: measured.join("; ") });
  await page.context().close();
});

test("tapping Next again and again on a slow phone still brings the next question (LE9.26)", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const page = await openAs(browser, child);
  await startPractice(page);
  await closeExample(page);
  const right = stored(page).next!.right;
  await sendAnswer(page, right);
  await expect(visible(page.locator("[data-result]"))).toBeVisible();
  // The next question takes two seconds to come. Each tap once asked for it anew and threw away
  // what was on its way, so an impatient child stayed on "One moment...".
  let asked = 0;
  await page.route("**/kids/practice/**", async (route) => {
    const r = route.request();
    if (r.method() !== "GET" || !r.headers()["rsc"]) return route.fallback();
    asked++;
    await new Promise((done) => setTimeout(done, 2_000));
    await route.continue().catch(() => undefined);
  });
  const next = button(page, /^Next/);
  for (let tap = 0; tap < 20 && (await next.isVisible()); tap++) {
    await next.click({ timeout: 1_000 }).catch(() => undefined);
    await page.waitForTimeout(250);
  }
  await expect(page.getByText(/^Question 2 of \d+$/).filter({ visible: true })).toBeVisible();
  expect(asked, "the next question was asked for once").toBe(1);
  await page.context().close();
});

/** The server gets the next answer, but its reply never reaches the phone. */
async function loseNextReply(page: Page) {
  let lost = false;
  await page.route("**/*", async (route) => {
    const r = route.request();
    if (lost || r.method() !== "POST" || !r.headers()["next-action"]) return route.fallback();
    lost = true;
    await route.fetch();
    await route.abort("connectionreset");
  });
}

/** What the server has on record for the round on screen (its address ends in the round's id). */
function stored(page: Page): Stored {
  const id = new URL(page.url()).pathname.split("/").pop()!;
  const out = execFileSync("npx", ["tsx", "e2e/stored-answers.ts", id], { encoding: "utf8" });
  return JSON.parse(out.trim().split("\n").pop()!) as Stored;
}

/** Send this practice answer: a number to type, or the place of a choice. */
async function sendAnswer(page: Page, answer: string) {
  const pad = visible(page.getByTestId("number-pad"));
  const choices = visible(page.getByTestId("choices"));
  await expect(pad.or(choices)).toBeVisible();
  if (await pad.isVisible()) {
    await page.getByLabel("Your answer").filter({ visible: true }).fill(answer);
    await button(page, "Check answer").click();
  } else await choices.getByRole("button").nth(Number(answer)).click();
}

/** Do it twice: the first reply is lost, the second time the same thing is sent again. */
async function twice(page: Page, act: () => Promise<void>) {
  await loseNextReply(page);
  await act();
  await expect(waitNote(page)).toContainText("Tap again to send it");
  await calm(page);
  await act();
  await expect(waitNote(page)).toHaveCount(0);
  await page.unrouteAll();
}

test("a practice test on a dropped connection: one answer each, nothing typed is lost (LE9.26)", async ({
  browser,
}) => {
  const page = await openAs(browser, child);
  // The answer cannot leave the phone: calm words, the same question, and what was typed is still
  // there. Back online, the same tap sends it.
  await startTest(page);
  await expect(page.getByText(/^Question 1 of \d+$/)).toBeVisible();
  const prompt = (await visible(page.getByTestId("prompt")).textContent())!;
  await page.context().setOffline(true);
  await giveAnswer(page);
  await expect(waitNote(page)).toContainText("Tap again to send it");
  await calm(page);
  expect(await visible(page.getByTestId("prompt")).textContent()).toBe(prompt);
  if (await visible(page.getByTestId("number-pad")).isVisible())
    await expect(page.getByLabel("Your answer").filter({ visible: true })).toHaveValue("1");
  expect(stored(page).attempts).toHaveLength(0);
  await page.context().setOffline(false);
  await giveAnswer(page);
  await expect(page.getByText(/^Question 2 of \d+$/)).toBeVisible();
  await expect(waitNote(page)).toHaveCount(0);

  // The server has the answer but the reply is lost: sending it again moves on by one only.
  await twice(page, () => giveAnswer(page));
  await expect(page.getByText(/^Question 3 of \d+$/)).toBeVisible();
  const kept = stored(page);
  expect(kept.attempts.map((a) => a.index)).toEqual([0, 1]);
  expect(kept.answered).toBe(2);
  expect(kept.correct).toBe(kept.attempts.filter((a) => a.right).length);
  await page.context().close();
});

test("practice on a dropped connection: the child still sees how it went, and it counts once (LE9.26)", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const page = await openAs(browser, child);
  await startPractice(page);
  await closeExample(page);
  const question = (n: number) => visible(page.getByText(new RegExp(`^Question ${n} of \\d+$`)));
  const result = visible(page.locator("[data-result]"));
  const next = () => button(page, /^Next/).click();

  // Right: the child is told so, the second time.
  const one = stored(page).next!.right;
  await twice(page, () => sendAnswer(page, one));
  await expect(result).toHaveAttribute("data-result", "right");
  expect(stored(page)).toMatchObject({ answered: 1, correct: 1, attempts: [{ right: true }] });
  await next();
  await expect(question(2)).toBeVisible();

  // Wrong: help comes, and the first try stays the only one that counts.
  const two = stored(page).next!.wrong;
  await twice(page, () => sendAnswer(page, two));
  const showAnswer = button(page, "Show me the answer");
  await expect(showAnswer).toBeVisible();
  await expect(question(2)).toBeVisible();
  expect(stored(page)).toMatchObject({ answered: 2, correct: 1 });

  // "Show me the answer": the answer and why, not just the next question.
  await twice(page, () => showAnswer.click());
  await expect(result).toHaveAttribute("data-outcome", "shown");
  await expect(visible(page.getByTestId("right-answer"))).toBeVisible();
  expect(stored(page).attempts[1]).toMatchObject({ right: false, tries: 1 });
  await next();
  await expect(question(3)).toBeVisible();

  // Another answer the second time: the first one stands, and no result is made up.
  const three = stored(page).next!;
  await loseNextReply(page);
  await sendAnswer(page, three.right);
  await expect(waitNote(page)).toBeVisible();
  await sendAnswer(page, three.wrong);
  await expect(question(4)).toBeVisible();
  await page.unrouteAll();
  const kept = stored(page);
  expect(kept).toMatchObject({ answered: 3, correct: 2 });
  expect(kept.attempts.map((a) => [a.index, a.right])).toEqual([
    [0, true],
    [1, false],
    [2, true],
  ]);
  // The new question's hint is known to be unopened, so an answer alone counts as alone.
  const note = () =>
    page.evaluate(
      (id) => sessionStorage.getItem(`wraggies.hint.v1.${id}`),
      page.url().split("/").pop(),
    );
  expect(await note()).toBe("[3,false]");

  // "Show me how" that could not come says so, and that is gone once the child answers.
  await page.context().setOffline(true);
  await button(page, "Show me how").click();
  await expect(waitNote(page)).toBeVisible();
  await page.context().setOffline(false);
  await sendAnswer(page, kept.next!.right);
  await expect(result).toHaveAttribute("data-result", "right");
  await expect(waitNote(page)).toHaveCount(0);
  await page.context().close();
});

test("practise with hints on a dropped connection: the explanation still comes (LE9.26)", async ({
  browser,
}) => {
  const out = execFileSync("npx", ["tsx", "e2e/start-skill-practice.ts", childId], {
    encoding: "utf8",
  });
  const round = JSON.parse(out.trim().split("\n").pop()!) as {
    sessionId: string;
    wrong: number;
    right: number;
  };
  const page = await openAs(browser, child);
  await page.goto(`/kids/checkup/${round.sessionId}`);
  const choices = visible(page.getByTestId("choices")).getByRole("button");
  await expect(choices.first()).toBeVisible();
  const prompt = (await visible(page.getByTestId("prompt")).textContent())!;

  // Wrong, and the reply is lost: sent again, the help comes for the same question.
  await twice(page, () => choices.nth(round.wrong).click());
  await expect(visible(page.getByTestId("help-again"))).toBeVisible();
  expect(await visible(page.getByTestId("prompt")).textContent()).toBe(prompt);
  await showAnswerTwice(page);
  expect(stored(page)).toMatchObject({
    answered: 1,
    correct: 0,
    attempts: [{ index: 0, right: false, tries: 1 }],
  });

  // Right, and the reply is lost: the child still hears it was right, and it counts once.
  await button(page, /^Next/).click();
  // The next question may be worded the same, so wait for the last result to go.
  await expect(page.locator("[data-result]")).toHaveCount(0);
  await twice(page, () => choices.nth(round.right).click());
  await expect(visible(page.locator("[data-result=right]"))).toBeVisible();
  expect(stored(page)).toMatchObject({ answered: 2, correct: 1 });
  await page.context().close();
});

/** "Show me the answer", its reply lost once: the child still gets the answer and why. */
async function showAnswerTwice(page: Page) {
  await twice(page, () => button(page, "Show me the answer").click());
  await expect(visible(page.locator("[data-result]"))).toHaveAttribute("data-outcome", "shown");
  await expect(visible(page.getByTestId("right-answer"))).toBeVisible();
}

test("a teaching sitting on a dropped connection carries on (LE9.26)", async ({ browser }) => {
  const page = await openAs(browser, child);
  await page.goto(topicPath);
  const card = visible(page.getByTestId("journey-cards").getByRole("button"));
  await card.click();
  const notSure = button(page, "I'm not sure yet");
  const next = button(page, /^(Next|I've got it!)/);
  for (let i = 0; i < 12; i++) {
    await expect(next.or(notSure).first()).toBeVisible();
    if (await notSure.isVisible()) break;
    await next.click();
  }
  const question = visible(page.getByTestId("prompt"));
  const asked = (await question.textContent())!;
  await twice(page, () => notSure.click());
  // The child reads the same kind words as always, then moves on.
  await expect(visible(page.locator("[data-result=saved]"))).toBeVisible();
  await expect(page.locator("[data-result=right], [data-result=wrong]")).toHaveCount(0);
  await button(page, /^(Next|See my results)$/).click();
  const finished = link(page, "Back to the topic");
  await expect(async () => {
    const now = (await finished.isVisible()) ? "" : await question.textContent({ timeout: 500 });
    expect(now).not.toBe(asked);
  }).toPass();
  await expect(page).toHaveURL(/\/kids\/journey\//);
  await expect(finished.or(question).first()).toBeVisible();
  await calm(page);

  // To the end of today's sitting, then extra practice, where help follows a wrong try.
  for (let i = 0; i < 8; i++) {
    await expect(notSure.or(finished).first()).toBeVisible();
    if (await finished.isVisible()) break;
    await notSure.click();
    await button(page, /^(Next|See my results)$/).click();
  }
  await finished.click();
  await button(page, "Practise more").click();
  await twice(page, () => notSure.click());
  await showAnswerTwice(page);
  expect(stored(page)).toMatchObject({ answered: 1, attempts: [{ index: 0, tries: 1 }] });
  await page.context().close();
});

// Last, because the child logs out here.
test("who is learning, and the PIN, fit every size (LE9.26)", async ({ browser }) => {
  const page = await openAs(browser, child);
  await page.goto("/kids/home");
  await button(page, "Log out").click();
  await expect(page).toHaveURL(/\/kids$/);
  await fitsEverySize(page, "who is learning", link(page, /Nomthandazo/), true);
  await page.goto(`/kids/${childId}`);
  await fitsEverySize(page, "pin", page.getByRole("button", { name: "0", exact: true }), true);
  await page.context().close();
});
