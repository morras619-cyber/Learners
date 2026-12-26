/**
 * "Show me how" where the child does the steps (src/practice/how-to/act.ts): a whole lesson by
 * touch and by keyboard, in English and Afrikaans. A wrong tap gets a sentence that helps and the
 * choice stays open; "Show me" always does it for the child; the lesson ends on the child's own
 * question with the first move. Runs with the usual screens (port 3100).
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";
import type { Round } from "./seed-question-rounds";

test.use({ viewport: { width: 390, height: 664 }, actionTimeout: 20_000 });
test.beforeEach(({ page }) => freshVisitor(page));
test.setTimeout(180_000);

/** A made-up child, on the first question of a round of this kind. */
async function onQuestion(page: Page, grade: number, afrikaans: boolean, kind: string) {
  await signUpConfirmedParent(page, uniqueEmail("handson"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption(String(grade));
  if (afrikaans) await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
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
  const out = execFileSync("npx", ["tsx", "e2e/seed-question-rounds.ts", id, "round", kind], {
    encoding: "utf8",
  });
  const [round] = JSON.parse(out.trim().split("\n").pop()!) as Round[];
  await page.goto(`/kids/practice/${round.sessionId}`);
  await expect(page.getByTestId("prompt").filter({ visible: true })).toBeVisible();
  await page.waitForLoadState("networkidle");
}

const lesson = (page: Page) => page.getByTestId("tutor-do");
const ready = (page: Page) => lesson(page).getByRole("button", { name: /I'm ready!|Ek is reg!/ });

async function openLesson(page: Page) {
  // It may have opened by itself, the first time on a topic.
  if (!(await lesson(page).isVisible()))
    await page
      .getByRole("button", { name: /^(Show me how|Wys my hoe)$/ })
      .filter({ visible: true })
      .click();
  await expect(lesson(page)).toBeVisible();
}

/** Nothing hangs over the edge, and nothing needs scrolling. */
async function fits(page: Page) {
  const over = await lesson(page).evaluate((d) => [
    d.scrollHeight - d.clientHeight,
    d.scrollWidth - d.clientWidth,
  ]);
  expect(over).toEqual([0, 0]);
}

type Hands = { press: (page: Page) => Promise<void>; next: (page: Page) => Promise<void> };
const touch: Hands = {
  press: (page) => lesson(page).locator("[data-act]:not(:disabled)").first().tap(),
  next: (page) =>
    lesson(page)
      .getByRole("button", { name: /^(Next|Volgende)/ })
      .tap(),
};
/** Only Enter: the focus is always where the work is. */
const keyboard: Hands = {
  press: async (page) => {
    await expect(lesson(page).locator("[data-act]:focus")).toBeVisible();
    await page.keyboard.press("Enter");
  },
  next: async (page) => {
    await expect(lesson(page).locator("button:focus")).toHaveText(/Next|Volgende/);
    await page.keyboard.press("Enter");
  },
};

/** The whole lesson, step by step; gives what the child was asked and told. */
async function doLesson(page: Page, hands: Hands) {
  const says = lesson(page).getByTestId("tutor-says");
  const step = lesson(page).getByTestId("tutor-step");
  const seen = { asked: [] as string[], helped: [] as string[] };
  await expect(lesson(page).getByTestId("tutor-part")).toHaveText(/^(I show you|Ek wys jou)$/);
  await expect(lesson(page).locator("[data-act]")).toHaveCount(0); // the first step is shown
  for (let i = 0; i < 12; i++) {
    const at = await step.innerText();
    if ((await says.getAttribute("data-state")) === "ask") {
      seen.asked.push(await says.innerText());
      await fits(page);
      for (let k = 0; k < 6 && (await step.innerText()) === at; k++) {
        const now = await says.getAttribute("data-state");
        if (now === "say") break;
        if (now === "look-again") seen.helped.push(await says.innerText());
        if (await lesson(page).locator("[data-act]:not(:disabled)").count())
          await hands.press(page);
        await page.waitForTimeout(600); // the picture may finish the count itself
      }
      if ((await step.innerText()) !== at) continue; // a digit was chosen: on to the reason
      await expect(says).toHaveAttribute("data-state", "say");
    }
    await fits(page);
    if (await ready(page).isVisible()) return seen;
    await hands.next(page);
    await expect(step).not.toHaveText(at);
  }
  throw new Error("The lesson did not end");
}

for (const [language, afrikaans, name, hands, grade, kind] of [
  ["English", false, "touch", touch, 5, "order-numbers"],
  ["Afrikaans", true, "touch", touch, 3, "add-subtract-within"],
  ["English", false, "keyboard", keyboard, 2, "add-subtract-within"],
  ["Afrikaans", true, "keyboard", keyboard, 6, "order-numbers"],
] as const)
  test(`a child does a whole lesson by ${name} (${language}, Grade ${grade})`, async ({ page }) => {
    await onQuestion(page, grade, afrikaans, kind);
    const prompt = page.getByTestId("prompt").filter({ visible: true });
    const mine = await prompt.innerText();
    await openLesson(page);
    const seen = await doLesson(page, hands);
    expect(seen.asked.length).toBeGreaterThan(0);
    expect([...seen.asked, ...seen.helped].join(" ")).not.toMatch(/wrong|verkeerd|undefined/i);

    // "Now you": the child's own question, then back to it with the first move only.
    await expect(lesson(page).getByTestId("tutor-part")).toHaveText(/^(Now you|Nou jy)$/);
    const start = await lesson(page).getByTestId("tutor-says").innerText();
    if (name === "keyboard") await page.keyboard.press("Enter");
    else await ready(page).tap();
    await expect(lesson(page)).toBeHidden();
    await expect(prompt).toHaveText(mine);
    await expect(page.getByTestId("first-move")).toHaveText(start);
    await expect(page.getByTestId("first-move")).toBeFocused();
  });

test("'Show me' does every step for the child, and Escape closes the lesson", async ({ page }) => {
  await onQuestion(page, 5, false, "order-numbers");
  await openLesson(page);
  const showMe = lesson(page).getByTestId("act-show-me");
  let shown = 0;
  while (!(await ready(page).isVisible())) {
    const step = await lesson(page).getByTestId("tutor-step").innerText();
    if (await showMe.isVisible()) {
      shown++;
      await showMe.tap();
      // The step is done and explained, or the lesson went on to the reason by itself.
      const says = lesson(page).getByTestId("tutor-says");
      await expect
        .poll(
          async () =>
            (await says.getAttribute("data-state")) === "say" ||
            (await lesson(page).getByTestId("tutor-step").innerText()) !== step,
        )
        .toBe(true);
    } else {
      await touch.next(page);
      await expect(lesson(page).getByTestId("tutor-step")).not.toHaveText(step);
    }
    expect(shown).toBeLessThan(6);
  }
  expect(shown).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(lesson(page)).toBeHidden();
  await expect(page.getByTestId("first-move")).toHaveCount(0); // the lesson was left, not finished
});
