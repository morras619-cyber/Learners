/**
 * I3: a Grade 6 child whose check-ups show a "likely" mix-up meets the shared teaching engine in
 * the real app (development and private preview only; production keeps it off). The topic shows
 * one journey card instead of the old steps for that skill; the first sitting is the lesson,
 * then a few questions on their own that are never marked on screen; then the child is asked to
 * come back tomorrow (no extra sittings). Days cannot pass in a browser test: whole journeys
 * over weeks are in src/learning/engine/sitting.db.test.ts.
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { bigTargets, check } from "./a11y";
import { finishHelp, freshVisitor, logIn, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.beforeEach(({ page }) => freshVisitor(page));

const visible = (page: Page, text: string | RegExp) =>
  page.getByText(text).filter({ visible: true });

async function addChild(page: Page, nickname: string, pin: string) {
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill(nickname);
  await page.getByLabel("Grade", { exact: true }).selectOption("6");
  await page.getByRole("radio", { name: "English", exact: true }).check();
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill(pin);
  await page.getByLabel("Type the PIN again").fill(pin);
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
}

test("a teaching sitting: the lesson, questions on my own without marks, then come back tomorrow", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const email = uniqueEmail("journey");
  await signUpConfirmedParent(page, email);
  await addChild(page, "Ayanda", "2468");
  execFileSync("npx", ["tsx", "e2e/seed-journey.ts", email, "Ayanda"], { stdio: "inherit" });
  await page.goto("/account");
  const childHref = await page
    .getByRole("link", { name: /Ayanda/ })
    .first()
    .getAttribute("href");

  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Ayanda/ }).click();
  for (const d of "2468") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  await page.getByRole("link", { name: "Mathematics", exact: true }).click();
  await expect(page).toHaveURL(/subjects/);
  await page
    .getByRole("link", { name: "COMMON FRACTIONS" })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/kids\/topics\//);
  const topicUrl = page.url();

  // One journey card for the skill, instead of its old steps.
  const cards = page.getByTestId("journey-cards").filter({ visible: true });
  await expect(cards).toBeVisible();
  await expect(cards.getByText("Let's learn this together")).toBeVisible();
  await expect(cards.locator("[data-state=start]")).toHaveCount(1);
  await page.screenshot({ path: test.info().outputPath("journey-card.png"), fullPage: true });
  await check(page, "topic with a journey card");

  // The first sitting starts with the lesson (explanation A).
  await cards.getByRole("button", { name: /Let's learn this/ }).click();
  await expect(page).toHaveURL(/\/kids\/lesson\/.+\?journey=/);
  await expect(visible(page, "Prototype - content not yet teacher-reviewed")).toBeVisible();
  for (let i = 0; i < 10; i++) {
    const done = page.getByRole("button", { name: "I've got it!" });
    if (await done.isVisible()) break;
    await page.getByRole("button", { name: /^Next/ }).click();
  }
  await page.getByRole("button", { name: "I've got it!" }).click();
  await expect(page).toHaveURL(/\/kids\/journey\//);

  // Questions on my own after the lesson: never marked on screen (finding out, not marking).
  const mode = page.getByTestId("journey-mode").filter({ visible: true });
  await expect(mode).toHaveText("Now try a few on your own, to show what you've learnt.");
  await expect(page.getByRole("button", { name: "Hint" })).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath("journey-question.png"), fullPage: true });
  await check(page, "journey question");
  await bigTargets(page, "journey question");
  const finished = page.getByRole("link", { name: "Back to the topic" });
  for (let i = 0; i < 6; i++) {
    const notSure = page.getByRole("button", { name: "I'm not sure yet" });
    await expect(notSure.or(finished)).toBeVisible();
    if (await finished.isVisible()) break;
    await notSure.click();
    await expect(page.locator("[data-result=saved]").filter({ visible: true })).toHaveText(
      "That's OK. Saying 'not sure' helps us help you.",
    );
    await expect(page.locator("[data-result=right], [data-result=wrong]")).toHaveCount(0);
    await expect(page.getByTestId("right-answer")).toHaveCount(0);
    await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
  }

  // The end of today's sitting: XP, and when to come back.
  await expect(finished).toBeVisible();
  // Every answer above was "I'm not sure yet", so the sitting went "not yet": the honest ending
  // (07d1fb3), never "Well done!".
  await expect(visible(page, "Done for today. Thank you for trying!")).toBeVisible();
  await expect(page.getByText("Done for today. Well done!")).toHaveCount(0);
  // Progress, never a mark.
  await expect(visible(page, /^You answered \d+ questions? today\.$/)).toBeVisible();
  await expect(visible(page, /^Next time: /)).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("journey-done.png"), fullPage: true });
  await check(page, "journey sitting done");
  await finished.click();
  await expect(page).toHaveURL(topicUrl);

  // The journey's sitting for today is done; a keen child may practise more (never evidence).
  const card = page.getByTestId("journey-cards").filter({ visible: true });
  await expect(card.getByText("Done for today. Come back tomorrow.")).toBeVisible();
  await expect(card.getByRole("button")).toHaveCount(1);
  await card.getByRole("button", { name: "Practise more" }).click();
  await expect(page).toHaveURL(/\/kids\/journey\//);
  await expect(mode).toHaveText("Extra practice! You'll see if each one is right.");
  await page.screenshot({ path: test.info().outputPath("journey-extra.png"), fullPage: true });
  await check(page, "extra practice");
  for (let i = 0; i < 6; i++) {
    const notSure = page.getByRole("button", { name: "I'm not sure yet" });
    await expect(notSure.or(finished)).toBeVisible();
    if (await finished.isVisible()) break;
    // Not sure is a wrong try here: help follows, then the answer is shown (practice is marked).
    await notSure.click();
    await finishHelp(page);
    await expect(page.getByTestId("right-answer").filter({ visible: true }).first()).toBeVisible();
    await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
  }
  // Nothing was right: thanked for trying, never "You practised well. Well done!".
  await expect(visible(page, "Done for today. Thank you for trying!")).toBeVisible();
  await finished.click();
  await expect(card.getByText("Done for today. Come back tomorrow.")).toBeVisible();

  // The home screen shows the journey too, so the child need not remember the topic.
  await page.goto("/kids/home");
  const home = page.getByTestId("home-journeys").filter({ visible: true });
  await expect(home.getByText("Your learning")).toBeVisible();
  await expect(home.getByText("Done for today. Come back tomorrow.")).toBeVisible();
  await expect(home.getByRole("button", { name: "Practise more" })).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("journey-home.png"), fullPage: true });
  await check(page, "home with a journey");

  // I4: the parent sees the journey on "What Wraggies knows", in plain words, with nothing to
  // do yet; and (outside production only) the labelled Test view of the new diagnosis engine.
  await logIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
  await page.goto(`${childHref}/learning`);
  const journey = page.getByTestId("journey").filter({ visible: true }).first();
  await expect(journey).toBeVisible();
  await expect(journey.getByTestId("journey-status")).toBeVisible();
  await expect(journey.getByTestId("journey-nothing-to-do")).toHaveText(
    "Nothing for you to do now.",
  );
  await expect(journey.getByText(/Worked on this on 1 day since/)).toBeVisible();
  await expect(page.getByText("%")).toHaveCount(0);
  await expect(page.getByText(/struggl|master|forgot|fail/i)).toHaveCount(0);
  const testView = page.getByTestId("engine-test-view").first();
  await expect(testView).toBeVisible();
  await testView.locator("summary").click();
  await expect(testView.getByTestId("engine-differences")).toBeVisible();
  await journey.screenshot({ path: test.info().outputPath("parent-journey-box.png") });
  await testView.screenshot({ path: test.info().outputPath("parent-engine-test-view.png") });
  await page.screenshot({ path: test.info().outputPath("parent-journey.png"), fullPage: true });
  await expect(page).toHaveTitle("What Wraggies knows - Wraggies");
  await check(page, "parent learning page with a journey");

  // OQ346: the same page in Afrikaans, chosen by the parent on the page itself.
  await page.getByRole("link", { name: "Afrikaans" }).click();
  await expect(page).toHaveURL(/\/learning\?lang=af$/);
  await expect(page.getByRole("heading", { name: "Wat Wraggies weet" })).toBeVisible();
  await expect(journey.getByTestId("journey-nothing-to-do")).toHaveText(
    "U hoef nou niks te doen nie.",
  );
  await expect(journey.getByText(/Op 1 dag hieraan gewerk sedert/)).toBeVisible();
  await expect(page).toHaveTitle("Wat Wraggies weet - Wraggies");
  await page.screenshot({ path: test.info().outputPath("parent-journey-af.png"), fullPage: true });
  await check(page, "parent learning page in Afrikaans");
});
