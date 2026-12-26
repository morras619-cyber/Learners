/**
 * A parent signs up, confirms their email (read from Mailpit, the local mail catcher),
 * sees their account, logs out, logs back in, and withdraws consent.
 */
import { expect, test } from "@playwright/test";
import { freshVisitor, linkFromEmail, PASSWORD, uniqueEmail } from "./helpers";

test.beforeEach(({ page }) => freshVisitor(page));

test("logging in at another address says so and links to the right one", async ({ page }) => {
  // The same app, opened as 127.0.0.1 instead of its own address (as a preview's other links do).
  await page.goto("http://127.0.0.1:3100/login");
  await page.getByLabel("Email").fill("someone@example.com");
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("Your password was not checked.")).toBeVisible();
  await expect(page.getByText(/do not match/)).toHaveCount(0);
  await page.getByRole("link", { name: "http://localhost:3100/login" }).click();
  await expect(page).toHaveURL("http://localhost:3100/login");
  await expect(page.getByLabel("Email")).toBeVisible();
});

for (const [from, path, words] of [
  ["signup", "/signup", "You cannot sign up at this address"],
  ["forgot", "/forgot-password", "You cannot ask for a new password at this address"],
] as const)
  test(`${path} refused at another address: its own words and link`, async ({ page }) => {
    // The app refuses these pages at another address only when the browser holds a cookie.
    const other = "http://127.0.0.1:3100";
    await page.context().addCookies([{ name: "visit", value: "1", url: other }]);
    await page.goto(other + path);
    await page.getByLabel("Email").fill("someone@example.com");
    if (from === "signup") {
      await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
      await page.getByRole("checkbox", { name: /terms/i }).check();
      await page.getByRole("checkbox", { name: /privacy notice/i }).check();
    }
    await page.locator("button[type=submit]").click();
    await expect(page.getByText(words)).toBeVisible();
    await expect(page.getByRole("link", { name: `http://localhost:3100${path}` })).toBeVisible();
  });

test("a refusal that never reached the password does not blame the password", async ({ page }) => {
  // What a preview's own sign-in page answers when its visit has run out.
  await page.route("**/api/auth/sign-in/email", (route) =>
    route.fulfill({ status: 401, contentType: "text/html", body: "<p>Sign in first</p>" }),
  );
  await page.goto("/login");
  await page.getByLabel("Email").fill("someone@example.com");
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText(/We could not check your password/)).toBeVisible();
  await expect(page.getByText(/do not match/)).toHaveCount(0);
});

test("parent sign up, confirm email, log out, log in, withdraw consent", async ({ page }) => {
  const email = uniqueEmail("e2e");

  await page.goto("/");
  await page.getByRole("link", { name: "Parent sign up" }).click();

  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  // Consent is required
  await page.getByRole("button", { name: /create account/i }).click();
  await expect(page.getByText(/tick both boxes/i)).toBeVisible();

  await page.getByRole("checkbox", { name: /terms/i }).check();
  await page.getByRole("checkbox", { name: /privacy notice/i }).check();
  await page.getByRole("button", { name: /create account/i }).click();
  await expect(page.getByText(/check your email/i)).toBeVisible();

  // Cannot log in before confirming
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText(/confirm your email first/i)).toBeVisible();

  // Confirm via the emailed link -> signed in on the account page
  await page.goto(await linkFromEmail(page, email));
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByText(email)).toBeVisible();
  await expect(page.getByText(/Terms/).first()).toBeVisible();

  // Log out, then the account page is closed
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await expect(page).toHaveURL(/\/login\?notice=logged_out/);
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);

  // Log back in
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/account$/);

  // Withdraw consent -> logged out; logging in again asks for consent first
  await page.getByRole("button", { name: /withdraw my consent/i }).click();
  await expect(page).toHaveURL(/notice=withdrawn/);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/consent$/);
  await page.getByRole("button", { name: /agree and continue/i }).click();
  await expect(page.getByText(/tick both boxes/i)).toBeVisible();
  await page.getByRole("checkbox", { name: /terms/i }).check();
  await page.getByRole("checkbox", { name: /privacy notice/i }).check();
  await page.getByRole("button", { name: /agree and continue/i }).click();
  await expect(page).toHaveURL(/\/account$/);
});

test("wrong password shows a message that doesn't reveal whether the email exists", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("nobody-here@example.com");
  await page.getByLabel("Password", { exact: true }).fill("wrong-password-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText(/do not match/i)).toBeVisible();
});

test("account page needs a login", async ({ page }) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);
});

test("legal pages are marked as drafts needing lawyer review", async ({ page }) => {
  for (const path of ["/privacy", "/terms"]) {
    await page.goto(path);
    await expect(page.getByRole("note")).toContainText("POPIA-experienced lawyer");
  }
});
