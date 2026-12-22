/**
 * A parent who forgot their password: "Forgot password?" on the log-in page, the emailed link
 * (read from Mailpit, the local mail catcher), a new password, and the old one no longer works.
 * The link works only once.
 */
import { expect, test } from "@playwright/test";
import { freshVisitor, linkFromEmail, logIn, signUpConfirmedParent, uniqueEmail } from "./helpers";

const NEW_PASSWORD = "my-new-long-password-2027";

test.beforeEach(({ page }) => freshVisitor(page));

test("forgot password: email link, new password, link works once", async ({ page }) => {
  const email = uniqueEmail("reset");
  await signUpConfirmedParent(page, email);
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await expect(page).toHaveURL(/notice=logged_out/);

  await page.getByRole("link", { name: "Forgot password?" }).click();
  await expect(page).toHaveURL(/\/forgot-password$/);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send me a link" }).click();
  await expect(page.getByText(/if there is a learners account for that address/i)).toBeVisible();

  const link = await linkFromEmail(page, email, "Reset your Wraggies password");
  expect(link).toContain("/reset-password?token=");
  await page.goto(link);
  await page.getByLabel("New password").fill(NEW_PASSWORD);
  await page.getByLabel("Type it again").fill(NEW_PASSWORD);
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page).toHaveURL(/\/login\?notice=password_reset/);
  await expect(page.getByText(/new password is saved/i)).toBeVisible();

  // The old password no longer works; the new one does.
  await logIn(page, email);
  await expect(page.getByText(/do not match/i)).toBeVisible();
  await page.getByLabel("Password", { exact: true }).fill(NEW_PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/account$/);

  // The same link cannot be used again.
  await page.goto(link);
  await page.getByLabel("New password").fill("another-long-password-1");
  await page.getByLabel("Type it again").fill("another-long-password-1");
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByText(/expired or was already used/i)).toBeVisible();
});

test("the same answer whether or not the email has an account", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill(uniqueEmail("nobody"));
  await page.getByRole("button", { name: "Send me a link" }).click();
  await expect(page.getByText(/if there is a learners account for that address/i)).toBeVisible();
});

test("a missing page shows the friendly page with status 404", async ({ page }) => {
  const res = await page.goto("/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "We can't find that page" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Go to the home page" })).toBeVisible();
});
