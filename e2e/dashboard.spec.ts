/**
 * Stage 6: the parent dashboard, using the made-up demo family (Lindi has demo practice
 * history from the seed). Another family cannot open Lindi's progress.
 */
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";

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

test("a parent sees each child's week, progress, suggestions and activity", async ({ page }) => {
  await logInAsDemoParent(page);

  // Overview cards
  const lindi = page.getByRole("listitem").filter({ hasText: "Lindi" });
  await expect(lindi.getByText("Sessions this week")).toBeVisible();
  await expect(lindi.getByText("Has not practised yet")).toHaveCount(0);
  const kabelo = page.getByRole("listitem").filter({ hasText: "Kabelo" });
  await expect(kabelo.getByText("Has not practised yet")).toBeVisible();

  // Lindi's progress
  await page.getByRole("link", { name: /^Lindi Grade/ }).click();
  await expect(page).toHaveURL(/\/account\/children\/[0-9a-f-]+$/);
  await expect(visible(page, "Prototype - content not yet teacher-reviewed")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Worth practising together" })).toBeVisible();
  await expect(
    visible(page, /fewer than half of the recent ones were right/).first(),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Mathematics" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Term 1" })).toBeVisible();
  await expect(
    visible(page, /^(Getting started|Building confidence|Strong)$/).first(),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recent activity" })).toBeVisible();
  await expect(visible(page, /\d+ of 10 right/).first()).toBeVisible();
  await expect(visible(page, /Stopped after \d+ question/).first()).toBeVisible();
  await expect(visible(page, /\d+%/)).toHaveCount(0);

  // Edit and PIN are one tap away
  await page.getByRole("link", { name: "Edit profile or change PIN" }).click();
  await expect(page).toHaveURL(/\/edit$/);
  await expect(page.getByRole("button", { name: "Save new PIN" })).toBeVisible();
  await page.getByRole("link", { name: "Back to progress" }).click();
  await expect(page.getByRole("heading", { name: "Recent activity" })).toBeVisible();
});

test("another family cannot open a child's progress or edit page", async ({ page }) => {
  await logInAsDemoParent(page);
  await page.getByRole("link", { name: /^Lindi Grade/ }).click();
  await expect(page).toHaveURL(/\/account\/children\/[0-9a-f-]+$/);
  const progressUrl = page.url();

  // Someone else signs up on a fresh browser and tries the same addresses
  await page.context().clearCookies();
  await freshVisitor(page);
  await signUpConfirmedParent(page, uniqueEmail("nosy"));
  for (const url of [progressUrl, `${progressUrl}/edit`]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
    await expect(page.getByText("Lindi")).toHaveCount(0);
  }
});
