/**
 * "Show me the answer", and at once the answer with the first step of the worked solution of the
 * child's own question (src/practice/own-solution), with no other tap in between: a child gives up on
 * 278, 858 and other numbers and goes on step by step, through both ways. The answer, the step and the
 * buttons are on a small phone together, every button at least 48 px. Nothing is shown before the
 * child gives up. The child can leave at every step for one new question of the same kind, to try
 * alone; after that nothing more.
 */
import { expect, test } from "@playwright/test";
import { childWithRounds, faultsOn } from "./own-solution-steps";

test.use({
  baseURL: "http://localhost:3102",
  viewport: { width: 375, height: 553 },
  actionTimeout: 20_000,
  reducedMotion: "reduce",
});

const OTHER = /another way|ander manier/i;
const CHILDREN = [
  {
    grade: 7,
    af: false,
    asks: { 278: "2 × 139", 858: "2 × 3 × 11 × 13", 899: "29 × 31" },
  },
  { grade: 7, af: true, asks: { 278: "2 × 139", 899: "29 × 31", 858: "2 × 3 × 11 × 13" } },
  { grade: 6, af: true, asks: { 36: "2 × 2 × 3 × 3", 94: "2 × 47" } },
];

for (const { grade, af, asks } of CHILDREN)
  test(`Grade ${grade}, ${af ? "Afrikaans" : "English"}: gives up, and walks through to the check`, async ({
    page,
  }) => {
    test.setTimeout(300_000);
    const kinds = Object.keys(asks).map((n) => `prime-factors@${n}`);
    const rounds = await childWithRounds(page, { grade, af, kinds });

    const wrong: string[] = [];
    for (const [k, { sessionId, kind }] of rounds.entries()) {
      // One walked to the end, one opened again half-way, one after a second mistake.
      const way = (["walk", "reload", "second mistake"] as const)[k];
      const n = kind.split("@")[1];
      const answer = asks[Number(n) as keyof typeof asks] as string;
      await page.goto(`/kids/practice/${sessionId}`);
      const choices = page.getByTestId("choices").filter({ visible: true }).getByRole("button");
      await expect(choices.first()).toBeVisible();
      const solution = page.getByTestId("own-solution");
      await expect(solution).toHaveCount(0);
      const texts = (await choices.allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
      const miss = texts.findIndex((t) => t !== answer);
      await choices.nth(miss).click();
      // The first mistake: help, but not the answer and not the steps.
      const giveUp = page.getByTestId("show-answer").filter({ visible: true });
      await expect(giveUp).toBeVisible();
      await expect(solution).toHaveCount(0);
      await expect(page.getByTestId("right-answer")).toHaveCount(0);
      if (way === "second mistake")
        await choices.nth(texts.findIndex((t, k) => t !== answer && k !== miss)).click();
      else await giveUp.click();

      // At once, with no other tap and no window over it: the answer and the first step.
      const says = solution.getByTestId("solution-says");
      const step = solution.getByTestId("solution-step");
      const next = solution.getByTestId("solution-next");
      const leave = solution.getByTestId("try-new");
      await expect(solution.getByTestId("right-answer")).toContainText(answer);
      await expect(says).toContainText(n);
      await expect(page.getByRole("dialog")).toHaveCount(0);

      const measure = async (name: string) => {
        const bad = await faultsOn(solution);
        for (const x of bad) wrong.push(`${n}, ${name}: ${x}`);
        if (process.env.SHOTS)
          await page.screenshot({
            path: `${process.env.SHOTS}/${grade}-${af ? "af" : "en"}-${n}-${name}.png`,
          });
      };
      const walk = async (second: boolean) => {
        for (let i = 1; i < 25; i++) {
          await expect(step).toHaveText(new RegExp(`\\D${i} (of|van) `));
          await measure(`${second ? 2 : 1}-${i}`);
          // The way out is there at every step.
          await expect(leave).toBeVisible();
          // The other way can be asked for from the first test on, not only at the end.
          await expect(solution.getByRole("button", { name: OTHER })).toHaveCount(
            !second && i >= 3 ? 1 : 0,
          );
          if (!(await next.isVisible())) break;
          await next.click();
        }
      };
      if (way === "walk") {
        await walk(false);
        await expect(says).toContainText(`${answer} = ${n}`);
        await solution.getByRole("button", { name: OTHER }).click();
        await walk(true);
        await expect(says).toContainText(af ? "onderwyser" : "teacher");
      } else if (way === "reload") {
        await next.click();
        await solution.getByRole("button", { name: /^(Back|Terug)$/ }).click();
        await next.click();
        await page.reload();
        // Opened again half-way: the same answer with its first step, and the way on.
        await expect(solution.getByTestId("right-answer")).toContainText(answer);
        await expect(step).toHaveText(/\D1 (of|van) /);
      }
      // One new one, to try alone; skipping the steps is as good a way to it.
      await leave.click();
      await expect(solution).toHaveCount(0);
      await expect(page.getByTestId("prompt")).not.toContainText(n);
      await expect(page.getByTestId("right-answer")).toHaveCount(0);
      // Give up on this one too, or answer it: the question is over, and no third one follows.
      if (way === "walk") await choices.first().click();
      else await page.getByTestId("show-answer").filter({ visible: true }).click();
      await expect(page.locator("[data-outcome]")).toBeVisible();
      await expect(page.getByTestId("try-new")).toHaveCount(0);
      if (way !== "walk") {
        await expect(solution.getByTestId("right-answer")).toBeVisible();
        await expect(step).toHaveText(/\D1 (of|van) /);
        await measure("new-1");
        await solution.getByTestId("solution-leave").click();
        await expect(solution).toHaveCount(0);
      }
    }
    expect(wrong).toEqual([]);
  });
