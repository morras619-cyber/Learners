/**
 * Practice tests (Stage 31d): the child starts a practice test from a test on their calendar,
 * answers every question with no hints or right/wrong, then sees "x out of y" and every answer;
 * the parent sees the result and can delete it.
 */
import { expect, test, type Page } from "@playwright/test";
import { bigTargets, check } from "./a11y";
import { freshVisitor, logIn, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.use({ actionTimeout: 15_000 });
test.beforeEach(({ page }) => freshVisitor(page));

const field = (page: Page, label: string) =>
  page.getByLabel(label, { exact: true }).filter({ visible: true });

/** A South African date N days from today, "YYYY-MM-DD". */
function day(n: number) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(
    new Date(),
  );
  return new Date(Date.parse(`${today}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

test("a child takes a practice test; the parent sees the result and deletes it", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const email = uniqueEmail("ptest");
  await signUpConfirmedParent(page, email);
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Sipho");
  await page.getByLabel("Grade", { exact: true }).selectOption("5");
  await page.locator("label", { hasText: "Lion" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2468");
  await page.getByLabel("Type the PIN again").fill("2468");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);

  // A maths test in 5 days with one Term 1 topic
  await page.goto("/account/calendar");
  const add = page.getByRole("link", { name: "Add for Sipho" });
  const childId = (await add.getAttribute("href"))!.split("/").pop()!;
  await add.click();
  await expect(page.getByRole("heading", { name: "Add to the calendar" })).toBeVisible();
  await field(page, "Short name").fill("Maths test");
  await field(page, "Date").fill(day(5));
  await field(page, "Subject").selectOption({ label: "Mathematics" });
  await page.getByText("Term 1", { exact: true }).click();
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Add to the calendar" }).click();
  await expect(page.getByText("Added to the calendar.")).toBeVisible();

  // The child opens the calendar and starts a practice test
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Sipho/ }).click();
  for (const d of "2468") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  await page.goto("/kids/calendar");
  await page
    .getByRole("button", { name: "Try a practice test" })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/kids\/test\//);
  await expect(
    page.getByText("Prototype - content not yet teacher-reviewed").filter({ visible: true }),
  ).toBeVisible();
  await expect(page.getByText(/no hints/).filter({ visible: true })).toBeVisible();
  await expect(page.getByText(/of about \d+ minutes/).filter({ visible: true })).toBeVisible();
  await check(page, "practice test question");
  await bigTargets(page, "practice test question");

  // Answer every question; nothing says right or wrong along the way
  const done = page.getByText("Test done!").filter({ visible: true });
  for (let i = 1; i <= 25; i++) {
    const status = page.getByText(new RegExp(`^Question ${i} of \\d+$`)).filter({ visible: true });
    await expect(status.or(done).first()).toBeVisible();
    if (await done.isVisible()) break;
    await expect(page.locator("[data-result]").filter({ visible: true })).toHaveCount(0);
    const pad = page.getByTestId("number-pad").filter({ visible: true });
    if (await pad.isVisible()) {
      await pad.getByRole("button", { name: "1", exact: true }).click();
      await page
        .getByRole("button", { name: /^(Next|Finish)$/ })
        .filter({ visible: true })
        .click();
    } else {
      await page
        .getByTestId("choices")
        .filter({ visible: true })
        .getByRole("button")
        .first()
        .click();
    }
  }
  await expect(done).toBeVisible();
  await expect(page.getByRole("heading", { name: /^\d+ out of \d+$/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your answers" })).toBeVisible();
  await expect(page.locator("li[data-result]").first()).toBeVisible();
  await expect(page.getByText("%")).toHaveCount(0);
  await check(page, "practice test result");
  await bigTargets(page, "practice test result");

  // The parent logs in again, sees the result, then deletes it
  await logIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
  await page.goto(`/account/children/${childId}`);
  await page.getByRole("link", { name: "Practice test results" }).click();
  await expect(page.getByRole("heading", { name: "Practice tests" })).toBeVisible();
  await check(page, "practice tests list");
  await page.getByRole("link", { name: /Maths test/ }).click();
  await expect(page.getByRole("heading", { name: "Marks per topic" })).toBeVisible();
  await expect(page.getByText(/^\d+ out of \d+ marks$/).first()).toBeVisible();
  await expect(page.getByText(/Time taken: \d+ minute/)).toBeVisible();
  await check(page, "practice test report");
  await page.getByRole("button", { name: "Delete this practice test" }).click();
  await expect(page.getByText("Practice test deleted.")).toBeVisible();
  await expect(page.getByText("No practice tests yet.", { exact: false })).toBeVisible();
});
