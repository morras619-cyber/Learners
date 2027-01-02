/**
 * Activity types (Stage 34): a Grade 5 child with some practice history starts a mastery
 * challenge and puzzles from a topic page, a memory challenge from the subject page (no hints)
 * and a quick challenge from the home screen; each screen passes the accessibility checks
 * and has big touch targets. The parent sees the activities in recent activity.
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { bigTargets, check } from "./a11y";
import { freshVisitor, logIn, signUpConfirmedParent, uniqueEmail, finishHelp } from "./helpers";

test.use({ actionTimeout: 15_000 });
test.beforeEach(({ page }) => freshVisitor(page));

const visible = (page: Page, text: string | RegExp) =>
  page.getByText(text).filter({ visible: true });

/** Answer the current question (any answer will do). */
async function answerOne(page: Page) {
  const tutor = page.getByRole("dialog");
  await expect(visible(page, /^Question \d+ of \d+$/)).toBeVisible();
  await page.waitForTimeout(400);
  if (await tutor.isVisible()) {
    await page.keyboard.press("Escape");
    await expect(tutor).toBeHidden();
  }
  const box = page.getByLabel("Your answer");
  if (await box.count()) {
    await box.fill("1");
    await page.getByRole("button", { name: "Check" }).click();
  } else {
    await page.getByTestId("choices").filter({ visible: true }).getByRole("button").first().click();
  }
  await finishHelp(page); // Stage 49a: help after a wrong answer
  // After a mistake the tutor walks through the question: close it.
  await page.waitForTimeout(400);
  if (await tutor.isVisible()) {
    await page.keyboard.press("Escape");
    await expect(tutor).toBeHidden();
  }
  await page
    .getByRole("button", { name: /^(Next|See my results)$/ })
    .filter({ visible: true })
    .click();
}

async function answerAll(page: Page, noHints = false) {
  // Fewer than half right: how many were answered, in place of the score.
  const finished = page.getByRole("heading", {
    name: /^You (got \d+ out of \d+!|answered \d+ questions? today\.)$/,
  });
  const status = visible(page, /^Question \d+ of \d+$/);
  await expect(status.or(finished).first()).toBeVisible();
  for (let i = 0; i < 12 && !(await finished.isVisible()); i++) {
    const n = Number((await status.first().innerText()).split(" ")[1]);
    if (noHints) {
      // Memory and mastery challenges: no Hint and no "Show me how" before answering.
      await expect(page.getByRole("button", { name: /^(Hint|Show me how)$/ })).toHaveCount(0);
      await expect(visible(page, "No hints in this challenge. Try your best!")).toBeVisible();
    }
    await answerOne(page);
    await expect(
      visible(page, new RegExp(`^Question ${n + 1} of \\d+$`))
        .or(finished)
        .first(),
    ).toBeVisible();
  }
  await expect(finished).toBeVisible();
}

test("a child tries every kind of activity; the parent sees them", async ({ page }) => {
  test.setTimeout(300_000);
  const email = uniqueEmail("activities");
  await signUpConfirmedParent(page, email);
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Sipho");
  await page.getByLabel("Grade", { exact: true }).selectOption("5");
  await page.getByRole("radio", { name: "English", exact: true }).check();
  await page.locator("label", { hasText: "Lion" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2468");
  await page.getByLabel("Type the PIN again").fill("2468");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.goto("/account");
  const childHref = await page.getByRole("link", { name: /Sipho/ }).first().getAttribute("href");
  const out = execFileSync("npx", ["tsx", "e2e/seed-activities.ts", email, "Sipho"]).toString();
  const ids = JSON.parse(out.trim().split("\n").pop()!) as { puzzles: string };

  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Sipho/ }).click();
  for (const d of "2468") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);

  // Mastery challenge and puzzles: from the topic page
  await page.goto(`/kids/topics/${ids.puzzles}`);
  await check(page, "topic with activities");
  await bigTargets(page, "topic with activities");
  await page.getByRole("button", { name: /Mastery challenge/ }).click();
  await expect(page.getByTestId("activity")).toHaveText("Mastery challenge");
  await expect(visible(page, /^Question 1 of 8$/)).toBeVisible();
  await check(page, "mastery challenge");
  await answerAll(page, true);
  await expect(
    visible(
      page,
      /^(Mastery challenge done!|Not yet\. Practise a bit more and try again tomorrow\.)$/,
    ),
  ).toBeVisible();
  // Once a day: the topic now says so (or shows the star).
  await page.goto(`/kids/topics/${ids.puzzles}`);
  await expect(
    visible(page, "You did the mastery challenge today. Try again tomorrow!").or(
      page.getByTestId("mastery-star"),
    ),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Mastery challenge/ })).toHaveCount(0);

  await page.getByRole("button", { name: /Puzzles/ }).click();
  await expect(page.getByTestId("activity")).toHaveText("Puzzles");
  await expect(visible(page, /^Question 1 of 3$/)).toBeVisible();
  await check(page, "puzzle");
  await bigTargets(page, "puzzle");
  await answerAll(page);
  await expect(visible(page, "Puzzles done!")).toBeVisible();
  await expect(page.getByRole("button", { name: "More puzzles" })).toBeVisible();

  // Memory challenge: from the subject page, no hints
  await page.goto("/kids/subjects/MATH");
  await expect(page.getByRole("heading", { name: "More ways to practise" })).toBeVisible();
  await check(page, "subject with activities");
  await bigTargets(page, "subject with activities");
  await page.getByRole("button", { name: /Memory challenge/ }).click();
  await expect(page.getByTestId("activity")).toHaveText("Memory challenge");
  await check(page, "memory challenge");
  await bigTargets(page, "memory challenge");
  await answerAll(page, true);
  await expect(
    visible(page, /^(You remembered \d+ things? from earlier!|You kept going!.*)$/),
  ).toBeVisible();

  await page.getByRole("link", { name: "Back to the subject" }).click();
  await expect(page).toHaveURL(/\/kids\/subjects\/MATH$/);
  await page.goto("/kids/home");

  // Quick challenge: from the home screen, pick a subject
  await page.getByRole("link", { name: /Quick challenge/ }).click();
  await expect(page).toHaveURL(/\/kids\/quick$/);
  await check(page, "quick challenge subjects");
  await bigTargets(page, "quick challenge subjects");
  await page.getByRole("button", { name: /Mathematics/ }).click();
  await expect(page).toHaveURL(/\/kids\/practice\//);
  await expect(page.getByTestId("activity")).toHaveText("Quick challenge");
  await expect(visible(page, /^Question 1 of 5$/)).toBeVisible();
  await check(page, "quick challenge");
  await answerAll(page);
  await expect(page.getByRole("button", { name: "Another quick challenge" })).toBeVisible();
  await check(page, "quick challenge end");
  await bigTargets(page, "quick challenge end");

  // The parent sees each activity in recent activity
  await logIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
  await page.goto(childHref!);
  await expect(visible(page, "Quick challenge: Mathematics")).toBeVisible();
  await expect(visible(page, "Memory challenge: Mathematics")).toBeVisible();
  await expect(visible(page, /Mastery challenge: /)).toBeVisible();
  await expect(visible(page, /Puzzles: /)).toBeVisible();
});
