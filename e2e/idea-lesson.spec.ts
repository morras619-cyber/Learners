/**
 * Every step of the lessons about an idea of the subject (src/practice/words/ideas.ts) fits a very
 * short phone, in English and Afrikaans: nothing of a step is hidden behind the buttons.
 */
import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { askedQuestions } from "../src/practice/words/bank";
import { lessonsFor } from "../src/practice/words/choose";
import { subjectLessons } from "../src/practice/subjects";
import { IDEA_KINDS, ideaKind } from "../src/practice/words/ideas";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";
import type { Round } from "./seed-question-rounds";

test.use({
  baseURL: "http://localhost:3102",
  viewport: { width: 375, height: 553 },
  reducedMotion: "reduce",
});

const TESTS = [5, 6, 7].flatMap((grade) => ["en", "af"].map((language) => ({ grade, language })));

for (const { grade, language } of TESTS)
  test(`the idea lessons of Grade ${grade} fit a short phone (${language})`, async ({ page }) => {
    test.setTimeout(300_000);
    const helped = askedQuestions(process.cwd()).filter(
      (q) =>
        q.grade === grade &&
        q.language === language &&
        ideaKind(q) &&
        lessonsFor(q).length > 0 &&
        // A drawn lesson comes first where there is one.
        subjectLessons(q).length === 0,
    );
    const kinds = IDEA_KINDS.filter((k) => helped.some((q) => ideaKind(q) === k));
    expect(kinds.length).toBeGreaterThan(5);
    const ids = kinds.map((k) => helped.find((q) => ideaKind(q) === k)!.id!);

    await freshVisitor(page);
    await signUpConfirmedParent(page, uniqueEmail("ideas"));
    await page.goto("/account/children/new");
    await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
    await page.getByLabel("Grade", { exact: true }).selectOption(String(grade));
    if (grade === 7)
      for (const form of ["Dance", "Music"])
        await page.getByRole("checkbox", { name: form }).check();
    if (language === "af")
      await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
    await page.locator("label", { hasText: "Elephant" }).click();
    await page.getByLabel("PIN (4 numbers)").fill("2580");
    await page.getByLabel("Type the PIN again").fill("2580");
    await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
    await page.locator('input[name="homeLanguage"][value="en"]').check();
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page).toHaveURL(/notice=child_added/);
    await page.goto("/account/calendar");
    const add = page.getByRole("link", { name: /^Add for/ });
    const childId = (await add.getAttribute("href"))!.split("/").pop()!;
    await page.goto("/account");
    await page.getByRole("button", { name: "Set up this device for my children" }).click();
    await expect(page).toHaveURL(/\/kids$/);
    await page.getByRole("link", { name: /Lindi/ }).click();
    for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
    await expect(page).toHaveURL(/\/kids\/home/);

    const out = execFileSync(
      "npx",
      ["tsx", "e2e/seed-question-rounds.ts", childId, "quick", ...ids.map((i) => `id:${i}`)],
      { encoding: "utf8" },
    );
    const rounds = JSON.parse(out.trim().split("\n").pop()!) as Round[];
    expect(rounds).toHaveLength(kinds.length);

    const hidden: string[] = [];
    for (const [n, round] of rounds.entries()) {
      await page.goto(`/kids/practice/${round.sessionId}`);
      await page.getByRole("button", { name: /^(Hint|Wenk)$/ }).click();
      await page.getByTestId("word-lesson").first().click();
      const lesson = page.getByTestId("word-tutor");
      await expect(lesson.getByTestId("tutor-says")).toBeVisible();
      const next = lesson.getByRole("button", { name: /^(Next|Volgende)$/ });
      for (let step = 1; ; step++) {
        const over = await lesson.evaluate((e) => e.scrollHeight - e.clientHeight);
        if (over > 2) hidden.push(`${kinds[n]}, step ${step}: ${over} px`);
        if (process.env.SHOTS)
          await page.screenshot({
            path: `${process.env.SHOTS}/${language}-${kinds[n]}-${step}.png`,
          });
        if ((await next.count()) === 0) break;
        await next.click();
      }
      expect(await lesson.getByTestId("tutor-step").innerText()).toMatch(/^\D*(\d) (of|van) \1$/);
    }
    expect(hidden).toEqual([]);
  });
