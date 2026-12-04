/**
 * Stage 22: a Grade 6 child does a fractions check-up - no marks, "I'm not sure yet" allowed,
 * one check-up a day. One check-up never labels the child. The parent sees an honest report,
 * and the made-up demo child Thabo shows what a report looks like with enough evidence.
 */
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, logIn, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.beforeEach(({ page }) => freshVisitor(page));

const visible = (page: Page, text: string | RegExp) =>
  page.getByText(text).filter({ visible: true });

async function addChild(page: Page, nickname: string, grade: string, pin: string) {
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill(nickname);
  await page.getByLabel("Grade", { exact: true }).selectOption(grade);
  await page.getByRole("radio", { name: "English", exact: true }).check();
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill(pin);
  await page.getByLabel("Type the PIN again").fill(pin);
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
}

async function childLogsIn(page: Page, nickname: string, pin: string) {
  await page.getByRole("link", { name: new RegExp(nickname) }).click();
  for (const d of pin) await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
}

test("a Grade 6 child does a fractions check-up without marks", async ({ page }) => {
  const email = uniqueEmail("checkup");
  await signUpConfirmedParent(page, email);
  await addChild(page, "Zola", "6", "2580");
  await addChild(page, "Musa", "6", "1470");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await childLogsIn(page, "Zola", "2580");

  await page.getByRole("link", { name: /Mathematics/ }).click();
  await page.getByRole("link", { name: "COMMON FRACTIONS" }).first().click();
  await expect(visible(page, /No marks and no stars/)).toBeVisible();
  await page.getByRole("button", { name: "Start the check-up" }).click();
  await expect(page).toHaveURL(/\/kids\/checkup\//);
  const sessionUrl = page.url();
  await expect(
    page.getByText("Prototype - content not yet teacher-reviewed").filter({ visible: true }),
  ).toBeVisible();

  // First question: really answer it (tap a choice, or fill in the number/fraction).
  const prompt = await page.getByTestId("prompt").filter({ visible: true }).textContent();
  expect(prompt).toBeTruthy();
  const choices = page.getByTestId("choices").filter({ visible: true });
  if (await choices.count()) {
    await choices.getByRole("button").first().click();
  } else {
    const fraction = page.getByTestId("fraction-input").filter({ visible: true });
    if (await fraction.count()) {
      await page.getByRole("button", { name: /^top number/ }).click();
    }
    await page.getByRole("button", { name: "1", exact: true }).click();
    if (await fraction.count()) {
      await page.getByRole("button", { name: /^bottom number/ }).click();
      await page.getByRole("button", { name: "2", exact: true }).click();
    }
    await page.getByRole("button", { name: "Check" }).click();
  }
  // Never told right or wrong in a check-up.
  await expect(visible(page, "Thanks! On to the next one.")).toBeVisible();
  await expect(page.locator('[data-result="right"], [data-result="wrong"]')).toHaveCount(0);
  await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();

  // The rest: "I'm not sure yet" is always allowed.
  const finished = visible(page, "Check-up finished. Well done!");
  for (let i = 0; i < 30; i++) {
    const notSure = page.getByRole("button", { name: "I'm not sure yet" });
    await expect(notSure.or(finished)).toBeVisible();
    if (await finished.isVisible()) break;
    await notSure.click();
    await expect(visible(page, "That's OK. Saying 'not sure' helps us help you.")).toBeVisible();
    await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
  }
  await expect(finished).toBeVisible();
  await expect(visible(page, /^⭐ \+\d+ XP$/)).toBeVisible();

  // One check-up a day.
  await page.getByRole("link", { name: "My next steps" }).click();
  await expect(visible(page, /Check-up done for today/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Start the check-up" })).toHaveCount(0);

  // Another child cannot open Zola's check-up.
  await page.goto("/kids/home");
  await page.getByRole("button", { name: "Log out" }).click();
  await childLogsIn(page, "Musa", "1470");
  await page.goto(sessionUrl);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();

  // The parent: one check-up gives no labels.
  await freshVisitor(page);
  await logIn(page, email);
  await page.getByRole("link", { name: /Zola/ }).click();
  await expect(visible(page, /Check-up · \d+ questions/)).toBeVisible();
  await page.getByRole("link", { name: "See what the check-ups show" }).click();
  await expect(visible(page, /1 check-up on 1 day/)).toBeVisible();
  await expect(page.getByText("Not enough evidence yet").filter({ visible: true })).toHaveCount(6);
  await expect(visible(page, "Needs help")).toHaveCount(0);
});

test("the demo parent sees Thabo's check-up report", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("demo.parent@example.com");
  await page.getByLabel("Password", { exact: true }).fill("demo-password-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByRole("link", { name: /Thabo/ }).click();
  await page.getByRole("link", { name: "See what the check-ups show" }).click();
  await expect(visible(page, /3 check-ups on 3 days/)).toBeVisible();
  await expect(visible(page, "Needs help")).toBeVisible();
  await expect(visible(page, /The gap seems to start earlier/)).toBeVisible();
  await expect(visible(page, "Adds the top numbers and the bottom numbers")).toBeVisible();
  await expect(visible(page, /Try together:/)).toBeVisible();
  // Every skill has a lesson since Stage 24b, so the plan starts with it.
  await expect(visible(page, /Learn it \(a short lesson\) \(next\)/)).toBeVisible();
  await expect(visible(page, /Practise with hints \(later\)/)).toBeVisible();
});
