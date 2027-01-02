/**
 * Stage 25a: hand-written tap questions in the browser. A Grade 6 child practises Natural
 * Sciences topics and meets every tap format, answering by tapping only (no dragging, no
 * phone keyboard), plus one spelled word in English. Each format passes the accessibility
 * checks and has big touch targets. Stage 28a: a reading question shows its passage.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail, finishHelp } from "./helpers";

test.beforeEach(({ page }) => freshVisitor(page));

async function accessible(page: Page, name: string) {
  // Next.js swaps the page title while moving between screens; check the settled page
  // (as e2e/a11y.ts does).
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
      .filter((el) => el.getBoundingClientRect().height < 48)
      .map((el) => (el.textContent ?? "").trim().slice(0, 30)),
  );
  expect(small, `${name}: small touch targets`).toEqual([]);
}

async function gradeSixChild(page: Page) {
  await signUpConfirmedParent(page, uniqueEmail("tap"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Naledi");
  await page.getByLabel("Grade", { exact: true }).selectOption("6");
  await page.getByRole("radio", { name: "English", exact: true }).check();
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("4826");
  await page.getByLabel("Type the PIN again").fill("4826");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Naledi/ }).click();
  for (const d of "4826") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
}

async function startTopic(page: Page, subject: string, topic: RegExp) {
  await page.goto(`/kids/subjects/${subject}`);
  await page.getByRole("link", { name: topic }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/kids\/topics\//);
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page).toHaveURL(/\/kids\/practice\//);
  await expect(
    page
      .getByText("Prototype - content not yet teacher-reviewed")
      .filter({ visible: true })
      .first(),
  ).toBeVisible();
}

/** Answer whatever tap question is shown, by tapping (the answer may be right or wrong). */
async function answer(page: Page, format: string) {
  const choices = page.getByTestId("choices").getByRole("button");
  const check = page.getByRole("button", { name: "Check answer" });
  if (["choose_one", "best_explanation", "word_bank", "true_false"].includes(format)) {
    await choices.first().click();
    return;
  }
  if (format === "choose_all") {
    await expect(check).toBeDisabled(); // nothing picked yet
    await choices.first().click();
    await expect(choices.first()).toHaveAttribute("aria-pressed", "true");
  }
  if (format === "order") {
    while (await choices.count()) {
      await expect(check).toBeDisabled(); // not every item placed yet
      await choices.first().click();
    }
  }
  if (format === "match") {
    const columns = page.getByTestId("match").locator("> div");
    const n = await columns.nth(0).getByRole("button").count();
    for (let i = 0; i < n; i++) {
      await expect(check).toBeDisabled(); // not every pair made yet
      await columns.nth(0).getByRole("button").nth(i).click();
      await columns.nth(1).getByRole("button").nth(i).click();
    }
  }
  await check.click();
}

test("a Grade 6 child meets every tap format and finishes each session", async ({ page }) => {
  test.setTimeout(300_000);
  await gradeSixChild(page);
  const ALL = [
    "best_explanation",
    "choose_all",
    "choose_one",
    "match",
    "order",
    "true_false",
    "word_bank",
  ];
  const seen = new Set<string>();
  // A session picks up to 10 of a topic's questions at random, so keep going until every
  // format has come up. Since the depth top-up only these two Term 1 topics hold all seven
  // formats ("order" is rare: 3 of 40 and 2 of 48), so alternate them, at most 12 sessions.
  const topics = [/photosynthesis/i, /ecosystems and food webs/i];
  for (let n = 0; n < 12 && seen.size < ALL.length; n++) {
    await startTopic(page, "NST", topics[n % topics.length]);
    for (;;) {
      const card = page.locator("[data-format]");
      const finish = page.getByRole("button", { name: "Practise again" });
      await expect(card.or(finish).first()).toBeVisible();
      if (await finish.isVisible()) break;
      const format = (await card.getAttribute("data-format"))!;
      if (!seen.has(format)) await accessible(page, format);
      seen.add(format);
      // The hint opens before answering.
      await page.getByRole("button", { name: "Hint" }).click();
      await expect(page.getByTestId("hint")).toBeVisible();
      await answer(page, format);
      await finishHelp(page);
      await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
      // Wait for the next question (or the finish card) to replace this one.
      await expect(page.locator("[data-result]")).toHaveCount(0);
    }
  }
  expect([...seen].sort()).toEqual(ALL);
});

test("a hint that was opened is still remembered after a refresh and after another round", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await gradeSixChild(page);
  // What each answer says about its hint, as the page sends it.
  const sent: string[] = [];
  page.on("request", (r) => {
    const said = r.method() === "POST" && r.postData()?.match(/"hintShown":(true|false)/);
    if (said) sent.push(said[1]);
  });
  const answerThis = async () => {
    const card = page.locator("[data-format]").filter({ visible: true });
    const n = sent.length;
    await answer(page, (await card.getAttribute("data-format"))!);
    await expect.poll(() => sent.length).toBeGreaterThan(n);
    return sent[n];
  };
  await startTopic(page, "NST", /photosynthesis/i);
  const first = page.url();
  await page.getByRole("button", { name: "Hint" }).click();
  await expect(page.getByTestId("hint")).toBeVisible();
  await startTopic(page, "NST", /ecosystems and food webs/i);
  expect(await answerThis()).toBe("false"); // no hint in this round
  await page.goto(first);
  await page.reload();
  await expect(page.getByTestId("hint")).toHaveCount(0);
  expect(await answerThis()).toBe("true"); // opened before the other round
  // The next question starts afresh.
  await finishHelp(page);
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("[data-result]")).toHaveCount(0);
  await page.reload();
  expect(await answerThis()).toBe("false");
});

/** Answer questions (by tapping) until one of this format is shown (Stage 28a: topics are bigger). */
async function practiseUntil(page: Page, format: string, restart: () => Promise<void>) {
  // Since the depth top-up a topic can hold a single question of a format (1 spell question
  // among 40, 10 per session), so allow about 20 sessions before giving up.
  for (let n = 0; n < 200; n++) {
    const card = page.locator("[data-format]");
    const finish = page.getByRole("button", { name: "Practise again" });
    await expect(card.or(finish).first()).toBeVisible();
    if (await finish.isVisible()) {
      await restart();
      continue;
    }
    const shown = (await card.getAttribute("data-format"))!;
    if (shown === format) return;
    await answer(page, shown);
    await finishHelp(page);
    await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
    await expect(page.locator("[data-result]")).toHaveCount(0);
  }
  throw new Error(`no ${format} question came up`);
}

test("spelling: one word on the letter keyboard, right and not yet", async ({ page }) => {
  // The topic has more questions than a session asks, so it may take a few sessions.
  test.setTimeout(600_000);
  await gradeSixChild(page);
  const letters = page.getByTestId("letters");
  const type = async (word: string) => {
    for (const c of word) await letters.getByRole("button", { name: c, exact: true }).click();
  };

  const restart = () => startTopic(page, "ENGHL", /language structures/i);
  await restart();
  await practiseUntil(page, "spell", restart);
  await expect(page.locator('[data-format="spell"]')).toBeVisible();
  // The page may still be swapping in the new question: wait for its title.
  await expect(page).toHaveTitle(/\S/);
  await accessible(page, "spell");
  await type("happyness");
  await expect(page.getByTestId("spelled")).toHaveText("happyness");
  await page.getByRole("button", { name: "Check answer" }).click();
  // Stage 49a: help first; "Show me the answer" ends it with the right answer.
  await finishHelp(page);
  await expect(page.locator("[data-result]")).toHaveAttribute("data-result", "wrong");
  await expect(page.getByTestId("right-answer")).toContainText("happiness");
  await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
  await expect(page.locator("[data-result]")).toHaveCount(0);
  await practiseUntil(page, "spell", restart);
  await type("happinesx");
  await page.getByRole("button", { name: "Delete" }).click();
  await type("s");
  await expect(page.getByTestId("spelled")).toHaveText("happiness");
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.locator("[data-result]")).toHaveAttribute("data-result", "right");
});

test("reading: the passage is shown above the question, and stays after answering", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await gradeSixChild(page);
  await startTopic(page, "ENGHL", /reading and viewing/i);
  const passage = page.getByTestId("passage");
  await expect(passage).toBeVisible();
  await expect(passage.getByRole("heading")).not.toBeEmpty();
  await accessible(page, "reading passage");
  const format = (await page.locator("[data-format]").getAttribute("data-format"))!;
  await answer(page, format);
  await finishHelp(page);
  await expect(passage).toBeVisible();
});
