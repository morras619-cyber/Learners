/**
 * "Show me how" on a hand-written question (DRAFT lessons, src/practice/words): the hint comes
 * first, then a lesson the child taps through, by keyboard too; it fits a small phone; and a
 * memory challenge offers neither.
 */
import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";
import type { Round } from "./seed-question-rounds";

test.use({ baseURL: "http://localhost:3102", viewport: { width: 390, height: 664 } });

test("a child opens the hint, then a lesson with something to try, and goes back to the question", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await freshVisitor(page);
  await signUpConfirmedParent(page, uniqueEmail("wordlesson"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption("2");
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.goto("/account/calendar");
  const add = page.getByRole("link", { name: /^Add for/ });
  const id = (await add.getAttribute("href"))!.split("/").pop()!;
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Lindi/ }).click();
  for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home/);

  const round = (activity: string) => {
    const out = execFileSync(
      "npx",
      ["tsx", "e2e/seed-question-rounds.ts", id, activity, "choose_all"],
      {
        encoding: "utf8",
      },
    );
    return (JSON.parse(out.trim().split("\n").pop()!) as Round[])[0].sessionId;
  };

  await page.goto(`/kids/practice/${round("quick")}`);
  const lessonButton = page.getByTestId("word-lesson");
  await expect(lessonButton).toHaveCount(0); // one help at a time: the hint is the first step
  await page.getByRole("button", { name: "Hint" }).click();
  await lessonButton.click();
  const lesson = page.getByTestId("word-tutor");
  const says = lesson.getByTestId("tutor-says");
  await expect(says).toBeVisible();

  // "Use your clue": the hint beside the child's own answers, one weighed by keyboard. Wraggies
  // replies, and nothing says which one is right.
  const act = lesson.getByTestId("word-act");
  while ((await act.count()) === 0) await lesson.getByRole("button", { name: "Next" }).click();
  await expect(lesson.getByTestId("clue")).toBeVisible();
  const item = lesson.getByTestId("judge-item");
  const first = await item.innerText();
  await act.getByRole("button", { name: "Not sure" }).focus();
  await page.keyboard.press("Enter");
  await expect(item).not.toHaveText(first); // the next answer, whatever the child decided
  await expect(act.getByRole("button", { name: "Not sure" })).toBeFocused();
  expect(await lesson.evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);

  await page.keyboard.press("Escape");
  await expect(lesson).toHaveCount(0);
  await expect(page.getByTestId("prompt").filter({ visible: true })).toBeVisible();

  // After a first mistake the box offers the lesson. Once the lesson was seen the box is gone (its
  // work is done), the clue stays with the question, and the way back to the lesson stays too.
  await page.getByTestId("choices").getByRole("button").first().click();
  await page.getByRole("button", { name: "Check answer" }).click();
  const again = page.getByTestId("help-again");
  await expect(again).toBeVisible();
  await lessonButton.first().click();
  await expect(says).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(lesson).toHaveCount(0);
  await expect(again).toHaveCount(0);
  await expect(page.getByTestId("first-move")).toBeVisible();
  await expect(page.getByRole("button", { name: "Show me how" })).toHaveCount(1);

  await page.goto(`/kids/practice/${round("memory")}`);
  await expect(page.getByTestId("prompt").filter({ visible: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Hint" })).toHaveCount(0);
  await expect(lessonButton).toHaveCount(0);
});
