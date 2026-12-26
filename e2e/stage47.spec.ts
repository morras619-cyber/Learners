/**
 * Stage 47: ready for the test, on two phones.
 * - The parent adds a Grade 5 Maths test 8 days ahead and links the child's own phone.
 * - The account page shows the test under "Coming tests"; the Ready page shows every topic,
 *   "Help tonight" with questions to ask at supper, and no child is judged from nothing.
 * - Notifications: the parent's choices save; the child's phone reminder is switched on.
 * - On the child's phone: "Quick check: where are we?" from the calendar. No clock, no score:
 *   just "Thanks! Your plan is ready."
 * Screenshots go to the test's output folder (copied into docs/screenshots by hand).
 */
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { bigTargets, check } from "./a11y";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.use({ actionTimeout: 15_000 });

const shot = (page: Page, info: TestInfo, name: string) =>
  page.screenshot({ path: info.outputPath(`stage47-${name}.png`), fullPage: true });

const field = (page: Page, label: string) =>
  page.getByLabel(label, { exact: true }).filter({ visible: true });

/** A South African date N days from today, "YYYY-MM-DD". */
function day(n: number) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(
    new Date(),
  );
  return new Date(Date.parse(`${today}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

test("ready for the test: the parent's card and the child's quick check", async ({
  page: parent,
  browser,
}, info) => {
  test.setTimeout(300_000);
  await freshVisitor(parent);
  await signUpConfirmedParent(parent, uniqueEmail("s47"));

  // A Grade 5 child.
  await parent.goto("/account/children/new");
  await parent.getByLabel("Nickname", { exact: true }).fill("Sipho");
  await parent.getByLabel("Grade", { exact: true }).selectOption("5");
  await parent.locator("label", { hasText: "Zebra" }).click();
  await parent.getByLabel("PIN (4 numbers)").fill("2468");
  await parent.getByLabel("Type the PIN again").fill("2468");
  await parent.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await parent.locator('input[name="homeLanguage"][value="en"]').check();
  await parent.getByRole("button", { name: "Add child" }).click();
  await expect(parent).toHaveURL(/notice=child_added/);

  // A Maths test in 8 days, on Term 1.
  await parent.goto("/account/calendar");
  await parent.getByRole("link", { name: "Add for Sipho" }).click();
  await field(parent, "Short name").fill("Maths test");
  await field(parent, "Date").fill(day(8));
  await field(parent, "Subject").selectOption({ label: "Mathematics" });
  await parent.getByText("Term 1", { exact: true }).click();
  const boxes = parent.getByRole("checkbox").filter({ visible: true });
  for (let i = 0; i < Math.min(3, await boxes.count()); i++) await boxes.nth(i).check();
  await parent.getByRole("button", { name: "Add to the calendar" }).click();
  await expect(parent.getByText("Added to the calendar.")).toBeVisible();

  // The account page: "Coming tests" with the card.
  await parent.goto("/account");
  await expect(parent.getByRole("heading", { name: "Coming tests" })).toBeVisible();
  await check(parent, "account with coming tests");
  await shot(parent, info, "1-parent-coming-tests");

  // The Ready page: every topic, and Help tonight.
  await parent.getByRole("link", { name: "See every topic and how to help tonight" }).click();
  await expect(parent.getByRole("heading", { name: "Ready for the test?" })).toBeVisible();
  await expect(parent.getByRole("heading", { name: "What the words mean" })).toBeVisible();
  await expect(parent.getByText("Not started").first()).toBeVisible();
  await expect(parent.getByRole("heading", { name: "Ask at supper" })).toBeVisible();
  await check(parent, "ready page");
  await bigTargets(parent, "ready page");
  await shot(parent, info, "2-parent-ready-help-tonight");

  // Link the child's own phone.
  await parent.goto("/account");
  await parent.getByRole("link", { name: "Link a child's phone" }).click();
  await parent.getByRole("checkbox", { name: "Sipho" }).check();
  await parent.getByRole("button", { name: "Show the code" }).click();
  const code = (await parent.getByTestId("link-code").innerText()).trim();
  const kidContext = await browser.newContext({ ...info.project.use });
  const kid = await kidContext.newPage();
  await kid.goto("/kids/link");
  await kid.getByLabel(/Code/).fill(code);
  await kid.getByRole("button", { name: "Link this phone" }).click();

  // Notifications: the parent's choices, and the reminder on Sipho's phone.
  await parent.goto("/account");
  await parent.getByRole("link", { name: "Notifications on your phone" }).click();
  await expect(parent.getByRole("heading", { name: "Notifications", exact: true })).toBeVisible();
  await expect(
    parent
      .getByRole("button", { name: "Get notifications on this phone" })
      .or(parent.getByText("Notifications are not set up on this server yet."))
      .or(parent.getByText("This browser cannot get notifications.")),
  ).toBeVisible();
  await parent.getByRole("checkbox", { name: /Help tonight/ }).uncheck();
  await parent.getByLabel(/Time for reminders/).fill("18:00");
  await parent.getByRole("button", { name: "Save", exact: true }).click();
  await expect(parent.getByText("Saved.")).toBeVisible();
  await expect(parent.getByRole("checkbox", { name: /Help tonight/ })).not.toBeChecked();
  await expect(parent.getByLabel(/Time for reminders/)).toHaveValue("18:00");

  await parent.getByRole("checkbox", { name: "Daily reminder on study days" }).check();
  await parent.getByRole("button", { name: "Save for this phone" }).click();
  await expect(parent.getByText("Saved.")).toBeVisible();
  await expect(
    parent.getByRole("checkbox", { name: "Daily reminder on study days" }),
  ).toBeChecked();
  await check(parent, "notification settings");
  await shot(parent, info, "3-parent-notifications");

  // The child: log in, open the calendar, start the quick check.
  await kid.getByRole("link", { name: /Sipho/ }).click();
  for (const d of "2468") await kid.getByRole("button", { name: d, exact: true }).click();
  await expect(kid).toHaveURL(/\/kids\/home$/);
  await kid.goto("/kids/calendar");
  const start = kid
    .getByRole("button", { name: "Quick check: where are we?" })
    .filter({ visible: true })
    .first();
  await bigTargets(kid, "calendar with quick check");
  await shot(kid, info, "4-child-calendar-check");
  await start.click();
  await expect(kid).toHaveURL(/\/kids\/test\//);
  await expect(
    kid.getByText("A few questions to see where to start. It's not a test, just a look."),
  ).toBeVisible();
  await expect(kid.getByText(/minutes? left/i)).toHaveCount(0);

  // Answer every question (any answer: there is no score).
  const done = kid
    .getByRole("heading", { name: "Thanks! Your plan is ready." })
    .filter({ visible: true });
  for (let i = 1; i <= 12; i++) {
    const status = kid.getByText(new RegExp(`^Question ${i} of \\d+$`)).filter({ visible: true });
    await expect(status.or(done).first()).toBeVisible();
    if (await done.isVisible()) break;
    if (i === 1) await shot(kid, info, "5-child-check-question");
    const pad = kid.getByTestId("number-pad").filter({ visible: true });
    const next = kid.getByRole("button", { name: /^(Next|Finish)$/ }).filter({ visible: true });
    if (await pad.isVisible()) {
      await pad.getByRole("button", { name: "1", exact: true }).click();
      await next.click();
    } else {
      const choices = kid.getByTestId("choices").filter({ visible: true }).getByRole("button");
      await choices.first().click();
      const answer = kid.getByRole("button", { name: "Check answer" }).filter({ visible: true });
      if (await answer.isVisible()) await answer.click();
      if (await next.isVisible()) await next.click();
    }
  }
  await expect(done).toBeVisible();
  await expect(kid.getByText("Your study plan now knows what to practise first.")).toBeVisible();
  await expect(kid.getByRole("heading", { name: /^\d+ out of \d+$/ })).toHaveCount(0);
  await check(kid, "check done");
  await bigTargets(kid, "check done");
  await shot(kid, info, "6-child-check-done");

  // The parent sees it listed as a quick check.
  await parent.goto("/account");
  const childLink = parent.getByRole("link", { name: /Sipho/ }).first();
  const childId = (await childLink.getAttribute("href"))!.split("/").pop()!;
  await parent.goto(`/account/children/${childId}/tests`);
  await expect(parent.getByText(/Quick check: /).first()).toBeVisible();

  await kidContext.close();
});
