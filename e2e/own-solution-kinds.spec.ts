/**
 * The worked solution of the child's own question for kinds that use the lesson of their kind
 * (src/practice/own-solution/from-lesson.ts): a child misses a question, gives up, walks through both
 * ways on a small phone, goes on to the new one, and gives up on that one too. Three kinds stand for all;
 * from-lesson.test.ts checks the words and numbers of every kind.
 */
import { expect, test, type Page } from "@playwright/test";
import { childWithRounds, faultsOn } from "./own-solution-steps";

test.use({
  baseURL: "http://localhost:3102",
  viewport: { width: 375, height: 553 },
  actionTimeout: 20_000,
  reducedMotion: "reduce",
});

const OTHER = /another way|ander manier/i;
const CHILDREN = [
  { grade: 2, af: true, kinds: ["times-table"] },
  { grade: 6, af: false, kinds: ["order-of-operations"] },
  { grade: 7, af: true, kinds: ["ratio-rate"] },
];

/** Not the right answer: another choice, or another number on the number pad. */
async function miss(page: Page, answer?: string) {
  const choices = page.getByTestId("choices").filter({ visible: true }).getByRole("button");
  const pad = page.getByTestId("number-pad");
  await expect(choices.first().or(pad)).toBeVisible();
  if (await pad.isVisible()) {
    await pad.getByRole("button", { name: answer === "9" ? "8" : "9", exact: true }).click();
    await page.getByRole("button", { name: /^(Check|Kyk|Toets|Kontroleer)/ }).click();
    return;
  }
  const texts = (await choices.allInnerTexts()).map((t) => t.replace(/\s+/g, ""));
  await choices.nth(texts.findIndex((t) => t !== answer?.replace(/\s+/g, ""))).click();
}

for (const { grade, af, kinds } of CHILDREN)
  test(`Grade ${grade}, ${af ? "Afrikaans" : "English"}: ${kinds.join(", ")}`, async ({ page }) => {
    test.setTimeout(120_000 + kinds.length * 90_000);
    const wrong: string[] = [];
    for (const { sessionId, kind, answer } of await childWithRounds(page, { grade, af, kinds })) {
      await page.goto(`/kids/practice/${sessionId}`);
      const solution = page.getByTestId("own-solution");
      const next = solution.getByTestId("solution-next");
      const step = solution.getByTestId("solution-step");
      const measure = async (name: string) => {
        for (const x of await faultsOn(solution)) wrong.push(`${kind}, ${name}: ${x}`);
        if (process.env.SHOTS)
          await page.screenshot({
            path: `${process.env.SHOTS}/${grade}-${af ? "af" : "en"}-${kind}-${name}.png`,
          });
      };
      const walk = async (way: number) => {
        for (let i = 1; i < 25; i++) {
          await expect(step).toHaveText(new RegExp(`\\D${i} (of|van) `));
          await measure(`${way}-${i}`);
          await expect(solution.getByTestId("try-new")).toBeVisible();
          if (!(await next.isVisible())) return;
          await next.click();
        }
      };
      await miss(page, answer);
      await expect(solution).toHaveCount(0);
      await page.getByTestId("show-answer").filter({ visible: true }).click();
      // The answer and the first step at once, without a window or another tap.
      await expect(solution.getByTestId("right-answer")).toBeVisible();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await walk(1);
      const other = solution.getByRole("button", { name: OTHER });
      if (await other.isVisible()) {
        await other.click();
        await walk(2);
      }
      // One new question of the same kind, alone. Given up too: its answer and its own steps, no third.
      await solution.getByTestId("try-new").click();
      await expect(solution).toHaveCount(0);
      await expect(page.getByTestId("right-answer")).toHaveCount(0);
      await page.getByTestId("show-answer").filter({ visible: true }).click();
      await expect(page.locator("[data-outcome]")).toBeVisible();
      await expect(page.getByTestId("try-new")).toHaveCount(0);
      if (await solution.isVisible()) await measure("new-1");
    }
    expect(wrong).toEqual([]);
  });
