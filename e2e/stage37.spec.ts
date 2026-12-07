/**
 * Stage 37: the new animal drawings in the browser. The child picker, the PIN screen and the
 * buddy show our own drawings (no emoji); the buddy's face changes after an answer, and it
 * cheers after the child picks a new outfit. Screens pass the accessibility checks.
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
  page.screenshot({ path: info.outputPath(`stage37-${name}.png`), fullPage: true });

test("the buddy is our own drawing, and its face follows what happens", async ({ page }, info) => {
  test.setTimeout(120_000);
  await signUpConfirmedParent(page, uniqueEmail("s37"));
  await page.goto("/account/children/new");
  // The parent's animal choice shows the drawings too.
  await expect(page.locator("fieldset svg[data-mood]")).toHaveCount(12);
  await page.getByLabel("Nickname", { exact: true }).fill("Ayanda");
  await page.getByLabel("Grade", { exact: true }).selectOption("6");
  await page.getByRole("radio", { name: "English", exact: true }).check();
  await page.locator("label", { hasText: "Leopard" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("7391");
  await page.getByLabel("Type the PIN again").fill("7391");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();

  // Who is learning? and the PIN screen.
  await expect(page).toHaveURL(/\/kids$/);
  await expect(page.getByRole("link", { name: /Ayanda/ }).locator("svg[data-mood]")).toHaveCount(1);
  await shot(page, info, "1-who-is-learning");
  await page.getByRole("link", { name: /Ayanda/ }).click();
  await expect(page.getByRole("heading", { name: /Ayanda/ })).toBeVisible();
  await expect(page.locator("main svg[data-mood]").filter({ visible: true })).toHaveCount(1);
  await accessible(page, "PIN screen");
  for (const d of "7391") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  await expect(page.locator('[data-animal="leopard"]').first()).toBeVisible();
  await shot(page, info, "2-home");

  // Practice: calm before answering, then happy or thinking.
  await page.goto("/kids/subjects/NST");
  await page
    .getByRole("link", { name: /photosynthesis/i })
    .filter({ visible: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page).toHaveURL(/\/kids\/practice\//);
  const buddy = page.locator("[data-animal]").first();
  await expect(buddy).toHaveAttribute("data-mood", "idle");
  const format = await page.locator("[data-format]").getAttribute("data-format");
  if (
    format === "choose_one" ||
    format === "true_false" ||
    format === "word_bank" ||
    format === "best_explanation"
  ) {
    await page.getByTestId("choices").getByRole("button").first().click();
    await expect(page.getByRole("status")).toBeVisible();
    await expect(buddy).toHaveAttribute("data-mood", /^(happy|thinking|cheering)$/);
    await shot(page, info, "3-answered");
  }

  // Dress-up: picking a new background makes the animal cheer.
  await page.goto("/kids/dress-up");
  await expect(page.locator("[data-animal]").first()).toHaveAttribute("data-mood", "idle");
  await page.getByRole("button", { name: "Sunshine", exact: true }).click();
  await expect(page).toHaveURL(/changed=1/);
  await expect(page.locator("[data-animal]").first()).toHaveAttribute("data-mood", "cheering");
  await accessible(page, "dress-up cheering");
  await shot(page, info, "4-dress-up-cheering");
});
