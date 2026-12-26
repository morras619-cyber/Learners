/**
 * Stage 38: Life Skills, Life Orientation, EMS and Creative Arts questions in the browser.
 * - A Grade 7 child practises EMS "Income and expenses": hand-written tap questions and money
 *   sums where the code works out the answer (net worth, profit or loss).
 * - The same child practises Music theory (one of the two art forms the parent chose).
 * - A Grade 5 child practises Life Skills.
 * Every screen shows the prototype banner and passes the accessibility checks.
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
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main button")]
      .filter((el) => (el as HTMLElement).offsetParent !== null)
      .filter((el) => el.getBoundingClientRect().height < 48)
      .map((el) => (el.textContent ?? "").trim().slice(0, 30)),
  );
  expect(small, `${name}: small touch targets`).toEqual([]);
}

async function childSignsIn(
  page: Page,
  nickname: string,
  grade: string,
  pin: string,
  artForms: string[] = [],
) {
  await signUpConfirmedParent(page, uniqueEmail("s38"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill(nickname);
  await page.getByLabel("Grade", { exact: true }).selectOption(grade);
  await page.getByRole("radio", { name: "English", exact: true }).check();
  for (const a of artForms) await page.getByRole("checkbox", { name: a, exact: true }).check();
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill(pin);
  await page.getByLabel("Type the PIN again").fill(pin);
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: new RegExp(nickname) }).click();
  for (const d of pin) await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
}

async function startTopic(page: Page, subject: string, topic: RegExp) {
  await page.goto(`/kids/subjects/${subject}`);
  await page.getByRole("link", { name: topic }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/kids\/topics\//);
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page).toHaveURL(/\/kids\/practice\//);
  await expect(
    page
      .getByText("Prototype - content not yet teacher-reviewed")
      .filter({ visible: true })
      .first(),
  ).toBeVisible();
}

/** Answer whatever is shown by tapping (right or wrong does not matter here). */
/** A money sum seen for the first time opens with "Let's learn!" (a worked example): close it. */
async function closeTutor(page: Page) {
  const tutor = page.getByRole("dialog", { name: "Let's learn!" });
  // Only a sum opens it, a moment after the question; a hand-written question needs no wait.
  if ((await page.locator("[data-format]").count()) === 0)
    await tutor.waitFor({ timeout: 1_500 }).catch(() => {});
  if (await tutor.isVisible()) await tutor.getByRole("button", { name: "Close" }).click();
}

async function answer(page: Page) {
  await closeTutor(page);
  const tap = page.locator("[data-format]");
  const format = (await tap.count()) ? await tap.getAttribute("data-format") : null;
  const choices = page.getByTestId("choices").getByRole("button");
  const check = page.getByRole("button", { name: "Check answer" });
  if (await page.getByTestId("number-pad").isVisible()) {
    await page.getByTestId("number-pad").getByRole("button", { name: "1", exact: true }).click();
    await page.getByTestId("number-pad").getByRole("button", { name: "0", exact: true }).click();
    await check.click();
  } else if (format === "order") {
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

async function next(page: Page) {
  await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
  await expect(page.locator("[data-result]")).toHaveCount(0);
}

const shot = (page: Page, info: TestInfo, name: string) =>
  page.screenshot({ path: info.outputPath(`stage38-${name}.png`), fullPage: true });

test("Grade 7: EMS money sums worked out by the code, and Music theory", async ({ page }, info) => {
  test.setTimeout(480_000);
  await childSignsIn(page, "Kagiso", "7", "3917", ["Music", "Visual Arts"]);

  // EMS: keep practising "Income and expenses" until a money sum (no tap format) comes up.
  const restart = () => startTopic(page, "EMS", /income and expenses/i);
  await restart();
  let sum = false;
  let tap = false;
  // Two of this topic's 26 questions are sums, so a round of 10 has none about once in three, and
  // a wrong answer brings a second question. 120 steps are some six rounds; 40 were too few.
  for (let n = 0; n < 120 && !(sum && tap); n++) {
    // A tap question has data-format; a money sum shows choices or the number pad.
    const card = page.locator("[data-format], [data-testid='choices'], [data-testid='number-pad']");
    const finish = page.getByRole("button", { name: "Practise again" });
    await expect(card.or(finish).first()).toBeVisible();
    if (await finish.isVisible()) {
      await restart();
      continue;
    }
    await closeTutor(page);
    const isSum = (await page.locator("[data-format]").count()) === 0;
    if (isSum && !sum) {
      await expect(page.getByText(/R\d/).first()).toBeVisible(); // amounts in rand
      await accessible(page, "EMS money sum");
      await shot(page, info, "1-ems-money-sum");
      sum = true;
    }
    if (!isSum && !tap) {
      await accessible(page, "EMS tap question");
      tap = true;
    }
    await answer(page);
    await next(page);
  }
  expect(sum, "a money sum came up").toBe(true);
  expect(tap, "a hand-written question came up").toBe(true);

  // Music theory, in words: note values, clefs and meter.
  await startTopic(page, "CAMUSIC", /baseline assessment/i);
  await expect(page.locator("[data-format]")).toBeVisible();
  await accessible(page, "Music question");
  await shot(page, info, "2-music-theory");
  await answer(page);
  await shot(page, info, "3-music-answered");
});

test("Grade 5: Life Skills questions about ideas and made-up people", async ({ page }, info) => {
  test.setTimeout(120_000);
  await childSignsIn(page, "Lindiwe", "5", "6284");
  await startTopic(page, "LS", /development of the self/i);
  await expect(page.locator("[data-format]")).toBeVisible();
  await accessible(page, "Life Skills question");
  await shot(page, info, "4-life-skills");
  await answer(page);
  await accessible(page, "Life Skills answered");
});
