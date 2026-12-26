/**
 * The child's question screen on a phone (founder on a real iPhone, 25 December 2026: "I feel
 * severely overwhelmed with all the text"): the question, answers that can be read, one optional
 * help, and one sign of how far you are. Runs with the new screens on (port 3102).
 *
 * The answers are the longest the question bank has for the grade, looked at inside every card, in
 * every size and with text twice as large: a page that does not scroll sideways can still have
 * numbers running over the edge of a note.
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { doubleText, freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";
import type { Round } from "./seed-question-rounds";

test.use({ baseURL: "http://localhost:3102", actionTimeout: 20_000 });
test.beforeEach(({ page }) => freshVisitor(page));

const SIZES = [
  [320, 568],
  [360, 740],
  [390, 844],
  [740, 360],
  [768, 1024],
  [1280, 800],
] as const;

/** A made-up child of this grade and language, signed in on the page; gives the child's id. */
async function childOf(page: Page, grade: number, afrikaans = false) {
  await signUpConfirmedParent(page, uniqueEmail(`calm${grade}`));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption(String(grade));
  if (afrikaans) await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
  if (grade === 7)
    for (const art of ["Drama", "Music"])
      await page.getByRole("checkbox", { name: art, exact: true }).check();
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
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
  return id;
}

function rounds(childId: string, activity: string, ...kinds: string[]): Round[] {
  const out = execFileSync(
    "npx",
    ["tsx", "e2e/seed-question-rounds.ts", childId, activity, ...kinds],
    {
      encoding: "utf8",
    },
  );
  return JSON.parse(out.trim().split("\n").pop()!) as Round[];
}

const seen = (page: Page, testId: string) => page.getByTestId(testId).filter({ visible: true });

async function openRound(page: Page, round: Round) {
  await page.goto(`/kids/practice/${round.sessionId}`);
  await expect(seen(page, "prompt")).toBeVisible();
  await page.waitForLoadState("networkidle");
}

/** What does not fit inside an answer card (or the question's note): words over or at the edge. */
async function cardProblems(page: Page, edge: number, smallest: number) {
  return page.evaluate(
    ({ edge, smallest }) => {
      const found: string[] = [];
      const areas = ["choices", "match", "tiles", "letters", "number-pad", "your-order"];
      const cards = [
        ...areas.flatMap((id) => [
          ...document.querySelectorAll(`[data-testid="${id}"] :is(button)`),
        ]),
        ...[...document.querySelectorAll('[data-testid="prompt"]')].map((p) => p.parentElement!),
      ].filter((c) => c.checkVisibility());
      for (const card of cards) {
        const c = card.getBoundingClientRect();
        const name = `"${(card.textContent ?? "").slice(0, 40)}"`;
        if (card.matches("button") && (c.width < 47.5 || c.height < 47.5))
          found.push(`too small to tap: ${name} ${c.width}x${c.height}`);
        const words = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        for (let n = words.nextNode(); n; n = words.nextNode()) {
          const el = n.parentElement!;
          if (!n.textContent?.trim() || el.closest(".sr-only, [aria-hidden]")) continue;
          const size = parseFloat(getComputedStyle(el).fontSize);
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const r of range.getClientRects()) {
            if (r.width < 1) continue;
            const room = Math.min(r.left - c.left, c.right - r.right);
            if (room < edge) found.push(`${Math.round(room)}px from the side of ${name}`);
            // Letters are lower than the box a browser gives them: about a seventh each way.
            if (r.top < c.top - size * 0.15 || r.bottom > c.bottom + size * 0.15)
              found.push(`over the top or bottom of ${name}`);
          }
          // The top and bottom of a fraction are a little smaller than its line.
          if (size < smallest) found.push(`only ${size}px letters: ${name}`);
        }
      }
      return { cards: cards.length, found: [...new Set(found)] };
    },
    { edge, smallest },
  );
}

for (const [grade, afrikaans] of [
  [2, false],
  [2, true],
  [6, false],
  [6, true],
  [7, false],
  [7, true],
] as const)
  test(`Grade ${grade} ${afrikaans ? "Afrikaans" : "English"}: the longest answers stay inside their cards`, async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const id = await childOf(page, grade, afrikaans);
    const all: string[] = [];
    for (const round of rounds(id, "quick", "order-numbers", "fullest")) {
      await openRound(page, round);
      const look = async (size: string, edge: number, smallest: number) => {
        const { cards, found } = await cardProblems(page, edge, smallest);
        expect(cards, `${round.kind}: cards to look at`).toBeGreaterThan(1);
        for (const f of found) all.push(`${round.kind}, ${size}: ${f}`);
      };
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        await look(`${width}px`, 6, 16);
      }
      await page.setViewportSize({ width: 360, height: 740 });
      await doubleText(page);
      await look("360px, text twice as large", 0, 32);
      await page.setViewportSize({ width: 390, height: 844 });
    }
    expect(all, all.join("\n")).toEqual([]);
  });

/** One sign of how far the child is, and none of what used to compete with the question. */
async function expectOneProgress(page: Page, text: RegExp) {
  await expect(seen(page, "progress")).toHaveText(text);
  await expect(
    page.getByText(/^(Question|Vraag) \d+ (of|van) \d+$/).filter({ visible: true }),
  ).toHaveCount(1);
  await expect(page.getByRole("progressbar").filter({ visible: true })).toHaveCount(0);
  const main = page.getByRole("main").filter({ visible: true });
  await expect(main.getByText(/★|saved as you go|word gestoor|^(Grade|Graad) \d$/)).toHaveCount(0);
  await expect(main.getByLabel(/^(Level|Vlak) \d/)).toHaveCount(0);
  // Still there: the prototype notice, the way out and a heading for screen readers.
  await expect(main.getByRole("note")).toBeVisible();
  await expect(main.getByRole("link", { name: /^(Close|Maak toe)$/ })).toBeVisible();
  await expect(main.getByRole("heading", { level: 1 })).toHaveCount(1);
}

test("a quick challenge: the question and all its answers together, help after them, one progress sign", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const id = await childOf(page, 6);
  const [round] = rounds(id, "quick", "order-numbers");
  await page.setViewportSize({ width: 390, height: 844 });
  await openRound(page, round);
  await expectOneProgress(page, /^Question 1 of 5$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Quick challenge, Mathematics");

  // Four lists of four nine-digit numbers and the help are on the first screen, with no scrolling.
  const answers = seen(page, "choices").getByRole("button");
  await expect(answers).toHaveCount(4);
  const help = page.getByRole("button", { name: "Show me how" }).filter({ visible: true });
  await expect(help).toHaveCount(1);
  for (const part of [seen(page, "prompt"), ...(await answers.all()), help])
    await expect(part).toBeInViewport({ ratio: 1 });
  expect((await help.boundingBox())!.y).toBeGreaterThan((await answers.last().boundingBox())!.y);

  // The buddy waits until there is an answer.
  const buddy = page.locator("main [data-animal]").filter({ visible: true });
  await expect(buddy).toHaveCount(0);
  const wrong = JSON.parse(
    execFileSync("npx", ["tsx", "e2e/stored-answers.ts", round.sessionId], { encoding: "utf8" })
      .trim()
      .split("\n")
      .pop()!,
  ).next.wrong as string;
  await answers.nth(Number(wrong)).click();
  await expect(seen(page, "help-again")).toBeVisible();
  await expect(help, "one way to more help").toHaveCount(1);
  await expectOneProgress(page, /^Question 1 of 5$/);
  await seen(page, "show-answer").click();
  await expect(buddy).toHaveCount(1);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expectOneProgress(page, /^Question 2 of 5$/);
});

test("other challenges, a puzzle, a practice test and a check-up: one progress sign", async ({
  page,
}) => {
  test.setTimeout(150_000);
  const id = await childOf(page, 6);
  for (const [activity, kind] of [
    ["round", "choose_one"],
    ["memory", "multiply"],
    ["mastery", "multiply"],
    ["puzzle", "puzzle.number-chain"],
  ]) {
    const [round] = rounds(id, activity, kind);
    await openRound(page, round);
    await expectOneProgress(page, /^Question 1 of 5$/);
  }

  await page.goto("/kids/subjects/MATH");
  await page
    .locator('a[href^="/kids/topics/"]')
    .filter({ hasText: /common fractions/i, visible: true })
    .first()
    .click();
  await page
    .getByRole("button", { name: /check-up/i })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/kids\/checkup\//);
  await expect(seen(page, "step-kind")).toHaveCount(1);
  await expectOneProgress(page, /^Question 1 of \d+$/);

  await page.goto("/kids/exams/MATH");
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Start a practice test" }).click();
  await expect(page).toHaveURL(/\/kids\/test\//);
  await expect(seen(page, "step-kind")).toHaveCount(1);
  await expectOneProgress(page, /^Question 1 of \d+$/);
  // The time is there for a child who looks for it, after the answers.
  const clock = seen(page, "gentle-clock");
  await expect(clock).toBeVisible();
  const last = seen(page, "choices").or(seen(page, "number-pad"));
  expect((await clock.boundingBox())!.y).toBeGreaterThan((await last.boundingBox())!.y);
});
