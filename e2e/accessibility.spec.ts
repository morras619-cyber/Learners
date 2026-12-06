/**
 * Stage 7: accessibility check (axe, WCAG 2.1 A and AA) on every kind of screen, with the
 * made-up demo family. Any problem fails the test and is listed.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail, logInAsDemoAdmin } from "./helpers";

test.beforeEach(({ page }) => freshVisitor(page));

async function check(page: Page, name: string) {
  await page.waitForLoadState("networkidle");
  // Next.js swaps the page title while moving between screens; check the settled page.
  await page.waitForFunction(() => !!document.querySelector("head title")?.textContent);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    // Next.js keeps earlier screens in the page, hidden; only check what is shown.
    .exclude("[hidden]")
    .analyze();
  const problems = results.violations.map(
    (v) =>
      `${name}: ${v.id} (${v.impact}) - ${v.help} - ${v.nodes.map((n) => n.target).join(", ")}`,
  );
  expect(problems, problems.join("\n")).toEqual([]);
}

/** Children's screens: every visible button and link is at least 48px tall (CLAUDE.md). */
async function bigTargets(page: Page, name: string) {
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main a, main button, main summary, main input")]
      .filter((el) => (el as HTMLElement).offsetParent !== null)
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.height < 48)
      .map(
        ({ el, r }) =>
          `${el.tagName} "${(el.textContent ?? "").trim().slice(0, 30)}" ${Math.round(r.height)}px`,
      ),
  );
  expect(small, `${name}: small touch targets`).toEqual([]);
}

async function logIn(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("demo-password-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/account$/);
}

test("public pages", async ({ page }) => {
  for (const path of ["/", "/login", "/signup", "/privacy", "/terms", "/kids"]) {
    await page.goto(path);
    await check(page, path);
  }
});

test("parent pages", async ({ page }) => {
  await logIn(page, "demo.parent@example.com");
  await check(page, "account");
  await page.getByRole("link", { name: /Lindi/ }).click();
  await expect(page.getByRole("heading", { name: "Recent activity" })).toBeVisible();
  await check(page, "progress");
  await page.getByRole("link", { name: "Edit profile or change PIN" }).click();
  await expect(page.getByRole("button", { name: "Save new PIN" })).toBeVisible();
  await check(page, "edit child");
  await page.goto(page.url().replace(/\/edit$/, "/delete"));
  await expect(page.getByLabel("Type Lindi to confirm")).toBeVisible();
  await check(page, "delete child");
  await page.goto("/account/children/new");
  await check(page, "add child");
  await page.goto("/account/calendar");
  await expect(page.getByRole("heading", { name: "Calendar" })).toBeVisible();
  await check(page, "calendar");
  await page.getByRole("link", { name: "Add for Lindi" }).click();
  await expect(page.getByRole("heading", { name: "Add to the calendar" })).toBeVisible();
  await check(page, "add to calendar");
  await page.goto("/account/calendar");
  await page.getByRole("link", { name: "Study plan for Lindi" }).click();
  await expect(page.getByRole("heading", { name: "Study plan" })).toBeVisible();
  await check(page, "study plan");
  await page.goto("/account");
  await page.getByRole("link", { name: /Thabo/ }).click();
  await page.getByRole("link", { name: "See what the check-ups show" }).click();
  await expect(page.getByText("Possible misunderstandings")).toBeVisible();
  await check(page, "check-up report");
});

test("the 'phone not set up' screen has big targets", async ({ page }) => {
  await page.goto("/kids");
  await expect(page.getByText("Ask a grown-up to set up this phone for you.")).toBeVisible();
  await bigTargets(page, "not set up");
});

test("children's pages", async ({ page }) => {
  // Its own family, so practising here does not change the shared demo family's history.
  await signUpConfirmedParent(page, uniqueEmail("a11y"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption("4");
  await page.locator("label", { hasText: "Lion" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("1234");
  await page.getByLabel("Type the PIN again").fill("1234");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await check(page, "who is learning");
  await bigTargets(page, "who is learning");
  await page.getByRole("link", { name: /Lindi/ }).click();
  await expect(page.getByRole("heading", { name: "Hi Lindi!" })).toBeVisible();
  await check(page, "PIN pad");
  await bigTargets(page, "PIN pad");
  for (const d of "1234") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  await check(page, "kids home");
  await bigTargets(page, "kids home");
  await page.getByRole("link", { name: /Mathematics/ }).click();
  await expect(page.getByRole("heading", { name: "Term 1" })).toBeVisible();
  await check(page, "subject");
  await bigTargets(page, "subject");
  await page.getByRole("link", { name: "WHOLE NUMBERS: MULTIPLICATION" }).first().click();
  await expect(page.getByRole("button", { name: "Start practice" })).toBeVisible();
  await check(page, "topic");
  await bigTargets(page, "topic");
  await page.getByRole("button", { name: "Start practice" }).click();
  // A first practice on a topic opens with the tutor's example.
  const tutor = page.getByRole("dialog", { name: "Let's learn!" });
  await expect(tutor).toBeVisible();
  await check(page, "tutor");
  await bigTargets(page, "tutor");
  await tutor.getByRole("button", { name: "Close" }).click();
  await expect(tutor).toBeHidden();
  await expect(page.getByText("Question 1 of 10").filter({ visible: true })).toBeVisible();
  await check(page, "question");
  await bigTargets(page, "question");
  const box = page.getByLabel("Your answer");
  if (await box.count()) {
    await box.fill("1");
    await page.getByRole("button", { name: "Check" }).click();
  } else {
    await page.getByTestId("choices").filter({ visible: true }).getByRole("button").first().click();
  }
  await expect(page.getByRole("status").filter({ visible: true })).toBeVisible();
  // After a wrong answer the tutor opens by itself a moment later: close it to check feedback.
  await page.waitForTimeout(1500);
  if (await tutor.isVisible()) await tutor.getByRole("button", { name: "Close" }).click();
  await expect(tutor).toBeHidden();
  await check(page, "feedback");
  await bigTargets(page, "feedback");

  await page.goto("/kids/calendar");
  await expect(page.getByRole("heading", { name: "My calendar" })).toBeVisible();
  await check(page, "calendar");
  await bigTargets(page, "calendar");
  await page.goto("/kids/study");
  await expect(page.getByRole("heading", { name: "Today's session" })).toBeVisible();
  await check(page, "today's session");
  await bigTargets(page, "today's session");
  await page.goto("/kids/dress-up");
  await expect(page.getByRole("heading", { name: /Dress up your/ })).toBeVisible();
  await check(page, "dress-up");
  await bigTargets(page, "dress-up");
});

test("check-up screens", async ({ page }) => {
  await signUpConfirmedParent(page, uniqueEmail("a11y-checkup"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Thabo");
  await page.getByLabel("Grade", { exact: true }).selectOption("6");
  await page.locator("label", { hasText: "Lion" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("1234");
  await page.getByLabel("Type the PIN again").fill("1234");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Thabo/ }).click();
  for (const d of "1234") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  await page.getByRole("link", { name: /Mathematics/ }).click();
  await page.getByRole("link", { name: "COMMON FRACTIONS" }).first().click();
  await expect(page.getByRole("button", { name: "Start the check-up" })).toBeVisible();
  await check(page, "check-up topic");
  await bigTargets(page, "check-up topic");
  await page.getByRole("button", { name: "Start the check-up" }).click();
  await expect(page.getByText(/Question 1 of \d+/).filter({ visible: true })).toBeVisible();
  await check(page, "check-up question");
  await bigTargets(page, "check-up question");
  await page.getByRole("button", { name: "I'm not sure yet" }).click();
  await expect(page.getByRole("status").filter({ visible: true })).toBeVisible();
  await check(page, "check-up saved");
  await bigTargets(page, "check-up saved");
});

test("admin pages", async ({ page }) => {
  await logInAsDemoAdmin(page);
  await page.goto("/admin");
  await check(page, "admin overview");
  await page
    .getByRole("link", { name: /G4-T1-.*MULTIPLICATION/ })
    .first()
    .click();
  await expect(page.getByText("Topic status")).toBeVisible();
  await check(page, "admin topic");
});
