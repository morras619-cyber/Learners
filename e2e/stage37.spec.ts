/**
 * Stage 37, updated 11 December 2026: the founder's ten buddy pictures in the browser. The child
 * picker, the PIN screen and the buddy show the pictures (no emoji); the buddy's mood (and its
 * movement) changes after an answer, and it cheers after the child picks a new outfit. Screens pass the accessibility checks.
 * Screenshots go to the test's output folder (copied into docs/screenshots by hand).
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail, finishHelp } from "./helpers";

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

test("the buddy is the founder's picture, and its mood follows what happens", async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  await signUpConfirmedParent(page, uniqueEmail("s37"));
  await page.goto("/account/children/new");
  // The parent's animal choice shows the ten pictures too.
  await expect(page.locator("fieldset img[data-art]")).toHaveCount(10);
  await page.getByLabel("Nickname", { exact: true }).fill("Ayanda");
  await page.getByLabel("Grade", { exact: true }).selectOption("6");
  await page.getByRole("radio", { name: "English", exact: true }).check();
  // "Choose your buddy" slider (founder mock-up): the lion starts in the middle; the arrows move
  // the choice; tapping a buddy chooses it and slides it to the middle.
  await expect(page.getByRole("radio", { name: "Lion" })).toBeChecked();
  await accessible(page, "choose your buddy");
  await shot(page, info, "0-choose-buddy");
  await page.getByRole("button", { name: "Next buddy" }).click();
  await expect(page.getByRole("radio", { name: "Owl" })).toBeChecked();
  await page.getByRole("button", { name: "Previous buddy" }).click();
  await expect(page.getByRole("radio", { name: "Lion" })).toBeChecked();
  await page.locator("label", { hasText: "Fox" }).click();
  await expect(page.getByRole("radio", { name: "Fox" })).toBeChecked();
  // Once the slide settles, the fox is still the one in the middle (still chosen).
  await page.waitForTimeout(800);
  await expect(page.getByRole("radio", { name: "Fox" })).toBeChecked();
  await page.getByLabel("PIN (4 numbers)").fill("7391");
  await page.getByLabel("Type the PIN again").fill("7391");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();

  // Who is learning? and the PIN screen.
  await expect(page).toHaveURL(/\/kids$/);
  await expect(page.getByRole("link", { name: /Ayanda/ }).locator("img[data-art=fox]")).toHaveCount(
    1,
  );
  await shot(page, info, "1-who-is-learning");
  await page.getByRole("link", { name: /Ayanda/ }).click();
  await expect(page.getByRole("heading", { name: /Ayanda/ })).toBeVisible();
  await expect(page.locator("main img[data-art=fox]").filter({ visible: true })).toHaveCount(1);
  await accessible(page, "PIN screen");
  for (const d of "7391") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  await expect(page.locator('[data-animal="fox"]').first()).toBeVisible();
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
    await finishHelp(page);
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
