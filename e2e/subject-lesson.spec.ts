/**
 * The drawn lessons of the other subjects (DRAFT, src/practice/subjects): a child runs a circuit in
 * English and reads a map in Afrikaans, to the end and back to the question. It fits a small phone,
 * "Show me" always gives a way on, and the second way can be reached.
 */
import { expect, test, type Locator } from "@playwright/test";
import { childRound } from "./helpers";

test.use({ baseURL: "http://localhost:3102", viewport: { width: 390, height: 664 } });

/** Does every step the child's way: the first choice, and "Show me" when that was not it. */
async function toTheEnd(lesson: Locator) {
  const says = lesson.getByTestId("tutor-says");
  const own = lesson.getByTestId("own-question");
  for (let step = 0; step < 8 && (await own.count()) === 0; step++) {
    expect(await lesson.evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
    await lesson.locator("[data-act]:enabled").first().click();
    if ((await lesson.getByTestId("run").count()) > 0) await lesson.getByTestId("run").click();
    else if ((await says.getAttribute("data-state")) !== "say")
      await lesson.getByTestId("act-show-me").click();
    await expect(says).toHaveAttribute("data-state", "say");
    await lesson
      .locator("button")
      .filter({ hasText: /^(Next|Volgende)/ })
      .click();
  }
  await expect(own).toBeVisible();
}

for (const [language, grade, key, names] of [
  ["English", "6", "NST-G6-T3-01-03-Q2", { hint: "Hint", another: "Show me another way" }],
  ["Afrikaans", "4", "SSG-G4-T2-01-04-Q1", { hint: "Wenk", another: "Wys my 'n ander manier" }],
] as const)
  test(`${language}: a child does the whole lesson, then the other way, and goes back`, async ({
    page,
  }) => {
    test.setTimeout(240_000);
    await childRound(page, grade, language, key);
    await page.getByRole("button", { name: names.hint }).click();
    await page.getByTestId("word-lesson").first().click();
    const lesson = page.getByTestId("subject-tutor");
    await expect(lesson).toBeVisible();
    await toTheEnd(lesson);
    await lesson.getByRole("button", { name: names.another }).click();
    await toTheEnd(lesson);
    await page.keyboard.press("Escape");
    await expect(lesson).toHaveCount(0);
    await expect(page.getByTestId("prompt").filter({ visible: true })).toBeVisible();
  });
