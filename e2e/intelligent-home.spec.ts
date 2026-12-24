/**
 * A-PLN-2 (#38): the intelligent homepage, on its own server with INTELLIGENT_HOME=true (port
 * 3102), beside the default server where the switch is off. Made-up family only.
 *
 * Switch on: one invitation on the wooden board with an equally clear "Something else", the six
 * approved LE2 destinations (unbuilt ones say so honestly), no XP line, no clubhouse tile, and
 * the invitation opens the topic's own page. Switch off: the home is exactly as before.
 */
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, logIn, signUpConfirmedParent, uniqueEmail } from "./helpers";

async function childAtHome(page: Page, tag: string, grade = "6", afrikaans = false) {
  const email = uniqueEmail(tag);
  await signUpConfirmedParent(page, email);
  await page.getByRole("link", { name: "Add a child" }).click();
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption(grade);
  if (afrikaans) await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/\/account\?notice=child_added/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Lindi/ }).click();
  await expect(page.getByRole("heading", { name: /^(Hi|Hallo) Lindi!$/ })).toBeVisible();
  for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home/);
  return email;
}

/** The Sketchbook home is the whole page: subjects open from the Learn & Practise note. */
async function openSubject(page: Page, name: RegExp) {
  // The first note (Learn & Practise / Leer en oefen) opens the subject list.
  await page.locator("#destinations").click();
  await page.getByRole("dialog").getByRole("link", { name }).first().click();
  await expect(page).toHaveURL(/\/kids\/subjects\//);
}

test.describe("switch on", () => {
  test.use({ baseURL: "http://localhost:3102" });
  test.beforeEach(({ page }) => freshVisitor(page));

  test("one invitation, an equal alternative and the six destinations", async ({ page }) => {
    await childAtHome(page, "ihome");
    const home = page.getByRole("region", { name: "Home" });
    for (const name of [
      "Learn & Practise",
      "Exam Centre",
      "Homework Helper",
      "Wraggies World",
      "My Calendar",
      "My Progress",
    ])
      await expect(
        home
          .getByRole("link", { name, exact: true })
          .or(home.getByRole("button", { name, exact: true }))
          .first(),
      ).toBeVisible();
    // Retired from this homepage (founder roadmap approval, 24 December 2026).
    await expect(page.getByText("My clubhouse")).toHaveCount(0);
    await expect(page.getByText("Your XP")).toHaveCount(0);

    // An unbuilt destination says so; it never pretends.
    await home.getByRole("button", { name: "Exam Centre" }).click();
    await expect(page.getByText("This part isn't ready yet.")).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();

    // Founder decision 5: one invitation, no second "Today's adventure" card.
    await expect(page.getByText("Today's adventure")).toHaveCount(0);

    // Founder, 24 December 2026: the Sketchbook is the whole home. Nothing of the old page
    // is left below it (subject grid, quick challenge, sound button).
    await expect(page.locator("#profile")).toHaveCount(0);
    await expect(page.getByText("Quick challenge")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Sound/ })).toHaveCount(0);
    // The full prototype notice is still on the page, at its foot.
    await expect(home.getByText("Prototype - content not yet teacher-reviewed")).toBeVisible();
  });

  test("Learn & Practise opens every subject for the grade, each a real link", async ({ page }) => {
    await childAtHome(page, "ihomesubj", "4");
    await page.getByRole("button", { name: "Learn & Practise", exact: true }).click();
    const sheet = page.getByRole("dialog", { name: "What would you like to learn?" });
    await expect(sheet).toBeVisible();
    for (const name of [/Mathematics/, /Natural Sciences/, /Life Skills/])
      await expect(sheet.getByRole("link", { name }).first()).toBeVisible();
    for (const a of await sheet.getByRole("link").all())
      expect(await a.getAttribute("href")).toMatch(/^\/kids\/subjects\/[A-Z0-9_]+$/);
    await sheet.getByRole("button", { name: "Close" }).click();
    await expect(sheet).toBeHidden();
    await openSubject(page, /Mathematics/);
  });

  test("a tapped note wiggles, then opens; with reduced motion it opens at once", async ({
    page,
  }) => {
    await childAtHome(page, "ihomemove");
    const calendar = page.locator("[data-board-calendar]");
    await calendar.click();
    await expect(calendar).toHaveAttribute("data-tapped", "");
    await expect(page).toHaveURL(/\/kids\/calendar/);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/kids/home");
    await page.locator("[data-board-calendar]").click();
    await expect(page).toHaveURL(/\/kids\/calendar/);
  });

  test("subject and topic pages use the same sticky notes, and fit a 320px phone", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await childAtHome(page, "ihomesketch", "4");
    await openSubject(page, /Mathematics/);
    // Topics are pinned sticky notes, real links, in the same grid as the home page.
    const topics = page.locator('main ul a[href^="/kids/topics/"]');
    // The page streams in: wait for the notes before counting.
    await expect(topics.first()).toBeVisible();
    expect(await topics.count()).toBeGreaterThan(3);
    await expect(page.getByRole("link", { name: /Back/ })).toBeVisible();
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 700 });
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(wide, `subject page ${width}px`).toBeLessThanOrEqual(width);
      const box = (await topics.first().boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(48);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await topics.first().click();
    await expect(page).toHaveURL(/\/kids\/topics\//);
    // The topic page: Back to the subject, the main action on the taped note.
    await expect(page.getByRole("link", { name: /Back/ })).toHaveAttribute(
      "href",
      /\/kids\/subjects\//,
    );
    await expect(page.getByRole("button", { name: /We're doing this in class/ })).toBeVisible();
    await page.setViewportSize({ width: 320, height: 568 });
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(wide, "topic page 320px").toBeLessThanOrEqual(320);
    for (const b of await page.locator("main button, main a").all()) {
      if (!(await b.isVisible())) continue;
      const r = (await b.boundingBox())!;
      expect(r.height, await b.innerText()).toBeGreaterThanOrEqual(44);
    }
  });

  test("practice is calm: the question on paper, still sticky-note answers that respond at once", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await childAtHome(page, "ihomecalm", "4");
    await openSubject(page, /Mathematics/);
    await page.getByRole("link", { name: "WHOLE NUMBERS: MULTIPLICATION" }).first().click();
    await page.getByRole("button", { name: "Start practice" }).click();
    await expect(page).toHaveURL(/\/kids\/practice\//);
    // The first question on a new topic opens with a worked example.
    const tutor = page.getByRole("dialog", { name: "Let's learn!" });
    await expect(tutor).toBeVisible();
    await tutor.getByRole("button", { name: "Close" }).click();
    await expect(tutor).toBeHidden();

    const prompt = page.getByTestId("prompt").filter({ visible: true });
    await expect(prompt).toBeVisible();
    // Close goes back to the topic.
    await expect(page.getByRole("link", { name: "Close" })).toHaveAttribute(
      "href",
      /\/kids\/topics\//,
    );
    const choices = page.getByTestId("choices").filter({ visible: true }).getByRole("button");
    await expect(choices.first()).toBeVisible();
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 700 });
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(wide, `practice ${width}px`).toBeLessThanOrEqual(width);
      for (const c of await choices.all()) {
        const box = (await c.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(48);
        // Nothing tilts or moves on its own around the question.
        const still = await c.evaluate((el) => {
          const cs = getComputedStyle(el);
          return { rotate: cs.rotate, transform: cs.transform, animation: cs.animationName };
        });
        expect(still.rotate === "none" || still.rotate === "0deg").toBe(true);
        expect(still.transform).toBe("none");
        expect(still.animation).toBe("none");
      }
    }
    // A tap answers at once: feedback (or help for another try) follows, with no delay.
    await choices.first().click();
    await expect(
      page
        .getByRole("status")
        .filter({ visible: true })
        .or(page.getByTestId("help-again").filter({ visible: true }))
        .first(),
    ).toBeVisible();

    // Play the round to its end: the score on a taped note, then what to do next.
    await page.setViewportSize({ width: 390, height: 844 });
    const another = page.getByRole("link", { name: "Choose another topic" });
    for (let step = 0; step < 80 && !(await another.isVisible()); step++) {
      const next = page.getByRole("button", { name: /^(Next|See my results)/ }).filter({
        visible: true,
      });
      const fresh = page.locator('[data-testid="choices"] button:not([data-tried]):visible');
      const box = page.getByLabel("Your answer").filter({ visible: true });
      const show = page.getByTestId("show-answer").filter({ visible: true });
      const tutorOpen = page.getByRole("dialog", { name: "Let's learn!" });
      if (await tutorOpen.isVisible())
        await tutorOpen.getByRole("button", { name: "Close" }).click();
      else if (await next.count()) await next.first().click();
      else if (await box.count()) {
        await box.fill("12");
        await page.getByRole("button", { name: "Check" }).filter({ visible: true }).click();
      } else if (await show.count()) await show.click();
      else if (await fresh.count()) await fresh.first().click();
      await page.waitForTimeout(250);
    }
    await expect(another).toBeVisible();
    await expect(page.getByRole("heading", { name: /^You got \d+ out of 10/ })).toBeVisible();
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(wide, "finish 390px").toBeLessThanOrEqual(390);
    // Ink buttons stay button-sized, never stretched into tall blocks.
    for (const b of [
      another,
      page
        .getByRole("button", { name: "Practise again" })
        .or(page.getByRole("link", { name: "Practise again" }))
        .filter({ visible: true }),
    ]) {
      const h = (await b.boundingBox())!.height;
      expect(h).toBeGreaterThanOrEqual(48);
      expect(h).toBeLessThan(100);
    }
  });

  test("a class topic becomes the one invitation, opens that topic, and has an equal alternative", async ({
    page,
  }) => {
    await childAtHome(page, "ihomeclass", "4");
    await openSubject(page, /Mathematics/);
    await page.getByRole("link", { name: "WHOLE NUMBERS: MULTIPLICATION" }).first().click();
    await expect(page).toHaveURL(/\/kids\/topics\//);
    const topicPath = new URL(page.url()).pathname;
    await page.getByRole("button", { name: /We're doing this in class/ }).click();
    await expect(page.getByText("In class now")).toBeVisible();
    await page.goto("/kids/home");
    const home = page.getByRole("region", { name: "Home" });
    const invite = home.locator(`[data-board-choices] a[href="${topicPath}"]`);
    await expect(invite).toHaveCount(1);
    await expect(home.getByText(/whole numbers: multiplication/i).first()).toBeVisible();
    await expect(page.getByText("Today's adventure")).toHaveCount(0);
    const other = home.getByRole("link", { name: "Something else: see all choices" });
    await other.click();
    await expect(page).toHaveURL(/#destinations$/);
    await expect(page.locator("#destinations")).toBeFocused();
    await invite.click();
    await expect(page).toHaveURL(new RegExp(`${topicPath}$`));
    await expect(
      page.getByRole("heading", { name: /whole numbers: multiplication/i }).first(),
    ).toBeVisible();
  });

  test("a parent who turned daily missions off gets the plain choice, which moves to the destinations (decision 5)", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const email = await childAtHome(page, "ihomeoptout", "4");
    await openSubject(page, /Mathematics/);
    await page.getByRole("link", { name: "WHOLE NUMBERS: MULTIPLICATION" }).first().click();
    await page.getByRole("button", { name: /We're doing this in class/ }).click();
    await page.goto("/kids/home");
    const home = page.getByRole("region", { name: "Home" });
    await expect(home.locator('a[href^="/kids/topics/"]')).toHaveCount(1);

    await logIn(page, email);
    await page.getByRole("link", { name: /Lindi/ }).first().click();
    await page.getByRole("button", { name: "Turn daily missions off" }).click();
    await expect(page.getByRole("button", { name: "Turn daily missions on" })).toBeVisible();

    // The child is still signed in on this device.
    await page.goto("/kids/home");
    await expect(home.locator('a[href^="/kids/topics/"]')).toHaveCount(0);
    await expect(home.getByRole("link", { name: "Something else: see all choices" })).toHaveCount(
      0,
    );
    await home.getByRole("link", { name: "Choose" }).click();
    await expect(page).toHaveURL(/#destinations$/);
    await expect(page.locator("#destinations")).toBeFocused();
    await expect(page.getByText("Today's adventure")).toHaveCount(0);
  });

  for (const afrikaans of [false, true])
    test(`board buttons are at least 48px and stay on the board (${afrikaans ? "AF" : "EN"})`, async ({
      page,
    }) => {
      test.setTimeout(90_000);
      await childAtHome(page, afrikaans ? "ihomeaf" : "ihomeen", "4", afrikaans);
      await openSubject(page, /Mathematics|Wiskunde/);
      const href = await page.locator('a[href^="/kids/topics/"]').first().getAttribute("href");
      await page.goto(href!);
      await page
        .getByRole("button", { name: /We're doing this in class|Ons doen dit in die klas/ })
        .click();
      for (const [width, height] of [
        [390, 844],
        [320, 568],
        [568, 320],
      ]) {
        await page.setViewportSize({ width, height });
        await page.goto("/kids/home");
        const choices = page.locator("[data-board-choices] > a");
        await expect(choices).toHaveCount(2);
        // The page streams in: measure only once the board and its buttons are shown.
        await expect(page.locator("[data-board]")).toBeVisible();
        await expect(page.locator("[data-board-calendar]")).toBeVisible();
        for (const a of await choices.all()) await expect(a).toBeVisible();
        const at = `${width}x${height}`;
        // The wooden board itself, and the My calendar link just below it.
        const board = (await page.locator("[data-board]").boundingBox())!;
        const calendar = (await page.locator("[data-board-calendar]").boundingBox())!;
        for (const a of await choices.all()) {
          const box = (await a.boundingBox())!;
          expect(box.height, at).toBeGreaterThanOrEqual(48);
          expect(box.width, at).toBeGreaterThanOrEqual(48);
          // All four edges inside the board.
          expect(box.x, `${at} left`).toBeGreaterThanOrEqual(board.x - 1);
          expect(box.y, `${at} top`).toBeGreaterThanOrEqual(board.y - 1);
          expect(box.x + box.width, `${at} right`).toBeLessThanOrEqual(board.x + board.width + 1);
          expect(box.y + box.height, `${at} bottom`).toBeLessThanOrEqual(
            board.y + board.height + 1,
          );
          // Never over the calendar link.
          const apart =
            box.x + box.width <= calendar.x ||
            calendar.x + calendar.width <= box.x ||
            box.y + box.height <= calendar.y ||
            calendar.y + calendar.height <= box.y;
          expect(apart, `${at} clear of My calendar`).toBe(true);
          // The words fit inside their button (no clipped text).
          const fits = await a.evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
          expect(fits, `${width}x${height} text fits`).toBe(true);
        }
      }
    });

  test("My Calendar opens the child's calendar", async ({ page }) => {
    await childAtHome(page, "ihomecal");
    await page
      .getByRole("region", { name: "Home" })
      .getByRole("link", { name: "My Calendar", exact: true })
      .click();
    await expect(page).toHaveURL(/\/kids\/calendar/);
  });
});

test.describe("switch off (default server)", () => {
  test.beforeEach(({ page }) => freshVisitor(page));

  test("the home is exactly the existing one", async ({ page }) => {
    await childAtHome(page, "ihomeoff");
    const home = page.getByRole("region", { name: "Home" });
    for (const name of [
      "Practice Centre",
      "Exam Centre",
      "Homework Helper",
      "Study plan",
      "My clubhouse",
    ])
      await expect(home.getByText(name).first()).toBeVisible();
    await expect(page.getByText("Your XP")).toBeVisible();
    await expect(page.getByText("Learn & Practise")).toHaveCount(0);
    await expect(home.getByRole("link", { name: "Something else: see all choices" })).toHaveCount(
      0,
    );
  });
});
