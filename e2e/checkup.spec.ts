/**
 * Stage 22: a Grade 6 child does a fractions check-up - no marks, "I'm not sure yet" allowed,
 * one check-up a day. One check-up never labels the child. The parent sees an honest report,
 * and the made-up demo child Thabo shows what a report looks like with enough evidence.
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import {
  finishHelp,
  freshVisitor,
  logIn,
  signUpConfirmedParent,
  uniqueEmail,
  expectNotFound,
} from "./helpers";

test.beforeEach(({ page }) => freshVisitor(page));

const visible = (page: Page, text: string | RegExp) =>
  page.getByText(text).filter({ visible: true });

async function addChild(page: Page, nickname: string, grade: string, pin: string) {
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill(nickname);
  await page.getByLabel("Grade", { exact: true }).selectOption(grade);
  await page.getByRole("radio", { name: "English", exact: true }).check();
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill(pin);
  await page.getByLabel("Type the PIN again").fill(pin);
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
}

async function childLogsIn(page: Page, nickname: string, pin: string) {
  await page.getByRole("link", { name: new RegExp(nickname) }).click();
  for (const d of pin) await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
}

test("a Grade 6 child does a fractions check-up without marks", async ({ page }) => {
  const email = uniqueEmail("checkup");
  await signUpConfirmedParent(page, email);
  await addChild(page, "Zola", "6", "2580");
  await addChild(page, "Musa", "6", "1470");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await childLogsIn(page, "Zola", "2580");

  await page.getByRole("link", { name: /Mathematics/ }).click();
  await page.getByRole("link", { name: "COMMON FRACTIONS" }).first().click();
  await expect(visible(page, /No marks and no stars/)).toBeVisible();
  const topicUrl = page.url();
  await page.getByRole("button", { name: "Start the check-up" }).click();
  await expect(page).toHaveURL(/\/kids\/checkup\//);
  const sessionUrl = page.url();
  await expect(
    page.getByText("Prototype - content not yet teacher-reviewed").filter({ visible: true }),
  ).toBeVisible();

  // First question: really answer it (tap a choice, or fill in the number/fraction).
  const prompt = await page.getByTestId("prompt").filter({ visible: true }).textContent();
  expect(prompt).toBeTruthy();
  const choices = page.getByTestId("choices").filter({ visible: true });
  if (await choices.count()) {
    await choices.getByRole("button").first().click();
  } else {
    const fraction = page.getByTestId("fraction-input").filter({ visible: true });
    if (await fraction.count()) {
      await page.getByRole("button", { name: /^top number/ }).click();
    }
    await page.getByRole("button", { name: "1", exact: true }).click();
    if (await fraction.count()) {
      await page.getByRole("button", { name: /^bottom number/ }).click();
      await page.getByRole("button", { name: "2", exact: true }).click();
    }
    await page.getByRole("button", { name: "Check" }).click();
  }
  // Never told right or wrong in a check-up.
  await expect(visible(page, "Thanks! On to the next one.")).toBeVisible();
  await expect(page.locator('[data-result="right"], [data-result="wrong"]')).toHaveCount(0);
  await page.getByRole("button", { name: /^(Next|Finish)$/ }).click();

  // The rest: "I'm not sure yet" is always allowed.
  const finished = visible(page, "Check-up finished!");
  for (let i = 0; i < 30; i++) {
    const notSure = page.getByRole("button", { name: "I'm not sure yet" });
    await expect(notSure.or(finished)).toBeVisible();
    if (await finished.isVisible()) break;
    await notSure.click();
    await expect(visible(page, "That's OK. Saying 'not sure' helps us help you.")).toBeVisible();
    await page.getByRole("button", { name: /^(Next|Finish)$/ }).click();
  }
  await expect(finished).toBeVisible();
  await expect(visible(page, /^\+\d+ XP$/)).toBeVisible();

  // One day is too little to choose a step, so none is promised: one lesson to do together instead.
  await expect(visible(page, "Thank you! Your answers help me teach you.")).toBeVisible();
  await expect(page.getByText(/My next step|Your grown-up can see/)).toHaveCount(0);
  await page.getByRole("button", { name: "Let's look at one together" }).click();
  const lesson = page.getByRole("dialog");
  await expect(lesson).toBeVisible();
  // Over the whole screen, never held inside the tilted card behind it.
  const box = (await lesson.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(page.viewportSize()!.height);
  await expect(lesson.getByRole("button", { name: /^Next/ })).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(lesson).toHaveCount(0);
  // Not the same button again: practice in this very topic, and a place to stop.
  await expect(page.getByRole("button", { name: "Let's look at one together" })).toHaveCount(0);
  await expect(page.getByTestId("practise-after")).toBeVisible();
  await expect(page.getByRole("link", { name: "Stop for now" })).toBeVisible();

  // One check-up a day.
  await page.goto(topicUrl);
  await expect(visible(page, /Check-up done for today/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Start the check-up" })).toHaveCount(0);

  // Another child cannot open Zola's check-up.
  await page.goto("/kids/home");
  await page.getByRole("button", { name: "Log out" }).click();
  await childLogsIn(page, "Musa", "1470");
  await page.goto(sessionUrl);
  await expectNotFound(page);

  // The parent: one check-up gives no labels.
  await freshVisitor(page);
  await logIn(page, email);
  await page.getByRole("link", { name: /Zola/ }).click();
  await expect(visible(page, /Check-up · \d+ questions/)).toBeVisible();
  await page.getByRole("link", { name: "See what the check-ups show" }).click();
  await expect(visible(page, "Overall: Not enough evidence yet")).toBeVisible();
  await expect(
    visible(page, /How sure are we\? Not sure yet: \d+ answers over 1 day/),
  ).toBeVisible();
  await expect(
    page.getByTestId("skills").getByText("Not enough evidence yet", { exact: true }),
  ).toHaveCount(6);
  // One check-up: no numbers before and after, no history yet.
  await expect(page.getByTestId("over-time")).toHaveCount(0);
  await expect(visible(page, /Improved after practice|No clear change/)).toHaveCount(0);
  await expect(visible(page, "Needs help")).toHaveCount(0);
});

test("the demo parent sees Thabo's progress over time, and Thabo his next step", async ({
  page,
}) => {
  test.setTimeout(60_000); // the parent's page, then the child's
  await page.goto("/login");
  await page.getByLabel("Email").fill("demo.parent@example.com");
  await page.getByLabel("Password", { exact: true }).fill("demo-password-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByRole("link", { name: /Thabo/ }).click();
  await page.getByRole("link", { name: "See what the check-ups show" }).click();
  // Made-up history (src/db/demo-checkup.ts): equivalent fractions learnt, adding nearly there.
  await expect(visible(page, "Overall: Improving")).toBeVisible();
  await expect(visible(page, /How sure are we\? (Fairly|Quite) sure/)).toBeVisible();
  const skills = page.getByTestId("skills");
  await expect(skills.getByText("Learnt", { exact: true })).toBeVisible();
  await expect(skills.getByText("Still developing", { exact: true })).toBeVisible();
  await expect(
    skills.getByText(/Improved after practice: before \d+ of \d+ right/).first(),
  ).toBeVisible();
  // MIF1.2: only his own work counts, so no "Strong" from answers on the lesson's own day.
  await expect(page.getByTestId("over-time")).toContainText(
    /Equivalent fractions: Needs help \(\d+ \w+\) → Still developing \(\d+ \w+\) → Learnt \(\d+ \w+\)/,
  );
  const next = page.getByTestId("work-on-next");
  await expect(next).toContainText("Adding and taking away fractions");
  await expect(next).toContainText("Try this together");
  await expect(visible(page, "seems to have grown out of it")).toBeVisible();
  await expect(visible(page, /Practise on their own \(next\)/)).toBeVisible();
  // The parent page never shows a percentage.
  await expect(page.getByRole("main")).not.toContainText("%");

  // Stage 49b: what Wraggies knows, skill by skill, with activity, evidence and understanding
  // kept apart (Grade 6 fractions only, an early version).
  await page.getByRole("link", { name: /What Wraggies knows so far/ }).click();
  await expect(page).toHaveURL(/\/learning$/);
  await expect(visible(page, "Prototype - content not yet teacher-reviewed")).toBeVisible();
  const first = page.getByTestId("brain-skill").first();
  await expect(first.getByTestId("activity")).toContainText("1. What Thabo did");
  await expect(first.getByTestId("evidence")).toContainText("2. What the answers show");
  await expect(first.getByTestId("understanding")).toContainText("3. What we can say so far");
  await expect(first.getByTestId("next")).toContainText("Next:");
  await expect(page.getByRole("main")).not.toContainText("%");
  await expect(page.getByRole("main")).not.toContainText(/mastered|proven|struggling/i);
  await page.screenshot({
    path: test.info().outputPath("stage49b-1-what-learners-knows.png"),
    fullPage: true,
  });
  await page.goBack();

  // Thabo: a short, kind note and the next step.
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Thabo/ }).click();
  for (const d of "3579") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  await page.getByRole("link", { name: "Mathematics", exact: true }).click();
  await expect(page).toHaveURL(/subjects/);
  await page
    .getByRole("link", { name: /common fractions/i })
    .first()
    .click();
  await expect(visible(page, /Nearly there! Practise on your own once more/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Practise on my own/ })).toBeVisible();
});

// I3: with the teaching engine on, a child with a "likely" mix-up on a skill the engine teaches
// gets a teaching journey instead of these steps (e2e/teaching-journey.spec.ts). This test checks
// the existing steps, so it runs on the engine-off server, as production does.
test.describe("with the teaching engine off", () => {
  test.use({ baseURL: "http://localhost:3101" });
  test("acceptance 1, the screens: a child works through one round of steps in order", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const email = uniqueEmail("loop");
    await signUpConfirmedParent(page, email);
    await addChild(page, "Lindi", "6", "3690");
    // Three check-ups on the last three days (made up, through the real code): wrong on
    // equivalent fractions. Days cannot pass in a browser test; the later days are in
    // src/diagnosis/acceptance.db.test.ts.
    execFileSync("npx", ["tsx", "e2e/seed-history.ts", email, "Lindi"], { stdio: "inherit" });

    await page.getByRole("button", { name: "Set up this device for my children" }).click();
    await expect(page).toHaveURL(/\/kids$/);
    await childLogsIn(page, "Lindi", "3690");
    await page.getByRole("link", { name: "Mathematics", exact: true }).click();
    await expect(page).toHaveURL(/subjects/);
    await page
      .getByRole("link", { name: "COMMON FRACTIONS" })
      .filter({ visible: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/kids\/topics\//);
    const topicUrl = page.url();

    // Only the first step can be opened.
    await expect(visible(page, "My next steps")).toBeVisible();
    await expect(page.getByRole("button", { name: /Practise with hints/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Show what you learnt/ })).toHaveCount(0);

    // 1. Learn it: screen by screen to "I've got it!".
    await page.getByRole("button", { name: /^Learn it/ }).click();
    await expect(page).toHaveURL(/\/kids\/lesson\//);
    for (let i = 0; i < 10; i++) {
      const done = page.getByRole("button", { name: "I've got it!" });
      if (await done.isVisible()) break;
      await page.getByRole("button", { name: /^Next/ }).click();
    }
    await page.getByRole("button", { name: "I've got it!" }).click();
    await expect(page).toHaveURL(topicUrl);

    // 2 and 3. Practise with hints (open a hint), then on my own.
    async function finishSession(firstShot?: string) {
      const finished = page.getByRole("link", { name: "My next steps" });
      for (let i = 0; i < 20; i++) {
        const notSure = page.getByRole("button", { name: "I'm not sure yet" });
        await expect(notSure.or(finished)).toBeVisible();
        if (await finished.isVisible()) break;
        await notSure.click();
        // Stage 49a: "not sure" in practice opens help: a hint and the same question again.
        const again = page.getByTestId("help-again").filter({ visible: true });
        await expect(again).toBeVisible();
        await expect(again).toContainText("Not quite. Have another look.");
        await expect(again.getByTestId("hint")).not.toBeEmpty();
        // The answer is not given away, and "not sure" is not offered twice.
        await expect(page.getByTestId("right-answer")).toHaveCount(0);
        await expect(page.getByRole("button", { name: "I'm not sure yet" })).toHaveCount(0);
        if (i === 0 && firstShot) {
          await page.screenshot({ path: test.info().outputPath(firstShot) });
        }
        await finishHelp(page);
        await expect(page.getByTestId("right-answer").filter({ visible: true })).toBeVisible();
        await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
      }
      await expect(finished).toBeVisible();
      await page.getByRole("link", { name: "My next steps" }).click();
    }
    await page.getByRole("button", { name: /Practise with hints/ }).click();
    await expect(page).toHaveURL(/\/kids\/checkup\//);
    await page.getByRole("button", { name: "Hint" }).click();
    await expect(page.getByTestId("hint").filter({ visible: true })).toBeVisible();
    await finishSession("stage49-3-fractions-help.png");
    await page.getByRole("button", { name: /Practise on my own/ }).click();
    await expect(page.getByRole("button", { name: "Hint" })).toHaveCount(0);
    await finishSession();

    // 4. Show what you learnt: not today, from tomorrow.
    await expect(visible(page, "Show what you learnt (tomorrow)")).toBeVisible();
    await expect(page.getByRole("button", { name: /Show what you learnt/ })).toHaveCount(0);

    // The parent sees the same plan, honestly.
    await freshVisitor(page);
    await logIn(page, email);
    await page.getByRole("link", { name: /Lindi/ }).click();
    await page.getByRole("link", { name: "See what the check-ups show" }).click();
    await expect(
      page.getByTestId("skills").getByText("Needs help", { exact: true }).first(),
    ).toBeVisible();
    await expect(
      visible(page, /Show what they learnt \(a short retest\) \(from tomorrow\)/),
    ).toBeVisible();
  });
});
