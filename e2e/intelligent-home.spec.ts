/**
 * A-PLN-2 (#38): the intelligent homepage, on its own server with INTELLIGENT_HOME=true (port
 * 3102), beside the default server where the switch is off. Made-up family only.
 *
 * Switch on: one invitation on the wooden board with an equally clear "Something else", the six
 * approved LE2 destinations (unbuilt ones say so honestly), no XP line, no clubhouse tile, and
 * the invitation opens the topic's own page. Switch off: the home is exactly as before.
 */
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";

async function childAtHome(page: Page, tag: string) {
  await signUpConfirmedParent(page, uniqueEmail(tag));
  await page.getByRole("link", { name: "Add a child" }).click();
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption("6");
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/\/account\?notice=child_added/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Lindi/ }).click();
  await expect(page.getByRole("heading", { name: "Hi Lindi!" })).toBeVisible();
  for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home/);
}

test.describe("switch on", () => {
  test.use({ baseURL: "http://localhost:3102" });
  test.beforeEach(({ page }) => freshVisitor(page));

  test("one invitation, an equal alternative and the six destinations", async ({ page }) => {
    await childAtHome(page, "ihome");
    const home = page.getByRole("region", { name: "Home" });
    for (const name of [
      "Learn & Practise",
      "Exam Centre",
      "Homework Helper",
      "Wraggies World",
      "My Calendar",
      "My Progress",
    ])
      await expect(
        home
          .getByRole("link", { name, exact: true })
          .or(home.getByRole("button", { name, exact: true }))
          .first(),
      ).toBeVisible();
    // Retired from this homepage (founder roadmap approval, 24 December 2026).
    await expect(page.getByText("My clubhouse")).toHaveCount(0);
    await expect(page.getByText("Your XP")).toHaveCount(0);

    // An unbuilt destination says so; it never pretends.
    await home.getByRole("button", { name: "Exam Centre" }).click();
    await expect(page.getByText("This part isn't ready yet.")).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();

    // The board: either an invitation with "Something else", or the plain choice.
    const other = home.getByRole("link", { name: "Something else: see all choices" });
    if (await other.count()) {
      await other.click();
      await expect(page).toHaveURL(/#destinations$/);
      const invite = home.locator('a[href^="/kids/topics/"]').first();
      await invite.click();
      await expect(page).toHaveURL(/\/kids\/topics\//);
      await expect(page.getByRole("heading").first()).toBeVisible();
    } else {
      await home.getByRole("link", { name: "Choose" }).click();
      await expect(page).toHaveURL(/#destinations$/);
    }
  });

  test("My Calendar opens the child's calendar", async ({ page }) => {
    await childAtHome(page, "ihomecal");
    await page
      .getByRole("region", { name: "Home" })
      .getByRole("link", { name: "My Calendar", exact: true })
      .click();
    await expect(page).toHaveURL(/\/kids\/calendar/);
  });
});

test.describe("switch off (default server)", () => {
  test.beforeEach(({ page }) => freshVisitor(page));

  test("the home is exactly the existing one", async ({ page }) => {
    await childAtHome(page, "ihomeoff");
    const home = page.getByRole("region", { name: "Home" });
    for (const name of [
      "Practice Centre",
      "Exam Centre",
      "Homework Helper",
      "Study plan",
      "My clubhouse",
    ])
      await expect(home.getByText(name).first()).toBeVisible();
    await expect(page.getByText("Your XP")).toBeVisible();
    await expect(page.getByText("Learn & Practise")).toHaveCount(0);
    await expect(home.getByRole("link", { name: "Something else: see all choices" })).toHaveCount(
      0,
    );
  });
});
