/**
 * The child's question screen on a phone (founder on a real iPhone, 25 December 2026: "I feel
 * severely overwhelmed with all the text"): the question, answers that can be read, one optional
 * help, and one sign of how far you are. Runs with the new screens on (port 3102).
 *
 * The answers are the longest the question bank has for the grade, looked at inside every card, in
 * every size and with text twice as large: a page that does not scroll sideways can still have
 * numbers running over the edge of a note.
 */
import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import {
  doubleText,
  freshVisitor,
  signUpConfirmedParent,
  topicInItsTerm,
  uniqueEmail,
} from "./helpers";
import type { Round } from "./seed-question-rounds";
import type { Stored } from "./stored-answers";

test.use({ baseURL: "http://localhost:3102", actionTimeout: 20_000 });
test.beforeEach(({ page }) => freshVisitor(page));

const SIZES = [
  [320, 568],
  [360, 740],
  [390, 844],
  [740, 360],
  [768, 1024],
  [1280, 800],
] as const;

/** A made-up child of this grade and language, signed in on the page; gives the child's id. */
async function childOf(
  page: Page,
  grade: number,
  afrikaans = false,
  email = uniqueEmail(`calm${grade}`),
) {
  await signUpConfirmedParent(page, email);
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption(String(grade));
  if (afrikaans) await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
  if (grade === 7)
    for (const art of ["Drama", "Music"])
      await page.getByRole("checkbox", { name: art, exact: true }).check();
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
  return id;
}

function rounds(childId: string, activity: string, ...kinds: string[]): Round[] {
  const out = execFileSync(
    "npx",
    ["tsx", "e2e/seed-question-rounds.ts", childId, activity, ...kinds],
    {
      encoding: "utf8",
    },
  );
  return JSON.parse(out.trim().split("\n").pop()!) as Round[];
}

const seen = (page: Page, testId: string) => page.getByTestId(testId).filter({ visible: true });

/** What the server has for this round: the answers so far, and the right and wrong next one. */
const stored = (round: Round): Stored =>
  JSON.parse(
    execFileSync("npx", ["tsx", "e2e/stored-answers.ts", round.sessionId], { encoding: "utf8" })
      .trim()
      .split("\n")
      .pop()!,
  );

async function openRound(page: Page, round: Round) {
  await page.goto(`/kids/practice/${round.sessionId}`);
  await expect(seen(page, "prompt")).toBeVisible();
  await page.waitForLoadState("networkidle");
}

/** What does not fit inside an answer card (or the question's note): words over or at the edge. */
async function cardProblems(page: Page, edge: number, smallest: number) {
  return page.evaluate(
    ({ edge, smallest }) => {
      const found: string[] = [];
      const areas = ["choices", "match", "tiles", "letters", "number-pad", "your-order"];
      const cards = [
        ...areas.flatMap((id) => [
          ...document.querySelectorAll(`[data-testid="${id}"] :is(button)`),
        ]),
        ...[...document.querySelectorAll('[data-testid="prompt"]')].map((p) => p.parentElement!),
      ].filter((c) => c.checkVisibility());
      for (const card of cards) {
        const c = card.getBoundingClientRect();
        const name = `"${(card.textContent ?? "").slice(0, 40)}"`;
        if (card.matches("button") && (c.width < 47.5 || c.height < 47.5))
          found.push(`too small to tap: ${name} ${c.width}x${c.height}`);
        const words = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        for (let n = words.nextNode(); n; n = words.nextNode()) {
          const el = n.parentElement!;
          if (!n.textContent?.trim() || el.closest(".sr-only, [aria-hidden]")) continue;
          const size = parseFloat(getComputedStyle(el).fontSize);
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const r of range.getClientRects()) {
            if (r.width < 1) continue;
            const room = Math.min(r.left - c.left, c.right - r.right);
            if (room < edge) found.push(`${Math.round(room)}px from the side of ${name}`);
            // Letters are lower than the box a browser gives them: about a seventh each way.
            if (r.top < c.top - size * 0.15 || r.bottom > c.bottom + size * 0.15)
              found.push(`over the top or bottom of ${name}`);
          }
          // The top and bottom of a fraction are a little smaller than its line.
          if (size < smallest) found.push(`only ${size}px letters: ${name}`);
        }
      }
      return { cards: cards.length, found: [...new Set(found)] };
    },
    { edge, smallest },
  );
}

for (const [grade, afrikaans] of [
  [2, false],
  [2, true],
  [6, false],
  [6, true],
  [7, false],
  [7, true],
] as const)
  test(`Grade ${grade} ${afrikaans ? "Afrikaans" : "English"}: the longest answers stay inside their cards`, async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const id = await childOf(page, grade, afrikaans);
    const all: string[] = [];
    for (const round of rounds(id, "quick", "order-numbers", "fullest")) {
      await openRound(page, round);
      const look = async (size: string, edge: number, smallest: number) => {
        const { cards, found } = await cardProblems(page, edge, smallest);
        expect(cards, `${round.kind}: cards to look at`).toBeGreaterThan(1);
        for (const f of found) all.push(`${round.kind}, ${size}: ${f}`);
      };
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        await look(`${width}px`, 6, 16);
      }
      await page.setViewportSize({ width: 360, height: 740 });
      await doubleText(page);
      await look("360px, text twice as large", 0, 32);
      await page.setViewportSize({ width: 390, height: 844 });
    }
    expect(all, all.join("\n")).toEqual([]);
  });

/** One sign of how far the child is, and none of what used to compete with the question. */
async function expectOneProgress(page: Page, text: RegExp) {
  await expect(seen(page, "progress")).toHaveText(text);
  await expect(
    page.getByText(/^(Question|Vraag) \d+( (of|van) \d+)?$/).filter({ visible: true }),
  ).toHaveCount(1);
  await expect(page.getByRole("progressbar").filter({ visible: true })).toHaveCount(0);
  const main = page.getByRole("main").filter({ visible: true });
  await expect(main.getByText(/★|saved as you go|word gestoor|^(Grade|Graad) \d$/)).toHaveCount(0);
  await expect(main.getByLabel(/^(Level|Vlak) \d/)).toHaveCount(0);
  // Still there: the prototype notice, the way out and a heading for screen readers.
  await expect(main.getByRole("note")).toBeVisible();
  await expect(main.getByRole("link", { name: /^(Close|Maak toe)$/ })).toBeVisible();
  await expect(main.getByRole("heading", { level: 1 })).toHaveCount(1);
}

test("a quick challenge: the question and all its answers together, help after them, one progress sign", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const id = await childOf(page, 6);
  const [round] = rounds(id, "quick", "order-numbers");
  await page.setViewportSize({ width: 390, height: 844 });
  await openRound(page, round);
  await expectOneProgress(page, /^Question 1 of 5$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Quick challenge, Mathematics");

  // Four lists of four nine-digit numbers and the help are on the first screen, with no scrolling.
  const answers = seen(page, "choices").getByRole("button");
  await expect(answers).toHaveCount(4);
  const help = page.getByRole("button", { name: "Show me how" }).filter({ visible: true });
  await expect(help).toHaveCount(1);
  for (const part of [seen(page, "prompt"), ...(await answers.all()), help])
    await expect(part).toBeInViewport({ ratio: 1 });
  expect((await help.boundingBox())!.y).toBeGreaterThan((await answers.last().boundingBox())!.y);

  // The buddy waits until there is an answer.
  const buddy = page.locator("main [data-animal]").filter({ visible: true });
  await expect(buddy).toHaveCount(0);
  const wrong = stored(round).next!.wrong;
  await answers.nth(Number(wrong)).click();
  await expect(seen(page, "help-again")).toBeVisible();
  await expect(help, "one way to more help").toHaveCount(1);
  await expectOneProgress(page, /^Question 1 of 5$/);
  await seen(page, "show-answer").click();
  await expect(buddy).toHaveCount(1);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expectOneProgress(page, /^Question 2 of 5$/);
});

test("other challenges, a puzzle, a practice test and a check-up: one progress sign", async ({
  page,
}) => {
  test.setTimeout(150_000);
  const id = await childOf(page, 6);
  for (const [activity, kind] of [
    ["round", "choose_one"],
    ["memory", "multiply"],
    ["mastery", "multiply"],
    ["puzzle", "puzzle.number-chain"],
  ]) {
    const [round] = rounds(id, activity, kind);
    await openRound(page, round);
    await expectOneProgress(page, /^Question 1 of 5$/);
  }

  await page.goto("/kids/subjects/MATH");
  await (await topicInItsTerm(page, /common fractions/i)).click();
  await page
    .getByRole("button", { name: /check-up/i })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/kids\/checkup\//);
  await expect(seen(page, "step-kind")).toHaveCount(1);
  // How long a check-up is follows from the answers: a total would move (H2).
  await expectOneProgress(page, /^Question 1$/);

  await page.goto("/kids/exams/MATH");
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Start a practice test" }).click();
  await expect(page).toHaveURL(/\/kids\/test\//);
  await expect(seen(page, "step-kind")).toHaveCount(1);
  await expectOneProgress(page, /^Question 1 of \d+$/);
  // The time is there for a child who looks for it, after the answers.
  const clock = seen(page, "gentle-clock");
  await expect(clock).toBeVisible();
  const last = seen(page, "choices").or(seen(page, "number-pad"));
  expect((await clock.boundingBox())!.y).toBeGreaterThan((await last.boundingBox())!.y);
});

const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name }).filter({ visible: true });

test("a second mistake: first only how it works, then the new question alone", async ({ page }) => {
  test.setTimeout(150_000);
  const id = await childOf(page, 6);
  const [round] = rounds(id, "round", "order-numbers");
  await page.setViewportSize({ width: 390, height: 664 });
  await openRound(page, round);
  const answers = seen(page, "choices").getByRole("button");
  const { right, wrong } = stored(round).next!;
  await answers.nth(Number(wrong)).click();
  // The words about the mistake have the focus and are on the screen with the question.
  await expect(seen(page, "help-again")).toBeFocused();
  await expect(seen(page, "help-again")).toBeInViewport({ ratio: 1 });
  const again = [0, 1, 2, 3].find((i) => ![Number(right), Number(wrong)].includes(i))!;
  await answers.nth(again).click();

  const explained = seen(page, "help-explained");
  const alone = async () => {
    await expect(explained).toBeInViewport({ ratio: 1 });
    await expect(explained.locator(":focus")).toHaveCount(1);
    await expect(answers).toHaveCount(0);
    await expect(button(page, /^(Hint|Show me the answer)/)).toHaveCount(0);
    // One step at a time says why. The answer itself is there once, not again as a step.
    await expect(seen(page, "right-answer")).toHaveCount(1);
    const answer = (await seen(page, "right-answer").innerText()).split(":").at(-1)!.trim();
    for (let i = 0; i < 4 && (await button(page, "Next step").count()); i++) {
      await expect(button(page, "Try a new one")).toHaveCount(0);
      await expect(button(page, "Next step")).toBeInViewport({ ratio: 1 });
      await button(page, "Next step").click();
    }
    await expect(button(page, "Try a new one")).toBeInViewport({ ratio: 1 });
    for (const step of await seen(page, "explained-step").allInnerTexts())
      expect(step).not.toMatch(new RegExp(`^[^.:]*: ${answer}\\.?$`));
  };
  await alone();
  // The drawn steps are one tap away; closed, the child is back at the same button.
  await button(page, "Show me the steps").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button(page, "Show me the steps")).toBeFocused();
  // The same after the phone opens the page again.
  await page.reload();
  await alone();

  await button(page, "Try a new one").click();
  await expect(explained).toHaveCount(0);
  await expect(seen(page, "prompt")).toBeFocused();
  for (const part of [seen(page, "prompt"), ...(await answers.all())])
    await expect(part).toBeInViewport({ ratio: 1 });
  await seen(page, "show-answer").click();
  await expect(button(page, "Next")).toBeFocused();
  // Recorded as ever: the first answer was wrong, and two tries with help followed.
  expect(stored(round)).toMatchObject({
    answered: 1,
    correct: 0,
    attempts: [{ index: 0, right: false, tries: 2 }],
  });
  await button(page, "Next").click();
  await expect(seen(page, "progress")).toHaveText("Question 2 of 5");
  await expect(seen(page, "prompt")).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

for (const motion of ["no-preference", "reduce"] as const)
  test(`an opened hint is on the screen, however long the question (motion: ${motion})`, async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await page.emulateMedia({ reducedMotion: motion });
    const id = await childOf(page, 5);
    await page.setViewportSize({ width: 390, height: 664 });
    const kinds = ["choose_one", "choose_all", "order", "match", "best_explanation"];
    for (const round of rounds(id, "round", ...kinds)) {
      await openRound(page, round);
      await button(page, "Hint").click();
      await expect(seen(page, "hint"), round.kind).toBeInViewport({ ratio: 0.99 });
      // Asking for a hint is never an answer.
      expect(stored(round).attempts, round.kind).toEqual([]);
    }
  });

/** Every number on a paired or placed answer whose own box lies over words of any answer. */
async function numbersOverWords(page: Page, area: string) {
  return page.evaluate((area) => {
    const box = [...document.querySelectorAll(`[data-testid="${area}"]`)].find((x) =>
      x.checkVisibility(),
    )!;
    const numbers = [...box.querySelectorAll("span[aria-hidden]")].filter((x) =>
      /^\d$/.test(x.textContent ?? ""),
    );
    const found: string[] = [];
    let words = 0;
    const texts = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    for (let n = texts.nextNode(); n; n = texts.nextNode()) {
      if (!n.textContent?.trim() || n.parentElement!.closest(".sr-only, [aria-hidden]")) continue;
      words++;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects())
        for (const x of numbers) {
          const b = x.getBoundingClientRect();
          // Half a pixel of rounding is not a letter that is covered.
          if (
            Math.min(r.right, b.right) - Math.max(r.left, b.left) > 0.5 &&
            Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 0.5
          )
            found.push(`${x.textContent} over "${n.textContent.slice(0, 40)}"`);
        }
    }
    return { numbers: numbers.length, words, found: [...new Set(found)] };
  }, area);
}

for (const [grade, afrikaans] of [
  [2, false],
  [6, true],
] as const)
  test(`Grade ${grade} ${afrikaans ? "Afrikaans" : "English"}: the number on a pair or a place never covers the words`, async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const id = await childOf(page, grade, afrikaans);
    const all = rounds(id, "round", "match", "order");
    expect(all.map((r) => r.kind).sort()).toEqual(["match", "order"]);
    for (const round of all) {
      await page.setViewportSize({ width: 390, height: 844 });
      await openRound(page, round);
      const area = round.kind === "match" ? "match" : "your-order";
      if (round.kind === "match") {
        const sides = seen(page, "match").locator("> div");
        const pairs = await sides.first().getByRole("button").count();
        for (let i = 0; i < pairs; i++) {
          await sides.first().getByRole("button").nth(i).click();
          await sides.last().getByRole("button").nth(i).click();
        }
      } else {
        const left = seen(page, "choices").getByRole("button");
        while (await left.count()) await left.first().click();
      }
      const look = async (what: string) => {
        for (const [width, height] of SIZES) {
          await page.setViewportSize({ width, height });
          const { numbers, words, found } = await numbersOverWords(page, area);
          expect(numbers, "a number on every paired or placed answer").toBeGreaterThan(1);
          expect(words).toBeGreaterThan(1);
          expect(found, `${round.kind}, ${what}, ${width}px`).toEqual([]);
        }
      };
      await look("its own words");
      // Longer than any answer of today: every card full from edge to edge.
      await seen(page, area).evaluate((box) => {
        for (const card of box.querySelectorAll("button")) {
          const text = [...card.childNodes].filter((x) => x.nodeType === Node.TEXT_NODE).pop()!;
          text.nodeValue = "verantwoordelikheidsbewustheid en waterbesparingsmaatreëls ".repeat(3);
        }
      });
      await look("very long words");
    }
  });

test("pictures to tap with larger text: every picture and word stays inside its card", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const id = await childOf(page, 2);
  const round = rounds(id, "round", "pictures").find((r) => r.kind === "choose_all")!;
  await openRound(page, round);
  const look = (percent: number) =>
    seen(page, "choices").evaluate((box, percent) => {
      document.documentElement.style.fontSize = `${percent}%`;
      const found: string[] = [];
      let under = 0;
      for (const card of box.querySelectorAll("button")) {
        const c = card.getBoundingClientRect();
        const [tick, face] = [...card.children].map((x) => x.getBoundingClientRect());
        if (face.top >= tick.bottom) under++;
        for (const x of card.querySelectorAll("*")) {
          const r = x.getBoundingClientRect();
          const out = Math.max(
            c.left - r.left,
            r.right - c.right,
            c.top - r.top,
            r.bottom - c.bottom,
          );
          if (out > 0.5) found.push(`${Math.round(out)}px outside its card: ${x.textContent}`);
        }
      }
      return { cards: box.querySelectorAll("button").length, under, found };
    }, percent);
  for (const [width, percent] of [
    [390, 100],
    [320, 100],
    [390, 150],
    [360, 130],
    [360, 150],
    [360, 200],
  ]) {
    await page.setViewportSize({ width, height: 800 });
    const { cards, under, found } = await look(percent);
    expect(cards).toBeGreaterThan(1);
    expect(found, `${width}px, ${percent}% text`).toEqual([]);
    // At the usual text size the picture stands beside its tick box, as always.
    if (percent === 100) expect(under, `${width}px`).toBe(0);
  }
});

for (const [grade, afrikaans, kind] of [
  [2, false, "typed"],
  [7, true, "ems.total-cost"],
  [7, false, "ems.total-cost"],
] as const)
  test(`Grade ${grade} ${afrikaans ? "Afrikaans" : "English"}: on a phone on its side no answer in a story lesson is covered, and the story can be read`, async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const id = await childOf(page, grade, afrikaans);
    // The questions with the most words: their example has a long story too.
    const [round] = rounds(id, "round", kind);
    await openRound(page, round);
    await page.setViewportSize({ width: 844, height: 390 });
    const opens = button(page, /^(Show me how|Wys my hoe)$/);
    await opens.click();
    const lesson = page.getByTestId("tutor-do");
    await expect(lesson).toBeVisible();
    const story = (await lesson.getByTestId("tutor-prompt").innerText()).length;
    expect(story).toBeGreaterThan(90);
    let asked = 0;
    for (let step = 0; step < 20; step++) {
      const keys = lesson.locator('[data-act="key"]:enabled');
      const showMe = lesson.getByTestId("act-show-me");
      for (let tries = 0; tries < 2 && (await keys.count()); tries++) {
        asked++;
        const covered = await lesson.evaluate((d) =>
          [...d.querySelectorAll<HTMLElement>('[data-act="key"]')]
            .filter((b) => {
              const r = b.getBoundingClientRect();
              const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
              return !top || !b.contains(top);
            })
            .map(
              (b) => `${b.innerText}: ${d.querySelector("[data-testid=tutor-says]")!.textContent}`,
            ),
        );
        expect(covered).toEqual([]);
        // The whole story: its last line comes into sight in its own place.
        const end = await lesson.getByTestId("tutor-prompt").evaluate((x) => {
          x.scrollTop = x.scrollHeight;
          const range = document.createRange();
          range.selectNodeContents(x);
          const last = [...range.getClientRects()].pop()!.bottom - x.getBoundingClientRect().bottom;
          const reachable = x.scrollHeight <= x.clientHeight + 1 || x.tabIndex === 0;
          x.scrollTop = 0;
          return { last, reachable };
        });
        expect(end.last).toBeLessThan(3);
        expect(end.reachable).toBe(true);
        await keys.last().click();
      }
      if (await showMe.count()) await showMe.click();
      const next = lesson.getByRole("button", { name: /^(Next|Volgende)/ });
      await expect(
        next.or(lesson.getByRole("button", { name: /ready|reg!/ })).first(),
      ).toBeVisible();
      if (!(await next.count())) break;
      await next.click();
    }
    expect(asked, "answers were looked at").toBeGreaterThan(0);
  });

test("the story of a lesson can be reached with the keyboard as soon as the phone is turned", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const id = await childOf(page, 2);
  const [round] = rounds(id, "round", "typed");
  await openRound(page, round);
  await page.setViewportSize({ width: 390, height: 844 });
  await button(page, "Show me how").click();
  const lesson = page.getByTestId("tutor-do");
  const story = lesson.getByTestId("tutor-prompt");
  const scrolls = () => story.evaluate((x) => x.scrollHeight > x.clientHeight + 1);
  const next = lesson.getByRole("button", { name: /^Next/ });
  const showMe = lesson.getByTestId("act-show-me");
  // To a step where the child does something: then the story gives up room on a phone on its side.
  while (!(await showMe.count())) await next.click();
  await expect(story).not.toHaveAttribute("tabindex");
  // Narrow enough that the story takes more than the two lines it gets.
  await page.setViewportSize({ width: 568, height: 320 });
  expect(await scrolls()).toBe(true);
  await expect(story).toHaveAttribute("tabindex", "0");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(story).not.toHaveAttribute("tabindex");
});

/** The things to choose in a science, geography, history, technology or money lesson. */
async function everyAnswerInSight(page: Page, grade: number, afrikaans: boolean, key: string) {
  const id = await childOf(page, grade, afrikaans);
  const [round] = rounds(id, "round", `id:${key}`);
  await openRound(page, round);
  const hint = button(page, /^(Hint|Wenk)$/);
  if (await hint.count()) await hint.click();
  await button(page, /^(Show me how|Wys my hoe)$/).click();
  const lesson = page.getByTestId("subject-tutor");
  await expect(lesson).toBeVisible();
  // Answers and compass letters; a place in the picture is part of the picture.
  const answers = lesson.locator("[data-act]:not([data-spot])");
  const next = lesson.getByRole("button", { name: /^(Next|Volgende)/ });
  let asked = 0;
  const look = async (when: string) => {
    for (const size of [
      { width: 844, height: 390 },
      { width: 667, height: 375 },
    ]) {
      await page.setViewportSize(size);
      const found = await lesson.evaluate((d) => {
        const foot = d.querySelector(".sticky")!.getBoundingClientRect().top;
        const out: string[] = [];
        for (const b of d.querySelectorAll<HTMLElement>("[data-act]:not([data-spot])")) {
          // After the right answer a low screen leaves out the others.
          if (!b.checkVisibility()) continue;
          const r = b.getBoundingClientRect();
          if (r.top < 0 || r.bottom > foot + 1) out.push(`behind the buttons: ${b.innerText}`);
          if (r.width < 47.5 || r.height < 47.5) out.push(`too small to tap: ${b.innerText}`);
        }
        const picture = d.querySelector("[data-testid=tutor-scene] svg")!.getBoundingClientRect();
        if (picture.height < 75 || picture.bottom > foot + 1) out.push("the picture");
        return out;
      });
      expect(found, `${size.width}px, ${when}`).toEqual([]);
    }
  };
  for (let step = 1; step < 15; step++) {
    const count = await answers.count();
    if (count) {
      asked++;
      await look(`step ${step}`);
      // After an answer: the reply may be longer than the question.
      await answers.first().click();
      if (await answers.count()) await look(`step ${step}, after an answer`);
      const run = lesson.getByTestId("run");
      if (await run.count()) await run.click();
    }
    const showMe = lesson.getByTestId("act-show-me");
    if (await showMe.count()) await showMe.click();
    if (!(await next.count())) break;
    await next.click();
  }
  expect(asked, "steps with answers were looked at").toBeGreaterThan(0);
}

for (const [what, grade, afrikaans, key] of [
  ["science, three long answers", 6, false, "NST-G6-T3-01-03-Q2"],
  ["science in Afrikaans", 6, true, "NST-G6-T3-01-03-Q2"],
  ["the letters of the compass in Afrikaans", 4, true, "SSG-G4-T2-01-04-Q5"],
] as const)
  test(`a phone on its side: every answer of a subject lesson is in sight (${what})`, async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await everyAnswerInSight(page, grade, afrikaans, key);
  });

test.describe("with the new screens switched off", () => {
  test.use({ baseURL: "http://localhost:3100" });
  test("a phone on its side: every answer of a science lesson is in sight", async ({ page }) => {
    test.setTimeout(150_000);
    await everyAnswerInSight(page, 6, false, "NST-G6-T3-01-03-Q2");
  });
});

test("large text: the child's own question stays on its board at the end of a lesson", async ({
  page,
}) => {
  test.setTimeout(150_000);
  const id = await childOf(page, 2);
  const [round] = rounds(id, "round", "typed");
  await openRound(page, round);
  await button(page, "Show me how").click();
  const lesson = page.getByTestId("tutor-do");
  const own = lesson.locator("[data-testid=tutor-scene] [data-fit]");
  const ready = lesson.getByRole("button", { name: "I'm ready!" });
  const next = lesson.getByRole("button", { name: /^Next/ });
  const showMe = lesson.getByTestId("act-show-me");
  for (let i = 0; i < 20 && !(await ready.count()); i++) {
    if (await showMe.count()) await showMe.click();
    await next.click();
  }
  expect((await own.innerText()).length).toBeGreaterThan(90);
  for (const [width, height, percent] of [
    [320, 568, 150],
    [375, 553, 200],
    [390, 844, 200],
    [844, 390, 150],
    [375, 553, 100],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate((p) => (document.documentElement.style.fontSize = `${p}%`), percent);
    const over = () =>
      lesson.evaluate((d) => {
        const board = d.querySelector("[data-testid=tutor-scene]")!.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(d.querySelector("[data-testid=tutor-scene] [data-fit]")!);
        return [...range.getClientRects()].filter(
          (r) =>
            r.top < board.top - 1 ||
            r.bottom > board.bottom + 1 ||
            r.left < board.left ||
            r.right > board.right,
        ).length;
      });
    await expect.poll(over, `${width}px, ${percent}% text`).toBe(0);
  }
});

/** Presses Tab often enough to go round, and says what got the focus outside the window. */
async function tabsOutside(page: Page, window: string) {
  const found: string[] = [];
  for (const key of ["Tab", "Shift+Tab"])
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press(key);
      const out = await page.evaluate((window) => {
        const at = document.activeElement;
        // The end of the page: the browser's own buttons come next, then the window again.
        if (!at || at === document.body || at === document.documentElement) return "";
        return at.closest(window) ? "" : (at.textContent || at.tagName).slice(0, 40);
      }, window);
      if (out) found.push(`${key}: ${out}`);
    }
  return found;
}

for (const [grade, kind, window] of [
  [6, "order-numbers", "tutor-do"],
  [6, "id:NST-G6-T3-01-03-Q2", "subject-tutor"],
  [2, "choose_all", "word-tutor"],
] as const)
  test(`the keyboard stays in the lesson window and comes back after it (${window})`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const id = await childOf(page, grade);
    const [round] = rounds(id, "round", kind);
    await openRound(page, round);
    const hint = button(page, "Hint");
    if (await hint.count()) await hint.click();
    const opens = button(page, "Show me how");
    await opens.focus();
    await page.keyboard.press("Enter");
    const lesson = page.getByTestId(window);
    await expect(lesson).toBeVisible();
    await expect
      .poll(() => lesson.evaluate((d) => d.contains(document.activeElement)), "focus goes in")
      .toBe(true);
    expect(await tabsOutside(page, `[data-testid="${window}"]`)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(lesson).toHaveCount(0);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.closest("main") !== null), "and back")
      .toBe(true);
    await expect(page.locator("main [inert], [inert] main")).toHaveCount(0);
  });

test("Exam Centre: with the keyboard no topic hides behind the start button", async ({ page }) => {
  test.setTimeout(90_000);
  await childOf(page, 6);
  await page.goto("/kids/exams/MATH");
  const terms = page.locator("main details > summary").filter({ visible: true });
  await expect(terms.first()).toBeVisible();
  for (const term of await terms.all())
    if (!(await term.evaluate((x) => (x.parentElement as HTMLDetailsElement).open)))
      await term.click();
  const start = page.locator("main form button[type=submit]").filter({ visible: true });
  for (const size of [
    { width: 390, height: 844 },
    { width: 844, height: 390 },
  ]) {
    await page.setViewportSize(size);
    await terms.first().focus();
    let looked = 0;
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press("Tab");
      if (await start.evaluate((x) => x === document.activeElement)) break;
      const hidden = await page.evaluate(() => {
        const at = document.activeElement!;
        const row = (at.closest("label") ?? at).getBoundingClientRect();
        const stay = at.closest("form")!.querySelector("button[type=submit]")!;
        return row.bottom > stay.getBoundingClientRect().top + 1 ? row.bottom : 0;
      });
      expect(hidden, `${size.width}px, stop ${i + 1}`).toBe(0);
      looked++;
    }
    expect(looked).toBeGreaterThan(8);
  }
});

test("ordinary words stay whole; only the narrow columns of a match may split a long one", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const id = await childOf(page, 6, true);
  const all = rounds(id, "round", "choose_all", "order", "match");
  expect(all.map((r) => r.kind).sort()).toEqual(["choose_all", "match", "order"]);
  for (const round of all) {
    await openRound(page, round);
    const card = seen(page, round.kind === "match" ? "match" : "choices").getByRole("button");
    if (round.kind === "order") {
      await card.first().click();
      await expect(seen(page, "your-order").getByRole("button")).toHaveCSS("hyphens", "manual");
    }
    await expect(card.first()).toHaveCSS("hyphens", round.kind === "match" ? "auto" : "manual");
  }
});

test("a no-hints challenge: nothing covers the answer, and the notice is said on opening", async ({
  page,
}) => {
  test.setTimeout(150_000);
  const id = await childOf(page, 6);
  const [round] = rounds(id, "mastery", "order-numbers");
  await openRound(page, round);
  const notice = page.getByText(/^No hints in this challenge/).filter({ visible: true });
  await expect(notice).toBeVisible();
  await expect(button(page, /^(Hint|Show me how)$/)).toHaveCount(0);
  await seen(page, "choices")
    .getByRole("button")
    .nth(Number(stored(round).next!.wrong))
    .click();
  await expect(page.locator("[data-result=wrong]").filter({ visible: true })).toBeVisible();
  // The lesson used to open by itself after 1.2 seconds.
  await page.waitForTimeout(2_000);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button(page, "Show me the steps").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect(button(page, "Show me the steps")).toBeFocused();
  await button(page, "Next").click();
  await expect(seen(page, "progress")).toHaveText("Question 2 of 5");
  await expect(notice).toHaveCount(0);
  // Left, and carried on later in the same open app: said again.
  await page.getByRole("link", { name: "Close" }).filter({ visible: true }).click();
  await expect(page).not.toHaveURL(/practice/);
  await page.goBack();
  await expect(seen(page, "progress")).toHaveText("Question 2 of 5");
  await expect(notice).toBeVisible();
  await page.reload();
  await expect(notice).toBeVisible();
});

test("a teaching sitting: one progress sign, the kind of step, the question and one main action", async ({
  page,
}) => {
  test.setTimeout(150_000);
  const email = uniqueEmail("calmsitting");
  await childOf(page, 6, false, email);
  execFileSync("npx", ["tsx", "e2e/seed-journey.ts", email, "Lindi"], { stdio: "inherit" });
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/kids/subjects/MATH");
  await page
    .getByRole("link", { name: "COMMON FRACTIONS" })
    .filter({ visible: true })
    .first()
    .click();
  await seen(page, "journey-cards")
    .getByRole("button", { name: /Let's learn this/ })
    .click();
  await expect(page).toHaveURL(/\/kids\/lesson\//);
  const done = button(page, "I've got it!");
  for (let i = 0; i < 12 && !(await done.isVisible()); i++) await button(page, /^Next/).click();
  await done.click();
  await expect(page).toHaveURL(/\/kids\/journey\//);

  const main = page.getByRole("main").filter({ visible: true });
  await expect(seen(page, "progress")).toHaveText("Question 1");
  await expect(seen(page, "step-kind")).toHaveText("On my own");
  await expect(seen(page, "journey-mode")).toHaveText(/on your own/);
  await expect(main.getByRole("note")).toBeVisible();
  await expect(main.getByLabel("Close")).toBeVisible();
  // The lesson's name is there for a screen reader, not over the question.
  const title = main.getByRole("heading", { level: 1 });
  await expect(title).toHaveText(/^Let's learn this together/);
  expect((await title.boundingBox())!.height).toBeLessThan(2);
  await expect(main.getByText("Mathematics", { exact: true })).toHaveCount(0);
  expect((await main.locator("[data-animal]").boundingBox())!.width).toBeLessThanOrEqual(48);

  await button(page, "I'm not sure yet").click();
  await button(page, /^(Next|See my results)$/).click();
  await expect(seen(page, "progress")).toHaveText("Question 2");
  // The whole sentence is said once; the short tag stays, so "on my own" is always clear.
  await expect(seen(page, "journey-mode")).toHaveCount(0);
  await expect(seen(page, "step-kind")).toHaveText("On my own");
  await expect(seen(page, "prompt")).toBeFocused();
});

test("Grades 1 to 3 get bigger places to tap", async ({ page }) => {
  test.setTimeout(150_000);
  const id = await childOf(page, 2);
  const [round] = rounds(id, "round", "true_false", "choose_one");
  await openRound(page, round);
  const answers = seen(page, "choices").getByRole("button");
  for (const a of await answers.all())
    expect((await a.boundingBox())!.height).toBeGreaterThanOrEqual(76);
  const main = page.getByRole("main").filter({ visible: true });
  await expect(main.locator("xpath=..")).toHaveAttribute("data-grades", "young");
  await expect(main.getByRole("button", { name: /^(Hint|Show me how)$/ })).toHaveCount(1);
});

const small = { width: 390, height: 664 };
/** The question, everything to answer it with (Check too) and what else is named, on one screen. */
async function expectTogether(page: Page, what: string, ...ids: string[]) {
  const prompt = seen(page, "prompt");
  const answers = seen(page, "choices").or(seen(page, "number-pad")).getByRole("button");
  const check = button(page, /^(Check answer|Kontroleer my antwoord)$/);
  const parts = [prompt, ...ids.map((id) => seen(page, id)), ...(await answers.all())];
  if (await seen(page, "number-pad").isVisible()) parts.push(check);
  for (const part of parts) await expect(part, what).toBeInViewport({ ratio: 1 });
}

/** Through the whole lesson, whatever it asks; its buttons are on the screen at every step. */
async function throughLesson(page: Page, what: string) {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 40 && (await dialog.isVisible()); i++) {
    const on = dialog.getByRole("button", { name: /^(Next|Volgende|I'm ready!|Ek is reg!)/ });
    const show = dialog.getByTestId("act-show-me");
    const button = (await show.isVisible()) ? show : on;
    await expect(button, `${what}, step ${i + 1}`).toBeInViewport({ ratio: 0.99 });
    await button.click();
    await page.waitForTimeout(150);
    if (button === show) await expect(on).toBeVisible();
  }
  await expect(dialog).toHaveCount(0);
}

for (const [grade, afrikaans, kinds] of [
  [2, false, ["add-subtract-within", "missing-number"]],
  [5, true, ["add-subtract-within", "add-subtract-fractions"]],
  [7, false, ["percent-of", "add-subtract-fractions"]],
] as const)
  test(`Grade ${grade}${afrikaans ? " Afrikaans" : ""}: question, mistake, lesson and back, each on one screen`, async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const id = await childOf(page, grade, afrikaans);
    await page.setViewportSize(small);
    for (const round of rounds(id, "round", ...kinds)) {
      await openRound(page, round);
      await expectTogether(page, `${round.kind}: question`);
      const { wrong } = stored(round).next!;
      if (await seen(page, "number-pad").isVisible()) {
        for (const d of wrong)
          await seen(page, "number-pad").getByRole("button", { name: d, exact: true }).click();
        await page.keyboard.press("Enter");
      } else await seen(page, "choices").getByRole("button").nth(Number(wrong)).click();

      // The first move of the lesson, never the answer.
      await expect(seen(page, "start-tip")).toHaveText(/\S/);
      await expectTogether(page, `${round.kind}: after a mistake`, "help-again");
      const how = button(page, /^(Show me how|Wys my hoe)$/);
      await expect(how).toHaveCount(1);
      await how.click();
      await throughLesson(page, round.kind);

      // One tip, the question and the answers; the lesson again is one quiet button below them.
      await expect(seen(page, "first-move")).toBeFocused();
      await expect(seen(page, "help-again")).toHaveCount(0);
      await expect(how).toHaveCount(1);
      await expectTogether(page, `${round.kind}: back from the lesson`, "first-move");
      const last = seen(page, "choices").or(seen(page, "number-pad")).getByRole("button").last();
      expect((await how.boundingBox())!.y).toBeGreaterThan((await last.boundingBox())!.y);
      // The lesson and the tip are help: only the first answer counts as the child's own.
      expect(stored(round).attempts).toMatchObject([{ index: 0, right: false, tries: 0 }]);
    }
  });

test("a typed answer: Check is on the screen with a question of two lines or more", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const id = await childOf(page, 5, true);
  let typed = 0;
  let together = 0;
  for (const round of rounds(id, "round", "typed")) {
    await page.setViewportSize(small);
    await openRound(page, round);
    if (!(await seen(page, "number-pad").isVisible())) continue;
    typed++;
    // Up to four lines and no picture: all together. The longest puzzles and graphs may scroll.
    const lines = await seen(page, "prompt").evaluate(
      (p) => p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight),
    );
    if (lines < 4.5) {
      together++;
      await expectTogether(page, `${round.kind}: typed`);
    }
    // On the smallest phone Check may need a short scroll, and then nothing covers it.
    await page.setViewportSize({ width: 375, height: 553 });
    await page.keyboard.type("7");
    const check = button(page, "Kontroleer my antwoord");
    await check.scrollIntoViewIfNeeded();
    await expect(check).toBeInViewport({ ratio: 1 });
    await check.click({ trial: true });
  }
  expect(typed).toBeGreaterThan(1);
  expect(together).toBeGreaterThan(0);
});

test("Grade 2 pictures to choose from stand two in a row", async ({ page }) => {
  test.setTimeout(150_000);
  const id = await childOf(page, 2);
  await page.setViewportSize(small);
  let pictures = 0;
  for (const round of rounds(id, "round", "pictures")) {
    await openRound(page, round);
    const cards = seen(page, "choices").getByRole("button");
    pictures++;
    const [a, b] = [(await cards.nth(0).boundingBox())!, (await cards.nth(1).boundingBox())!];
    expect(a.y, round.kind).toBe(b.y);
    expect(a.width, round.kind).toBeGreaterThan(150);
  }
  expect(pictures).toBeGreaterThan(0);
});

test("a lesson on a small phone: its buttons stay, and nothing shows behind it", async ({
  page,
}) => {
  test.setTimeout(200_000);
  const id = await childOf(page, 7);
  await page.setViewportSize({ width: 375, height: 553 });
  const maths = ["add-subtract-fractions", "percent-of"];
  const all = rounds(id, "round", ...maths, "choose_one", "best_explanation");
  let lessons = 0;
  for (const round of all) {
    await openRound(page, round);
    if (!maths.includes(round.kind)) await button(page, "Hint").click();
    const how = button(page, "Show me how");
    if (!(await how.count())) continue; // no lesson for this kind of task
    lessons++;
    await how.click();
    const card = page.getByRole("dialog").locator("> div");
    await expect(card).toBeVisible();
    const box = (await card.boundingBox())!;
    expect(box.x, round.kind).toBeLessThanOrEqual(0);
    expect(box.width, round.kind).toBeGreaterThanOrEqual(375);
    expect(box.height, round.kind).toBeGreaterThanOrEqual(553);
    await throughLesson(page, round.kind);
    await expect(seen(page, "first-move"), round.kind).toBeInViewport({ ratio: 1 });
  }
  expect(lessons).toBeGreaterThan(1);
});

test("Grade 2: a new topic starts with the question unless there is a real lesson; its name is a child's; the end asks one thing", async ({
  page,
}) => {
  test.setTimeout(240_000);
  const id = await childOf(page, 2);
  await page.setViewportSize(small);
  process.env.FIRST_TIME = "1";
  const [old, taught] = rounds(id, "round", "repeated-addition", "add-subtract-within");
  delete process.env.FIRST_TIME;
  // Only the old steps ("Count in 2s. So the answer is 8."): they wait for a tap.
  await openRound(page, old);
  await page.waitForTimeout(2_000);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(button(page, "Show me how")).toBeVisible();
  // A drafted lesson opens by itself, and leaves one tip behind.
  await page.goto(`/kids/practice/${taught.sessionId}`);
  await throughLesson(page, taught.kind);
  await expect(seen(page, "first-move")).toBeFocused();
  await expectTogether(page, "after the opening lesson", "first-move");

  for (let i = 0; i < 5; i++) {
    const { right } = stored(taught).next!;
    if (await seen(page, "number-pad").isVisible()) {
      await page.keyboard.type(right);
      await page.keyboard.press("Enter");
    } else await seen(page, "choices").getByRole("button").nth(Number(right)).click();
    await button(page, /^(Next|See my results)$/).click();
    if (i < 4) await expect(seen(page, "progress")).toHaveText(`Question ${i + 2} of 5`);
  }
  await expect(seen(page, "good-stop")).toBeVisible();
  await expect(seen(page, "worked-on")).not.toHaveText(/context|reliably|integrat/i);
  const main = page.getByRole("main").filter({ visible: true });
  const ways = main
    .getByRole("link")
    .or(main.getByRole("button", { name: /^(Practise again)$/ }))
    .filter({ visible: true });
  // The cross at the top, "Stop for now", and at most one thing more.
  expect(await ways.count()).toBeLessThanOrEqual(3);
  await expect(button(page, "Practise again").or(seen(page, "next-step"))).toHaveCount(1);

  await page.goto("/kids/subjects/MATH");
  await expect(main.getByText("Sums", { exact: true }).first()).toBeAttached();
  await expect(main.getByText(/context-free|reliably/i)).toHaveCount(0);
});

test("two right in a row: the questions get harder without a word about it (#117)", async ({
  page,
}) => {
  test.setTimeout(150_000);
  const [round] = rounds(await childOf(page, 4), "round", "divide-remainder");
  await page.setViewportSize({ width: 390, height: 844 });
  await openRound(page, round);
  for (const last of [false, true]) {
    await seen(page, "choices")
      .getByRole("button")
      .nth(Number(stored(round).next!.right))
      .click();
    await expect(page.locator('[data-result="right"]')).toBeVisible();
    await expect(page.getByText(/level|harder/i).filter({ visible: true })).toHaveCount(0);
    if (!last) await button(page, "Next").click();
  }
});
