/**
 * Stage 36: Grade 1 English First Additional Language in the browser. Based on Stage 35's test.
 * Original Stage 35 note: A Grade 1 child practises
 * phonics: picture questions (the picture-words hidden, so the child listens to the sounds)
 * and "make the word" with letter tiles, right and not yet. Each passes the accessibility
 * checks and has big touch targets.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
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
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main button")]
      .filter((el) => (el as HTMLElement).offsetParent !== null)
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.height < 48 || r.width < 48;
      })
      .map((el) => (el.textContent ?? "").trim().slice(0, 30)),
  );
  expect(small, `${name}: small touch targets`).toEqual([]);
}

test("a Grade 1 English FAL child practises, and the parent is asked to read along", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await signUpConfirmedParent(page, uniqueEmail("fal"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Anele");
  await page.getByLabel("Grade", { exact: true }).selectOption("1");
  await page.getByRole("radio", { name: "English", exact: true }).check();
  await page.getByRole("radio", { name: /Afrikaans Home Language/ }).check();
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("5172");
  await page.getByLabel("Type the PIN again").fill("5172");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);

  // The parent's page for the child: the read-along note (founder decision, Stage 36).
  await page.getByRole("link", { name: /Anele/ }).first().click();
  await expect(page.getByText(/Anele is just starting to learn English/)).toBeVisible();
  await accessible(page, "parent child page with note");

  // The child practises English FAL phonics: pictures and letter tiles, all draft.
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Anele/ }).click();
  for (const d of "5172") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  await page.goto("/kids/subjects/ENGFAL");
  await page
    .getByRole("link", { name: /phonics/i })
    .filter({ visible: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page).toHaveURL(/\/kids\/practice\//);
  await expect(
    page.getByText("Prototype - content not yet teacher-reviewed").filter({ visible: true }),
  ).toBeVisible();
  const card = page.locator("[data-format]");
  await expect(card).toBeVisible();
  await expect(page).toHaveTitle(/\S/);
  await accessible(page, "English FAL question");
  const format = (await card.getAttribute("data-format"))!;
  // Phonics also has "choose all that apply" questions (depth top-up, 30f47b8).
  expect(["choose_one", "build_word", "word_bank", "true_false", "choose_all"]).toContain(format);
  if (format === "build_word") {
    await page.getByTestId("tiles").getByRole("button").first().click();
    await page.getByRole("button", { name: "Check answer" }).click();
  } else if (format === "choose_all") {
    await page.getByTestId("choices").getByRole("button").first().click();
    await page.getByRole("button", { name: "Check answer" }).click();
  } else {
    await page.getByTestId("choices").getByRole("button").first().click();
  }
  await finishHelp(page);
});
