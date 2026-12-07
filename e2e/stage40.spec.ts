/**
 * Stage 40: Grades 1-3 Afrikaans in the browser.
 * - A Grade 1 child with English Home Language takes Afrikaans First Additional Language (EAT):
 *   the parent's page asks the parent to read the Afrikaans questions along (founder decision,
 *   Stage 40), and the child practises Afrikaans "Klanke" (phonics) with pictures.
 * Every screen shows the prototype banner and passes the accessibility checks, with big touch
 * targets. Screenshots go to the test's output folder (copied into docs/screenshots by hand).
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
  const check = page.getByRole("button", { name: /^(Check answer|Kontroleer my antwoord)$/ });
  if (format === "build_word") {
    await page.getByTestId("tiles").getByRole("button").first().click();
    await check.click();
  } else if (format === "order") {
    const choices = page.getByTestId("choices").getByRole("button");
    while (await choices.count()) await choices.first().click();
    await check.click();
  } else if (format === "choose_all") {
    await page.getByTestId("choices").getByRole("button").first().click();
    await check.click();
  } else {
    await page.getByTestId("choices").getByRole("button").first().click();
  }
  await expect(page.getByRole("status")).toBeVisible();
}

const shot = (page: Page, info: TestInfo, name: string) =>
  page.screenshot({ path: info.outputPath(`stage40-${name}.png`), fullPage: true });

test("Grade 1 Afrikaans FAL: the parent is asked to read along, and the child practises Klanke", async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  await signUpConfirmedParent(page, uniqueEmail("s40"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Sam");
  await page.getByLabel("Grade", { exact: true }).selectOption("1");
  await page.getByRole("radio", { name: /English Home Language/ }).check();
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("3917");
  await page.getByLabel("Type the PIN again").fill("3917");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);

  // The parent's page for the child: the Afrikaans read-along note.
  await page.getByRole("link", { name: /Sam/ }).first().click();
  await expect(
    page.getByText(
      "Sam is just starting to learn Afrikaans. Please read the Afrikaans First Additional Language questions with Sam until the app can read them aloud.",
    ),
  ).toBeVisible();
  await accessible(page, "parent child page with Afrikaans note");
  await shot(page, info, "1-parent-read-along-note");

  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Sam/ }).click();
  for (const d of "3917") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);

  const restart = async () => {
    await page.goto("/kids/subjects/AFRFAL");
    await page
      .getByRole("link", { name: /klanke/i })
      .filter({ visible: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/kids\/topics\//);
    await page.getByRole("button", { name: /^(Start practice|Begin oefen)$/ }).click();
    await expect(page).toHaveURL(/\/kids\/practice\//);
    await expect(
      page
        .getByText(
          /^(Prototype - content not yet teacher-reviewed|Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie)$/,
        )
        .filter({ visible: true }),
    ).toBeVisible();
  };
  await restart();

  // Keep going until a question with pictures comes up: Grade 1 has at most 3 choices.
  let first = true;
  let picture = false;
  for (let n = 0; n < 30 && !picture; n++) {
    const card = page.locator("[data-format]");
    const again = page.getByRole("button", { name: /^(Practise again|Oefen weer)$/ });
    await expect(card.or(again).first()).toBeVisible();
    if (await again.isVisible()) {
      await restart();
      continue;
    }
    const prompt = (await page.getByTestId("prompt").filter({ visible: true }).innerText()).trim();
    expect(prompt.split(/\s+/).length, prompt).toBeLessThanOrEqual(6);
    expect(prompt).not.toMatch(/\b(the|which|what|tap)\b/i); // Afrikaans, not English
    if (first) {
      await accessible(page, "Afrikaans FAL question");
      await shot(page, info, "2-afrikaans-fal-question");
      first = false;
    }
    const buttons = page.getByTestId("choices").getByRole("button");
    if ((await buttons.count()) && (await buttons.first().locator("[aria-hidden]").count())) {
      expect(await buttons.count()).toBeLessThanOrEqual(3);
      await accessible(page, "picture question");
      await shot(page, info, "3-afrikaans-pictures");
      picture = true;
    }
    await answer(page);
    if (picture) await shot(page, info, "4-answered");
    await page
      .getByRole("button", { name: /^(Next|See my results|Volgende|Sien my uitslae)$/ })
      .click();
    await expect(page.locator("[data-result]")).toHaveCount(0);
  }
  expect(picture, "a picture question came up").toBe(true);
});
