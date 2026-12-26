/**
 * Stage 48a: written answers for Grade 7, on two phones.
 * - The parent adds a Grade 7 Life Orientation test (Term 1) and links the child's own phone.
 * - On the child's phone: the practice test mixes tap questions with typed answers about made-up
 *   people (never about the child), and perhaps one answer on paper.
 * - The results show "A grown-up will check this one"; the parent ticks the marking guide's
 *   points, and the child's phone shows the new total.
 * Screenshots go to the test's output folder (copied into docs/screenshots by hand).
 */
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { bigTargets, check } from "./a11y";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.use({ actionTimeout: 15_000 });

const shot = (page: Page, info: TestInfo, name: string) =>
  page.screenshot({ path: info.outputPath(`stage48-${name}.png`), fullPage: true });

const field = (page: Page, label: string) =>
  page.getByLabel(label, { exact: true }).filter({ visible: true });

/** Answer a tap question by tapping (right or wrong), as in tap-questions.spec.ts. */
async function tap(page: Page, format: string) {
  const choices = page.getByTestId("choices").filter({ visible: true }).getByRole("button");
  if (["choose_one", "best_explanation", "word_bank", "true_false"].includes(format)) {
    await choices.first().click();
    return;
  }
  if (format === "choose_all") await choices.first().click();
  if (format === "order") while (await choices.count()) await choices.first().click();
  if (format === "match") {
    const columns = page.getByTestId("match").locator("> div");
    const n = await columns.nth(0).getByRole("button").count();
    for (let i = 0; i < n; i++) {
      await columns.nth(0).getByRole("button").nth(i).click();
      await columns.nth(1).getByRole("button").nth(i).click();
    }
  }
  await page.getByRole("button", { name: "Check answer" }).filter({ visible: true }).click();
}

/** A South African date N days from today, "YYYY-MM-DD". */
function day(n: number) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(
    new Date(),
  );
  return new Date(Date.parse(`${today}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

test("a Grade 7 child writes Life Orientation answers; the parent checks them", async ({
  page: parent,
  browser,
}, info) => {
  test.setTimeout(300_000);
  await freshVisitor(parent);
  await signUpConfirmedParent(parent, uniqueEmail("s48"));

  // A Grade 7 child.
  await parent.goto("/account/children/new");
  await parent.getByLabel("Nickname", { exact: true }).fill("Kabelo");
  await parent.getByLabel("Grade", { exact: true }).selectOption("7");
  await parent.locator("label", { hasText: "Zebra" }).click();
  await parent.getByLabel("PIN (4 numbers)").fill("1357");
  await parent.getByLabel("Type the PIN again").fill("1357");
  for (const art of ["Visual Arts", "Music"])
    await parent.getByRole("checkbox", { name: art, exact: true }).check();
  await parent.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await parent.locator('input[name="homeLanguage"][value="en"]').check();
  await parent.getByRole("button", { name: "Add child" }).click();
  await expect(parent).toHaveURL(/notice=child_added/);

  // A Life Orientation test on Term 1.
  await parent.goto("/account/calendar");
  const add = parent.getByRole("link", { name: "Add for Kabelo" });
  const childId = (await add.getAttribute("href"))!.split("/").pop()!;
  await add.click();
  await field(parent, "Short name").fill("LO test");
  await field(parent, "Date").fill(day(5));
  await field(parent, "Subject").selectOption({ label: "Life Orientation" });
  await parent.getByText("Term 1", { exact: true }).click();
  const boxes = parent.getByRole("checkbox").filter({ visible: true });
  for (let i = 0; i < (await boxes.count()); i++) await boxes.nth(i).check();
  await parent.getByRole("button", { name: "Add to the calendar" }).click();
  await expect(parent.getByText("Added to the calendar.")).toBeVisible();

  // The child's own phone, linked with a code.
  await parent.goto("/account");
  await parent.getByRole("link", { name: "Link a child's phone" }).click();
  await parent.getByRole("checkbox", { name: "Kabelo" }).check();
  await parent.getByRole("button", { name: "Show the code" }).click();
  const code = (await parent.getByTestId("link-code").innerText()).trim();

  const kidContext = await browser.newContext({ ...info.project.use });
  const kid = await kidContext.newPage();
  await kid.goto("/kids/link");
  await kid.getByLabel(/Code/).fill(code);
  await kid.getByRole("button", { name: "Link this phone" }).click();
  await kid.getByRole("link", { name: /Kabelo/ }).click();
  for (const d of "1357") await kid.getByRole("button", { name: d, exact: true }).click();
  await expect(kid).toHaveURL(/\/kids\/home$/);

  // The child starts the practice test.
  await kid.goto("/kids/calendar");
  await kid
    .getByRole("button", { name: "Try a practice test" })
    .filter({ visible: true })
    .first()
    .click();
  await expect(kid).toHaveURL(/\/kids\/test\//);
  const testUrl = kid.url();

  // Answer every question. Typed answers: a sentence; the first time, "@" is refused first.
  const done = kid.getByText("Test done!").filter({ visible: true });
  let typedSeen = 0;
  let paperSeen = 0;
  for (let i = 1; i <= 25; i++) {
    const status = kid.getByText(new RegExp(`^Question ${i} of \\d+$`)).filter({ visible: true });
    await expect(status.or(done).first()).toBeVisible();
    if (await done.isVisible()) break;
    await expect(kid.locator("[data-result]").filter({ visible: true })).toHaveCount(0);
    const box = kid.getByLabel(/^Write your answer here/).filter({ visible: true });
    const paper = kid.getByTestId("on-paper").filter({ visible: true });
    const pad = kid.getByTestId("number-pad").filter({ visible: true });
    const next = kid.getByRole("button", { name: /^(Next|Finish)$/ }).filter({ visible: true });
    if (await box.isVisible()) {
      typedSeen++;
      // The safety rule: a Life Orientation question never speaks to the child about themselves.
      const prompt = await kid.getByTestId("prompt").filter({ visible: true }).innerText();
      expect(prompt).not.toMatch(/\b(you|your|yourself|feel)\b/i);
      if (typedSeen === 1) {
        await expect(kid.getByText(/letters left$/)).toBeVisible();
        await check(kid, "written answer");
        await bigTargets(kid, "written answer");
        await box.fill("me@home");
        await next.click();
        await expect(
          kid.getByText("Leave out phone numbers and email addresses. They are private."),
        ).toBeVisible();
        await box.fill("He can say no firmly and walk away to find other friends.");
        await shot(kid, info, "1-child-writes");
      } else {
        await box.fill("Constitution");
      }
      await next.click();
    } else if (await paper.isVisible()) {
      paperSeen++;
      await check(kid, "on-paper card");
      await shot(kid, info, "2-child-on-paper");
      await kid.getByRole("button", { name: "I wrote it on paper" }).click();
    } else if (await pad.isVisible()) {
      await pad.getByRole("button", { name: "1", exact: true }).click();
      await next.click();
    } else {
      const format = (await kid.locator("[data-format]").getAttribute("data-format")) ?? "";
      if (format) await tap(kid, format);
      else
        await kid
          .getByTestId("choices")
          .filter({ visible: true })
          .getByRole("button")
          .first()
          .click();
    }
  }
  await expect(done).toBeVisible();
  expect(typedSeen + paperSeen).toBeGreaterThan(0);

  // The results: answers waiting for a grown-up, with a good answer.
  await expect(kid.getByText("A grown-up will check this one.").first()).toBeVisible();
  await expect(kid.getByText(/marks? (is|are) waiting for a grown-up to check\./)).toBeVisible();
  await expect(kid.getByText("A good answer:").first()).toBeVisible();
  const before = await kid.getByRole("heading", { name: /^\d+ out of \d+$/ }).innerText();
  await check(kid, "test result with waiting answers");
  await bigTargets(kid, "test result with waiting answers");
  await shot(kid, info, "3-child-results-waiting");

  // The parent's phone: answers to check, the marking guide, tick and save.
  await parent.goto(`/account/children/${childId}`);
  await parent
    .getByRole("link", { name: /Practice test results \(\d+ answers? to check\)/ })
    .click();
  await parent.getByRole("link", { name: /LO test/ }).click();
  await expect(parent.getByRole("heading", { name: "To check" })).toBeVisible();
  await expect(
    parent.getByText("Marking guide (draft, not yet checked by a teacher)").first(),
  ).toBeVisible();
  await check(parent, "parent checks written answers");
  await shot(parent, info, "4-parent-to-check");
  const form = parent
    .locator("form")
    .filter({ has: parent.getByRole("button", { name: "Save the marks" }) })
    .first();
  const points = form.getByRole("checkbox");
  for (let i = 0; i < (await points.count()); i++) await points.nth(i).check();
  await form.getByRole("button", { name: "Save the marks" }).click();
  await expect(parent.getByText("Marks saved.")).toBeVisible();
  await shot(parent, info, "5-parent-saved");

  // The child's phone shows the new total and who checked it.
  await kid.goto(testUrl);
  await expect(kid.getByText(/Checked by a grown-up/).first()).toBeVisible();
  const after = await kid.getByRole("heading", { name: /^\d+ out of \d+$/ }).innerText();
  expect(after).not.toBe(before);
  await shot(kid, info, "6-child-sees-total");
  await kidContext.close();
});
