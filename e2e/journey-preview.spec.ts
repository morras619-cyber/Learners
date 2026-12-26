/**
 * The temporary test environment's teaching journeys (founder, 22 December 2026): a made-up
 * Grade 7 child whose first explanation did not help yet gets explanation B ("another way"),
 * answers on their own, and "pretend a day has passed" opens the next day's sitting. Runs only
 * where the server has the preview switches (TEST_ENVIRONMENT=temporary and RETEACH_V44=true);
 * skipped otherwise, as the switches are never on in production.
 */
import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.skip(
  process.env.TEST_ENVIRONMENT !== "temporary" || process.env.RETEACH_V44 !== "true",
  "Needs the temporary test environment's switches (TEST_ENVIRONMENT=temporary, RETEACH_V44=true).",
);
test.beforeEach(({ page }) => freshVisitor(page));

test("explanation B, then the next day's sitting after 'pretend a day has passed'", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const email = uniqueEmail("preview");
  await signUpConfirmedParent(page, email);
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Order B");
  await page.getByLabel("Grade", { exact: true }).selectOption("7");
  await page.getByRole("radio", { name: "English", exact: true }).check();
  // Grade 7 children take two Creative Arts forms.
  await page.getByRole("checkbox", { name: "Dance" }).check();
  await page.getByRole("checkbox", { name: "Visual Arts" }).check();
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2622");
  await page.getByLabel("Type the PIN again").fill("2622");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  execFileSync("npx", ["tsx", "e2e/seed-journey-preview.ts", email, "Order B", "D3", "B"], {
    stdio: "inherit",
  });

  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Order B/ }).click();
  for (const d of "2622") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);

  // Explanation B, another way.
  const home = page.getByTestId("home-journeys").filter({ visible: true });
  await home.getByRole("button", { name: "Today's learning" }).click();
  await expect(page).toHaveURL(/\/kids\/lesson\/.+\?journey=/);
  await expect(page.getByText("Learn it another way").filter({ visible: true })).toBeVisible();
  for (let i = 0; i < 20; i++) {
    const done = page.getByRole("button", { name: "I've got it!" });
    if (await done.isVisible()) break;
    await page.getByRole("button", { name: /^Next/ }).click();
  }
  await page.getByRole("button", { name: "I've got it!" }).click();
  await expect(page).toHaveURL(/\/kids\/journey\//);

  // Questions on their own, then done for today.
  const finished = page.getByRole("link", { name: "Back to the topic" });
  for (let i = 0; i < 6; i++) {
    const notSure = page.getByRole("button", { name: "I'm not sure yet" });
    await expect(notSure.or(finished)).toBeVisible();
    if (await finished.isVisible()) break;
    await notSure.click();
    await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
  }
  // Not right yet: "Good try!", never "Great work!" (review B6).
  await expect(page.getByText("Good try!").filter({ visible: true })).toBeVisible();
  await expect(page.getByText("Great work!")).toHaveCount(0);

  // The preview's control (a grown-up's, below the card): the next day's sitting opens now.
  await page
    .getByRole("button", { name: "Grown-up test preview: pretend a day has passed" })
    .click();
  await expect(page).toHaveURL(/\/kids\/topics\//);
  const card = page.getByTestId("journey-cards").filter({ visible: true });
  await card.getByRole("button", { name: "Today's learning" }).click();
  await expect(page).toHaveURL(/\/kids\/journey\//);
  await expect(page.getByTestId("journey-mode").filter({ visible: true })).toBeVisible();
});
