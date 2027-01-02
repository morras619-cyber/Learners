/**
 * The founder's request of 2 January 2027: on a parent's result pages a tick or a cross stands on
 * every answer, always with its word, and an Afrikaans parent reads no English title. On the
 * server with PARENT_DASHBOARD on (port 3103). Made-up families only.
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { bigTargets, check } from "./a11y";
import { doubleText, freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";

const BASE = "http://localhost:3103";
test.use({ baseURL: BASE, actionTimeout: 20_000 });
test.beforeEach(({ page }) => freshVisitor(page));

const SIZES = [
  [320, 640],
  [375, 812],
  [812, 375],
  [768, 1024],
  [1280, 800],
] as const;
const WORDS = {
  en: {
    state: { right: "Right", wrong: "Wrong", partly: "Partly right", waiting: "Waiting for you" },
    correct: "Right answer",
    title: "Maths test",
    marks: "16 out of 20 marks",
    counts: ["16 right", "4 wrong"],
  },
  af: {
    state: { right: "Reg", wrong: "Verkeerd", partly: "Deels reg", waiting: "Wag vir u" },
    correct: "Regte antwoord",
    title: "Wiskundetoets",
    marks: "16 uit 20 punte",
    counts: ["16 reg", "4 verkeerd"],
  },
} as const;

/** A parent with one made-up Grade 6 child and three finished practice tests. */
async function family(page: Page) {
  const email = uniqueEmail("results");
  await signUpConfirmedParent(page, email);
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption("6");
  await page.getByRole("radio", { name: /^Afrikaans Home Language/ }).check();
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  execFileSync("npx", ["tsx", "e2e/seed-test-results.ts", email, "Lindi"], { stdio: "inherit" });
  await page.goto("/account");
  await expect(page).toHaveURL(/\/account\/dashboard\/[0-9a-f-]{36}$/);
  return page.url().split("/").at(-1)!;
}
const speak = (page: Page, value: "en" | "af") =>
  page.context().addCookies([{ name: "learners.parent_language", value, url: BASE }]);
/** No sideways scrolling. */
const fits = async (page: Page, name: string) =>
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
    `${name}: wider than the screen`,
  ).toBeLessThanOrEqual(0);

test("right, wrong, partly right and waiting each show a mark and a word, in both languages", async ({
  page,
}) => {
  test.setTimeout(300_000);
  const child = await family(page);
  for (const language of ["en", "af"] as const) {
    const w = WORDS[language];
    await speak(page, language);
    const list = `/account/children/${child}/tests`;

    // The dashboard and the list: the title in the parent's language, the marks, and the counts.
    await page.setViewportSize({ width: 375, height: 812 });
    for (const address of [`/account/dashboard/${child}?view=tests`, list]) {
      await page.goto(address);
      const row = page.locator(`a[href*="/tests/"]`).filter({ hasText: w.title }).first();
      await expect(row).toBeVisible();
      for (const [i, count] of w.counts.entries()) {
        const part = row.getByTestId("result-counts").locator("> span").nth(i);
        await expect(part).toHaveText(count);
        await expect(part.locator("svg")).toBeVisible();
      }
      if (language === "af") await expect(page.getByText("Maths test")).toHaveCount(0);
      await check(page, `${address} ${language}`);
      await fits(page, `${address} ${language}`);
    }

    // The science test has all four kinds of answer.
    await page.goto(list);
    await page
      .locator(`a[href*="/tests/"]`)
      .filter({ has: page.locator('[data-mark="partly"]') })
      .click();
    await expect(page.locator("#answers")).toBeVisible();
    for (const [state, word] of Object.entries(w.state)) {
      const answer = page.locator(`li[data-state="${state}"]`).first();
      const badge = answer.getByTestId("result-badge");
      await expect(badge).toHaveText(word);
      await expect(badge.locator(`svg[data-mark="${state}"]`)).toBeVisible();
      // The same mark, with the same word for a screen reader, leads to this answer.
      const id = (await answer.getAttribute("id"))!;
      const mark = page.getByTestId("glance").locator(`a[href$="#${id}"]`);
      await expect(mark).toContainText(word);
      await expect(mark.locator(`svg[data-mark="${state}"]`)).toBeVisible();
    }
    await expect(page.locator('li[data-state="wrong"]').first()).toContainText(w.correct);
    await expect(page.locator('li[data-state="right"]').first()).not.toContainText(w.correct);
    // Partly right is not among the wrong ones, and not among the right ones.
    await expect(page.locator('li[data-state="partly"][data-result="right"]')).toHaveCount(0);
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await fits(page, `report ${language} ${width}`);
    }
    await page.setViewportSize({ width: 375, height: 812 });
    await bigTargets(page, `report ${language}`);
    await check(page, `report ${language}`);

    // Only what was not fully right, and back.
    await page.locator('a[href*="show=missed"]').click();
    await expect(page.locator('li[data-state="right"]').first()).toBeHidden();
    await expect(page.locator('li[data-state="wrong"]').first()).toBeVisible();

    // Text twice as large, with the marking guide of a waiting answer open.
    await page.goto(page.url().split(/[?#]/)[0]);
    const waits = page.locator('li[data-state="waiting"]').first();
    await page
      .locator(`[data-testid="glance"] a[href="#${await waits.getAttribute("id")}"]`)
      .click();
    await expect(waits.locator("details")).toHaveAttribute("open", "");
    for (const width of [375, 320]) {
      await page.setViewportSize({ width, height: 812 });
      if (width === 375) await doubleText(page);
      await fits(page, `report ${language} ${width}, text twice as large`);
      const box = (await waits.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      // Nothing inside the card is cut off.
      expect(await waits.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    }

    // The maths test, by its name and its mark.
    await page.goto(list);
    await page.locator(`a[href*="/tests/"]`).filter({ hasText: w.title }).click();
    await expect(page.getByRole("heading", { name: w.title })).toBeVisible();
    await expect(page.getByText(w.marks).first()).toBeVisible();
  }
});

/** FD-0143: one answer at a time, sideways. */
const DECK = {
  en: {
    at: (n: number) => `Question ${n} of 20`,
    next: "Next question",
    previous: "Previous question",
    all: "All",
    missed: "Not fully right",
  },
  af: {
    at: (n: number) => `Vraag ${n} van 20`,
    next: "Volgende vraag",
    previous: "Vorige vraag",
    all: "Almal",
    missed: "Nie heeltemal reg nie",
  },
} as const;

test("the answers swipe sideways, one card at a time: swipe, arrows, numbers, keys, filter, saving", async ({
  page,
  browser,
}) => {
  test.setTimeout(400_000);
  const child = await family(page);
  const list = `/account/children/${child}/tests`;
  await page.goto(list);
  const report = (await page
    .locator(`a[href*="/tests/"]`)
    .filter({ has: page.locator('[data-mark="partly"]') })
    .getAttribute("href"))!;
  const at = page.getByTestId("position");
  const card = (n: number) => page.locator(`#answer-${n}`);
  const cards = page.getByTestId("cards");
  /** This card stands on the screen, is the only one Tab can reach, and the row is as high as it. */
  const on = async (n: number, say: (n: number) => string) => {
    await expect(at).toHaveText(say(n));
    await expect(page.locator('li[id^="answer-"]:not([inert])')).toHaveCount(1);
    await expect(page.locator('li[id^="answer-"]:not([inert])')).toHaveId(`answer-${n}`);
    await expect(page.locator('[data-testid="glance"] a[aria-current="true"]')).toHaveAttribute(
      "href",
      `#answer-${n}`,
    );
    await expect
      .poll(async () => {
        const [row, own] = [(await cards.boundingBox())!, (await card(n).boundingBox())!];
        return (
          own.x >= row.x - 1 &&
          own.x + own.width <= row.x + row.width + 1 &&
          Math.abs(row.height - own.height - 28) <= 2
        );
      })
      .toBe(true);
    await expect(card(n)).toBeInViewport();
  };

  for (const language of ["en", "af"] as const) {
    const w = DECK[language];
    await speak(page, language);
    for (const width of [320, 375, 1280]) {
      const name = `${language} ${width}`;
      await page.setViewportSize({ width, height: 812 });
      await page.goto(report);
      await on(1, w.at);
      const button = (label: string) =>
        page.getByRole("button", { name: label }).and(page.locator(":visible"));
      // The next card peeks in, so it is plain that there is more.
      const row = (await cards.boundingBox())!;
      const second = (await card(2).boundingBox())!;
      expect(second.x, name).toBeLessThan(row.x + row.width - 8);

      // Arrows.
      await expect(button(w.previous)).toHaveAttribute("aria-disabled", "true");
      await button(w.next).click();
      await on(2, w.at);
      await expect(page.getByTestId("said")).toContainText(w.at(2));
      await button(w.previous).click();
      await on(1, w.at);

      // The browser's own sideways scroll, as a finger makes it.
      await cards.evaluate((el) => el.scrollBy({ left: el.clientWidth * 0.7, behavior: "smooth" }));
      await on(2, w.at);

      // A number, near and far.
      await page.locator('[data-testid="glance"] a[href="#answer-20"]').click();
      await on(20, w.at);
      await expect(button(w.next)).toHaveAttribute("aria-disabled", "true");

      // Keys.
      await cards.focus();
      await page.keyboard.press("ArrowLeft");
      await on(19, w.at);
      await page.keyboard.press("ArrowRight");
      await on(20, w.at);

      // Only what was not fully right; the arrows then step over the rest.
      await page.getByRole("link", { name: w.missed, exact: true }).click();
      await expect(page.locator('li[data-state="right"]').first()).toBeHidden();
      const missed = page.locator('li[data-state="wrong"], li[data-state="partly"]');
      expect(await missed.count()).toBeGreaterThan(1);
      const number = async (i: number) =>
        Number((await missed.nth(i).getAttribute("id"))!.split("-")[1]);
      await on(await number(0), w.at);
      await button(w.next).click();
      await on(await number(1), w.at);
      await page.getByRole("link", { name: w.all, exact: true }).click();
      await on(await number(1), w.at);

      // "To check" opens its card, and the keyboard goes there too.
      const waiting = page.locator('section[aria-labelledby="to-check"] a').last();
      const n = Number((await waiting.getAttribute("href"))!.split("-")[1]);
      await waiting.click();
      await on(n, w.at);
      await expect(cards).toBeFocused();
      await fits(page, name);
      if (width === 375) await check(page, `cards ${name}`);
    }
  }

  // Ticks not saved yet stay while the parent looks at another card; saving comes back to this one.
  const say = DECK.af.at;
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(report);
  const open = page.locator('li[data-state="waiting"]').last();
  const id = (await open.getAttribute("id"))!;
  const n = Number(id.split("-")[1]);
  await page.locator(`[data-testid="glance"] a[href="#${id}"]`).click();
  await on(n, say);
  await card(n).getByRole("checkbox").first().check();
  await page.locator('[data-testid="glance"] a[href="#answer-1"]').click();
  await on(1, say);
  await page.locator(`[data-testid="glance"] a[href="#${id}"]`).click();
  await on(n, say);
  await expect(card(n).getByRole("checkbox").first()).toBeChecked();
  await card(n).locator('button[type="submit"]').click();
  await expect(page).toHaveURL(new RegExp(`notice=checked&q=${n}`));
  await on(n, say);
  await expect(card(n)).not.toHaveAttribute("data-state", "waiting");

  // Less motion asked for: the card is there at once.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(report);
  await page.locator('[data-testid="glance"] a[href="#answer-10"]').click();
  await on(10, say);

  // Without JavaScript: the row still swipes, and a number still goes to its card.
  const plain = await browser.newContext({
    baseURL: BASE,
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
    storageState: await page.context().storageState(),
  });
  const still = await plain.newPage();
  await still.goto(report);
  await still.locator('[data-testid="glance"] a[href="#answer-9"]').click();
  await expect(still.locator("#answer-9")).toBeInViewport({ ratio: 0.5 });
  await expect(still.locator("#answer-1")).not.toBeInViewport();
  await plain.close();
});
