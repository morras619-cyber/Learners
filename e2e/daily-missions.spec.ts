/**
 * Daily missions (Stage 32): the child sees Today's adventure, swaps a step, starts a short
 * round, leaves after 2 answers and carries on, finishes a step from the topic page instead of
 * the mission, and sees the end-of-adventure screen with the bonus. The parent sees the daily
 * missions page, turns missions off, and the child's home shows Today's session again while
 * topics stay open.
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { bigTargets, check } from "./a11y";
import { freshVisitor, logIn, signUpConfirmedParent, uniqueEmail, finishHelp } from "./helpers";

test.use({ actionTimeout: 15_000 });
test.beforeEach(({ page }) => freshVisitor(page));

const visible = (page: Page, text: string | RegExp) =>
  page.getByText(text).filter({ visible: true });

/** Answer the current question (any answer will do: missions never mark the child down). */
async function answerOne(page: Page) {
  const tutor = page.getByRole("dialog");
  await expect(visible(page, /^Question \d+ of \d+$/).filter({ visible: true })).toBeVisible();
  // The first time on a topic the tutor opens (a moment after the page): close it.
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
  // After a mistake the tutor walks through the question: close it too.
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

async function answerAll(page: Page) {
  const finished = page.getByRole("heading", { name: /^You got \d+ out of \d+!$/ });
  const status = visible(page, /^Question \d+ of \d+$/);
  await expect(status.or(finished).first()).toBeVisible();
  for (let i = 0; i < 12 && !(await finished.isVisible()); i++) {
    const n = Number((await status.first().innerText()).split(" ")[1]);
    await answerOne(page);
    // Wait for the next question (or the results) before going on.
    await expect(
      visible(page, new RegExp(`^Question ${n + 1} of \\d+$`))
        .or(finished)
        .first(),
    ).toBeVisible();
  }
  await expect(finished).toBeVisible();
}

test("a child follows Today's adventure; the parent turns missions off", async ({ page }) => {
  test.setTimeout(240_000);
  const email = uniqueEmail("mission");
  await signUpConfirmedParent(page, email);
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Ama");
  await page.getByLabel("Grade", { exact: true }).selectOption("4");
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("1357");
  await page.getByLabel("Type the PIN again").fill("1357");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  // Study every day, so the test does not depend on today's weekday in South Africa (the
  // default is Monday to Thursday; on other days a new child correctly has a rest day).
  await page.goto("/account/calendar");
  await page.getByRole("link", { name: "Study plan for Ama" }).click();
  for (const d of ["Friday", "Saturday", "Sunday"]) {
    await page.getByRole("checkbox", { name: d, exact: true }).check();
  }
  await page.getByRole("button", { name: "Save study times" }).click();
  await expect(page.getByText(/Study times saved/)).toBeVisible();
  await page.goto("/account");
  const childHref = await page.getByRole("link", { name: /Ama/ }).first().getAttribute("href");
  // In class now, chosen by the parent, so Today's adventure has steps on any date. During
  // school holidays a new child is correctly offered nothing new (CRA5A school calendar), and
  // with no history there would be nothing to revise either.
  await page.goto(childHref!);
  await page.getByRole("link", { name: "Choose what Ama is doing in class" }).click();
  // Every subject the child takes (seven for this Grade 4 child), so the adventure has more
  // choices than steps and "Something else" can swap. Wait for the form before counting: count()
  // does not wait, and counting too early silently chose nothing.
  const selects = page.locator("form select");
  await expect(selects.first()).toBeVisible();
  const subjects = await selects.count();
  expect(subjects).toBeGreaterThanOrEqual(4);
  for (let i = 0; i < subjects; i++) await selects.nth(i).selectOption({ index: 1 });
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.goto("/account");

  // The child's home: Today's adventure
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Ama/ }).click();
  for (const d of "1357") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  await expect(visible(page, "Today's adventure").first()).toBeVisible();
  await visible(page, "Let's go").click();
  await expect(page).toHaveURL(/\/kids\/mission$/);
  await expect(visible(page, "Here's your adventure for today!")).toBeVisible();
  await expect(visible(page, /^\d+ steps? · about \d+ minutes/).first()).toBeVisible();
  await check(page, "mission");
  await bigTargets(page, "mission");

  // Something else: the step changes
  const swap = page.getByRole("button", { name: /^Something else: / }).first();
  const before = await swap.getAttribute("aria-label");
  await swap.click();
  await expect(page.getByRole("button", { name: before! })).toHaveCount(0);

  // A known mission for the rest of the test: Remember (5) and Something new (10), both Maths
  const out = execFileSync("npx", ["tsx", "e2e/seed-mission.ts", email, "Ama"]).toString();
  const ids = JSON.parse(out.trim().split("\n").pop()!) as { remember: string; fresh: string };
  await page.goto("/kids/mission");
  await expect(visible(page, /^2 steps · about \d+ minutes · 0 of 2 done$/)).toBeVisible();

  // Start the Remember round, leave after 2 answers, carry on where we stopped
  await page.getByRole("button", { name: /^Start: Remember: / }).click();
  await expect(page).toHaveURL(/\/kids\/practice\//);
  const round = page.url();
  await answerOne(page);
  await answerOne(page);
  await page.goto("/kids/home");
  await expect(visible(page, "Carry on").first()).toBeVisible();
  await page.goto("/kids/mission");
  await expect(visible(page, "Carry on (2 of 5 done)")).toBeVisible();
  await visible(page, "Carry on (2 of 5 done)").click();
  await expect(page).toHaveURL(round);
  await answerAll(page);
  await visible(page, "Back to my adventure").click();
  await expect(page).toHaveURL(/\/kids\/mission\?after=/);
  await expect(
    visible(
      page,
      /^(You did it! On to the next one\.|Better than last time\. Brilliant!|You moved up a level!|That was a tricky one\. You kept going!)$/,
    ),
  ).toBeVisible();
  await expect(visible(page, /· 1 of 2 done$/)).toBeVisible();

  // The second step, done from the topic page instead of the mission
  await page.goto(`/kids/topics/${ids.fresh}`);
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page).toHaveURL(/\/kids\/practice\//);
  await answerAll(page);
  await visible(page, "Back to my adventure").click();

  // The end of the adventure: only positive things, and the bonus
  await expect(visible(page, "Adventure done!")).toBeVisible();
  await expect(page.getByRole("heading", { name: "What you did" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What you practised" })).toBeVisible();
  await expect(visible(page, "+10 XP adventure bonus")).toBeVisible();
  await expect(page.getByText("%")).toHaveCount(0);
  await check(page, "end of adventure");
  await bigTargets(page, "end of adventure");
  await page.goto("/kids/home");
  await expect(visible(page, "Adventure done!")).toBeVisible();

  // The parent: today's steps with reasons, the last 14 days, and the switch
  await logIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
  await page.goto(childHref!);
  await expect(page.getByRole("heading", { name: "Daily missions" })).toBeVisible();
  await page.getByRole("link", { name: "Today's mission and the last 14 days" }).click();
  await expect(visible(page, /Revision: still learning, last practised 5 days ago/)).toBeVisible();
  await expect(visible(page, "Finished: all 2 steps")).toBeVisible();
  await check(page, "parent daily missions");
  await page.getByRole("button", { name: "Turn daily missions off" }).click();
  await expect(visible(page, "Daily missions are off.")).toBeVisible();

  // Missions off: no adventure on the child's home; every topic still opens
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  // The device may remember Ama is logged in; otherwise she picks her animal again.
  await page.waitForURL(/\/kids/);
  await page.goto("/kids/home");
  if (!/\/kids\/home$/.test(page.url())) {
    await page.getByRole("link", { name: /Ama/ }).click();
    for (const d of "1357") await page.getByRole("button", { name: d, exact: true }).click();
  }
  await expect(page).toHaveURL(/\/kids\/home$/);
  await expect(visible(page, /Hi Ama/)).toBeVisible();
  await expect(visible(page, "Today's adventure")).toHaveCount(0);
  await page.goto("/kids/mission");
  await expect(page).toHaveURL(/\/kids\/home$/);
  await page.goto(`/kids/topics/${ids.remember}`);
  await expect(page.getByRole("button", { name: "Start practice" })).toBeVisible();
});
