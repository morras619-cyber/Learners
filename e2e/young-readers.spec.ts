/**
 * Stage 35: Grades 1-3 English Home Language in the browser. A Grade 1 child practises
 * phonics: picture questions (the picture-words hidden, so the child listens to the sounds)
 * and "make the word" with letter tiles, right and not yet. Each passes the accessibility
 * checks and has big touch targets.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail, finishHelp } from "./helpers";

test.beforeEach(({ page }) => freshVisitor(page));

async function accessible(page: Page, name: string) {
  await page.waitForFunction(() => !!document.querySelector("head title")?.textContent);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude("[hidden]")
    .analyze();
  const problems = results.violations.map(
    (v) => `${name}: ${v.id} - ${v.help} - ${v.nodes.map((n) => n.target).join(", ")}`,
  );
  expect(problems, problems.join("\n")).toEqual([]);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main button")]
      .filter((el) => (el as HTMLElement).offsetParent !== null)
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.height < 48 || r.width < 48;
      })
      .map((el) => (el.textContent ?? "").trim().slice(0, 30)),
  );
  expect(small, `${name}: small touch targets`).toEqual([]);
}

async function gradeOneChild(page: Page) {
  await signUpConfirmedParent(page, uniqueEmail("young"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Lwazi");
  await page.getByLabel("Grade", { exact: true }).selectOption("1");
  await page.getByRole("radio", { name: "English", exact: true }).check();
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("3918");
  await page.getByLabel("Type the PIN again").fill("3918");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Lwazi/ }).click();
  for (const d of "3918") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
}

async function startPhonics(page: Page) {
  await page.goto("/kids/subjects/ENGHL");
  await page
    .getByRole("link", { name: /phonics/i })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/kids\/topics\//);
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page).toHaveURL(/\/kids\/practice\//);
  await expect(
    page.getByText("Prototype - content not yet teacher-reviewed").filter({ visible: true }),
  ).toBeVisible();
}

/** Tap any answer to move on (right or not). */
async function anyAnswer(page: Page, format: string) {
  if (format === "build_word") {
    await page.getByTestId("tiles").getByRole("button").first().click();
  } else if (format === "order") {
    const choices = page.getByTestId("choices").getByRole("button");
    while (await choices.count()) await choices.first().click();
  } else {
    await page.getByTestId("choices").getByRole("button").first().click();
    if (format !== "choose_all") return;
  }
  await page.getByRole("button", { name: "Check answer" }).click();
}

type Shown = "picture" | "build_word";

/** Answer questions until one of the wanted kind is on screen. */
async function practiseUntil(page: Page, want: Shown) {
  for (let n = 0; n < 60; n++) {
    const card = page.locator("[data-format]");
    const finish = page.getByRole("button", { name: "Practise again" });
    await expect(card.or(finish).first()).toBeVisible();
    if (await finish.isVisible()) {
      await startPhonics(page);
      continue;
    }
    const format = (await card.getAttribute("data-format"))!;
    if (want === "build_word" && format === "build_word") return;
    if (want === "picture" && format === "choose_one") {
      const emoji = page.getByTestId("choices").locator("[aria-hidden]");
      if ((await emoji.count()) > 0) return;
    }
    await anyAnswer(page, format);
    await finishHelp(page);
    await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
    await expect(page.locator("[data-result]")).toHaveCount(0);
  }
  throw new Error(`no ${want} question came up`);
}

/** The tiles that make the word, in order (tiles can be letter groups such as sh or ee). */
function tilesFor(tiles: string[], word: string): number[] | null {
  if (word === "") return [];
  for (let i = 0; i < tiles.length; i++) {
    if (!word.startsWith(tiles[i])) continue;
    const rest = tilesFor(
      tiles.map((t, j) => (j === i ? "\u0000" : t)),
      word.slice(tiles[i].length),
    );
    if (rest) return [i, ...rest];
  }
  return null;
}

test("a Grade 1 child answers picture and letter-tile questions", async ({ page }) => {
  test.setTimeout(240_000);
  await gradeOneChild(page);
  await startPhonics(page);

  // A picture question: big pictures; screen readers hear the word, even when it is hidden.
  await practiseUntil(page, "picture");
  await expect(page).toHaveTitle(/\S/);
  await accessible(page, "picture choice");
  const first = page.getByTestId("choices").getByRole("button").first();
  await expect(first).toHaveAccessibleName(/\p{L}/u);
  // The emoji is hidden from screen readers; the word is read out (shown or not).
  await expect(first.locator("[aria-hidden]")).toHaveCount(1);
  await first.click();
  await finishHelp(page);
  await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
  await expect(page.locator("[data-result]")).toHaveCount(0);

  // Make the word: the picture is shown; tap the tiles in order.
  await practiseUntil(page, "build_word");
  await expect(page).toHaveTitle(/\S/);
  await expect(page.getByTestId("picture")).toBeVisible();
  await accessible(page, "make the word");
  const word = (await page.getByTestId("picture").locator(".sr-only").textContent())!.trim();
  const tileButtons = page.getByTestId("tiles").getByRole("button");
  const n = await tileButtons.count();
  const tiles: string[] = [];
  for (let i = 0; i < n - 1; i++) tiles.push((await tileButtons.nth(i).textContent())!.trim());
  const path = tilesFor(tiles, word);
  expect(path, `tiles ${tiles.join(",")} make ${word}`).not.toBeNull();
  // A tile tapped by mistake can be taken back.
  await tileButtons.nth(path![0]).click();
  await expect(tileButtons.nth(path![0])).toBeDisabled();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByTestId("built")).toHaveText("?");
  for (const i of path!) await tileButtons.nth(i).click();
  await expect(page.getByTestId("built")).toHaveText(word);
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.locator("[data-result]")).toHaveAttribute("data-result", "right");
  await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
  await expect(page.locator("[data-result]")).toHaveCount(0);

  // Not yet: one tile is never a whole word, and the right answer is shown.
  await practiseUntil(page, "build_word");
  const right = (await page.getByTestId("picture").locator(".sr-only").textContent())!.trim();
  await page.getByTestId("tiles").getByRole("button").first().click();
  await page.getByRole("button", { name: "Check answer" }).click();
  // Stage 49a: help first; "Show me the answer" ends it with the right answer.
  await finishHelp(page);
  await expect(page.locator("[data-result]")).toHaveAttribute("data-result", "wrong");
  await expect(page.getByTestId("right-answer")).toContainText(right);
  // No "Read to me" until real recordings exist.
  await expect(page.getByRole("button", { name: "Read to me" })).toHaveCount(0);
});
