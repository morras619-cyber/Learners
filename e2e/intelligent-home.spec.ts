/**
 * A-PLN-2 (#38): the intelligent homepage, on its own server with INTELLIGENT_HOME=true (port
 * 3102), beside the default server where the switch is off. Made-up family only.
 *
 * Switch on: one invitation on the wooden board with an equally clear "Something else", the six
 * approved LE2 destinations (unbuilt ones say so honestly), no XP line, no clubhouse tile, and
 * the invitation opens its activity (#67 gap 11). Switch off: the home is exactly as before.
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { check } from "./a11y";
import {
  doubleText,
  freshVisitor,
  logIn,
  seesStudyPlan,
  signUpConfirmedParent,
  topicInItsTerm,
  uniqueEmail,
} from "./helpers";

async function childAtHome(page: Page, tag: string, grade = "6", afrikaans = false) {
  const email = uniqueEmail(tag);
  await signUpConfirmedParent(page, email);
  await page.getByRole("link", { name: "Add a child" }).click();
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption(grade);
  if (afrikaans) await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
  await page.getByRole("radio", { name: /^English Home Language/ }).check();
  // Grade 7 parents choose two Creative Arts forms; the form refuses fewer.
  if (grade === "7")
    for (const name of ["Drama", "Visual Arts"])
      await page.getByRole("checkbox", { name, exact: true }).check();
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

/**
 * No unintended clue in a question to answer on my own: every answer note looks exactly alike
 * (colour, border, weight, size, shadow), nothing moves or tilts, and every target is big enough.
 */
async function expectNoClues(page: Page) {
  const notes: Locator = page.getByTestId("choices").filter({ visible: true }).getByRole("button");
  const n = await notes.count();
  if (n === 0) {
    // A typed answer: the number keys alike instead.
    const keys = page.getByTestId("number-pad").filter({ visible: true }).getByRole("button");
    expect(await keys.count(), "an answer area to check").toBeGreaterThan(0);
    return;
  }
  const looks = await notes.evaluateAll((els) =>
    els.map((el) => {
      const cs = getComputedStyle(el);
      return {
        look: [
          cs.backgroundColor,
          cs.backgroundImage,
          cs.borderColor,
          cs.borderWidth,
          cs.color,
          cs.fontWeight,
          cs.fontSize,
          cs.boxShadow,
          cs.opacity,
          cs.textDecorationLine,
        ].join("|"),
        still: cs.transform === "none" && (cs.rotate === "none" || cs.rotate === "0deg"),
        moving: cs.animationName !== "none",
        height: el.getBoundingClientRect().height,
      };
    }),
  );
  expect(new Set(looks.map((l) => l.look)).size, "answer notes look alike").toBe(1);
  await expectQuietBuddy(page);
  for (const l of looks) {
    expect(l.still, "no tilt").toBe(true);
    expect(l.moving, "no animation").toBe(false);
    expect(l.height).toBeGreaterThanOrEqual(48);
  }
}

/** FD-0077: the buddy beside a question is neutral and still: no mood, no movement. */
async function expectQuietBuddy(page: Page) {
  const buddy = page.getByTestId("question-buddy").filter({ visible: true });
  await expect(buddy).toHaveCount(1);
  await expect(buddy.locator("[data-mood]")).toHaveAttribute("data-mood", "idle");
  const moving = await buddy.evaluate(
    (el) =>
      [el, ...el.querySelectorAll("*")].filter((e) => getComputedStyle(e).animationName !== "none")
        .length,
  );
  expect(moving, "the buddy beside the question does not move").toBe(0);
}

/** The home is the whole page: subjects open from the Learn & Practise note. */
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

    await expect(home.getByRole("link", { name: "Homework Helper" })).toHaveAttribute(
      "href",
      "/kids/homework",
    );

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

  // Night review, 26 December 2026, item 9: "0" and delete were below the edge of a small phone.
  test("the whole PIN pad is on a small phone's screen, also after a wrong PIN", async ({
    page,
  }) => {
    await childAtHome(page, "ihomepin", "2");
    await page.context().clearCookies({ name: /child/ });
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/kids");
    await page.getByRole("link", { name: /Lindi/ }).click();
    await expect(page.getByRole("heading", { name: "Hi Lindi!" })).toBeVisible();
    const whole = async (at: string) => {
      for (const name of ["0", "7", "Delete"])
        await expect(
          page.getByRole("button", { name, exact: name !== "Delete" }),
          at,
        ).toBeInViewport({ ratio: 1 });
    };
    await whole("before");
    for (const d of "0000") await page.getByRole("button", { name: d, exact: true }).click();
    await expect(page.getByRole("alert").filter({ hasText: /\S/ })).toBeVisible();
    await whole("after a wrong PIN");
    // A phone on its side: every key, the words beside them, and nothing to scroll.
    for (const [width, height] of [
      [844, 390],
      [568, 320],
    ]) {
      await page.setViewportSize({ width, height });
      await whole(`on its side, ${width}x${height}`);
      await expect(page.getByText("Not quite. Try again.")).toBeInViewport({ ratio: 1 });
      for (const key of await page.getByRole("button", { name: /^(\d|Delete.*)$/ }).all()) {
        const box = (await key.boundingBox())!;
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);
      }
    }
  });

  test("a device that is not linked yet has two buttons of an ordinary height", async ({
    page,
  }) => {
    await page.goto("/kids");
    for (const name of [/I have a code/, "Parent log in"]) {
      const button = page.getByRole("link", { name }).filter({ visible: true });
      await expect(button).toBeVisible();
      const { height } = (await button.boundingBox())!;
      expect(height).toBeGreaterThanOrEqual(48);
      expect(height).toBeLessThan(90);
    }
  });

  test("a page that is not there: the new look, and never the lion", async ({ page }) => {
    await childAtHome(page, "ihomelost", "2");
    const lions: string[] = [];
    page.on("request", (r) => {
      if (/lion-(head|full)/.test(r.url())) lions.push(r.url());
    });
    await page.goto("/kids/home");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-learner-look]")).toHaveCount(1);
    await page.goto("/kids/topics/no-such-topic");
    const lost = page.getByTestId("kids-error-screen").filter({ visible: true });
    await expect(lost.getByRole("heading")).toHaveText("We can't find that page");
    await expect(lost.getByTestId("mascot")).toHaveCount(0);
    await page.waitForLoadState("networkidle");
    // An address that no page answers at all: the same page, in the child's own language.
    const answer = await page.goto("/kids/nope/nope/x");
    expect(answer!.status()).toBe(404);
    await expect(lost.getByRole("heading")).toHaveText("We can't find that page");
    await expect(lost.getByRole("link", { name: "Go home" })).toHaveAttribute("href", "/kids/home");
    await page.waitForLoadState("networkidle");
    expect(lions).toEqual([]);
  });

  test("with text twice as large, the top line and the buttons keep their words apart", async ({
    page,
  }) => {
    await childAtHome(page, "ihometop", "7", true);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/kids/subjects/MATH");
    const back = page.getByRole("link", { name: /Terug/ }).filter({ visible: true });
    await expect(back).toBeVisible();
    await doubleText(page);
    if (process.env.DEVICE_SHOTS)
      await page.screenshot({ path: `${process.env.DEVICE_SHOTS}/x2-top.png` });
    const edges = await back.evaluate((el) =>
      [...el.parentElement!.children].map((x) => {
        const { left, right } = x.getBoundingClientRect();
        return { left, right };
      }),
    );
    expect(edges).toHaveLength(3);
    for (const [i, e] of edges.entries()) {
      expect(e.right).toBeGreaterThan(e.left);
      if (i) expect(e.left).toBeGreaterThanOrEqual(edges[i - 1].right);
    }
    expect(edges[2].right).toBeLessThanOrEqual(320);

    for (const path of ["/kids/calendar", "/kids/homework"]) {
      await page.goto(path);
      await expect(page.locator("main h1").filter({ visible: true })).toBeVisible();
      await page.evaluate(() => {
        for (const fold of document.querySelectorAll("main details")) fold.setAttribute("open", "");
      });
      await doubleText(page);
      if (process.env.DEVICE_SHOTS)
        await page.screenshot({
          path: `${process.env.DEVICE_SHOTS}/x2${path.replace(/\W+/g, "-")}.png`,
          fullPage: true,
        });
      const wide = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("main nav a, main button")]
          .filter((el) => el.checkVisibility() && el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.innerText),
      );
      expect(wide, path).toEqual([]);
    }
  });

  test("the buddy at the top of a page stands on a real card, and no card is empty", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await childAtHome(page, "ihomestand", "4");
    await page.goto("/kids/subjects/MATH");
    const topic = page.locator('main ul a[href^="/kids/topics/"]').first();
    await expect(topic).toBeVisible();
    for (const path of [
      "/kids/subjects/MATH",
      "/kids/subjects/LS",
      (await topic.getAttribute("href"))!,
      "/kids/calendar",
      "week", // The link to next week, a page with other cards.
      "/kids/progress",
      "/kids/homework",
    ]) {
      if (path === "week") {
        await page.locator('nav a[href*="week="]').last().click();
        await expect(page).toHaveURL(/week=/);
        await expect(page.getByRole("heading", { name: /^Week of/ })).toBeVisible();
      } else await page.goto(path);
      const head = page.locator("main header").filter({ visible: true });
      await expect(head.getByRole("heading", { level: 1 })).toBeVisible();
      for (const size of [
        { width: 390, height: 844 },
        { width: 1440, height: 900 },
      ]) {
        await page.setViewportSize(size);
        const found = () =>
          head.evaluate((header) => {
            const white = "rgb(255, 255, 255)";
            const cards = [...header.closest("main")!.querySelectorAll<HTMLElement>("*")].filter(
              (el) => {
                const s = getComputedStyle(el);
                return (
                  el.checkVisibility() &&
                  el.offsetWidth > 100 &&
                  (s.backgroundColor === white ||
                    (parseFloat(s.borderBottomWidth) >= 3 && s.borderBottomColor === white))
                );
              },
            );
            const has = (el: HTMLElement) =>
              /\S/.test(el.innerText) || el.matches("input") || !!el.querySelector("input");
            const buddy = header.querySelector("img")?.getBoundingClientRect();
            return {
              empty: cards.filter((el) => !has(el)).length,
              stands:
                !buddy ||
                cards.some(
                  (el) =>
                    !header.contains(el) &&
                    has(el) &&
                    Math.abs(el.getBoundingClientRect().top - buddy.bottom) < 2,
                ),
            };
          });
        // Waits while the card is still settling into its place.
        await expect.poll(found, `${path} ${size.width}px`).toEqual({ empty: 0, stands: true });
      }
    }
  });

  test("with text twice as large, no word of the invitation is cut off", async ({ page }) => {
    await childAtHome(page, "ihomebig", "2");
    const card = page.locator("[data-board]").filter({ visible: true });
    await expect(card.getByTestId("invited-subject")).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await doubleText(page);
    const wider = await card.evaluate((el) => {
      const edge = el.getBoundingClientRect().right;
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const out: string[] = [];
      while (walk.nextNode()) {
        const range = document.createRange();
        range.selectNodeContents(walk.currentNode);
        if (range.getBoundingClientRect().right > edge) out.push(walk.currentNode.textContent!);
      }
      return out;
    });
    expect(wider).toEqual([]);
  });

  test("Learn from another page opens the subject list at once", async ({ page }) => {
    await childAtHome(page, "ihomelearn", "2");
    await page.goto("/kids/exams");
    await page.getByTestId("no-test").getByRole("link").click();
    await expect(page.getByRole("dialog").getByRole("link", { name: /Mathematics/ })).toBeVisible();
    await expect(page).toHaveURL(/\/kids\/home$/);
  });

  test("the Exam Centre: a practice test on my own topics, with no calendar event", async ({
    page,
  }) => {
    await childAtHome(page, "ihomeexam", "5");
    await page.getByRole("link", { name: "Exam Centre", exact: true }).click();
    await expect(page).toHaveURL(/\/kids\/exams$/);
    await expect(page.getByRole("heading", { name: "Exam Centre" })).toBeVisible();
    await expect(
      page.getByText("Prototype - content not yet teacher-reviewed").filter({ visible: true }),
    ).toBeVisible();
    await page.getByRole("link", { name: /Mathematics/ }).click();
    await expect(page).toHaveURL(/\/kids\/exams\/MATH$/);
    // Big enough to tap: every topic row and its Practise link.
    const rows = page.locator("fieldset label, fieldset a").filter({ visible: true });
    await expect(rows.first()).toBeVisible(); // the list is streamed in after the address changes
    expect(await rows.count()).toBeGreaterThan(3);
    for (const row of await rows.all())
      expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    // Nothing ticked: a kind line, no test.
    await page.getByRole("button", { name: "Start a practice test" }).click();
    await expect(page.getByText("Tick at least one topic first.")).toBeVisible();
    await page.getByRole("checkbox").first().check();
    await page.getByRole("button", { name: "Start a practice test" }).click();
    await expect(page).toHaveURL(/\/kids\/test\//);
    await expect(page.getByTestId("step-kind").filter({ visible: true })).toHaveAttribute(
      "data-tone",
      "alone",
    );
    await page.getByRole("link", { name: "Close" }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/kids\/exams$/);
  });

  test("a finished practice test says what went well and what may come next (LE4.16)", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await childAtHome(page, "ihomeafter", "5");
    await page.goto("/kids/exams/MATH");
    await page.getByRole("checkbox").first().check();
    await page.getByRole("button", { name: "Start a practice test" }).click();
    await expect(page).toHaveURL(/\/kids\/test\//);
    const done = page.getByText("Test done!").filter({ visible: true });
    for (let i = 1; i <= 25; i++) {
      const status = page
        .getByText(new RegExp(`^Question ${i} of \\d+$`))
        .filter({ visible: true });
      await expect(status.or(done).first()).toBeVisible();
      if (await done.isVisible()) break;
      const pad = page.getByTestId("number-pad").filter({ visible: true });
      const answers = page.getByTestId("choices").filter({ visible: true }).getByRole("button");
      if (await pad.isVisible()) {
        await pad.getByRole("button", { name: "1", exact: true }).click();
        await page
          .getByRole("button", { name: /^(Next|Finish)$/ })
          .filter({ visible: true })
          .click();
      } else await answers.first().click();
    }
    await expect(done).toBeVisible();
    await expect(page.getByTestId("went-well").filter({ visible: true })).toBeVisible();
    // The answers wait behind one tap, so the end of a test stays one calm screen.
    const folded = page.getByTestId("answers-folded").filter({ visible: true });
    await expect(folded.getByRole("listitem").first()).toBeHidden();
    await folded.getByText("Look at my answers").click();
    await expect(folded.getByRole("listitem").first()).toBeVisible();
    const next = page.getByTestId("next-step").filter({ visible: true });
    await expect(next.getByRole("heading", { name: "What next?" })).toBeVisible();
    await expect(next.locator('a[href^="/kids/topics/"]')).toHaveCount(1);
    await expect(next.getByRole("link", { name: "Or choose something else" })).toBeVisible();
    await expect(page.getByText("%")).toHaveCount(0);
    await page.setViewportSize({ width: 320, height: 700 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      "result fits 320px",
    ).toBeLessThanOrEqual(320);
    await check(page, "practice test result with the switch on");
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

  test("My Progress opens from the home page and never shows a score", async ({ page }) => {
    await childAtHome(page, "ihomeprog");
    await page
      .getByRole("region", { name: "Home" })
      .getByRole("link", { name: "My Progress" })
      .first()
      .click();
    await expect(page).toHaveURL(/\/kids\/progress/);
    await expect(page.getByRole("heading", { name: "My Progress" })).toBeVisible();
    // A new child: honest, with something to do.
    await expect(page.getByText("Nothing to show yet. Choose something to try.")).toBeVisible();
    await expect(page.getByRole("main")).not.toContainText("%");
    await page.getByRole("link", { name: "Choose a subject" }).click();
    await expect(page).toHaveURL(/\/kids\/home$/);
    // The subjects open at once.
    await expect(page.getByRole("dialog").getByRole("link", { name: /Mathematics/ })).toBeVisible();
  });

  test("subject and topic pages use the same sticky notes, and fit a 320px phone", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await childAtHome(page, "ihomesketch", "4");
    await openSubject(page, /Mathematics/);
    // LE1, LE3: one invitation in this subject, from the shared planner; it opens a topic.
    const invitation = page.getByTestId("subject-invitation").getByRole("link");
    await expect(invitation).toHaveCount(2);
    await expect(invitation.first()).toHaveAttribute("href", /\/kids\/topics\//);
    // The equal other choice: the topics just below.
    await expect(invitation.last()).toHaveAttribute("href", "#topics");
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
    // A new topic opens with a lesson only when there is a real one for its first question, which
    // is picked at random here (question-calm.spec.ts checks both cases with fixed questions).
    const tutor = page.getByRole("dialog", { name: "Let's learn!" });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1_000);
    if (await tutor.isVisible()) await tutor.getByRole("button", { name: "Close" }).click();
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
    const another = page.getByRole("link", { name: "Stop for now" });
    for (let step = 0; step < 80 && !(await another.isVisible()); step++) {
      const next = page.getByRole("button", { name: /^(Next|See my results)/ }).filter({
        visible: true,
      });
      const fresh = page.locator('[data-testid="choices"] button:not([data-tried]):visible');
      const box = page.getByLabel("Your answer").filter({ visible: true });
      const show = page.getByTestId("show-answer").filter({ visible: true });
      // After a second mistake: how it works first, then a new question.
      const tryNew = page.getByTestId(/^(try-new|next-step-shown)$/).filter({ visible: true });
      const tutorOpen = page.getByRole("dialog", { name: "Let's learn!" });
      if (await tutorOpen.isVisible())
        await tutorOpen.getByRole("button", { name: "Close" }).click();
      else if (await next.count())
        // On a slow machine the button may go as the round ends: the loop then looks again.
        await next
          .first()
          .click({ timeout: 2_000 })
          .catch(() => undefined);
      else if (await box.count()) {
        await box.fill("12");
        // The same as above: the box can go while the last answer is still being marked.
        await page
          .getByRole("button", { name: "Check" })
          .filter({ visible: true })
          .click({ timeout: 2_000 })
          .catch(() => undefined);
      } else if (await tryNew.count()) await tryNew.click();
      else if (await show.count()) await show.click();
      else if (await fresh.count())
        // The same: an answer can go while the one before it is being marked.
        await fresh
          .first()
          .click({ timeout: 2_000 })
          .catch(() => undefined);
      await page.waitForTimeout(250);
    }
    await expect(another).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /^You (got \d+ out of 10|answered 10 questions today)/ }),
    ).toBeVisible();
    // LE1.06: what was worked on, a good place to stop, and at most one step from the planner.
    await expect(page.getByTestId("worked-on").filter({ visible: true })).toContainText(
      /multiplication/i,
    );
    await expect(page.getByTestId("good-stop").filter({ visible: true })).toBeVisible();
    expect(await page.getByTestId("next-step").filter({ visible: true }).count()).toBeLessThan(2);
    await expect(page.getByRole("link", { name: "Stop for now" })).toHaveAttribute(
      "href",
      "/kids/home",
    );
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(wide, "finish 390px").toBeLessThanOrEqual(390);
    // One main action and at most one other; the cross at the top still leads to the topic.
    const other = page
      .getByTestId("next-step")
      .getByRole("link")
      .or(page.getByRole("button", { name: "Practise again" }))
      .or(page.getByRole("link", { name: "Choose another topic" }))
      // The answers above are guesses: when half of them happen to be right, carrying on is one of
      // two equal buttons (#86, round-ending.ts) and stands beside "Stop for now".
      .or(page.getByRole("link", { name: "Carry on", exact: true }))
      .filter({ visible: true });
    await expect(other).toHaveCount(1);
    // Ink buttons stay button-sized, never stretched into tall blocks.
    for (const b of [another, other]) {
      const h = (await b.boundingBox())!.height;
      expect(h).toBeGreaterThanOrEqual(48);
      expect(h).toBeLessThan(100);
    }
  });

  test("teaching: the child's buddy teaches the lesson, then checks on my own carry no clues", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const email = await childAtHome(page, "sk3journey", "6");
    execFileSync("npx", ["tsx", "e2e/seed-journey.ts", email, "Lindi"], { stdio: "inherit" });
    await openSubject(page, /Mathematics/);
    await page
      .getByRole("link", { name: "COMMON FRACTIONS" })
      .filter({ visible: true })
      .first()
      .click();
    const cards = page.getByTestId("journey-cards").filter({ visible: true });
    await cards.getByRole("button", { name: /Let's learn this/ }).click();
    await expect(page).toHaveURL(/\/kids\/lesson\/.+\?journey=/);

    // The lesson: the child's own buddy beside each step, the picture on a big board.
    const step = page.getByTestId("lesson-step").filter({ visible: true });
    await expect(step).toBeVisible();
    const teacher = await step.evaluate((el) => {
      const buddy = el.previousElementSibling;
      return !!buddy && buddy.querySelector("img, svg") !== null;
    });
    expect(teacher, "the buddy explains the step").toBe(true);
    for (const width of [390, 320, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(wide, `lesson ${width}px`).toBeLessThanOrEqual(width);
    }
    // Steps that have a picture: room for it, and beside the words on a computer.
    let sawBoard = false;
    for (let i = 0; i < 10; i++) {
      const board = page.getByTestId("lesson-board").filter({ visible: true });
      if (await board.count()) {
        sawBoard = true;
        await page.setViewportSize({ width: 390, height: 800 });
        const phone = (await board.boundingBox())!;
        expect(phone.width, "picture board fills the phone").toBeGreaterThanOrEqual(330);
        await page.setViewportSize({ width: 1280, height: 800 });
        const [b, w] = [(await board.boundingBox())!, (await step.boundingBox())!];
        expect(b.x, "picture beside the words on a computer").toBeGreaterThan(w.x + w.width - 1);
        expect(b.width).toBeGreaterThanOrEqual(480);
        await page.setViewportSize({ width: 390, height: 800 });
      }
      const done = page.getByRole("button", { name: "I've got it!" });
      if (await done.isVisible()) break;
      await page.getByRole("button", { name: /^Next/ }).click();
    }
    test.info().annotations.push({ type: "lesson picture", description: String(sawBoard) });
    const done = page.getByRole("button", { name: "I've got it!" });
    expect((await done.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    await done.click();
    await expect(page).toHaveURL(/\/kids\/journey\//);

    // After the lesson: "on my own", and it looks it. No hint, no marks.
    const mode = page.getByTestId("journey-mode").filter({ visible: true });
    await expect(mode).toHaveText("Now try a few on your own, to show what you've learnt.");
    await expect(mode).toHaveAttribute("data-tone", "alone");
    await expect(page.getByRole("button", { name: "Hint" })).toHaveCount(0);
    await expectNoClues(page);
    const finished = page.getByRole("link", { name: "Back to the topic" });
    for (let i = 0; i < 6; i++) {
      const notSure = page.getByRole("button", { name: "I'm not sure yet" });
      await expect(notSure.or(finished)).toBeVisible();
      if (await finished.isVisible()) break;
      await notSure.click();
      await expect(page.locator("[data-result=right], [data-result=wrong]")).toHaveCount(0);
      await page.getByRole("button", { name: /^(Next|See my results)$/ }).click();
    }
    await expect(finished).toBeVisible();
    const h = (await finished.boundingBox())!.height;
    expect(h).toBeGreaterThanOrEqual(48);
    expect(h).toBeLessThan(100);
    await finished.click();

    // Extra practice is its own kind, never "on my own".
    await page
      .getByTestId("journey-cards")
      .filter({ visible: true })
      .getByRole("button", { name: "Practise more" })
      .click();
    await expect(mode).toHaveAttribute("data-tone", "extra");
  });

  for (const af of [false, true])
    test(`a check-up: "on my own", identical answer notes, fits a 320px phone (${af ? "AF" : "EN"})`, async ({
      page,
    }) => {
      test.setTimeout(120_000);
      await childAtHome(page, af ? "sk3dxaf" : "sk3dx", "6", af);
      await openSubject(page, af ? /Wiskunde/ : /Mathematics/);
      await (await topicInItsTerm(page, af ? /BREUKE/i : "COMMON FRACTIONS")).click();
      await page
        .getByRole("button", { name: af ? "Begin die toets-jouself" : "Start the check-up" })
        .click();
      await expect(page).toHaveURL(/\/kids\/checkup\//);
      const kind = page.getByTestId("step-kind").filter({ visible: true });
      await expect(kind).toHaveAttribute("data-tone", "alone");
      await expect(kind).toHaveAttribute("data-mode", "checkup");
      // A formal check: no hint, no help offered before answering.
      await expect(page.getByRole("button", { name: /^(Hint|Wenk)$/ })).toHaveCount(0);
      await expect(page.getByTestId("now-supported")).toHaveCount(0);
      for (const width of [390, 320]) {
        await page.setViewportSize({ width, height: 700 });
        const wide = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(wide, `check-up ${width}px`).toBeLessThanOrEqual(width);
        await expectNoClues(page);
      }

      // The end promises nothing that is not there, and offers one thing to do (H1).
      const together = page.getByTestId("look-together").filter({ visible: true });
      const notSure = page
        .getByRole("button", { name: af ? /nog nie seker/i : "I'm not sure yet" })
        .filter({ visible: true });
      for (let i = 0; i < 40; i++) {
        await expect(notSure.or(together).first()).toBeVisible();
        if (await together.isVisible()) break;
        await notSure.click();
        await page
          .getByRole("button", { name: af ? /^(Volgende|Klaar)$/ : /^(Next|Finish)$/ })
          .click();
      }
      await expect(page.getByText(/My next step|My volgende stap/)).toHaveCount(0);
      await together.click();
      // Over the whole screen: the tilted paper card behind it must not hold it (seen in a picture).
      const lesson = page.getByRole("dialog");
      await expect(lesson).toBeVisible();
      expect(await lesson.boundingBox()).toMatchObject({ x: 0, y: 0, width: 320, height: 700 });
      await expect(
        lesson.getByRole("button", { name: af ? /^Volgende/ : /^Next/ }),
      ).toBeInViewport();
    });

  test("a class topic becomes the one invitation, opens the activity itself, and has an equal alternative", async ({
    page,
  }) => {
    await childAtHome(page, "ihomeclass", "4");
    await openSubject(page, /Mathematics/);
    await page.getByRole("link", { name: "WHOLE NUMBERS: MULTIPLICATION" }).first().click();
    await expect(page).toHaveURL(/\/kids\/topics\//);
    await page.getByRole("button", { name: /We're doing this in class/ }).click();
    await expect(page.getByText("In class now")).toBeVisible();
    await page.goto("/kids/home");
    const home = page.getByRole("region", { name: "Home" });
    // #67 gap 11: a button that starts the activity, not a link to the topic's page.
    const invite = home.locator("[data-board-choices] form button");
    await expect(invite).toHaveCount(1);
    await expect(home.getByText(/whole numbers: multiplication/i).first()).toBeVisible();
    await expect(page.getByText("Today's adventure")).toHaveCount(0);
    const other = home.getByRole("link", { name: "Something else: see all choices" });
    await other.click();
    await expect(page).toHaveURL(/#destinations$/);
    await expect(page.locator("#destinations")).toBeFocused();
    await invite.click();
    await expect(page).toHaveURL(/\/kids\/practice\//);
  });

  // LE1.08, LE2.10: Grades 1-3 get a bigger, shorter home; Grade 7 a calmer one.
  for (const [grade, look] of [
    ["1", "young"],
    ["7", "senior"],
  ])
    test(`Grade ${grade}: its own look, the same six choices, fits a 320px phone`, async ({
      page,
    }) => {
      test.setTimeout(120_000);
      await childAtHome(page, `ihomeg${grade}`, grade);
      const home = page.getByRole("region", { name: "Home" });
      await expect(home).toHaveAttribute("data-grades", look);
      await expect(home.locator("ul:has(#destinations) > li")).toHaveCount(6);
      const fits = async (name: string) => {
        for (const width of [390, 320]) {
          await page.setViewportSize({ width, height: 700 });
          const wide = await page.evaluate(() => document.documentElement.scrollWidth);
          expect(wide, `${name} ${width}px`).toBeLessThanOrEqual(width);
        }
        await check(page, `${name}, Grade ${grade}`);
      };
      await fits("home");
      const button = (await home
        .locator("[data-board-choices] :is(a, button)")
        .first()
        .boundingBox())!;
      expect(button.height).toBeGreaterThanOrEqual(look === "young" ? 64 : 48);
      await openSubject(page, /Mathematics/);
      await expect(page.locator("#topics a:visible").first()).toBeVisible();
      await fits("subject");
      const terms = page.locator("#topics details");
      // Every grade starts with one term open; only Grade 7 may have more open at once.
      expect(await terms.count()).toBeGreaterThan(1);
      await expect(page.locator("#topics details[open]")).toHaveCount(1);
      await terms.last().locator("summary").click();
      await expect(terms.last().getByRole("link").first()).toBeVisible();
      await expect(page.locator("#topics details[open]")).toHaveCount(look === "senior" ? 2 : 1);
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
    await expect(home.locator("[data-board-choices] form button")).toHaveCount(1);

    await logIn(page, email);
    await page.getByRole("link", { name: /Lindi/ }).first().click();
    await page.getByText("Settings for Lindi").click();
    await page.getByRole("button", { name: "Turn suggestions off" }).click();
    await expect(page.getByRole("button", { name: "Turn suggestions on" })).toBeVisible();

    // The child is still signed in on this device.
    await page.goto("/kids/home");
    await expect(home.locator("[data-board-choices] form button")).toHaveCount(0);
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
        const choices = page.locator("[data-board-choices] :is(a, button)");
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

  test("calendar, study and a practice test: one plan, recorded dates apart, a calm sitting (SK-4)", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const email = uniqueEmail("ihomesk4");
    await signUpConfirmedParent(page, email);
    await page.goto("/account/children/new");
    await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
    await page.getByLabel("Grade", { exact: true }).selectOption("5");
    await page.getByRole("radio", { name: /^English Home Language/ }).check();
    await page.locator("label", { hasText: "Elephant" }).click();
    await page.getByLabel("PIN (4 numbers)").fill("2580");
    await page.getByLabel("Type the PIN again").fill("2580");
    await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page).toHaveURL(/notice=child_added/);
    // A maths test in 5 days, with one Term 1 topic (a recorded school date).
    const inDays = (n: number) => {
      const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Johannesburg",
      }).format(new Date());
      return new Date(Date.parse(`${today}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
    };
    const field = (label: string) =>
      page.getByLabel(label, { exact: true }).filter({ visible: true });
    await page.goto("/account/calendar");
    await page.getByRole("link", { name: "Add for Lindi" }).click();
    await field("Short name").fill("Maths test");
    await field("Date").fill(inDays(5));
    await field("Subject").selectOption({ label: "Mathematics" });
    // LE5.08: not known until the parent chooses; with no class topic nothing is suggested.
    await expect(page.getByText("We don't know yet what the test covers.")).toBeVisible();
    await expect(page.getByTestId("scope-suggestion")).toHaveCount(0);
    await page.getByText("Term 1", { exact: true }).click();
    await page.getByRole("checkbox").first().check();
    await expect(page.getByText("You chose 1 topic.")).toBeVisible();
    await page.getByRole("button", { name: "Add to the calendar" }).click();
    await expect(page.getByText("Added to the calendar.")).toBeVisible();
    await page.goto("/account");
    await page.getByRole("button", { name: "Set up this device for my children" }).click();
    await expect(page).toHaveURL(/\/kids$/);
    await page.getByRole("link", { name: /Lindi/ }).click();
    await expect(page.getByRole("heading", { name: "Hi Lindi!" })).toBeVisible();
    for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
    await expect(page).toHaveURL(/\/kids\/home/);

    // One invitation (LE2.02): the tutor's mission list is not a second set of recommendations.
    await page.goto("/kids/mission");
    await expect(page).toHaveURL(/\/kids\/home$/);

    // My Calendar in the Sketchbook look: the recorded test is a paper card with its actions.
    await page.goto("/kids/calendar");
    await expect(page.getByRole("heading", { name: "My calendar", level: 1 })).toBeVisible();
    await expect(page.getByText("Maths test").filter({ visible: true }).first()).toBeVisible();
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 800 });
      const wide = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(wide, `calendar fits ${width}px`).toBe(false);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    // LE5.02 (Q7-b): the study plan is inside My Calendar, apart from the recorded dates. The old
    // study address leads there, and the home has no study card.
    await seesStudyPlan(page);
    await page.goto("/kids/study");
    await expect(page).toHaveURL(/\/kids\/calendar#study$/);
    await page.goto("/kids/home");
    await expect(page.getByRole("heading", { name: "Hi Lindi!" })).toBeVisible();
    await expect(page.locator('a[href="/kids/study"]')).toHaveCount(0);

    // A practice test: calm and structured, on my own, no hints, a still and neutral buddy.
    // The calendar's test card has one button, the quick check; the practice test itself is under
    // the same test in the Exam Centre.
    await page.goto("/kids/exams");
    await page
      .getByRole("button", { name: "Try a practice test" })
      .filter({ visible: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/kids\/test\//);
    await expect(page.getByTestId("step-kind").filter({ visible: true })).toHaveAttribute(
      "data-tone",
      "alone",
    );
    await expect(page.getByText(/no hints/).filter({ visible: true })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Hint$/ })).toHaveCount(0);
    await expect(page.getByText(/of about \d+ minutes/).filter({ visible: true })).toBeVisible();
    for (let i = 0; i < 2; i++) {
      await expectNoClues(page);
      await expect(page.locator("[data-result]").filter({ visible: true })).toHaveCount(0);
      const pad = page.getByTestId("number-pad").filter({ visible: true });
      if (await pad.isVisible()) {
        await pad.getByRole("button", { name: "1", exact: true }).click();
        await page
          .getByRole("button", { name: /^(Next|Finish)$/ })
          .filter({ visible: true })
          .click();
      } else {
        await page
          .getByTestId("choices")
          .filter({ visible: true })
          .getByRole("button")
          .first()
          .click();
      }
      await expect(page.getByText(new RegExp(`^Question ${i + 2} of \\d+$`))).toBeVisible();
    }
    // After an answer the buddy has still not reacted: nothing says right or wrong.
    await expectQuietBuddy(page);
  });

  test("a parent confirms a suggested test scope by ticking and saving it (LE5.08)", async ({
    page,
  }) => {
    const email = await childAtHome(page, "ihomescope", "6");
    await logIn(page, email);
    await expect(page).toHaveURL(/\/account/);
    await page.goto("/account/calendar");
    const add = page.getByRole("link", { name: "Add for Lindi" });
    const childId = (await add.getAttribute("href"))!.split("/").pop()!;
    await page.goto(`/account/children/${childId}/class`);
    await page.getByLabel("Mathematics").selectOption({ index: 2 });
    await page.getByRole("button", { name: /Save/ }).click();
    await expect(page.getByText(/[Ss]aved\.$/)).toBeVisible();
    await page.goto(`/account/calendar/add/${childId}`);
    const field = (label: string) =>
      page.getByLabel(label, { exact: true }).filter({ visible: true });
    await field("Short name").fill("Maths test");
    await field("Subject").selectOption({ label: "Mathematics" });
    const box = page.getByTestId("scope-suggestion").filter({ visible: true });
    await expect(box.getByText("A suggestion, not confirmed")).toBeVisible();
    await expect(page.locator('input[name="topicIds"]:checked')).toHaveCount(0);
    await box.getByRole("button", { name: "Tick these, then check them" }).click();
    await expect(box).toHaveCount(0);
    await expect(page.getByText(/^You chose \d+ topics?\./)).toBeVisible();
    await page.getByRole("button", { name: "Add to the calendar" }).click();
    await expect(page.getByText(/\d+ topics? you chose/).first()).toBeVisible();
  });

  test("the child picker and PIN in the one learner look; the PIN rules are unchanged (SK-5)", async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await signUpConfirmedParent(page, uniqueEmail("ihomesk5"));
    // Two children: one English, one Afrikaans, so both PIN screens are seen.
    for (const [name, af, animal] of [
      ["Lindi", false, "Elephant"],
      ["Pieter", true, "Zebra"],
    ] as const) {
      await page.goto("/account/children/new");
      await page.getByLabel("Nickname", { exact: true }).fill(name);
      await page.getByLabel("Grade", { exact: true }).selectOption("4");
      if (af) await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
      await page.getByRole("radio", { name: /^English Home Language/ }).check();
      await page.locator("label", { hasText: animal }).click();
      await page.getByLabel("PIN (4 numbers)").fill("2580");
      await page.getByLabel("Type the PIN again").fill("2580");
      await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
      await page.getByRole("button", { name: "Add child" }).click();
      await expect(page).toHaveURL(/notice=child_added/);
    }
    await page.goto("/account");
    await page.getByRole("button", { name: "Set up this device for my children" }).click();
    await expect(page).toHaveURL(/\/kids$/);

    // The picker: one pinned note per child, in both languages, at phone widths.
    const picker = page.getByTestId("child-picker");
    await expect(page.getByRole("heading", { name: "Who is learning?", level: 1 })).toBeVisible();
    await expect(picker.getByRole("link")).toHaveCount(2);
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 800 });
      const wide = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(wide, `the picker fits ${width} px`).toBe(false);
      for (const note of await picker.getByRole("link").all()) {
        const box = await note.boundingBox();
        expect(box!.height).toBeGreaterThanOrEqual(48);
      }
    }

    // Afrikaans PIN screen: a wrong PIN is still refused with the same words, then "not you" goes back.
    await picker.getByRole("link", { name: /Pieter/ }).click();
    await expect(page.getByRole("heading", { name: "Hallo Pieter!", level: 1 })).toBeVisible();
    for (const key of await page.getByRole("button").all()) {
      const box = await key.boundingBox();
      if (box) expect(box.height).toBeGreaterThanOrEqual(48);
    }
    for (const d of "1111") await page.getByRole("button", { name: d, exact: true }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Nie heeltemal nie" })).toHaveText(
      "Nie heeltemal nie. Probeer weer.",
    );
    await expect(page).toHaveURL(/\/kids\/[0-9a-f-]+$/);
    await page.getByRole("link", { name: /Pieter/ }).click();
    await expect(page).toHaveURL(/\/kids$/);

    // English PIN screen: the right PIN opens the child's home.
    await page.getByTestId("child-picker").getByRole("link", { name: /Lindi/ }).click();
    await expect(page.getByRole("heading", { name: "Hi Lindi!", level: 1 })).toBeVisible();
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(wide, "the PIN screen fits 390 px").toBe(false);

    // Each child's own buddy, there and back: at once after signing in, on another page and back,
    // and after a reload, in English and Afrikaans, with nothing of the other child left.
    const children = {
      Lindi: { hi: "Hi Lindi!", buddy: "Elephant", art: "elephant", out: "Log out" },
      Pieter: { hi: "Hallo Pieter!", buddy: "Zebra", art: "zebra", out: "Teken uit" },
    };
    for (const name of ["Lindi", "Pieter", "Lindi"] as const) {
      const me = children[name];
      const other = children[name === "Lindi" ? "Pieter" : "Lindi"];
      if (!page.url().includes("/kids/")) await page.getByRole("link", { name }).click();
      await expect(page.getByRole("heading", { name: me.hi, level: 1 })).toBeVisible();
      for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
      const onlyMine = async () => {
        await expect(page).toHaveURL(/\/kids\/home/);
        await expect(page.getByRole("heading", { name: me.hi, level: 1 })).toBeVisible();
        const buddies = page.locator('img[src*="/mascots/"]').filter({ visible: true });
        await expect(buddies).toHaveCount(1);
        await expect(buddies).toHaveAttribute("src", `/mascots/${me.art}-welcoming.webp`);
        const drawn = await buddies.evaluate(async (img: HTMLImageElement) => {
          await img.decode();
          return img.naturalWidth;
        });
        expect(drawn).toBeGreaterThan(0);
        const words = await page.locator("main, body").first().innerText();
        expect(words).not.toContain(other.hi);
        expect(words).not.toContain(other.buddy);
      };
      await onlyMine();
      await page.goto("/kids/progress");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.goto("/kids/home");
      await onlyMine();
      await page.reload();
      await onlyMine();
      await page.getByRole("button", { name: me.out }).click();
      await expect(page).toHaveURL(/\/kids$/);
    }
  });

  test("a parent opens how it is going and the week, in English and Afrikaans (#67 gap 15)", async ({
    page,
  }) => {
    const email = await childAtHome(page, "parent-progress");
    await logIn(page, email);
    await expect(page).toHaveURL(/\/account/);
    await page.getByTestId("child-card").getByRole("link").first().click();
    await expect(page.getByRole("heading", { level: 1, name: "Lindi" })).toBeVisible();
    await page.locator('a[href$="/progress"]').first().click();
    await expect(page.getByRole("heading", { level: 1, name: "How it is going" })).toBeVisible();
    await expect(page.getByTestId("msg-next").filter({ visible: true })).toBeVisible();
    // LE8.37: no choice of subject or period while there is nothing to choose from; an address
    // with a period still opens the page, and what the parent can do is never filtered away.
    await expect(page.getByTestId("progress-filter")).toHaveCount(0);
    await page.goto(`${page.url()}?period=week&subject=MATH`);
    await expect(page.getByTestId("msg-you").filter({ visible: true })).toBeVisible();
    // A brand-new child: nothing is claimed, and nothing alarming is said.
    await expect(
      page.getByRole("main").filter({ has: page.getByTestId("msg-next") }),
    ).not.toContainText(/struggl|weak|behind|fail/i);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
    // LE8.25: a button, because the choice is kept for all the parent's pages.
    await page.getByRole("button", { name: "Afrikaans" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Hoe dit gaan" })).toBeVisible();
    await page.getByRole("link", { name: "Sien die week" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Een week" })).toBeVisible();
    await page.goto("/account");
    await expect(page.getByRole("heading", { level: 1, name: "U gesin" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "U kinders" })).toBeVisible();
    await page.goto("/account/calendar");
    await expect(page.getByRole("heading", { level: 1, name: "Kalender" })).toBeVisible();
    await page.getByRole("link", { name: "Voeg by vir Lindi" }).click();
    await expect(page.getByLabel("Wat is dit?")).toBeVisible();
    // And back to English, on the page the parent is on.
    await page.goto("/account");
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Your family" })).toBeVisible();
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

test.describe("Homework Helper (LE6)", () => {
  test.use({ baseURL: "http://localhost:3102" });
  test.beforeEach(({ page }) => freshVisitor(page));

  test("type a sum, see one like it, work out your own", async ({ page }) => {
    await childAtHome(page, "ihomework");
    await page
      .getByRole("region", { name: "Home" })
      .getByRole("link", { name: "Homework Helper" })
      .click();
    await expect(page).toHaveURL(/\/kids\/homework$/);
    const box = page.getByLabel("Type one sum from your homework");
    // Something it cannot read gets a kind message, and the words typed stay.
    await box.fill("my dog");
    await page.getByRole("button", { name: "Look at my sum" }).click();
    await expect(page.getByTestId("homework-message")).toContainText("I can only read a sum");
    await box.fill("345 + 267");
    await page.getByRole("button", { name: "Look at my sum" }).click();
    await expect(page.getByTestId("homework-sum")).toContainText("345 + 267");
    await page.getByRole("button", { name: "Yes, help me" }).click();
    // An example with other numbers; the child's own answer is not on the page.
    await expect(page.getByText("One like yours")).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/\b612\b/);
    // The speech bubble fades in; look at the settled page.
    await expect(page.getByTestId("tutor-says")).toHaveCSS("opacity", "1");
    await check(page, "homework helper");
    await page.screenshot({ path: "test-results/homework-example.png" });
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await page.getByLabel("My answer").fill("512");
    await page.getByRole("button", { name: "Check my answer" }).click();
    await expect(page.getByTestId("homework-feedback")).toContainText("One place is different");
    await page.getByLabel("My answer").fill("612");
    await page.getByRole("button", { name: "Check my answer" }).click();
    await expect(page.getByTestId("homework-feedback")).toContainText("You worked it out");
    await check(page, "homework helper, finished");
    await page.screenshot({ path: "test-results/homework-done.png", fullPage: true });
    // LE6.17: a new sum, alone; no example until the child has had a try.
    await page.getByRole("button", { name: "Now try a new one on your own" }).click();
    await expect(page.getByRole("heading", { name: "On your own" })).toBeVisible();
    await expect(page.getByTestId("homework-sum")).not.toContainText("345 + 267");
    await expect(page.getByRole("button", { name: "Show me one like it" })).toHaveCount(0);
    await page.getByLabel("My answer").fill("1");
    await page.getByRole("button", { name: "Check my answer" }).click();
    await expect(page.getByRole("button", { name: "Show me one like it" })).toBeVisible();
    const fresh = (await page.getByTestId("homework-sum").innerText()).replace(/[^\d+]/g, "");
    const [a, b] = fresh.split("+").map(Number);
    await page.getByLabel("My answer").fill(String(a + b));
    await page.getByRole("button", { name: "Check my answer" }).click();
    await expect(page.getByTestId("homework-feedback")).toContainText("You worked it out");
    await page.getByRole("button", { name: "Another sum" }).click();
    await expect(page.getByLabel("Type one sum from your homework")).toHaveValue("");
    // LE6.08: a sum it cannot help with leads somewhere.
    await page.getByLabel("Type one sum from your homework").fill("1/2 ÷ 3");
    await page.getByRole("button", { name: "Look at my sum" }).click();
    await page.getByRole("link", { name: "See my Maths topics" }).click();
    await expect(page).toHaveURL(/\/kids\/subjects\/MATH$/);
  });

  test("a word sum in parts, a sum with steps, and the grown-up's page about it", async ({
    page,
  }) => {
    const email = await childAtHome(page, "ihomeworkpick");
    await page.goto("/kids/homework");
    // LE6.03: the child says what happens, what we know and what must be found.
    await page.getByRole("button", { name: "A word sum" }).click();
    await page.getByLabel("Some go away").check();
    await page.getByLabel("How many at the start").fill("712");
    await page.getByLabel("How many go away").fill("395");
    await page.getByLabel("How many for each one?").check();
    await check(page, "homework helper, a word sum");
    await page.getByRole("button", { name: "Look at my question" }).click();
    await expect(page.getByTestId("homework-message")).toContainText("don't fit together");
    await page.getByLabel("How many are left?").check();
    await page.getByRole("button", { name: "Look at my question" }).click();
    await expect(page.getByTestId("homework-sum")).toContainText("How many go away: 395");
    await page.getByRole("button", { name: "Yes, help me" }).click();
    await expect(page.getByText("One like yours")).toBeVisible();
    await page.getByRole("button", { name: "Close", exact: true }).click();
    const which = page.getByRole("group", { name: "Which sum will you do?" });
    await which.getByRole("button", { name: "+" }).click();
    await page.getByLabel("My answer").fill("317");
    await page.getByRole("button", { name: "Check my answer" }).click();
    // The number is right but "+" does not fit the word sum: the review's own message (75ece13).
    await expect(page.getByTestId("homework-feedback")).toContainText(
      "Your number is right. Now look at the sum again: does it fit your word sum?",
    );
    await check(page, "homework helper, which sum");
    await page.screenshot({ path: "test-results/homework-story.png", fullPage: true });
    await which.getByRole("button", { name: "−" }).click();
    await page.getByRole("button", { name: "Check my answer" }).click();
    await expect(page.getByTestId("homework-feedback")).toContainText("You worked it out");
    await page.getByRole("button", { name: "Another sum" }).click();

    // Two different sums with steps go wrong: the topic is offered, from this open page only.
    const box = page.getByLabel("Type one sum from your homework");
    for (const [sum, wrong] of [
      ["3 + 4 x 2", "14"],
      ["2 + 5 x 3", "21"],
    ]) {
      await expect(page.getByTestId("homework-repeat")).toHaveCount(0);
      await box.fill(sum);
      await page.getByRole("button", { name: "Look at my sum" }).click();
      await page.getByRole("button", { name: "Yes, help me" }).click();
      await page.getByRole("button", { name: "Close", exact: true }).click();
      await page.getByLabel("My answer").fill(wrong);
      await page.getByRole("button", { name: "Check my answer" }).click();
      await expect(page.getByTestId("homework-feedback")).toContainText("Which part comes first?");
      if (sum.startsWith("2")) break;
      await page.getByLabel("My answer").fill("11");
      await page.getByRole("button", { name: "Check my answer" }).click();
      await page.getByRole("button", { name: "Another sum" }).click();
    }
    await expect(page.getByTestId("homework-repeat")).toBeVisible();

    // LE6.25: the parent reads how it works; nothing about this child's homework is there.
    await page.context().clearCookies();
    await logIn(page, email);
    await expect(page).toHaveURL(/\/account$/);
    await page.locator('a[href^="/account/children/"]').first().click();
    await page.getByText("Settings for").click();
    await page.getByRole("link", { name: "How the Homework Helper works" }).click();
    await expect(page.getByRole("heading", { name: "What it does not do" })).toBeVisible();
    // Nor in the data sent along with the page. The made-up email holds clock digits, and the names
    // Next.js gives its actions are long hexadecimal codes: both can hold 712 by chance.
    const words = (await page.locator("body").textContent()) ?? "";
    expect(words.replaceAll(email, "")).not.toMatch(/(?<![0-9a-f])712(?![0-9a-f])/);
    await check(page, "how the homework helper works");
  });

  // LE9.19: an Afrikaans child, and the Afrikaans parent of that child, in one journey.
  test("an Afrikaans child does homework; the parent reads the month in Afrikaans", async ({
    page,
  }) => {
    const email = await childAtHome(page, "ihomeworkaf", "6", true);
    await page.goto("/kids/homework");
    await page.getByLabel("Tik een som uit jou huiswerk in").fill("345 + 267");
    await page.getByRole("button", { name: "Kyk na my som" }).click();
    await page.getByRole("button", { name: "Ja, help my" }).click();
    await expect(page.getByText("Een soos joune")).toBeVisible();
    await page.getByRole("button", { name: "Maak toe", exact: true }).click();
    await page.getByLabel("My antwoord").fill("612");
    await page.getByRole("button", { name: "Kyk na my antwoord" }).click();
    await expect(page.getByTestId("homework-feedback")).toContainText("Jy het dit uitgewerk");
    await expect(
      page.getByRole("button", { name: "Probeer nou ’n nuwe een op jou eie" }),
    ).toBeVisible();

    // The parent: Afrikaans is remembered, and homework is nowhere counted as learning.
    await page.context().clearCookies();
    await logIn(page, email);
    await expect(page).toHaveURL(/\/account$/);
    await page.getByRole("button", { name: "Afrikaans", exact: true }).click();
    await page.getByTestId("child-card").getByRole("link").first().click();
    await page.locator('a[href*="/progress"]').filter({ visible: true }).first().click();
    await page.getByRole("link", { name: "Sien die maand" }).click();
    await expect(page.getByRole("heading", { name: "Een maand" })).toBeVisible();
    await expect(page.getByTestId("answers")).toHaveCount(0);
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
    await expect(page.locator("[data-learner-look]")).toHaveCount(0);
    // An address that no page answers: the same page as anywhere else, as before.
    const answer = await page.goto("/kids/nope/nope/x");
    expect(answer!.status()).toBe(404);
    const words = await page.locator("main").filter({ visible: true }).innerText();
    await expect(page.locator("[data-learner-look]")).toHaveCount(0);
    await page.goto("/nope/nope/x");
    await expect(page.locator("main").filter({ visible: true })).toHaveText(words, {
      useInnerText: true,
    });
    await page.goto("/kids/home");
    await expect(page.getByText("Learn & Practise")).toHaveCount(0);
    await expect(home.getByRole("link", { name: "Something else: see all choices" })).toHaveCount(
      0,
    );
  });
});
