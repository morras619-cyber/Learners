/**
 * Every step of the lessons about an idea of the subject (src/practice/words/ideas.ts) and about the
 * language terms and texts (kinds-terms.ts, kinds-scan.ts, kinds-texts.ts), and about writing and spelling in Grades 1 to 3
 * (kinds-young.ts), fits a very short phone, in English and Afrikaans: nothing of a step is hidden behind the buttons.
 */
import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { askedQuestions } from "../src/practice/words/bank";
import { lessonsFor } from "../src/practice/words/choose";
import { subjectLessons } from "../src/practice/subjects";
import { IDEA_KINDS, ideaKind } from "../src/practice/words/ideas";
import { SCAN_KINDS } from "../src/practice/words/kinds-scan";
import { TERM_KINDS } from "../src/practice/words/kinds-terms";
import { TEXT_KINDS } from "../src/practice/words/kinds-texts";
import { SECOND_WAYS_AF } from "../src/practice/words/lessons-second-af";
import { SECOND_WAYS_EN } from "../src/practice/words/lessons-second-en";
import { USAGE_LESSONS_AF } from "../src/practice/words/lessons-usage-af";
import { USAGE_LESSONS_EN } from "../src/practice/words/lessons-usage-en";
import { YOUNG_LESSONS_AF } from "../src/practice/words/lessons-young-af";
import { YOUNG_LESSONS_EN } from "../src/practice/words/lessons-young-en";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";
import type { Round } from "./seed-question-rounds";

test.use({
  baseURL: "http://localhost:3102",
  viewport: { width: 375, height: 553 },
  reducedMotion: "reduce",
});

/** What each test opens: a made-up child, and one question for every lesson. */
type Case = {
  title: string;
  grade: number;
  language: string;
  home: string;
  lessons: Map<string, string>;
};
const asked = askedQuestions(process.cwd());

const IDEAS: Case[] = [4, 5, 6, 7].flatMap((grade) =>
  ["en", "af"].map((language) => {
    const lessons = new Map<string, string>();
    for (const kind of IDEA_KINDS) {
      const q = asked.find(
        (x) =>
          x.grade === grade &&
          x.language === language &&
          ideaKind(x) === kind &&
          lessonsFor(x).length > 0 &&
          // A drawn lesson comes first where there is one.
          subjectLessons(x).length === 0,
      );
      if (q) lessons.set(kind, q.id!);
    }
    return { title: `the idea lessons of Grade ${grade}`, grade, language, home: "en", lessons };
  }),
);
/** The language terms (kinds-terms.ts): Afrikaans Home Language with English as the second one. */
const TERMS: Case[] = [5, 6].map((grade) => {
  const lessons = new Map<string, string>();
  for (const q of asked)
    if (q.grade === grade && (q.subject === "AFRHL" || q.subject === "ENGFAL"))
      for (const l of lessonsFor(q))
        if ((TERM_KINDS as readonly string[]).includes(l.kind) && !lessons.has(l.prompt))
          lessons.set(l.prompt, q.id!);
  return {
    title: `the lessons about language terms of Grade ${grade}`,
    grade,
    language: "af",
    home: "af",
    lessons,
  };
});

/** Finding, comparing, plays, kinds of text and adverts: each lesson once, in the fewest children. */
const shown = new Set<string>();
/** Also every lesson about writing in Grades 1 to 3, and about grammar and word use after that. */
const also = new Set(
  [...YOUNG_LESSONS_EN, ...YOUNG_LESSONS_AF, ...USAGE_LESSONS_EN, ...USAGE_LESSONS_AF].map(
    (l) => l.prompt,
  ),
);
for (const ways of [SECOND_WAYS_EN, SECOND_WAYS_AF])
  for (const prompt of Object.keys(ways)) also.add(prompt);
const TEXTS: Case[] = [5, 4, 7, 6, 3, 2, 1]
  .flatMap((grade) =>
    (["af", "en"] as const).map((home) => {
      const own = home === "af" ? ["AFRHL", "ENGFAL"] : ["ENGHL", "AFRFAL"];
      const kinds: readonly string[] = [...SCAN_KINDS, ...TEXT_KINDS];
      const lessons = new Map<string, string>();
      for (const q of asked) {
        const found = q.grade === grade && own.includes(q.subject) ? lessonsFor(q) : [];
        // Only where the child surely gets this one, and not another lesson of the same kind.
        const mine =
          found.length === 1 && (kinds.includes(found[0].kind) || also.has(found[0].prompt));
        if (mine && !shown.has(found[0].prompt)) {
          shown.add(found[0].prompt);
          lessons.set(found[0].prompt, q.id!);
        }
      }
      const title = `the lessons about texts of Grade ${grade}, ${home}`;
      return { title, grade, language: home, home, lessons };
    }),
  )
  .filter((c) => c.lessons.size > 0);
test("every lesson about texts that a real question gets is opened here", () => {
  expect(shown.size).toBeGreaterThanOrEqual(45);
});

for (const { title, grade, language, home, lessons } of [...IDEAS, ...TERMS, ...TEXTS])
  test(`${title} fit a short phone (${language})`, async ({ page }) => {
    test.setTimeout(300_000);
    expect(lessons.size).toBeGreaterThan(title.includes("about texts") ? 0 : 5);
    const kinds = [...lessons.keys()];
    const ids = [...lessons.values()];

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
    await page.locator(`input[name="homeLanguage"][value="${home}"]`).check();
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
      const walk = async (way: string) => {
        for (let step = 1; ; step++) {
          const over = await lesson.evaluate((e) => e.scrollHeight - e.clientHeight);
          if (over > 2) hidden.push(`${kinds[n]}${way}, step ${step}: ${over} px`);
          if (process.env.SHOTS)
            await page.screenshot({
              path: `${process.env.SHOTS}/${language}-${home}-${grade}-${kinds[n].replace(/[^\w-]+/g, "-").slice(0, 30)}${way}-${step}.png`,
            });
          if ((await next.count()) === 0) break;
          await next.click();
        }
        expect(await lesson.getByTestId("tutor-step").innerText()).toMatch(/^\D*(\d) (of|van) \1$/);
      };
      await walk("");
      // The same example in the other way, where there is one.
      const other = lesson.getByRole("button", {
        name: /^(Show me another way|Wys my .n ander manier)$/,
      });
      if ((await other.count()) === 0) continue;
      await other.click();
      await expect(lesson.getByTestId("tutor-step")).toHaveText(/^\D*1 /);
      await walk(" (other way)");
    }
    expect(hidden).toEqual([]);
  });
