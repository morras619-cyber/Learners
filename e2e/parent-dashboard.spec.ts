/**
 * WP10 (#67): the approved Parent Dashboard V1.0 as the parent's first page, on the server with
 * PARENT_DASHBOARD on (port 3103). Made-up families only. A test browser is not a phone.
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { check } from "./a11y";
import { freshVisitor, logIn, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.use({ baseURL: "http://localhost:3103", actionTimeout: 20_000 });
test.beforeEach(({ page }) => freshVisitor(page));

const VIEWS = ["overview", "progress", "tests", "calendar", "reports", "account"] as const;
const inDays = (n: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(
    new Date(Date.now() + n * 86_400_000),
  );

async function addChild(page: Page, name: string, grade = 6) {
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill(name);
  await page.getByLabel("Grade", { exact: true }).selectOption(String(grade));
  await page.getByRole("radio", { name: /^English Home Language/ }).check();
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
}
async function family(page: Page, tag: string, ...names: string[]) {
  const email = uniqueEmail(tag);
  await signUpConfirmedParent(page, email);
  for (const name of names) await addChild(page, name);
  return email;
}
/** Three check-ups, wrong on equivalent fractions and right elsewhere (seed-history.ts). */
const learn = (email: string, name: string) =>
  execFileSync("npx", ["tsx", "e2e/seed-history.ts", email, name], { stdio: "inherit" });
const open = async (page: Page) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/account\/dashboard\/[0-9a-f-]{36}$/);
  return page.url();
};
const settled = (page: Page) => page.locator(".pd1 header h1").waitFor();

test("a parent reads every screen, on every size and in both languages", async ({ page }) => {
  test.setTimeout(240_000);
  const email = await family(page, "pd-all", "Lindi");
  learn(email, "Lindi");
  const base = await open(page);

  // A test from the real family calendar, with no topics chosen yet.
  await page.goto(`${base}?view=tests`);
  await expect(page.getByText("No tests or exams on the calendar.")).toBeVisible();
  // What was finished in Wraggies has its own list, whatever the calendar holds (#176).
  await expect(page.getByTestId("finished")).toContainText("No practice test finished yet.");
  execFileSync("npx", ["tsx", "e2e/seed-finished-test.ts", email, "Lindi"], { stdio: "inherit" });
  await page.reload();
  const done = page.getByTestId("finished").getByRole("link", { name: /Practice test/ });
  await expect(done).toContainText("17 of 20 marks");
  await expect(done).toContainText(/About: .+ and 1 more\./);
  await expect(done).toHaveAttribute("href", /\/tests\/[0-9a-f-]{36}$/);
  await page.getByRole("link", { name: "Add a test or exam" }).click();
  const seen = (label: string) => page.getByLabel(label, { exact: true }).filter({ visible: true });
  await seen("Short name").fill("Maths test");
  await seen("Date").fill(inDays(6));
  await seen("Subject").selectOption({ label: "Mathematics" });
  await page.getByRole("button", { name: "Add to the calendar" }).click();
  await expect(page.getByText("Added to the calendar.")).toBeVisible();

  // Leaving through a link in an open sheet: nothing of it lies over the next page, or over this
  // one after "back" (Next.js keeps the page that was left, hidden).
  await page.goto(`${base}?view=tests`);
  const row = page.getByTestId("upcoming").getByRole("button", { name: /Maths test/ });
  await row.click();
  await page.getByRole("dialog").getByRole("link", { name: "Open the preparation" }).click();
  await expect(page).toHaveURL(/\/ready/);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/view=tests/);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await row.filter({ visible: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect(page.locator("dialog[open]")).toHaveCount(0);

  for (const language of ["English", "Afrikaans"]) {
    await page.goto(base);
    await page.getByRole("button", { name: /^(Language|Taal):/ }).click();
    await page.getByRole("dialog").getByRole("button", { name: language }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      language === "English" ? "Welcome back" : "Welkom terug",
    );
    for (const width of [320, 390, 768, 1112, 1440]) {
      await page.setViewportSize({ width, height: width < 700 ? 780 : 900 });
      for (const view of VIEWS) {
        await page.goto(view === "overview" ? base : `${base}?view=${view}`);
        await settled(page);
        const over = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(over, `${language} ${view} at ${width}: wider than the screen`).toBe(0);
        if (width === 390 || width === 1440) await check(page, `${language} ${view} ${width}`);
      }
    }
  }
});

test("the numbers agree everywhere, and nothing is claimed that is not known", async ({ page }) => {
  test.setTimeout(120_000);
  const email = await family(page, "pd-true", "Lindi");
  let base = await open(page);
  // The first day: nothing is known, and it says so.
  await expect(page.getByTestId("insight")).toContainText("Getting to know");
  await expect(page.locator('[data-understanding="withheld"]')).toContainText("clearer picture");
  learn(email, "Lindi");
  base = await open(page);

  // Next.js keeps earlier screens in the page, hidden: only what is shown counts.
  const shown = (id: string) => page.getByTestId(id).filter({ visible: true });
  const legend = async () => {
    await shown("learning-overview").waitFor();
    return (await shown("learning-overview").locator(".legend b").allTextContents()).map(Number);
  };
  const groups = await legend();
  const total = groups.reduce((a, b) => a + b, 0);
  expect(total).toBeGreaterThan(3);
  await expect(shown("learning-overview").locator(".ring strong")).toHaveText(`${total}`);
  // The line of understanding stays away: no practice count is dressed up as one.
  await expect(page.locator('[data-understanding="withheld"]')).toBeVisible();
  await expect(page.locator("body")).not.toContainText("%");

  // One tap to the subject: the same groups, topic by topic, with the answers behind each.
  await page.locator('[data-subject="MATH"]').click();
  await expect(page).toHaveURL(/subject=MATH/);
  expect(await legend()).toEqual(groups);
  await expect(page.locator("[data-topic]")).toHaveCount(total);
  await page.locator("[data-topic] summary").first().click();
  await expect(page.locator("[data-topic][open]")).toContainText(/\d+ of \d+/);
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome back");

  await page.goto(`${base}?view=reports`);
  await shown("report").waitFor();
  expect(
    (await shown("report").locator(".summaryStats strong").allTextContents()).map(Number),
  ).toEqual(groups);
  // On paper: the report alone, without the menu.
  await page.emulateMedia({ media: "print" });
  await expect(page.getByTestId("report")).toBeVisible();
  await expect(page.locator(".pd1 aside")).toBeHidden();
  await expect(page.getByRole("button", { name: "Print or save PDF" })).toBeHidden();
});

test("each child stands alone, also when the parent switches quickly", async ({ page }) => {
  test.setTimeout(120_000);
  const email = await family(page, "pd-two", "Lindi", "Sipho");
  learn(email, "Lindi");
  const base = await open(page);
  const has = page.locator('[data-subject="MATH"]').filter({ visible: true });
  const switchTo = async (name: string) => {
    await page.getByRole("button", { name: /^Switch child/ }).click();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: new RegExp(name) })
      .click();
  };
  await expect(has).toBeVisible();
  for (let i = 0; i < 3; i++) {
    await switchTo("Sipho");
    await expect(page.getByRole("button", { name: /^Switch child: Sipho/ })).toBeVisible();
    await expect(has).toHaveCount(0);
    await switchTo("Lindi");
    await expect(page.getByRole("button", { name: /^Switch child: Lindi/ })).toBeVisible();
    await expect(has).toBeVisible();
  }

  // Another family, and nobody at all, cannot open this child.
  await page.context().clearCookies();
  await page.goto(base);
  await expect(page).toHaveURL(/\/login/);
  await family(page, "pd-other", "Zanele");
  await page.goto(base);
  await expect(page.getByRole("heading", { name: "We can't find that page" })).toBeVisible();
  await expect(page.getByText("Lindi")).toHaveCount(0);
  await page.context().clearCookies();
  await logIn(page, email);
  await expect(page).toHaveURL(/\/account/);
});

test("with the switch off the page does not exist", async ({ page }) => {
  const email = await family(page, "pd-off", "Lindi");
  const path = new URL(await open(page)).pathname;
  await page.context().clearCookies();
  await page.goto("http://localhost:3102/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("a-good-long-password");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL("http://localhost:3102/account");
  await page.goto(`http://localhost:3102${path}`);
  await expect(page.getByRole("heading", { name: "We can't find that page" })).toBeVisible();
});

test("one hard part of a topic is told as that part, with what goes well and what comes next", async ({
  page,
}) => {
  const email = uniqueEmail("pd-parts");
  await signUpConfirmedParent(page, email);
  await addChild(page, "Neo", 4);
  execFileSync("npx", ["tsx", "e2e/seed-parts.ts", email, "Neo"], { stdio: "inherit" });
  const base = await open(page);
  await page.goto(`${base}?view=progress&subject=MATH`);
  const topic = page.locator("[data-topic]").first();
  await expect(topic.locator("summary").first()).toContainText("1 part needs more teaching");
  await topic.locator("summary").first().click();
  await expect(topic).toContainText("12 of 14 questions answered correctly alone.");
  await expect(topic.locator('[data-part="well"]')).toContainText("Adding.");
  await expect(topic.locator('[data-part="needs"]')).toContainText("Story sums.");
  await expect(topic.locator('[data-part="next"]')).toContainText("A short lesson");
  // The evidence waits behind its own fold.
  const why = topic.getByText("in more than one round");
  await expect(why).toBeHidden();
  await topic.getByText("See the evidence").click();
  await expect(why).toBeVisible();
  await check(page, "dashboard: the parts of a topic");
});
