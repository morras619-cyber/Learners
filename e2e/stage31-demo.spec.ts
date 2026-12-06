/**
 * Stage 31e: the whole of Stage 31 with the made-up demo family. Lindi has a Maths test coming
 * up, netball, homework, a concert and a project on the calendar, a study plan, and a practice
 * test she took 2 days ago (src/db/demo-calendar.ts). This test only looks: it changes nothing,
 * so the shared demo family stays the same for the other tests.
 */
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor } from "./helpers";

test.use({ actionTimeout: 15_000 });
test.beforeEach(({ page }) => freshVisitor(page));

const visible = (page: Page, text: string | RegExp) =>
  page.getByText(text).filter({ visible: true });

async function logInAsDemoParent(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill("demo.parent@example.com");
  await page.getByLabel("Password", { exact: true }).fill("demo-password-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/account$/);
}

test("the demo family's calendar, study plan and practice test, for the parent and the child", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await logInAsDemoParent(page);

  // The family calendar
  await page.goto("/account/calendar");
  await expect(page.getByRole("heading", { name: "Calendar" })).toBeVisible();
  await expect(visible(page, /Maths test/).first()).toBeVisible();
  await expect(visible(page, /Netball/).first()).toBeVisible();
  await expect(visible(page, /School concert/).first()).toBeVisible();

  // Lindi's study plan for the Maths test
  await page.getByRole("link", { name: "Study plan for Lindi" }).click();
  await expect(page.getByRole("heading", { name: /Maths test/ })).toBeVisible();
  await expect(
    visible(page, "Whole numbers: Division")
      .or(visible(page, /DIVISION/))
      .first(),
  ).toBeVisible();
  await expect(visible(page, "Prototype - content not yet teacher-reviewed")).toBeVisible();

  // The practice test Lindi took
  await page.goto("/account");
  await page.getByRole("link", { name: /Lindi/ }).first().click();
  await page.getByRole("link", { name: "Practice test results" }).click();
  await expect(page.getByRole("heading", { name: "Practice tests" })).toBeVisible();
  await page
    .getByRole("link", { name: /Maths test/ })
    .first()
    .click();
  await expect(page.getByRole("heading", { name: "Marks per topic" })).toBeVisible();
  await expect(
    page
      .getByRole("listitem")
      .filter({ hasText: /DIVISION/i })
      .first(),
  ).toBeVisible();
  await expect(page.getByText(/Time taken: \d+ minute/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Every answer" })).toBeVisible();

  // Lindi's own calendar: the test is coming up, with a practice test to try
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Lindi/ }).click();
  for (const d of "1234") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  await page.goto("/kids/calendar");
  await expect(page.getByRole("heading", { name: "My calendar" })).toBeVisible();
  await expect(visible(page, "Maths test").first()).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Try a practice test" }).filter({ visible: true }).first(),
  ).toBeVisible();
});
