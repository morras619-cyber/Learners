/** Accessibility checks shared by the e2e tests (Stage 7). */
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export async function check(page: Page, name: string) {
  await page.waitForLoadState("networkidle");
  // Next.js swaps the page title while moving between screens; check the settled page.
  // (document.title: a title that depends on the request is streamed into the body, not the head.)
  await page.waitForFunction(() => !!document.title);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    // Next.js keeps earlier screens in the page, hidden; only check what is shown.
    .exclude("[hidden]")
    .analyze();
  const problems = results.violations.map(
    (v) =>
      `${name}: ${v.id} (${v.impact}) - ${v.help} - ${v.nodes.map((n) => n.target).join(", ")}`,
  );
  expect(problems, problems.join("\n")).toEqual([]);
}

/** Children's screens: every visible button and link is at least 48px tall (CLAUDE.md). */
export async function bigTargets(page: Page, name: string) {
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main a, main button, main summary, main input")]
      .filter((el) => (el as HTMLElement).offsetParent !== null)
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.height < 48)
      .map(
        ({ el, r }) =>
          `${el.tagName} "${(el.textContent ?? "").trim().slice(0, 30)}" ${Math.round(r.height)}px`,
      ),
  );
  expect(small, `${name}: small touch targets`).toEqual([]);
}
