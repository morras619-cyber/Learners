/**
 * "Which part is confusing?" inside the worked solution of the child's own question
 * (src/practice/own-parts.ts): a child gives up on 278 or 121, goes on to the step where the other
 * way is offered, and opens every one of the five choices. Each part is one short lesson with one
 * thing to try, a second way, and a last step about the child's own number that goes back to the
 * right step. Leaving at any moment comes back to the solution. All of it came with the answer, so it
 * works without internet.
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Page, type Route } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";
import type { Round } from "./seed-question-rounds";

test.use({
  baseURL: "http://localhost:3102",
  viewport: { width: 375, height: 553 },
  deviceScaleFactor: 1,
  actionTimeout: 20_000,
  reducedMotion: "reduce",
});

const CASES = [
  {
    n: 278,
    af: false,
    answer: "2 × 139",
    title: "Which part is confusing?",
    backTo: "Back to 278",
    // The step of the first way that each part comes back to, counted from 1.
    back: { prime: 10, factors: 4, divide: 6, stop: 9 },
  },
  {
    n: 121,
    af: true,
    answer: "11 × 11",
    title: "Watter deel is verwarrend?",
    backTo: "Terug na 121",
    back: { prime: 8, factors: 7, divide: 4, stop: 9 },
  },
] as const;
const KEYS = ["prime", "factors", "divide", "stop", "unsure"] as const;
const OTHER = /another way|ander manier/i;
const FIRST = /first way|eerste manier/i;

async function roundFor(page: Page, n: number, af: boolean) {
  await freshVisitor(page);
  await signUpConfirmedParent(page, uniqueEmail("part"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption("7");
  for (const form of ["Dance", "Music"]) await page.getByRole("checkbox", { name: form }).check();
  if (af) await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
  await page.getByRole("radio", { name: /^English Home Language/ }).check();
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.goto("/account/calendar");
  const add = page.getByRole("link", { name: /^Add for/ });
  const childId = (await add.getAttribute("href"))!.split("/").pop()!;
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Lindi/ }).click();
  for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home/);
  const out = execFileSync(
    "npx",
    ["tsx", "e2e/seed-question-rounds.ts", childId, "round", `prime-factors@${n}`],
    { encoding: "utf8" },
  );
  return (JSON.parse(out.trim().split("\n").pop()!) as Round[])[0].sessionId;
}

for (const { n, af, answer, title, backTo, back } of CASES)
  test(`${n}, ${af ? "Afrikaans" : "English"}: every part, and always back to the solution`, async ({
    page,
  }) => {
    test.setTimeout(300_000);
    const sessionId = await roundFor(page, n, af);
    const wrong: string[] = [];
    const shot = async (name: string) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: `${process.env.SHOTS}/${n}-${af ? "af" : "en"}-${name}.png`,
        });
    };
    const solution = page.getByTestId("own-solution");
    const whichPart = solution.getByTestId("which-part");
    const list = solution.getByTestId("part-list");
    const step = solution.getByTestId("solution-step");
    const next = solution.getByTestId("solution-next");
    const lesson = page.getByTestId("tutor-do");
    const says = lesson.getByTestId("tutor-says");

    /** Every button big enough, and everything on this small screen. */
    const measure = async (name: string, inside = solution) => {
      const faults = await inside.evaluate((d) => {
        const out: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth) out.push("too wide");
        for (const b of d.querySelectorAll("button")) {
          const r = b.getBoundingClientRect();
          if (r.width < 47.5 || r.height < 47.5) out.push(`small: ${b.textContent}`);
          if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)
            out.push(`off the screen: ${b.textContent} ${r.top} ${r.bottom}`);
          if (b.textContent && b.scrollWidth > b.clientWidth + 1)
            out.push(`cut off: ${b.textContent}`);
        }
        return out;
      });
      for (const x of faults) wrong.push(`${n}, ${name}: ${x}`);
    };
    /** On to this step of the way that is on the screen (from 1). */
    const goTo = async (i: number) => {
      for (let k = 0; k < 30; k++) {
        const now = Number((await step.textContent())!.match(/\d+/)![0]);
        if (now === i) return;
        if (now < i) await next.click();
        else await solution.getByRole("button", { name: /^(Back|Terug)$/ }).click();
      }
      throw new Error(`no step ${i}`);
    };
    const toEnd = async () => {
      while (await next.isVisible()) await next.click();
    };
    const openList = async () => {
      await whichPart.click();
      await expect(list).toBeVisible();
    };
    /** Through the whole way of the lesson that is on the screen; the number of questions in it. */
    const walk = async (name: string, answerIt: boolean) => {
      let asked = 0;
      for (let i = 0; i < 30; i++) {
        await measure(`${name} ${i + 1}`, lesson);
        if (i === 0) await shot(`${name}-first`);
        const keys = lesson.locator("[data-act=key]:not(:disabled)");
        if ((await says.getAttribute("data-state")) === "ask" && (await keys.count()) > 1) {
          asked++;
          await shot(`${name}-question`);
          if (answerIt) {
            // A wrong tap: a kind reply, and the question stays. Then another one.
            await keys.first().click();
            if ((await says.getAttribute("data-state")) === "look-again")
              await shot(`${name}-reply`);
          }
        }
        const showMe = lesson.getByTestId("act-show-me");
        if (await showMe.isVisible()) await showMe.click();
        await expect(showMe).toHaveCount(0);
        const finish = lesson.getByRole("button", { name: backTo });
        if (await finish.isVisible()) {
          // The last step is about the child's own number.
          await expect(says).toContainText(String(n));
          await measure(`${name} last`, lesson);
          await shot(`${name}-last`);
          return asked;
        }
        await lesson.getByRole("button", { name: /^(Next|Volgende)$/ }).click();
      }
      throw new Error("the lesson has no end");
    };

    await page.goto(`/kids/practice/${sessionId}`);
    const choices = page.getByTestId("choices").filter({ visible: true }).getByRole("button");
    await expect(choices.first()).toBeVisible();
    const texts = (await choices.allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
    await choices.nth(texts.findIndex((t) => t !== answer)).click();
    const giveUp = page.getByTestId("show-answer").filter({ visible: true });
    await expect(giveUp).toBeVisible();
    // Still a secret: no solution, and nothing about its parts.
    await expect(page.getByText(title)).toHaveCount(0);
    await giveUp.click();

    // Not at the first step; from where the other way is offered.
    await expect(solution.getByTestId("right-answer")).toContainText(answer);
    await expect(whichPart).toHaveCount(0);
    await measure("step 1");
    await shot("solution-step1");
    await goTo(3);
    await expect(whichPart).toHaveText(title);
    await expect(solution.getByRole("button", { name: OTHER })).toBeVisible();
    await measure("step 3");
    await shot("solution-step3");

    await openList();
    await expect(list.getByRole("button")).toHaveCount(KEYS.length + 1);
    await expect(list.getByText(title)).toBeFocused();
    await expect(list).toHaveAccessibleName(title);
    // One clear way back under the choices, and no second cross beside the one of the round.
    await expect(list.getByRole("button").last()).toHaveText(backTo);
    await measure("choices");
    await shot("choices");
    // From here the connection is gone: whatever the page asks for does not come. Nothing is asked.
    const asked: string[] = [];
    const cut = (route: Route) => {
      asked.push(route.request().url());
      return route.abort();
    };
    await page.route("**/*", cut);
    // Away with the keyboard: back at the button, at the same step.
    await page.keyboard.press("Escape");
    await expect(list).toHaveCount(0);
    await expect(whichPart).toBeFocused();
    await expect(step).toHaveText(/\D3 (of|van) /);

    const kept = () => page.evaluate(() => JSON.stringify([sessionStorage, localStorage]));
    const before = await kept();
    for (const key of ["prime", "factors", "divide", "stop"] as const) {
      // From the last step, so that the part can go back to its own step.
      await toEnd();
      await openList();
      await list.getByTestId(`part-${key}`).click();
      await expect(lesson).toBeVisible();
      // The keyboard is in the lesson, and the page behind it is out of reach.
      await expect
        .poll(() => lesson.evaluate((d) => d.contains(document.activeElement)))
        .toBe(true);
      expect(await walk(key, true)).toBe(1);
      await lesson.getByRole("button", { name: OTHER }).click();
      expect(await walk(`${key}-way2`, false)).toBe(0);
      await lesson.getByRole("button", { name: backTo }).click();
      await expect(lesson).toHaveCount(0);
      await expect(list).toHaveCount(0);
      await expect(step).toHaveText(new RegExp(`\\D${back[key]} (of|van) `));
      await expect(whichPart).toBeFocused();
      await measure(`back from ${key}`);
      await shot(`back-from-${key}`);
    }

    // From an earlier step the child stays there: nothing that was not seen yet is jumped over.
    await goTo(3);
    await openList();
    await list.getByTestId("part-prime").click();
    await walk("prime-early", false);
    await lesson.getByRole("button", { name: backTo }).click();
    await expect(step).toHaveText(/\D3 (of|van) /);

    // Nothing kept in the browser either: no lesson counts as "taught".
    expect(await kept()).toBe(before);

    // Closed half-way: the step where the child was, never out of the round.
    await goTo(4);
    await openList();
    await list.getByTestId("part-stop").click();
    await lesson.getByRole("button", { name: /^(Close|Maak toe)$/ }).click();
    await expect(lesson).toHaveCount(0);
    await expect(step).toHaveText(/\D4 (of|van) /);
    await expect(whichPart).toBeFocused();

    // "I'm not sure": the other way through the same question, and back again at its end.
    await openList();
    await list.getByTestId("part-unsure").click();
    await expect(step).toHaveText(/\D1 (of|van) /);
    await expect(solution.getByTestId("solution-says")).toBeFocused();
    await expect(solution.getByTestId("solution-says")).toContainText(/Another way|Ander manier/);
    await expect(whichPart).toBeVisible();
    await expect(solution.getByRole("button", { name: FIRST })).toBeVisible();
    await measure("second way, step 1");
    await shot("unsure-first");
    await toEnd();
    await shot("unsure-last");
    await expect(whichPart).toBeVisible();
    // From this way a part comes back to this way.
    const end = Number((await step.textContent())!.match(/\d+/)![0]);
    await openList();
    await list.getByTestId("part-stop").click();
    await walk("stop-from-tiles", false);
    await lesson.getByRole("button", { name: backTo }).click();
    await expect(step).toHaveText(new RegExp(`(of|van) ${end}$`));
    await toEnd();
    await openList();
    await list.getByTestId("part-unsure").click();
    await expect(step).not.toHaveText(new RegExp(`(of|van) ${end}$`));
    // The keyboard goes to the step when its button goes away: the other way, and back to step 1.
    await goTo(3);
    await solution.getByRole("button", { name: OTHER }).click();
    await expect(solution.getByTestId("solution-says")).toBeFocused();
    await solution.getByRole("button", { name: FIRST }).click();
    await expect(solution.getByTestId("solution-says")).toBeFocused();
    await next.click();
    await solution.getByRole("button", { name: /^(Back|Terug)$/ }).click();
    await expect(solution.getByTestId("solution-says")).toBeFocused();
    // A double tap on the last "Next step" does not leave the solution.
    const steps = Number((await step.textContent())!.match(/(\d+)$/)![1]);
    await goTo(steps - 1);
    await next.dblclick();
    await expect(solution.getByTestId("try-new")).toBeFocused();
    await expect(step).toHaveText(new RegExp(`\\D${steps} (of|van) `));
    await expect(whichPart).toBeVisible();
    await measure("last step");
    await shot("solution-last");

    // A phone on its side: everything can be reached by scrolling.
    await page.setViewportSize({ width: 667, height: 375 });
    await openList();
    await shot("side-choices");
    for (const key of KEYS) {
      const button = list.getByTestId(`part-${key}`);
      await button.scrollIntoViewIfNeeded();
      await expect(button).toBeInViewport({ ratio: 1 });
    }
    await list.getByTestId("part-prime").click();
    await expect(lesson).toBeVisible();
    await shot("side-lesson");
    const close = lesson.getByRole("button", { name: /^(Close|Maak toe)$/ });
    await close.scrollIntoViewIfNeeded();
    await close.click();
    await page.setViewportSize({ width: 375, height: 553 });

    // All of it played without the internet, and nothing was asked for. Then it comes back.
    expect(asked).toEqual([]);
    await page.unroute("**/*", cut);
    await page.waitForTimeout(400);

    // And on with the round, as before: one new question, with no number of it said here.
    await solution.getByTestId("try-new").click();
    await expect(solution).toHaveCount(0);
    await expect(page.getByTestId("prompt")).not.toContainText(String(n));
    await expect(page.getByTestId("right-answer")).toHaveCount(0);
    await choices.first().click();
    await expect(page.locator("[data-outcome]")).toBeVisible({ timeout: 8_000 });
    expect(wrong).toEqual([]);
  });

/** Sideways only: with big letters a child scrolls down, but never to the side. */
const sideways = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    if (document.documentElement.scrollWidth > innerWidth) out.push("too wide");
    const box = document.querySelector("[data-testid=tutor-do], [data-testid=own-solution]")!;
    const inside = document.querySelector("[data-testid=tutor-do]") ?? box;
    const seen: { name: string; r: DOMRect; row: Element | null }[] = [];
    for (const b of inside.querySelectorAll("button")) {
      // The words themselves, which can run out of their button.
      const range = document.createRange();
      range.selectNodeContents(b);
      const words = b.textContent ? range.getBoundingClientRect() : b.getBoundingClientRect();
      const r = b.getBoundingClientRect();
      const name = b.textContent || b.ariaLabel || "";
      if (Math.min(r.left, words.left) < -1 || Math.max(r.right, words.right) > innerWidth + 1)
        out.push(`off the side: ${name}`);
      for (const s of seen)
        // In one row: a long lesson may scroll behind the buttons that stay at the bottom.
        if (
          s.row === b.parentElement &&
          words.left < s.r.right - 1 &&
          s.r.left < words.right - 1 &&
          words.top < s.r.bottom - 1 &&
          s.r.top < words.bottom - 1
        )
          out.push(`over each other: ${s.name} / ${name}`);
      seen.push({ name, r: words, row: b.parentElement });
    }
    return out;
  });

for (const { n, af, answer, backTo } of CASES)
  test(`${n}, ${af ? "Afrikaans" : "English"}: after a second mistake, with big letters, and on other screens`, async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const sessionId = await roundFor(page, n, af);
    const shot = async (name: string) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: `${process.env.SHOTS}/${n}-${af ? "af" : "en"}-${name}.png`,
        });
    };
    const solution = page.getByTestId("own-solution");
    const next = solution.getByTestId("solution-next");
    const lesson = page.getByTestId("tutor-do");
    await page.goto(`/kids/practice/${sessionId}`);
    const choices = page.getByTestId("choices").filter({ visible: true }).getByRole("button");
    await expect(choices.first()).toBeVisible();
    const texts = (await choices.allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
    const misses = texts.flatMap((t, k) => (t === answer ? [] : [k]));
    await choices.nth(misses[0]).click();
    await expect(page.getByTestId("show-answer").filter({ visible: true })).toBeVisible();
    await choices.nth(misses[1]).click();
    await expect(solution.getByTestId("right-answer")).toContainText(answer);
    await shot("second-mistake");
    await next.click();
    await next.click();
    const letters = (size: string) =>
      page.evaluate((s) => void (document.documentElement.style.fontSize = s), size);
    const faults: string[] = [];
    const look = async (name: string) => {
      for (const x of await sideways(page)) faults.push(`${name}: ${x}`);
      await shot(name);
    };
    for (const [name, width, height, size] of [
      ["320-wide", 320, 568, ""],
      ["letters-200", 375, 553, "200%"],
      ["side", 667, 375, ""],
      ["tablet", 768, 1024, ""],
      ["desktop", 1280, 800, ""],
    ] as const) {
      await page.setViewportSize({ width, height });
      await letters(size);
      await solution.getByTestId("which-part").scrollIntoViewIfNeeded();
      await look(`${name}-step3`);
      await solution.getByRole("button", { name: OTHER }).click();
      await look(`${name}-second-way`);
      await solution.getByRole("button", { name: FIRST }).click();
      await next.click();
      await next.click();
      await solution.getByTestId("which-part").click();
      await look(`${name}-choices`);
      await solution.getByTestId("part-stop").click();
      await expect(lesson).toBeVisible();
      const end = lesson.getByRole("button", { name: backTo });
      for (let k = 0; k < 12 && !(await end.isVisible()); k++) {
        const showMe = lesson.getByTestId("act-show-me");
        if (await showMe.isVisible()) await showMe.click();
        await lesson.getByRole("button", { name: /^(Next|Volgende)$/ }).click();
      }
      await look(`${name}-part-last`);
      // Whole lines of the step's words are on the screen at once, with nothing over them; the rest
      // of the words and the buttons come with one scroll.
      const says = lesson.getByTestId("tutor-says");
      const free = await says.evaluate((p) => {
        const r = p.getBoundingClientRect();
        const x = r.left + r.width / 2;
        let y = Math.max(0, r.top + 1);
        const from = y;
        while (y < Math.min(r.bottom, innerHeight) && p.contains(document.elementFromPoint(x, y)))
          y += 2;
        return { top: r.top, share: (y - from) / Math.min(r.height, innerHeight * 0.6) };
      });
      if (free.top < -1 || free.share < 0.95) faults.push(`${name}: words ${JSON.stringify(free)}`);
      for (const b of [lesson.getByRole("button", { name: /^(Watch again|Kyk weer)$/ }), end]) {
        await b.scrollIntoViewIfNeeded();
        await expect(b).toBeInViewport({ ratio: 1 });
      }
      await look(`${name}-part-last-buttons`);
      await end.click();
      await expect(lesson).toHaveCount(0);
      await expect(solution.getByTestId("solution-step")).toHaveText(/\D3 (of|van) /);
    }
    expect(faults).toEqual([]);
  });
