/**
 * Study plans (Stage 31c): a parent adds a test with topics, sets study times, skips a day and
 * undoes it; the child sees today's session on the home screen and opens it.
 */
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.use({ actionTimeout: 15_000 });
test.beforeEach(({ page }) => freshVisitor(page));

// Next.js keeps earlier screens hidden in the page, so only look at what is visible.
const field = (page: Page, label: string) =>
  page.getByLabel(label, { exact: true }).filter({ visible: true });

/** A South African date N days from today, "YYYY-MM-DD". */
function day(n: number) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(
    new Date(),
  );
  return new Date(Date.parse(`${today}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

test("a parent sees and changes the study plan; the child opens today's session", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await signUpConfirmedParent(page, uniqueEmail("study"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Thando");
  await page.getByLabel("Grade", { exact: true }).selectOption("5");
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("8642");
  await page.getByLabel("Type the PIN again").fill("8642");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);

  // No plan before there is a test
  await page.goto("/account/calendar");
  await page.getByRole("link", { name: "Study plan for Thando" }).click();
  await expect(page.getByText(/No plan yet/)).toBeVisible();

  // Study every day (so the test does not depend on today's weekday), sport days allowed
  for (const d of ["Friday", "Saturday", "Sunday"]) {
    await page.getByRole("checkbox", { name: d, exact: true }).check();
  }
  await page.getByRole("checkbox", { name: /No studying on days with sport/ }).uncheck();
  await page.getByRole("button", { name: "Save study times" }).click();
  await expect(page.getByText("Study times saved. The plan has been updated.")).toBeVisible();

  // A maths test in 5 days with one topic
  await page.goto("/account/calendar");
  await page.getByRole("link", { name: "Add for Thando" }).click();
  await expect(page.getByRole("heading", { name: "Add to the calendar" })).toBeVisible();
  await field(page, "Short name").fill("Maths test");
  await field(page, "Date").fill(day(5));
  await field(page, "Subject").selectOption({ label: "Mathematics" });
  await page.getByText("Term 1", { exact: true }).click();
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Add to the calendar" }).click();
  await expect(page.getByText("Added to the calendar.")).toBeVisible();

  // The plan: 4 study days, a day to go over everything, then the test day
  await page.getByRole("link", { name: "Study plan for Thando" }).click();
  await expect(page.getByRole("heading", { name: /Maths test/ })).toBeVisible();
  await expect(
    page.getByText("Prototype - content not yet teacher-reviewed").filter({ visible: true }),
  ).toBeVisible();
  const skips = page.getByRole("button", { name: "Skip this day" }).filter({ visible: true });
  await expect(skips).toHaveCount(5);
  await expect(page.getByText("Go over all the topics")).toBeVisible();
  await expect(page.getByText("Test day: a short warm-up at most")).toBeVisible();

  // Skip tomorrow, then undo it
  await skips.nth(1).click();
  await expect(page.getByText("Day skipped. The other days have been rearranged.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Skip this day" }).filter({ visible: true }),
  ).toHaveCount(4);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("The day is back in the plan.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Skip this day" }).filter({ visible: true }),
  ).toHaveCount(5);

  // The child sees today's session and opens it
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Thando/ }).click();
  for (const d of "8642") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  // Today's adventure (Stage 32) starts with Get ready for the test; Today's session opens from it.
  await page.getByText("Let's go").filter({ visible: true }).click();
  await expect(page.getByText("Get ready").filter({ visible: true }).first()).toBeVisible();
  await page.getByRole("link", { name: "Today's session" }).first().click();
  await expect(page.getByRole("heading", { name: "Today's session" })).toBeVisible();
  await expect(
    page.getByText("0 of 2 practice rounds done").filter({ visible: true }),
  ).toBeVisible();
  await expect(
    page.getByText(/For: Maths test, In 5 days/).filter({ visible: true }),
  ).toBeVisible();
  // The topic opens its practice
  await page.locator('a[href^="/kids/topics/"]').filter({ visible: true }).first().click();
  await expect(page.getByRole("button", { name: "Start practice" })).toBeVisible();
});
