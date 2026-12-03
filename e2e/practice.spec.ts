/**
 * Stage 5: a child practises a topic - one question at a time, feedback after each answer,
 * results with XP at the end. Another child cannot open that practice session.
 */
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.beforeEach(({ page }) => freshVisitor(page));

// Next.js keeps earlier screens hidden in the page, so only look at what is visible.
const visible = (page: Page, text: string | RegExp) =>
  page.getByText(text).filter({ visible: true });

async function addChild(page: Page, nickname: string, grade: string, pin: string) {
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill(nickname);
  await page.getByLabel("Grade", { exact: true }).selectOption(grade);
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill(pin);
  await page.getByLabel("Type the PIN again").fill(pin);
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
}

async function childLogsIn(page: Page, nickname: string, pin: string) {
  await page.getByRole("link", { name: new RegExp(nickname) }).click();
  for (const d of pin) await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
}

const num = (s: string) => Number(s.replace(/\s/g, ""));

/** Works out the right answer from the question text (the multiplication topic's questions). */
function solve(prompt: string, choices: string[]): string {
  let m = prompt.match(/^([\d\s]+) × ([\d\s]+) = □$/);
  if (m) return String(num(m[1]) * num(m[2]));
  m = prompt.match(/multiple of ([\d\s]+)\?/);
  if (m) {
    const d = num(m[1]);
    return choices.find((c) => num(c) % d === 0)!;
  }
  m = prompt.match(/factor of ([\d\s]+)\?/);
  if (m) {
    const n = num(m[1]);
    return choices.find((c) => n % num(c) === 0)!;
  }
  throw new Error(`Unexpected question: ${prompt}`);
}

test("a Grade 4 child practises multiplication and earns XP", async ({ page }) => {
  await signUpConfirmedParent(page, uniqueEmail("practice"));
  await addChild(page, "Sipho", "4", "2580");
  await addChild(page, "Ayanda", "4", "1470");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await childLogsIn(page, "Sipho", "2580");
  await expect(visible(page, "⭐ 0 XP")).toBeVisible();

  // A topic without question templates says so
  await page.getByRole("link", { name: /Mathematics/ }).click();
  await page.getByRole("link", { name: "TIME" }).first().click();
  await expect(visible(page, "No practice questions for this topic yet.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Start practice" })).toHaveCount(0);

  await page.goBack();
  await page.getByRole("link", { name: "WHOLE NUMBERS: MULTIPLICATION" }).first().click();
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page).toHaveURL(/\/kids\/practice\//);
  const sessionUrl = page.url();
  await expect(
    page.getByText("Prototype - content not yet teacher-reviewed").filter({ visible: true }),
  ).toBeVisible();

  for (let i = 0; i < 10; i++) {
    await expect(visible(page, `Question ${i + 1} of 10`)).toBeVisible();
    const prompt = (await page.locator("p.text-3xl").filter({ visible: true }).innerText()).trim();
    const box = page.getByLabel("Your answer");
    if (await box.count()) {
      if (i === 0) {
        // Not a number: the child is asked again, nothing is marked
        await box.fill("abc");
        await page.getByRole("button", { name: "Check" }).click();
        await expect(visible(page, "Please type a number.")).toBeVisible();
      }
      // First question deliberately wrong, the rest right
      await box.fill(i === 0 ? "1234567" : solve(prompt, []));
      await page.getByRole("button", { name: "Check" }).click();
    } else {
      const buttons = page.locator("div.grid button").filter({ visible: true });
      const choices = (await buttons.allInnerTexts()).map((t) => t.trim());
      const right = solve(prompt, choices);
      const pick = i === 0 ? choices.find((c) => c !== right)! : right;
      await buttons.filter({ hasText: new RegExp(`^${pick}$`) }).click();
    }
    if (i === 0) await expect(visible(page, /^Not quite\. The answer is/)).toBeVisible();
    else await expect(visible(page, "✅ Well done!")).toBeVisible();
    await page
      .getByRole("button", { name: i === 9 ? "See my results" : "Next" })
      .filter({ visible: true })
      .click();
  }

  await expect(page.getByRole("heading", { name: "You got 9 out of 10!" })).toBeVisible();
  await expect(visible(page, /^⭐ \+\d+ XP$/)).toBeVisible();

  await page.goto("/kids/home");
  await expect(visible(page, /⭐ [1-9]\d* XP/)).toBeVisible();

  // Another child on the same device cannot open Sipho's session
  await page.getByRole("button", { name: "Log out" }).click();
  await childLogsIn(page, "Ayanda", "1470");
  await page.goto(sessionUrl);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  await expect(page.getByText(/Question \d+ of 10/)).toHaveCount(0);
});

test("practice pages need a child to be logged in", async ({ page }) => {
  await page.goto("/kids/practice/00000000-0000-4000-8000-000000000000");
  await expect(page).toHaveURL(/\/kids$/);
});
