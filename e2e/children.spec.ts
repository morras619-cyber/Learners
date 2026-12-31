/**
 * A parent adds a child and sets up the phone as a family device; the child picks their
 * picture and logs in with a PIN on a big keypad. Wrong PINs lock the profile; the parent
 * resets the PIN to unlock it.
 */
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, logIn, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.beforeEach(({ page }) => freshVisitor(page));

async function typePin(page: Page, pin: string) {
  for (const d of pin) await page.getByRole("button", { name: d, exact: true }).click();
}

test("add a child, set up the device, child logs in with PIN, lockout and PIN reset", async ({
  page,
}) => {
  const email = uniqueEmail("kids");
  await signUpConfirmedParent(page, email);
  await expect(page.getByText("No children added yet.")).toBeVisible();

  // Add a child - consent and valid details are required
  await page.getByRole("link", { name: "Add a child" }).click();
  await page.getByLabel("Nickname", { exact: true }).fill("Ayanda 2");
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page.getByText("Use letters only")).toBeVisible();
  await expect(page.getByText(/tick the box/i)).toBeVisible();
  // #104: the Home Language is never chosen for the parent.
  await expect(page.getByText("Please choose the Home Language your child")).toBeVisible();
  await page.getByRole("radio", { name: /^English Home Language/ }).check();

  await page.getByLabel("Nickname", { exact: true }).fill("Ayanda");
  await page.getByLabel("Grade", { exact: true }).selectOption("3");
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/\/account\?notice=child_added/);
  await expect(page.getByRole("link", { name: /Ayanda.*Grade 3/ })).toBeVisible();

  // Set up this phone for the children: the parent is logged out
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await expect(page.getByRole("heading", { name: "Who is learning?" })).toBeVisible();
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);

  // Child logs in: wrong PIN, then right PIN
  await page.goto("/kids");
  await page.getByRole("link", { name: /Ayanda/ }).click();
  await expect(page.getByRole("heading", { name: "Hi Ayanda!" })).toBeVisible();
  await typePin(page, "1111");
  await expect(page.getByText("Not quite. Try again.")).toBeVisible();
  await typePin(page, "2580");
  await expect(page).toHaveURL(/\/kids\/home$/);
  await expect(page.getByText("Grade 3")).toBeVisible();

  // The child cannot reach the parent's account
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);

  // Child logs out; back to the picker
  await page.goto("/kids/home");
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/kids$/);

  // 5 wrong PINs close the profile for a while, even for the right PIN (#127, FD-0101)
  await page.getByRole("link", { name: /Ayanda/ }).click();
  for (const [pin, says] of [
    ["0000", "Not quite. Try again."],
    ["1111", "Not quite. Try again."],
    ["2222", "Not quite. Try again."],
    ["3333", "Not quite. One more try, then a break."],
    ["4444", /^Closed for now\. Ask a grown-up, or try again in \d+ minutes\.$/],
  ] as const) {
    await typePin(page, pin);
    await expect(page.getByRole("alert").filter({ hasText: says })).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "5", exact: true })).toBeDisabled();

  // The parent logs in and resets the PIN, which unlocks it
  await logIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByText(/Closed for a while after too many wrong PINs/)).toBeVisible();
  await page.getByRole("link", { name: /Ayanda/ }).click();
  await expect(page.getByText(/Ayanda can't log in for another \d+ minutes/)).toBeVisible();
  await page.getByRole("link", { name: "Open it now, or set a new PIN" }).click();
  await expect(
    page.getByText(/Ayanda can't log in for another \d+ minutes/).filter({ visible: true }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Open it now (same PIN)" })).toBeVisible();
  await page.getByLabel("PIN (4 numbers)").fill("1357");
  await page.getByLabel("Type the PIN again").fill("1357");
  await page.getByRole("button", { name: "Save new PIN" }).click();
  await expect(page.getByText(/New PIN saved/)).toBeVisible();

  // Child logs in with the new PIN (device is still set up)
  await page.goto("/kids/home"); // not logged in as child -> picker
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Ayanda/ }).click();
  await typePin(page, "1357");
  await expect(page).toHaveURL(/\/kids\/home$/);
});

test("a phone that is not set up asks for a grown-up", async ({ page }) => {
  await page.goto("/kids");
  await expect(page.getByText("Ask a grown-up to set up this phone for you.")).toBeVisible();
});

test("child screens have big touch targets", async ({ page }) => {
  const email = uniqueEmail("touch");
  await signUpConfirmedParent(page, email);
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Zola");
  await page.getByLabel("Grade", { exact: true }).selectOption("1");
  await page.locator("label", { hasText: "Owl" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("4321");
  await page.getByLabel("Type the PIN again").fill("4321");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Zola/ }).click();
  await expect(page.getByRole("heading", { name: "Hi Zola!" })).toBeVisible();
  for (const name of ["1", "0", "Delete"]) {
    const box = await page.getByRole("button", { name, exact: true }).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(48);
    expect(box!.width).toBeGreaterThanOrEqual(48);
  }
});
