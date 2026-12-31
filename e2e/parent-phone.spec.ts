/**
 * #83: a parent signs in to the phone app's parent area through the website, on the server with
 * MOBILE_PARENT_AREA on (port 3103; off everywhere else, refused in production). The app's own
 * calls are made here by hand; its screen is mobile/tests/parentSignIn.test.cjs. Made-up families
 * only. A test browser is not a phone.
 */
import { expect, test } from "@playwright/test";
import { check } from "./a11y";
import {
  expectNotFound,
  freshVisitor,
  PASSWORD,
  signUpConfirmedParent,
  uniqueEmail,
} from "./helpers";

const ON = "http://localhost:3103";
test.use({ baseURL: ON, actionTimeout: 20_000 });
test.beforeEach(({ page }) => freshVisitor(page));

test("log in, type the password, read the code, open the app", async ({ page, playwright }) => {
  test.setTimeout(120_000);
  const email = uniqueEmail("phone-parent");
  await signUpConfirmedParent(page, email);
  await page.context().clearCookies();
  // The app: no cookies of this browser.
  const app = await playwright.request.newContext({ baseURL: `${ON}/api/mobile/v1/parent/` });
  const start = async () =>
    (await (await app.post("sign-in/start", { data: {} })).json()) as Record<string, string>;
  const started = await start();

  // The browser: logged out, so the usual log-in first, and then back to this page.
  await page.goto(started.path);
  await expect(page).toHaveURL(/\/login\?phone=/);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(
    page.getByRole("heading", { name: "Open your parent area on your phone" }),
  ).toBeVisible();
  await check(page, "phone sign-in");
  // The tick box sits in its own words: the whole line can be tapped.
  const stay = await page.locator("label", { hasText: "Keep me logged in" }).boundingBox();
  expect(stay!.height).toBeGreaterThanOrEqual(48);

  await page.getByLabel("Your password").fill("not-my-password");
  await page.getByRole("button", { name: "Show my code" }).click();
  await expect(page.getByText("That password is not right. Please try again.")).toBeVisible();
  await page.getByLabel("Your password").fill(PASSWORD);
  await page.getByRole("button", { name: "Show my code" }).click();
  const shown = page.getByTestId("phone-code");
  await expect(shown).toHaveText(/^\d{6}$/);
  await expect(page.getByText("You are now logged out in this browser.")).toBeVisible();
  await check(page, "phone sign-in code");
  const code = await shown.innerText();

  const { request, secret } = started;
  const done = await app.post("sign-in/finish", { data: { request, secret, code } });
  expect(done.status()).toBe(200);
  const { parentToken } = (await done.json()) as { parentToken: string };
  const asParent = { headers: { authorization: `Parent ${parentToken}` } };
  expect((await app.get("home", asParent)).status()).toBe(200);
  expect((await app.get("home")).status()).toBe(401);

  // The shared browser: logged out, and the used page opens nothing any more.
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);

  // "Keep me logged in" keeps it; the website can close the phone.
  const again = await start();
  await page.goto(again.path);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByLabel("Your password").fill(PASSWORD);
  await page.getByLabel(/Keep me logged in on this browser too/).check();
  await page.getByRole("button", { name: "Show my code" }).click();
  await expect(shown).toHaveText(/^\d{6}$/);
  await expect(page.getByText("You are now logged out in this browser.")).toHaveCount(0);
  await page.reload();
  await expect(page.getByText(/This page is too old/)).toBeVisible();
  // Nothing came of it: one tap logs this browser out (here only looked at, used below).
  await expect(page.getByRole("button", { name: "Log out of this browser" })).toBeVisible();
  await page.goto("/account?view=account");
  await page.getByRole("button", { name: "Close it on all phones" }).click();
  await expect(page.getByRole("button", { name: "Close it on all phones" })).toHaveCount(0);
  expect((await app.get("home", asParent)).status()).toBe(401);

  // Stopping halfway, on the form itself.
  await page.goto((await start()).path);
  await page.getByRole("button", { name: "Log out of this browser" }).click();
  await expect(page.getByText("You have been logged out.")).toBeVisible();
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);
  await app.dispose();
});

test("log-in goes only to this page or the account; without the switch there is no page", async ({
  page,
}) => {
  const email = uniqueEmail("phone-parent-off");
  await signUpConfirmedParent(page, email);
  await page.context().clearCookies();
  await page.goto("/login?phone=//evil.example");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/^http:\/\/localhost:3103\/account/);
  await page.goto("http://localhost:3102/account/phone-sign-in?request=" + "r".repeat(22));
  await expectNotFound(page);
});
