/**
 * Letters of 200% on a small phone, upright and on its side: in the lessons in words and the drawn
 * lessons the words of every step are on the screen with nothing over them, and the rest of the
 * step and its buttons can be reached. (The maths lessons: which-part.spec.ts.)
 */
import { expect, test } from "@playwright/test";
import { childRound, coveredWords } from "./helpers";

test.use({ baseURL: "http://localhost:3102", reducedMotion: "reduce" });

const SIZES = [
  { width: 375, height: 553 },
  { width: 667, height: 375 },
];

for (const [window, language, grade, key] of [
  ["word-tutor", "English", "5", "ENGHL-G5-T1-02-02-Q3"],
  ["word-tutor", "Afrikaans", "5", "AFRFAL-G5-T3-02-01-Q7"],
  ["subject-tutor", "English", "6", "NST-G6-T3-01-03-Q2"],
  ["subject-tutor", "Afrikaans", "4", "SSG-G4-T2-01-04-Q1"],
] as const)
  test(`${window}, ${language}: with letters of 200% the words of a step come first`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await childRound(page, grade, language, key);
    await page.getByRole("button", { name: /^(Hint|Wenk)$/ }).click();
    await page.getByTestId("word-lesson").first().click();
    const lesson = page.getByTestId(window);
    const says = lesson.getByTestId("tutor-says");
    await expect(says).toBeVisible();
    await page.evaluate(() => void (document.documentElement.style.fontSize = "200%"));
    const next = lesson.getByRole("button", { name: /^(Next|Volgende)$/ });
    const faults: string[] = [];
    for (const size of SIZES) {
      await page.setViewportSize(size);
      // The first step starts at its heading: its words come with one scroll.
      await says.evaluate((e) => e.scrollIntoView({ block: "start" }));
      for (let i = 1; i < 12; i++) {
        const at = `${size.width}, step ${i}`;
        const look = async (name: string) => {
          const covered = await says.evaluate(coveredWords);
          if (covered) faults.push(`${name}: ${covered}`);
          const wide = await lesson.evaluate((e) => e.scrollWidth - e.clientWidth);
          if (wide > 0) faults.push(`${name}: ${wide} px too wide`);
        };
        await look(at);
        if (process.env.SHOTS)
          await page.screenshot({
            path: `${process.env.SHOTS}/big-${window}-${language}-${size.width}-${i}.png`,
          });
        // Every button that is there can be reached, with nothing over it.
        for (const b of await lesson.getByRole("button").all()) {
          await b.scrollIntoViewIfNeeded();
          await expect(b).toBeInViewport({ ratio: 0.9 });
        }
        if (process.env.SHOTS)
          await page.screenshot({
            path: `${process.env.SHOTS}/big-${window}-${language}-${size.width}-${i}-end.png`,
          });
        const showMe = lesson.getByTestId("act-show-me");
        if (await showMe.isVisible()) {
          await showMe.click();
          await look(`${at}, shown`);
        }
        if (!(await next.isVisible())) break;
        await next.click();
      }
      // Once more from the start, on the phone on its side.
      await lesson.getByRole("button", { name: /^(Watch again|Kyk weer)$/ }).click();
      await expect(next.or(lesson.getByTestId("act-show-me")).first()).toBeVisible();
    }
    expect(faults).toEqual([]);
  });
