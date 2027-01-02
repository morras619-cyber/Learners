/**
 * "Show me the answer", and then every step of the worked solution of the child's own question
 * (src/practice/own-solution): a child gives up on 278, 858 and other numbers, opens the steps, and
 * walks through both ways to the end. Each step fits a small phone: no scrolling, nothing cut off,
 * every button at least 48 px. Nothing is shown before the child gives up. Afterwards one new question
 * of the same kind comes, to try alone; after that nothing more.
 */
import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";
import type { Round } from "./seed-question-rounds";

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
    await freshVisitor(page);
    await signUpConfirmedParent(page, uniqueEmail("own"));
    await page.goto("/account/children/new");
    await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
    await page.getByLabel("Grade", { exact: true }).selectOption(String(grade));
    if (grade === 7)
      for (const form of ["Dance", "Music"])
        await page.getByRole("checkbox", { name: form }).check();
    if (af) await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
    await page.getByRole("radio", { name: /^English Home Language/ }).check();
    await page.locator("label", { hasText: "Elephant" }).click();
    await page.getByLabel("PIN (4 numbers)").fill("2580");
    await page.getByLabel("Type the PIN again").fill("2580");
    await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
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

    const kinds = Object.keys(asks).map((n) => `prime-factors@${n}`);
    const out = execFileSync(
      "npx",
      ["tsx", "e2e/seed-question-rounds.ts", childId, "round", ...kinds],
      { encoding: "utf8" },
    );
    const rounds = JSON.parse(out.trim().split("\n").pop()!) as Round[];
    expect(rounds).toHaveLength(kinds.length);

    const wrong: string[] = [];
    for (const { sessionId, kind } of rounds) {
      const n = kind.split("@")[1];
      const answer = asks[Number(n) as keyof typeof asks] as string;
      await page.goto(`/kids/practice/${sessionId}`);
      const choices = page.getByTestId("choices").filter({ visible: true }).getByRole("button");
      await expect(choices.first()).toBeVisible();
      const steps = page.getByRole("button", { name: /^(Show me the steps|Wys my die stappe)$/ });
      await expect(steps).toHaveCount(0);
      const texts = (await choices.allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
      await choices.nth(texts.findIndex((t) => t !== answer)).click();
      // The first mistake: help, but not the answer and not the steps.
      const giveUp = page.getByTestId("show-answer").filter({ visible: true });
      await expect(giveUp).toBeVisible();
      await expect(steps).toHaveCount(0);
      await giveUp.click();
      await expect(page.getByTestId("right-answer")).toContainText(answer);
      await steps.filter({ visible: true }).click();

      const lesson = page.getByTestId("tutor-do");
      const says = lesson.getByTestId("tutor-says");
      const step = lesson.getByTestId("tutor-step");
      const walk = async (way: number) => {
        for (let i = 1; i < 25; i++) {
          const showMe = lesson.getByTestId("act-show-me");
          const measure = async () => {
            const bad = await lesson.evaluate((d) => {
              const faults: string[] = [];
              if (d.scrollHeight > d.clientHeight) faults.push(`too tall`);
              if (d.scrollWidth > d.clientWidth) faults.push(`too wide`);
              for (const b of d.querySelectorAll("button")) {
                const r = b.getBoundingClientRect();
                if (r.width < 47.5 || r.height < 47.5) faults.push("small button");
                if (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)
                  faults.push("button off the screen");
              }
              const box = d.querySelector("[data-testid=tutor-scene]")!.getBoundingClientRect();
              for (const t of d.querySelectorAll("[data-testid=tutor-scene] text")) {
                const r = t.getBoundingClientRect();
                const past = [box.left - r.left, box.top - r.top, r.right - box.right];
                if (Math.max(...past, r.bottom - box.bottom) > 5)
                  faults.push(`outside the picture: ${t.textContent}`);
                // Numbers a child can read: at least as big as small print.
                if (r.height < 13) faults.push(`too small: ${t.textContent}`);
              }
              return faults;
            });
            for (const x of bad) wrong.push(`${n}, way ${way}, step ${i}: ${x}`);
            if (process.env.SHOTS)
              await page.screenshot({
                path: `${process.env.SHOTS}/${grade}-${af ? "af" : "en"}-${n}-${way}-${i}.png`,
              });
          };
          await expect(step).toHaveText(new RegExp(`\\D${i} (of|van) `));
          if (await showMe.isVisible()) {
            await measure();
            await showMe.click();
            await expect(showMe).toHaveCount(0);
          }
          await measure();
          // The other way can be asked for from the first test on, not only at the end.
          await expect(lesson.getByRole("button", { name: OTHER })).toHaveCount(
            way === 1 && i >= 3 ? 1 : 0,
          );
          const next = lesson.getByRole("button", { name: /^(Next|Volgende)/ });
          if (!(await next.isVisible())) break;
          await next.click();
        }
        if (way === 1) await expect(says).toContainText(`${answer} = ${n}`);
        else await expect(says).toContainText(af ? "onderwyser" : "teacher");
      };
      await walk(1);
      await lesson.getByRole("button", { name: OTHER }).click();
      await walk(2);
      // Nothing is asked about a question that is over; then one new one, to try alone.
      await lesson.getByRole("button", { name: /^(I'm ready!|Ek is reg!)$/ }).click();
      await expect(lesson).toHaveCount(0);
      // The short reason under the answer comes sentence by sentence first.
      const more = page.getByTestId("next-step-shown");
      while (await more.isVisible()) await more.click();
      await page.getByTestId("try-new").click();
      await expect(page.getByTestId("prompt")).not.toContainText(n);
      await expect(steps).toHaveCount(0);
      await choices.first().click();
      // Right or wrong: this question is over, and no third one follows.
      await expect(page.locator("[data-outcome^=twin_]")).toBeVisible();
      await expect(page.getByTestId("try-new")).toHaveCount(0);
    }
    expect(wrong).toEqual([]);
  });
