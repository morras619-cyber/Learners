/**
 * The Wraggies lion (founder, 11 December 2026): the parents' front page, "Who is learning?",
 * the logo and the "Let's learn!" guide show the lion. A child whose own buddy is the lion
 * sees only one lion in "Let's learn!". Screens pass the accessibility checks.
 * Screenshots go to the test's output folder (copied into docs/screenshots by hand).
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.beforeEach(({ page }) => freshVisitor(page));

async function accessible(page: Page, name: string) {
  await page.waitForFunction(() => !!document.querySelector("head title")?.textContent);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude("[hidden]")
    .analyze();
  const problems = results.violations.map(
    (v) => `${name}: ${v.id} - ${v.help} - ${v.nodes.map((n) => n.target).join(", ")}`,
  );
  expect(problems, problems.join("\n")).toEqual([]);
}

const shot = (page: Page, info: TestInfo, name: string) =>
  page.screenshot({ path: info.outputPath(`mascot-${name}.png`), fullPage: true });

/** The lion picture loaded (not a broken image). */
async function lionLoaded(page: Page, scope = page.locator("body")) {
  const img = scope.locator('img[src^="/mascot/lion-"]').filter({ visible: true }).first();
  await expect(img).toBeVisible();
  await expect
    .poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
}

test("the lion is the mascot, and a lion buddy never doubles him", async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.goto("/");
  await lionLoaded(page);
  await accessible(page, "front page");
  await shot(page, info, "1-front-page");

  await signUpConfirmedParent(page, uniqueEmail("lion"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Thandi");
  await page.getByLabel("Grade", { exact: true }).selectOption("4");
  await page.getByRole("radio", { name: "English", exact: true }).check();
  await page.locator("label", { hasText: "Lion" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("5806");
  await page.getByLabel("Type the PIN again").fill("5806");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();

  await expect(page).toHaveURL(/\/kids$/);
  await lionLoaded(page);
  await shot(page, info, "2-who-is-learning");
  await page.getByRole("link", { name: /Thandi/ }).click();
  for (const d of "5806") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);

  // "Let's learn!" opens the first time on a topic: the guide is the lion, the lion buddy steps back.
  await page.getByRole("link", { name: /Mathematics/ }).click();
  await page.getByRole("link", { name: "WHOLE NUMBERS: MULTIPLICATION" }).first().click();
  await page.getByRole("button", { name: "Start practice" }).click();
  const tutor = page.getByRole("dialog", { name: "Let's learn!" });
  await expect(tutor).toBeVisible();
  await lionLoaded(page, tutor);
  await expect(tutor.locator('[data-animal="lion"]')).toHaveCount(0);
  await accessible(page, "Let's learn!");
  await shot(page, info, "3-lets-learn");
});
