import { demoAdminCode } from "./totp";
import { expect, type Page } from "@playwright/test";

export const MAILPIT = process.env.MAILPIT_URL ?? "http://localhost:8025";
export const PASSWORD = "a-good-long-password";

/** Each test acts as its own made-up visitor so rate limits don't carry over between runs. */
export async function freshVisitor(page: Page) {
  const n = () => Math.floor(Math.random() * 250) + 1;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `198.51.${n()}.${n()}` });
}

export const uniqueEmail = (tag: string) =>
  `${tag}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;

/** Wait for an email to this address (optionally with this subject) and return its first link. */
export async function linkFromEmail(page: Page, to: string, subject?: string): Promise<string> {
  const query = subject ? `to:"${to}" subject:"${subject}"` : `to:"${to}"`;
  for (let i = 0; i < 40; i++) {
    const res = await page.request.get(
      `${MAILPIT}/api/v1/search?query=${encodeURIComponent(query)}`,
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

/** Sign up through the website, confirm by email, and end on the account page. */
export async function signUpConfirmedParent(page: Page, email: string) {
  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("checkbox", { name: /terms/i }).check();
  await page.getByRole("checkbox", { name: /privacy notice/i }).check();
  await page.getByRole("button", { name: /create account/i }).click();
  await expect(page.getByText(/check your email/i)).toBeVisible();
  await page.goto(await linkFromEmail(page, email));
  await expect(page).toHaveURL(/\/account$/);
}

export async function logIn(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
}

/** Every piece of text twice as large, as a person with weak eyes sets it on the phone. */
export async function doubleText(page: Page) {
  await page.evaluate(() => {
    const sizes = [...document.body.querySelectorAll<HTMLElement>("*")].map(
      (el) => [el, parseFloat(getComputedStyle(el).fontSize)] as const,
    );
    for (const [el, size] of sizes)
      el.style?.setProperty("font-size", `${size * 2}px`, "important");
  });
}

/** Log in as the made-up demo admin, including the two-step code. */
export async function logInAsDemoAdmin(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill("demo.admin@example.com");
  await page.getByLabel("Password", { exact: true }).fill("demo-password-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByLabel("6-digit code").fill(demoAdminCode());
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/account$/);
}

/**
 * Stage 49a: after a wrong answer in practice the child gets help and tries again. Tests that
 * answer at random finish the help the quickest way a child can: "Show me the answer" (English
 * or Afrikaans). Waits until the answer is marked; does nothing after a right answer. The calm
 * screens explain a second mistake first, and give the new question after a tap.
 */
export async function finishHelp(page: Page) {
  const result = page.locator("[data-result]").filter({ visible: true });
  const showAnswer = page.getByTestId("show-answer").filter({ visible: true });
  const tryNew = page.getByTestId("try-new").or(page.getByTestId("next-step-shown"));
  const ready = tryNew.filter({ visible: true });
  await expect(result.or(showAnswer).or(ready).first()).toBeVisible();
  for (let i = 0; i < 8 && (await ready.isVisible()); i++) await ready.click();
  if (await showAnswer.isVisible()) await showAnswer.click();
  await expect(result).toBeVisible();
}

/**
 * The "page not found" screen: the parent site's ErrorScreen or the children's KidsErrorScreen,
 * in English or Afrikaans. Replaces the old default "404" heading (friendly error pages, 54b0ba2).
 */
export async function expectNotFound(page: Page) {
  await expect(
    page.getByRole("heading", {
      name: /We can't find that page|Ons kan nie daardie bladsy kry nie/,
    }),
  ).toBeVisible();
}

/**
 * The Sketchbook subject page shows one term's topics at a time: open the term that holds this
 * topic, as a child would, and give back its link.
 */
export async function topicInItsTerm(page: Page, name: string | RegExp) {
  const term = page
    .locator("#topics details")
    .filter({ has: page.getByRole("link", { name, includeHidden: true }) })
    .filter({ visible: true })
    .first();
  await expect(term).toBeVisible();
  if ((await term.getAttribute("open")) === null) await term.locator("summary").click();
  return term.getByRole("link", { name }).first();
}

/**
 * My Calendar shows one study plan. A day without a session has no study section: the suggested
 * days stand in their own week (late in the week that is the next one).
 */
export async function seesStudyPlan(page: Page) {
  const study = page.getByTestId("calendar-study").filter({ visible: true });
  if ((await study.count()) > 0)
    await expect(study.getByRole("heading", { name: "Today's session" })).toBeVisible();
  else {
    const suggested = page.getByTestId("suggested-study").filter({ visible: true }).first();
    if ((await suggested.count()) === 0)
      await page.getByRole("link", { name: "Next week" }).filter({ visible: true }).click();
    await expect(suggested).toBeVisible();
  }
  await expect(page.getByText("The plan changes by itself.").filter({ visible: true })).toHaveCount(
    1,
  );
}
