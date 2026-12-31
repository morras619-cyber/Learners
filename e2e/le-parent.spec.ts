/**
 * LE1–LE9 checks on the server with the new screens on (port 3102): the parent's calendar forms
 * USED in Afrikaans (LE5.24), a concept record opened (LE8.39), and every main screen at many
 * sizes and on a slowed-down browser (LE9.26). A test browser is not a phone: real devices are
 * still to be tried (#35). Made-up family only.
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { bigTargets } from "./a11y";
import { freshVisitor, logIn, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.use({ baseURL: "http://localhost:3102", actionTimeout: 20_000 });
test.beforeEach(({ page }) => freshVisitor(page));

const seen = (page: Page, label: string) =>
  page.getByLabel(label, { exact: true }).filter({ visible: true });
const inDays = (n: number) => {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" });
  return today.format(new Date(Date.now() + n * 86_400_000));
};

async function familyWith(page: Page, tag: string, grade = 6, afrikaans = false) {
  const email = uniqueEmail(tag);
  await signUpConfirmedParent(page, email);
  await page.getByRole("link", { name: "Add a child" }).click();
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption(String(grade));
  if (afrikaans) await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
  await page.getByRole("radio", { name: /^English Home Language/ }).check();
  // Grade 7 does two of the four art forms, and the parent must say which.
  if (grade === 7)
    for (const art of ["Drama", "Music"])
      await page.getByRole("checkbox", { name: art, exact: true }).check();
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/, { timeout: 20_000 });
  return email;
}

test("a parent adds, corrects and removes a test in Afrikaans (LE5.24)", async ({ page }) => {
  test.setTimeout(120_000);
  await familyWith(page, "le-af-forms");
  await page.getByRole("button", { name: "Afrikaans", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "U gesin" })).toBeVisible();
  await page.goto("/account/calendar");
  await page.getByRole("link", { name: "Voeg by vir Lindi" }).click();

  // A mistake is explained in Afrikaans, and what was typed stays.
  await seen(page, "Wat is dit?").selectOption("project");
  await seen(page, "Handig in op").fill(inDays(5));
  await page.getByRole("button", { name: "Voeg by die kalender" }).click();
  await expect(page.getByText(/Gee dit asseblief 'n kort naam/)).toBeVisible();
  await expect(seen(page, "Handig in op")).toHaveValue(inDays(5));
  await seen(page, "Kort naam").fill("Projek A");
  await page.getByRole("button", { name: "Voeg by die kalender" }).click();
  await expect(page.getByText("By die kalender gevoeg.")).toBeVisible();

  await page
    .getByRole("link", { name: /Projek A/ })
    .first()
    .click();
  await expect(page.getByRole("heading", { name: "Verander 'n inskrywing" })).toBeVisible();
  await seen(page, "Kort naam").fill("Projek B");
  await page.getByRole("button", { name: "Stoor veranderinge" }).click();
  await expect(page.getByText("Veranderinge gestoor.")).toBeVisible();

  await page
    .getByRole("link", { name: /Projek B/ })
    .first()
    .click();
  await page.getByRole("button", { name: "Vee hierdie inskrywing uit" }).click();
  await expect(page.getByText("Inskrywing uitgevee.")).toBeVisible();
  await expect(page.getByText("Projek B").filter({ visible: true })).toHaveCount(0);
});

test("a parent opens the record of one skill (LE8.39)", async ({ page }) => {
  test.setTimeout(120_000);
  const email = await familyWith(page, "le-record");
  execFileSync("npx", ["tsx", "e2e/seed-history.ts", email, "Lindi"], { stdio: "inherit" });
  // The family page: one tap target for each child, to the child's own page.
  await page.getByTestId("child-card").getByRole("link").first().click();
  await page.locator('a[href$="/progress"]').first().click();
  await page.getByRole("link", { name: "Topics, answers and lessons" }).click();
  const skill = page.locator("li[data-item]").filter({ hasText: "Equivalent fractions" });
  const record = skill.getByText(/Alone/).first();
  await expect(record).toBeHidden();
  await skill.locator("summary").click();
  await expect(record).toBeVisible();
  await expect(skill).toContainText(/\d+ of \d+ right/);
});

async function childHome(page: Page) {
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Lindi/ }).click();
  for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home/);
}

// LE9.19, LE1.08: the same first day in every grade, some of them in Afrikaans.
for (const grade of [1, 2, 3, 4, 5, 6, 7])
  test(`a Grade ${grade} child's first day: home, a subject, a topic, home again (LE9.19)`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await familyWith(page, `le-grade${grade}`, grade, grade % 2 === 0);
    await childHome(page);
    // LE2.16: the one invitation is on the first screen of a phone, before the six places.
    const board = (await page.locator("[data-board]").boundingBox())!;
    expect(board.y + board.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    await expect(page.locator("[data-board-choices] :is(a, button)")).toHaveCount(2);

    await page.locator("#destinations").click();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: /Mathematics|Wiskunde/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/kids\/subjects\//);
    const topic = page.locator('a[href^="/kids/topics/"]').filter({ visible: true }).first();
    await page.goto((await topic.getAttribute("href"))!);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    await expect(page.getByText(/something went wrong|iets het verkeerd/i)).toHaveCount(0);
    await page.goto("/kids/home");
    await expect(page.locator("[data-board]")).toBeVisible();
  });

test("the main screens fit every size and open on a slow phone (LE9.26)", async ({ page }) => {
  test.setTimeout(300_000);
  const email = await familyWith(page, "le-sizes");
  await childHome(page);
  const fits = async (path: string, name: string) => {
    expect((await page.goto(path))!.status(), path).toBe(200);
    await expect(page.getByText(/^(Loading|Laai tans)/).filter({ visible: true })).toHaveCount(0);
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(over, `${name} ${path}: wider than the screen`).toBeLessThanOrEqual(0);
  };
  const SIZES = [
    ["small phone", 320, 568],
    ["phone", 360, 740],
    ["phone on its side", 740, 360],
    ["tablet", 820, 1180],
    ["computer", 1366, 768],
  ] as const;
  const CHILD = ["home", "calendar", "exams", "homework", "progress"];
  for (const [name, width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    for (const p of CHILD) {
      await fits(`/kids/${p}`, name);
      // #32: and everything a child taps is big enough, also on the smallest phone.
      await expect(page.locator("main :is(a, button)").filter({ visible: true })).not.toHaveCount(
        0,
      );
      await page.waitForLoadState("networkidle");
      await bigTargets(page, `${name} ${p}`);
    }
  }

  // A cheap phone on slow data: four times slower, about 400 kbit/s. No time limit is claimed
  // (question 395): the screen must come and must work.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 400,
    downloadThroughput: 50_000,
    uploadThroughput: 25_000,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/kids/home", { timeout: 90_000 });
  await page
    .getByRole("region", { name: "Home" })
    .getByRole("link", { name: "My Calendar", exact: true })
    .click({ timeout: 60_000 });
  await expect(page).toHaveURL(/\/kids\/calendar/, { timeout: 60_000 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await cdp.detach();

  await page.context().clearCookies();
  await logIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
  const child = await page.getByTestId("child-card").getByRole("link").first().getAttribute("href");
  const progress = `${child}/progress`;
  for (const [name, width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    for (const p of ["/account", child!, progress, `${progress}/details`, "/account/calendar"])
      await fits(p, name);
  }
});
