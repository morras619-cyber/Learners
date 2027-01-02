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
    await expect(page.locator('li[data-state="right"]')).toHaveCount(0);
    await expect(page.locator('li[data-state="wrong"]').first()).toBeVisible();

    await doubleText(page);
    await fits(page, `report ${language}, text twice as large`);

    // The maths test, by its name and its mark.
    await page.goto(list);
    await page.locator(`a[href*="/tests/"]`).filter({ hasText: w.title }).click();
    await expect(page.getByRole("heading", { name: w.title })).toBeVisible();
    await expect(page.getByText(w.marks).first()).toBeVisible();
  }
});
