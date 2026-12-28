/**
 * Stage 5: a child practises a topic - one question at a time, feedback after each answer,
 * results with XP at the end. Another child cannot open that practice session.
 */
import { expect, test, type Page } from "@playwright/test";
import { bigTargets, check } from "./a11y";
import {
  finishHelp,
  freshVisitor,
  signUpConfirmedParent,
  uniqueEmail,
  expectNotFound,
} from "./helpers";

test.beforeEach(({ page }) => freshVisitor(page));

// Next.js keeps earlier screens hidden in the page, so only look at what is visible.
const visible = (page: Page, text: string | RegExp) =>
  page.getByText(text).filter({ visible: true });

async function addChild(
  page: Page,
  nickname: string,
  grade: string,
  pin: string,
  language: "English" | "Afrikaans" = "English",
  artForms: string[] = [], // Grade 7: two Creative Arts forms
) {
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill(nickname);
  await page.getByLabel("Grade", { exact: true }).selectOption(grade);
  await page.getByRole("radio", { name: language, exact: true }).check();
  for (const a of artForms) await page.getByRole("checkbox", { name: a, exact: true }).check();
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

const num = (s: string) => Number(s.replace(/\s/g, ""));

/** Works out the right answer from the question text (the multiplication topic's questions). */
function solve(prompt: string, choices: string[]): string {
  let m = prompt.match(/^([\d\s]+) × ([\d\s]+) = □$/);
  if (m) return String(num(m[1]) * num(m[2]));
  m = prompt.match(/^([\d\s]+) ÷ ([\d\s]+) = □$/);
  if (m) return String(num(m[1]) / num(m[2]));
  // Story sums (Stage 23): equal groups, sharing, buying, and a rate.
  m = prompt.match(/There are ([\d\s]+) bags with ([\d\s]+) /);
  if (m) return String(num(m[1]) * num(m[2]));
  m = prompt.match(/buys ([\d\s]+) pens at R([\d\s]+) each/);
  if (m) return String(num(m[1]) * num(m[2]));
  m = prompt.match(/R?([\d\s]+?) (?:[a-z]+ )?(?:is|are) shared equally between ([\d\s]+) /);
  if (m) return String(num(m[1]) / num(m[2]));
  m = prompt.match(/([\d\s]+) pens cost R([\d\s]+)\. How many rand do ([\d\s]+) pens cost/);
  if (m) return String((num(m[2]) / num(m[1])) * num(m[3]));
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

/** An example, or, where none is safe, the first steps of the child's own question (show-me-how.ts). */
const LESSON = { en: /(An example|Your question):/, af: /('n Voorbeeld|Jou vraag):/ };

test("a Grade 4 child practises multiplication and earns XP", async ({ page }) => {
  await signUpConfirmedParent(page, uniqueEmail("practice"));
  await addChild(page, "Sipho", "4", "2580");
  await addChild(page, "Ayanda", "4", "1470");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await childLogsIn(page, "Sipho", "2580");
  await expect(page.getByLabel("0 XP", { exact: true })).toBeVisible();

  // A topic whose objectives are all done away from the screen (shapes and tessellations)
  // has no questions, and says so
  await page.getByRole("link", { name: /Mathematics/ }).click();
  await page.getByRole("link", { name: "TRANSFORMATIONS" }).first().click();
  await expect(visible(page, "No practice questions for this topic yet.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Start practice" })).toHaveCount(0);

  await page.goBack();
  await page.getByRole("link", { name: "WHOLE NUMBERS: MULTIPLICATION" }).first().click();
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page).toHaveURL(/\/kids\/practice\//);
  const sessionUrl = page.url();
  await expect(
    page
      .getByText("Prototype - content not yet teacher-reviewed")
      .filter({ visible: true })
      .first(),
  ).toBeVisible();

  // First time on this topic: the teacher opens with a worked example, step by step.
  const tutor = page.getByRole("dialog", { name: "Let's learn!" });
  await expect(tutor).toBeVisible();
  await expect(tutor).toContainText(LESSON.en);
  await expect(tutor.getByTestId("tutor-step")).toHaveText(/^Step 1 of \d+$/);
  const firstSay = await tutor.getByTestId("tutor-says").innerText();
  await tutor.getByRole("button", { name: /Next/ }).click();
  await expect(tutor.getByTestId("tutor-step")).toHaveText(/^Step 2 of \d+$/);
  await expect(tutor.getByTestId("tutor-says")).not.toHaveText(firstSay);
  // Steps the child does themself have "Show me" until they are done (e2e/hands-on-lesson.spec.ts).
  const onward = tutor.getByTestId("act-show-me").or(tutor.getByRole("button", { name: /Next/ }));
  while (!(await tutor.getByRole("button", { name: "I'm ready!" }).isVisible())) {
    await onward.click();
    // Grey while the picture counts by itself, 0.42 s a jump: twelve jumps take over five seconds.
    await expect(tutor.getByTestId("act-show-me").and(page.locator(":disabled"))).toHaveCount(0, {
      timeout: 15_000,
    });
  }
  await tutor.getByRole("button", { name: "I'm ready!" }).click();
  await expect(tutor).toBeHidden();

  // A new child starts on level 1: answers are tapped, not typed.
  await expect(page.getByLabel("Level 1 of 3").filter({ visible: true })).toBeVisible();

  // "Show me how" explains a similar question with different numbers (checked in session.db.test).
  await page.getByRole("button", { name: "Show me how" }).click();
  await expect(tutor).toBeVisible();
  await expect(tutor).toContainText(LESSON.en);
  await tutor.getByRole("button", { name: "Close" }).click();
  await expect(tutor).toBeHidden();

  let checkedNotANumber = false;
  let typedAnswers = 0;
  for (let i = 0; i < 10; i++) {
    await expect(visible(page, `Question ${i + 1} of 10`)).toBeVisible();
    const prompt = (await page.getByTestId("prompt").filter({ visible: true }).innerText()).trim();
    const box = page.getByLabel("Your answer");
    if (await box.count()) {
      typedAnswers++;
      if (!checkedNotANumber) {
        checkedNotANumber = true;
        // Not a number: the child is asked again, nothing is marked
        await box.fill("abc");
        await page.getByRole("button", { name: "Check" }).click();
        await expect(visible(page, "Please type a number.")).toBeVisible();
      }
      // First question deliberately wrong, the rest right
      await box.fill(i === 0 ? "1234567" : solve(prompt, []));
      await page.getByRole("button", { name: "Check" }).click();
    } else {
      const buttons = page.getByTestId("choices").filter({ visible: true }).getByRole("button");
      const choices = (await buttons.allInnerTexts()).map((t) => t.trim());
      // Choices show "1 160" (South African spacing); compare them as numbers.
      const solved = solve(prompt, choices);
      const right = choices.find((c) => num(c) === num(solved))!;
      const pick = i === 0 ? choices.find((c) => c !== right)! : right;
      await buttons.filter({ hasText: new RegExp(`^${pick}$`) }).click();
    }
    const result = page.locator("[data-result]").filter({ visible: true });
    if (i === 0) {
      // Stage 49a: not quite. No answer yet: help, and the same question again.
      const again = page.getByTestId("help-again").filter({ visible: true });
      await expect(again).toContainText("Not quite. Have another look.");
      await expect(result).toHaveCount(0);
      await expect(visible(page, /The answer is|The right answer/)).toHaveCount(0);
      await expect(page.getByTestId("show-answer").filter({ visible: true })).toBeVisible();
      await check(page, "help after a wrong answer");
      await bigTargets(page, "help after a wrong answer");
      await page.screenshot({ path: test.info().outputPath("stage49-1-not-quite.png") });
      const box = page.getByLabel("Your answer");
      if (await box.count()) {
        await expect(again).toContainText("You said 1 234 567.");
        await box.fill(solve(prompt, []));
        await page.getByRole("button", { name: "Check" }).click();
      } else {
        const buttons = page.getByTestId("choices").filter({ visible: true }).getByRole("button");
        // The wrong choice is greyed out and cannot be tapped again.
        await expect(buttons.and(page.locator("[data-tried]"))).toHaveCount(1);
        await expect(buttons.and(page.locator("[data-tried]"))).toBeDisabled();
        const choices = (await buttons.allInnerTexts()).map((t) => t.trim());
        const solved = solve(prompt, choices);
        const right = choices.find((c) => num(c) === num(solved))!;
        await buttons.filter({ hasText: new RegExp(`^${right}$`) }).click();
      }
      // Right on the second try: praised for trying again, and the smart way is offered.
      await expect(result).toHaveAttribute("data-result", "right");
      await expect(result).toContainText("You got it! Well done for trying again.");
      await page.screenshot({ path: test.info().outputPath("stage49-2-got-it.png") });
      await page.getByRole("button", { name: "See the smart way" }).click();
      await expect(tutor).toContainText(`Your question: ${prompt}`);
      await page.keyboard.press("Escape");
      await expect(tutor).toBeHidden();
    } else {
      await expect(result).toHaveAttribute("data-result", "right");
    }
    if (i === 1) {
      await page.getByRole("button", { name: "See the smart way" }).click();
      await expect(tutor).toContainText("Your question:");
      await tutor.getByRole("button", { name: "Close" }).click();
    }
    await page
      .getByRole("button", { name: i === 9 ? "See my results" : "Next" })
      .filter({ visible: true })
      .click();
  }

  // Right answers in a row climbed to bigger numbers, typed on the number pad.
  expect(typedAnswers).toBeGreaterThan(0);
  // Only first tries count; the question put right after help is mentioned apart.
  await expect(page.getByRole("heading", { name: "You got 9 out of 10!" })).toBeVisible();
  await expect(visible(page, "You worked out 1 more with help.")).toBeVisible();
  await expect(visible(page, /^\+\d+ XP$/)).toBeVisible();

  await expect(visible(page, "10 more XP to unlock the cap.")).toBeVisible();

  await page.goto("/kids/home");
  await expect(page.getByLabel(/^[1-9]\d* XP$/)).toBeVisible();

  // Dress-up: items unlock with XP; locked ones cannot be chosen
  await page.getByRole("link", { name: "My clubhouse" }).click();
  await expect(page.getByRole("button", { name: "Cap, locked until 20 XP" })).toBeDisabled();
  await page.getByRole("button", { name: "Sunshine" }).click();
  await expect(page.getByRole("button", { name: "Sunshine" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("link", { name: "Back" }).click();

  // Another child on the same device cannot open Sipho's session
  await page.getByRole("button", { name: "Log out" }).click();
  await childLogsIn(page, "Ayanda", "1470");
  await page.goto(sessionUrl);
  await expectNotFound(page);
  await expect(page.getByText(/Question \d+ of 10/)).toHaveCount(0);
});

test("a child who learns in Afrikaans sees Afrikaans screens, questions and tutor", async ({
  page,
}) => {
  await signUpConfirmedParent(page, uniqueEmail("afrikaans"));
  await addChild(page, "Anri", "4", "1357", "Afrikaans");
  // The parent sees which language each child learns in.
  await expect(visible(page, "Grade 4 · Afrikaans")).toBeVisible();
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  // Before a child is chosen, the screen speaks both languages.
  await expect(visible(page, "Wie leer nou?")).toBeVisible();

  await page.getByRole("link", { name: /Anri/ }).click();
  await expect(page.getByRole("heading", { name: "Hallo Anri!" })).toBeVisible();
  await expect(visible(page, "Tik jou PIN")).toBeVisible();
  for (const d of "1111") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(visible(page, "Nie heeltemal nie. Probeer weer.")).toBeVisible();
  for (const d of "1357") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  await expect(page.getByRole("heading", { name: "Hallo Anri!" })).toBeVisible();
  await expect(page.locator("[lang='af-ZA']").first()).toBeVisible();
  await expect(visible(page, "Graad 4")).toBeVisible();
  await expect(page.getByRole("button", { name: "Teken uit" })).toBeVisible();

  // Curriculum names come from the official Afrikaans CAPS; the banner is in Afrikaans too.
  await expect(
    visible(page, "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie"),
  ).toBeVisible();
  await expect(visible(page, "Prototype - content not yet teacher-reviewed")).toHaveCount(0);
  await page.getByRole("link", { name: /Wiskunde/ }).click();
  await expect(page.getByRole("heading", { name: "Kwartaal 1" })).toBeVisible();
  await page.getByRole("link", { name: "Heelgetalle: Vermenigvuldiging" }).first().click();
  await expect(page.getByRole("heading", { name: "Heelgetalle: Vermenigvuldiging" })).toBeVisible();
  await page.getByText("Vir grootmense").filter({ visible: true }).click();
  await expect(visible(page, "Veelvoude van 1-syferheelgetalle tot minstens 100.")).toBeVisible();
  // A line with no official Afrikaans wording stays English, marked as English.
  await expect(
    page.locator("li[lang='en-ZA']").filter({ hasText: "Multiplication of one-digit numbers" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Begin oefen" }).click();

  // The tutor opens with an example, in Afrikaans.
  const tutor = page.getByRole("dialog", { name: "Kom ons leer!" });
  await expect(tutor).toBeVisible();
  await expect(tutor).toContainText(LESSON.af);
  await expect(tutor.getByTestId("tutor-step")).toHaveText(/^Stap 1 van \d+$/);
  await tutor.getByRole("button", { name: "Maak toe" }).click();

  await expect(visible(page, "Vraag 1 van 10")).toBeVisible();
  await expect(page.getByRole("button", { name: "Wys my hoe" })).toBeVisible();
  const prompt = (await page.getByTestId("prompt").filter({ visible: true }).innerText()).trim();
  expect(prompt).toMatch(/= □$|Watter getal|Hoeveel/); // sums, multiples and stories, in Afrikaans
  await page.getByTestId("choices").filter({ visible: true }).getByRole("button").first().click();
  const result = page.locator("[data-result]").filter({ visible: true });
  const showAnswer = page.getByRole("button", { name: "Wys my die antwoord" });
  await expect(result.or(showAnswer).first()).toBeVisible();
  if (await showAnswer.isVisible()) {
    // Help in Afrikaans (Stage 49a), then "Show me the answer".
    await expect(
      page.getByTestId("help-again").or(page.getByTestId("help-explained")).first(),
    ).toContainText(/Nie heeltemal nie\. Kyk weer\.|Só werk dit\./);
    await showAnswer.click();
    await expect(result).toContainText("Hier is die antwoord. Kom ons hou aan oefen.");
    await expect(result).toContainText("Die regte antwoord:");
  }
  await expect(page.getByRole("button", { name: "Volgende", exact: true })).toBeVisible();
});

test("practice pages need a child to be logged in", async ({ page }) => {
  await page.goto("/kids/practice/00000000-0000-4000-8000-000000000000");
  await expect(page).toHaveURL(/\/kids$/);
});

test("Grade 1 and Grade 7 children can practise maths (Stage 23)", async ({ page }) => {
  await signUpConfirmedParent(page, uniqueEmail("grades17"));
  await addChild(page, "Lwazi", "1", "2580");
  await addChild(page, "Naomi", "7", "1470", "English", ["Drama", "Visual Arts"]);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);

  for (const [nickname, pin, topic] of [
    ["Lwazi", "2580", "Context-free calculations to 5"],
    ["Naomi", "1470", "INTEGERS"],
  ] as const) {
    await childLogsIn(page, nickname, pin);
    await page.getByRole("link", { name: /Mathematics/ }).click();
    await page.getByRole("link", { name: topic }).first().click();
    await page.getByRole("button", { name: "Start practice" }).click();
    await expect(page).toHaveURL(/\/kids\/practice\//);
    await expect(
      page
        .getByText("Prototype - content not yet teacher-reviewed")
        .filter({ visible: true })
        .first(),
    ).toBeVisible();
    const tutor = page.getByRole("dialog", { name: "Let's learn!" });
    await expect(tutor).toBeVisible();
    await tutor.getByRole("button", { name: "Close" }).click();

    // Level 1: the child taps one of the answers and is told right or wrong (after help, if
    // wrong: Stage 49a).
    await expect(visible(page, "Question 1 of 10")).toBeVisible();
    await expect(page.getByTestId("prompt").filter({ visible: true })).not.toBeEmpty();
    await page.getByTestId("choices").filter({ visible: true }).getByRole("button").first().click();
    await finishHelp(page);

    await page.goto("/kids/home");
    await page.getByRole("button", { name: "Log out" }).click();
  }
});
