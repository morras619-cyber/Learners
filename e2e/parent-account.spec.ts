/**
 * A parent signs up, confirms their email (read from Mailpit, the local mail catcher),
 * sees their account, logs out, logs back in, and withdraws consent.
 */
import { expect, test, type Page } from "@playwright/test";

const MAILPIT = process.env.MAILPIT_URL ?? "http://localhost:8025";
const PASSWORD = "a-good-long-password";

// Sign-up and log-in are rate-limited per visitor. Give each test its own made-up visitor
// address (from a range reserved for documentation) so re-running tests doesn't hit the limit.
test.beforeEach(async ({ page }) => {
  const n = () => Math.floor(Math.random() * 250) + 1;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `198.51.${n()}.${n()}` });
});

/** Wait for an email to this address and return the first link in it. */
async function linkFromEmail(page: Page, to: string): Promise<string> {
  for (let i = 0; i < 40; i++) {
    const res = await page.request.get(
      `${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`,
    );
    const { messages } = await res.json();
    if (messages?.length) {
      const msg = await (
        await page.request.get(`${MAILPIT}/api/v1/message/${messages[0].ID}`)
      ).json();
      return (msg.Text as string).match(/http\S+/)![0];
    }
    await page.waitForTimeout(250);
  }
  throw new Error(`No email arrived for ${to}`);
}

test("parent sign up, confirm email, log out, log in, withdraw consent", async ({ page }) => {
  const email = `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;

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
