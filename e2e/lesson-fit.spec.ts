/**
 * Every step of a "Show me how" lesson fits a small phone: the words, the picture, the answers and
 * the buttons are in sight without scrolling, nothing is cut off or behind a button, places to tap
 * are at least 48 px, and the "Prototype" line stays. One lesson of every maths kind, each in one
 * grade (odd grades in English, even grades in Afrikaans), measured at two sizes.
 */
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";
import type { Round } from "./seed-question-rounds";

const SIZES = [
  { width: 390, height: 664 },
  { width: 375, height: 553 },
];
test.use({ viewport: SIZES[0], actionTimeout: 20_000, reducedMotion: "reduce" });
test.beforeEach(({ page }) => freshVisitor(page));

/** Every kind once, in the first grade that has it. */
const seen = new Set<string>();
const KINDS = [1, 2, 3, 4, 5, 6, 7].map((grade) => {
  const file = `data/curriculum/grade${grade}_maths_question_templates.json`;
  const { questions } = JSON.parse(readFileSync(file, "utf8")) as {
    questions: { templateKey: string }[];
  };
  const fresh = [...new Set(questions.map((q) => q.templateKey))].filter((k) => !seen.has(k));
  fresh.forEach((k) => seen.add(k));
  return { grade, kinds: fresh };
});

async function child(page: Page, grade: number, afrikaans: boolean): Promise<string> {
  await signUpConfirmedParent(page, uniqueEmail("fit"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption(String(grade));
  // A Grade 7 parent chooses two of the four art forms.
  if (grade === 7)
    for (const form of ["Dance", "Music"]) await page.getByRole("checkbox", { name: form }).check();
  if (afrikaans) await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
  await page.getByRole("radio", { name: /^English Home Language/ }).check();
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.goto("/account/calendar");
  const id = (await page.getByRole("link", { name: /^Add for/ }).getAttribute("href"))!
    .split("/")
    .pop()!;
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Lindi/ }).click();
  for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home/);
  return id;
}

/** What does not fit on the screen now, in words. */
function faults(): string[] {
  const d = document.querySelector<HTMLElement>("[data-testid=tutor-do]")!;
  const out: string[] = [];
  if (d.scrollHeight > d.clientHeight) out.push(`too tall: ${d.scrollHeight - d.clientHeight}`);
  if (d.scrollWidth > d.clientWidth) out.push(`too wide: ${d.scrollWidth - d.clientWidth}`);
  const onScreen = (r: DOMRect) =>
    r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
  for (const b of d.querySelectorAll("button")) {
    const r = b.getBoundingClientRect();
    const name = (b.getAttribute("aria-label") || b.innerText).slice(0, 20);
    if (r.width < 47.5 || r.height < 47.5) out.push(`small button: ${name}`);
    if (!onScreen(r)) out.push(`button off the screen: ${name}`);
    else if (!b.disabled) {
      const top = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
      if (top && !b.contains(top) && !top.closest("[data-act]")) out.push(`covered: ${name}`);
    }
    if (b.dataset.act === "key" && b.scrollWidth > b.clientWidth + 1) out.push(`cut: ${name}`);
  }
  const scene = d.querySelector("[data-testid=tutor-scene]")!;
  const box = scene.getBoundingClientRect();
  for (const e of scene.querySelectorAll<HTMLElement>("*")) {
    if (e.closest(".act-hand, .sr-only, button") || (e.childElementCount && e.tagName !== "text"))
      continue;
    const r = e.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    const past = Math.max(
      box.left - r.left,
      box.top - r.top,
      r.right - box.right,
      r.bottom - box.bottom,
    );
    if (past > 5) out.push(`outside the picture: ${e.textContent || e.tagName}`);
    // Not inside a drawing: there the browser does not count these widths in the same measure.
    if (!e.closest("svg") && e.clientWidth && e.scrollWidth > e.clientWidth + 2)
      out.push(`spills: ${e.textContent}`);
  }
  if (!onScreen(d.querySelector("[role=note]")!.getBoundingClientRect()))
    out.push("the Prototype line is out of sight");
  return out;
}

for (const { grade, kinds } of KINDS)
  test(`Grade ${grade}: every step of ${kinds.length} kinds of lesson fits a small phone`, async ({
    page,
  }) => {
    test.setTimeout(60_000 + kinds.length * 30_000);
    const id = await child(page, grade, grade % 2 === 0);
    const out = execFileSync("npx", ["tsx", "e2e/seed-question-rounds.ts", id, "round", ...kinds], {
      encoding: "utf8",
    });
    const rounds = JSON.parse(out.trim().split("\n").pop()!) as Round[];
    expect(rounds.map((r) => r.kind).sort()).toEqual([...kinds].sort());
    const lesson = page.getByTestId("tutor-do");
    const wrong: string[] = [];
    let measured = 0;
    const measure = async (where: string) => {
      for (const size of SIZES) {
        await page.setViewportSize(size);
        await page.evaluate(
          () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
        );
        for (const x of await page.evaluate(faults)) wrong.push(`${where} ${size.height}: ${x}`);
        measured++;
      }
    };
    for (const { sessionId, kind } of rounds) {
      await page.goto(`/kids/practice/${sessionId}`);
      await expect(page.getByTestId("prompt").filter({ visible: true })).toBeVisible();
      const open = page.getByRole("button", { name: /^(Show me how|Wys my hoe)$/ });
      await expect(async () => {
        if (!(await lesson.isVisible())) await open.filter({ visible: true }).click();
        await expect(lesson).toBeVisible({ timeout: 3_000 });
      }).toPass({ timeout: 20_000 });
      const step = lesson.getByTestId("tutor-step");
      for (const way of [1, 2]) {
        for (let i = 0; i < 40; i++) {
          const at = await step.innerText();
          const where = `${kind}, way ${way}, ${at}`;
          const showMe = lesson.getByTestId("act-show-me");
          if (await showMe.isVisible()) {
            await measure(`${where}, asking`);
            await showMe.click();
            await expect(showMe.or(lesson.getByRole("button").last())).toBeVisible();
            if ((await step.innerText()) !== at) continue; // on to the reason by itself
          }
          await measure(where);
          const next = lesson.getByRole("button", { name: /^(Next|Volgende)/ });
          if (!(await next.isVisible())) break;
          await next.click();
          await expect(step).not.toHaveText(at);
        }
        const other = lesson.getByRole("button", { name: /another way|ander manier/i });
        if (way === 2 || !(await other.isVisible())) break;
        await other.click();
      }
    }
    expect(wrong).toEqual([]);
    expect(measured).toBeGreaterThan(rounds.length * 2);
  });
