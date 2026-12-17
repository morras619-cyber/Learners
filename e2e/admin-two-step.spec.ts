/**
 * A newly appointed admin must set up two-step login before using the admin area, and from
 * then on logging in asks for a code from their authenticator app.
 */
import { execSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { freshVisitor, logIn, PASSWORD, signUpConfirmedParent, uniqueEmail } from "./helpers";
import { base32Decode, totp } from "./totp";

test.beforeEach(({ page }) => freshVisitor(page));

test("a new admin sets up two-step login, then needs a code to log in", async ({ page }) => {
  const email = uniqueEmail("newadmin");
  await signUpConfirmedParent(page, email);
  // Appointing an admin is done on the server, never on the website (it also logs them out).
  execSync(`npx tsx scripts/admin/set-role.ts grant ${email}`, { stdio: "ignore" });

  await logIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/two-step$/);
  await expect(page.getByText("Review progress")).toHaveCount(0);

  await page.getByLabel("Your password").fill(PASSWORD);
  await page.getByRole("button", { name: "Start set-up" }).click();
  await expect(page.getByAltText("QR code for your authenticator app")).toBeVisible();
  const key = base32Decode((await page.getByTestId("totp-key").innerText()).trim());

  await page.getByLabel("6-digit code").fill("000000");
  await page.getByRole("button", { name: "Turn on two-step login" }).click();
  await expect(page.getByText("That code did not work")).toBeVisible();
  await page.getByLabel("6-digit code").fill(totp(key));
  await page.getByRole("button", { name: "Turn on two-step login" }).click();
  await expect(page.getByText("Two-step login is on")).toBeVisible();
  await expect(page.getByTestId("backup-codes").getByRole("listitem")).toHaveCount(10);
  await page.getByRole("link", { name: /go to the admin area/ }).click();
  await expect(page.getByRole("heading", { name: "Admin: curriculum" })).toBeVisible();

  // Next log-in: the password alone is not enough
  await page.context().clearCookies();
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByLabel("6-digit code")).toBeVisible();
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByLabel("6-digit code").fill(totp(key));
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/account$/);
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Admin: curriculum" })).toBeVisible();
});

test("parents cannot open the two-step set-up page", async ({ page }) => {
  await signUpConfirmedParent(page, uniqueEmail("notadmin"));
  await page.goto("/admin/two-step");
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
});
