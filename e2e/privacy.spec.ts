/**
 * Stage 7: a parent downloads and deletes a child's data. Other sites and other families
 * cannot do either.
 */
import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  freshVisitor,
  PASSWORD,
  signUpConfirmedParent,
  uniqueEmail,
  expectNotFound,
} from "./helpers";

test.beforeEach(({ page }) => freshVisitor(page));

async function addChild(page: Page, nickname: string) {
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill(nickname);
  await page.getByLabel("Grade", { exact: true }).selectOption("4");
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
}

test("a parent downloads a child's data, then deletes the child", async ({ page }) => {
  await signUpConfirmedParent(page, uniqueEmail("privacy"));
  await addChild(page, "Thabo");
  await page.getByRole("link", { name: /Thabo/ }).click();
  await expect(page).toHaveURL(/\/account\/children\/[0-9a-f-]+$/);
  const progressUrl = page.url();

  // Download
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download Thabo's data" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^wraggies-Thabo-\d{4}-\d{2}-\d{2}\.json$/);
  const data = JSON.parse(await readFile((await download.path())!, "utf8"));
  expect(data.profile).toMatchObject({ nickname: "Thabo", gradeNumber: 4, avatarKey: "zebra" });
  expect(JSON.stringify(data)).not.toMatch(/pinHash|argon2/);

  // Delete: the wrong name changes nothing
  await page.getByRole("link", { name: "Delete Thabo's profile" }).click();
  await page.getByLabel("Type Thabo to confirm").fill("Thab");
  await page.getByRole("button", { name: "Delete Thabo for good" }).click();
  await expect(page.getByText("The name does not match. Nothing was deleted.")).toBeVisible();
  // What the parent typed is still there to correct
  await expect(page.getByLabel("Type Thabo to confirm")).toHaveValue("Thab");

  await page.getByLabel("Type Thabo to confirm").fill("Thabo");
  await page.getByRole("button", { name: "Delete Thabo for good" }).click();
  await expect(page).toHaveURL(/notice=child_deleted/);
  await expect(page.getByText("all their data have been deleted")).toBeVisible();
  await expect(page.getByRole("link", { name: /Thabo/ })).toHaveCount(0);
  await page.goto(progressUrl);
  await expectNotFound(page);
});

test("downloads only work from our own site and for your own child", async ({ page }) => {
  await signUpConfirmedParent(page, uniqueEmail("owner"));
  await addChild(page, "Zanele");
  await page.getByRole("link", { name: /Zanele/ }).click();
  await expect(page).toHaveURL(/\/account\/children\/[0-9a-f-]+$/);
  const exportUrl = `${page.url()}/export`;

  // Another website trying to trigger it with the parent's cookies is refused
  const fromElsewhere = await page.request.post(exportUrl, {
    headers: { origin: "https://evil.example" },
  });
  expect(fromElsewhere.status()).toBe(403);

  // Another family, from our own site, gets "not found"
  await page.context().clearCookies();
  await freshVisitor(page);
  await signUpConfirmedParent(page, uniqueEmail("other"));
  const origin = new URL(page.url()).origin;
  const otherFamily = await page.request.post(exportUrl, { headers: { origin } });
  expect(otherFamily.status()).toBe(404);
  expect(await otherFamily.text()).not.toContain("Zanele");
  await page.goto(exportUrl.replace(/\/export$/, "/delete"));
  await expectNotFound(page);
});

test("a parent deletes their whole account", async ({ page }) => {
  const email = uniqueEmail("leaving");
  await signUpConfirmedParent(page, email);
  await addChild(page, "Lerato");
  await page.getByRole("link", { name: "Delete my account" }).click();
  await expect(page.getByText(/Lerato/)).toBeVisible();

  // Wrong password: nothing happens
  await page.getByLabel("Your password").fill("not-my-password");
  await page.getByRole("checkbox", { name: /I understand/ }).check();
  await page.getByRole("button", { name: "Delete my account" }).click();
  await expect(page.getByText("That password is not right. Nothing was deleted.")).toBeVisible();

  await page.getByLabel("Your password").fill(PASSWORD);
  await page.getByRole("checkbox", { name: /I understand/ }).check();
  await page.getByRole("button", { name: "Delete my account" }).click();
  await expect(page).toHaveURL(/notice=account_deleted/);
  await expect(
    page.getByText("Your account and your children's data have been deleted."),
  ).toBeVisible();

  // The account no longer exists
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("That email and password do not match")).toBeVisible();
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);
});
