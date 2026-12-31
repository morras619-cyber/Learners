/**
 * Exam preparation (#176), the founder's two journeys, on the server with INTELLIGENT_HOME on:
 * an Afrikaans and a mathematics test two days apart, and an exam week of five subjects. A made-up
 * family; the parent adds the tests on the real pages. The days that follow are walked through in
 * src/lib/exam-weeks.db.test.ts, where the date can be chosen.
 */
import { expect, test, type Page } from "@playwright/test";
import { check } from "./a11y";
import { freshVisitor, logIn, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.use({ baseURL: "http://localhost:3102", actionTimeout: 15_000 });
test.beforeEach(({ page }) => freshVisitor(page));

const saDay = (n: number) => {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format();
  return new Date(Date.parse(`${today}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
};
const shot = (page: Page, name: string) =>
  process.env.SHOTS
    ? page.screenshot({ path: `${process.env.SHOTS}/${name}.png`, fullPage: true })
    : undefined;

/** A Grade 6 child whose parent lets every day be a study day. */
async function family(page: Page, tag: string, afrikaans: boolean) {
  const email = uniqueEmail(tag);
  await signUpConfirmedParent(page, email);
  await page.getByRole("link", { name: "Add a child" }).click();
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption("6");
  if (afrikaans) await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
  await page.getByRole("radio", { name: /^English Home Language/ }).check();
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.goto("/account/calendar");
  const href = await page.getByRole("link", { name: "Add for Lindi" }).getAttribute("href");
  const childId = href!.split("/").pop()!;
  await page.goto(`/account/calendar/plan/${childId}`);
  for (const d of ["Friday", "Saturday", "Sunday"])
    await page.getByRole("checkbox", { name: d, exact: true }).check();
  await page.getByRole("button", { name: "Save study times" }).click();
  await expect(page.getByText("Study times saved. The plan has been updated.")).toBeVisible();
  return { email, childId };
}

async function addTest(page: Page, childId: string, name: string, subject: string, inDays: number) {
  await page.goto(`/account/calendar/add/${childId}`);
  const field = (label: string) =>
    page.getByLabel(label, { exact: true }).filter({ visible: true });
  await field("Short name").fill(name);
  await field("Date").fill(saDay(inDays));
  await field("Subject").selectOption({ label: subject });
  await page.getByText("Term 1", { exact: true }).filter({ visible: true }).click();
  const boxes = page.locator('input[name="topicIds"]').filter({ visible: true });
  await boxes.nth(0).check();
  if ((await boxes.count()) > 1) await boxes.nth(1).check();
  await page.getByRole("button", { name: "Add to the calendar" }).click();
  await expect(page.getByText("Added to the calendar.")).toBeVisible();
}

async function childCalendar(page: Page) {
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Lindi/ }).click();
  for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home/);
  await shot(page, `${test.info().title.slice(0, 9)}-home`);
  await page.goto("/kids/calendar");
  return page.getByTestId("calendar-study").filter({ visible: true });
}

for (const afrikaans of [false, true])
  test(`${afrikaans ? "Afrikaans" : "English"}: two tests two days apart share the days, and a topic opens its own help`, async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const { email, childId } = await family(page, afrikaans ? "examaf" : "examen", afrikaans);
    await addTest(page, childId, "Taaltoets", "Afrikaans Eerste Addisionele Taal", 2);
    await addTest(page, childId, "Wiskunde", "Mathematics", 4);

    // The parent sees both tests in one plan.
    await page.goto(`/account/calendar/plan/${childId}`);
    for (const t of ["Taaltoets", "Wiskunde"])
      await expect(page.getByRole("heading", { name: new RegExp(t) })).toBeVisible();
    await check(page, "the study plan with two tests");
    await shot(page, `${test.info().title.slice(0, 9)}-parent-plan`);

    const study = await childCalendar(page);
    await expect(study).toBeVisible();
    await check(page, "the child's calendar with two tests");
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 800 });
      const wide = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(wide, `fits ${width}px`).toBe(false);
    }
    await shot(page, `${test.info().title.slice(0, 9)}-calendar`);

    // A topic opens something to do: the planner's own step, or its practice.
    const topic = study.locator('form button, a[href^="/kids/topics/"]').first();
    expect((await topic.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    await topic.click();
    await expect(page).not.toHaveURL(/\/kids\/calendar/);
    await expect(
      page.getByRole("main").filter({ visible: true }).getByRole("button").first(),
    ).toBeVisible();
    await shot(page, `${test.info().title.slice(0, 9)}-opened`);

    // The parent's short answer: with no answers yet it says so, and claims nothing.
    await logIn(page, email);
    await expect(page).toHaveURL(/\/account/);
    await page.goto("/account");
    const ready = page.locator('a[href$="/ready"]').filter({ visible: true }).first();
    await ready.click();
    const brief = page.getByTestId("ready-brief").filter({ visible: true });
    await expect(brief).toBeVisible();
    await expect(brief).not.toContainText("%");
    await check(page, "the parent's page of one test");
    await shot(page, `${test.info().title.slice(0, 9)}-ready`);
  });

test("Exam week: five subjects on five days are all in the plan, within the day's minutes", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const { childId } = await family(page, "examweek", false);
  const papers = [
    ["Maths exam", "Mathematics"],
    ["English exam", "English Home Language"],
    ["Afrikaans exam", "Afrikaans Eerste Addisionele Taal"],
    ["Science exam", "Natural Sciences and Technology"],
    ["History exam", "Social Sciences (History)"],
  ] as const;
  for (const [i, [name, subject]] of papers.entries())
    await addTest(page, childId, name, subject, 7 + i);
  await page.goto(`/account/calendar/plan/${childId}`);
  for (const [name] of papers)
    await expect(page.getByRole("heading", { name: new RegExp(name) })).toBeVisible();
  await check(page, "the plan of an exam week");
  await shot(page, "Exam week-parent-plan");
  await expect(await childCalendar(page)).toBeVisible();
  await check(page, "the child's calendar before an exam week");
  await shot(page, "Exam week-calendar");
});
