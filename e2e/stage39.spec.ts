/**
 * Stage 39: Grades 1-3 Life Skills in the browser.
 * - A Grade 2 child who learns in Afrikaans practises "Vervoer" (Transport): Afrikaans questions,
 *   and picture options with their Afrikaans names (bus, trein, boot, vliegtuig...).
 * Every screen shows the prototype banner and passes the accessibility checks, with big touch
 * targets. Screenshots go to the test's output folder (copied into docs/screenshots by hand).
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
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main button")]
      .filter((el) => (el as HTMLElement).offsetParent !== null)
      .filter((el) => el.getBoundingClientRect().height < 48)
      .map((el) => (el.textContent ?? "").trim().slice(0, 30)),
  );
  expect(small, `${name}: small touch targets`).toEqual([]);
}

/** Answer whatever is shown by tapping (right or wrong does not matter here). */
async function answer(page: Page) {
  const format = await page.locator("[data-format]").getAttribute("data-format");
  const choices = page.getByTestId("choices").getByRole("button");
  const check = page.getByRole("button", { name: "Kontroleer my antwoord" });
  if (format === "order") {
    while (await choices.count()) await choices.first().click();
    await check.click();
  } else if (format === "match") {
    const columns = page.getByTestId("match").locator("> div");
    const n = await columns.nth(0).getByRole("button").count();
    for (let i = 0; i < n; i++) {
      await columns.nth(0).getByRole("button").nth(i).click();
      await columns.nth(1).getByRole("button").nth(i).click();
    }
    await check.click();
  } else if (format === "choose_all") {
    await choices.first().click();
    await check.click();
  } else {
    await choices.first().click();
  }
  await finishHelp(page);
}

const shot = (page: Page, info: TestInfo, name: string) =>
  page.screenshot({ path: info.outputPath(`stage39-${name}.png`), fullPage: true });

// Afrikaans transport picture names, including capitalised and joined-up words
// ("Motorfiets", "Spoedboot", "Minibustaxi", "Straalvliegtuig").
const AF_TRANSPORT =
  /(bus|trein|boot|skip|vliegtuig|motor|fiets|helikopter|trekker|kano|taxi|ballon|huis)/i;

test("Grade 2 in Afrikaans: Life Skills transport questions with Afrikaans picture names", async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  await signUpConfirmedParent(page, uniqueEmail("s39"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Mieke");
  await page.getByLabel("Grade", { exact: true }).selectOption("2");
  await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("4826");
  await page.getByLabel("Type the PIN again").fill("4826");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Mieke/ }).click();
  for (const d of "4826") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);

  const restart = async () => {
    await page.goto("/kids/subjects/LS");
    await page
      .getByRole("link", { name: /^Vervoer/ })
      .filter({ visible: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/kids\/topics\//);
    await page.getByRole("button", { name: "Begin oefen" }).click();
    await expect(page).toHaveURL(/\/kids\/practice\//);
    await expect(
      page
        .getByText("Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie")
        .filter({ visible: true }),
    ).toBeVisible();
  };
  await restart();

  // Keep going until a question with pictures comes up; its words are Afrikaans.
  let first = true;
  let picture = false;
  for (let n = 0; n < 30 && !picture; n++) {
    const card = page.locator("[data-format]");
    const again = page.getByRole("button", { name: "Oefen weer" });
    await expect(card.or(again).first()).toBeVisible();
    if (await again.isVisible()) {
      await restart();
      continue;
    }
    const prompt = (await page.getByTestId("prompt").filter({ visible: true }).innerText()).trim();
    // The app's own rule (src/questions/formats.ts): a gap sentence has at most 12 words,
    // every other Grade 1-3 instruction at most 6.
    const max = (await card.first().getAttribute("data-format")) === "word_bank" ? 12 : 6;
    expect(prompt.split(/\s+/).length, prompt).toBeLessThanOrEqual(max);
    expect(prompt).not.toMatch(/\b(the|which|what|tap)\b/i); // Afrikaans, not English
    if (first) {
      await accessible(page, "Life Skills question");
      await shot(page, info, "1-afrikaans-question");
      first = false;
    }
    const buttons = page.getByTestId("choices").getByRole("button");
    const words = (await buttons.count()) ? await buttons.allInnerTexts() : [];
    // Other picture questions (people, goods, places) are fine; we wait for transport pictures.
    if (
      words.length &&
      (await buttons.first().locator("[aria-hidden]").count()) &&
      AF_TRANSPORT.test(words.join(" "))
    ) {
      expect(words.join(" ")).not.toMatch(/\b(car|boat|train|ship|plane|bicycle|helicopter)\b/i);
      expect(words.length).toBeLessThanOrEqual(4); // Grade 2: at most four choices
      await accessible(page, "picture question");
      await shot(page, info, "2-afrikaans-pictures");
      picture = true;
    }
    await answer(page);
    if (picture) await shot(page, info, "3-answered");
    await page.getByRole("button", { name: /^(Volgende|Sien my uitslae)$/ }).click();
    await expect(page.locator("[data-result]")).toHaveCount(0);
  }
  expect(picture, "a picture question came up").toBe(true);
});
