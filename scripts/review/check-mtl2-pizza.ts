import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { chromium, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const source = readFileSync("docs/specs/master-teaching-library/mtl2-pizza.html", "utf8");
const out = "artifacts/mtl2-pizza";
mkdirSync(out, { recursive: true });
writeFileSync(out + "/mtl2-pizza.html", source);
const invariant = (value: unknown, msg: string) => {
  if (!value) throw Error(msg);
};
async function audit(page: Page, lang: string, width: number, stage: string) {
  invariant(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    stage + " horizontal overflow",
  );
  invariant((await page.locator("html").getAttribute("lang")) === lang, stage + " language");
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  invariant(
    result.violations.length === 0,
    stage + " axe violations: " + result.violations.map((x) => x.id).join(","),
  );
}
async function main() {
  const browser = await chromium.launch();
  const results: { language: string; width: number; score: string; auditStages: number }[] = [];
  try {
    for (const language of ["en", "af"])
      for (const width of [320, 768]) {
        const context = await browser.newContext({
          viewport: { width, height: 900 },
          reducedMotion: "reduce",
        });
        const page = await context.newPage();
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        const click = async (id: string) => page.getByTestId(id).click();
        await page.setContent(source);
        if (language === "af") await page.locator('[data-lang="af"]').click();
        const focus = async (stage: string, tokens: string[], held: string[] = []) => {
          invariant(
            (await page.getByTestId("spotlight").getAttribute("data-focus-stage")) === stage,
            "incorrect spotlight stage " + stage,
          );
          for (const token of tokens)
            invariant(
              (await page.locator('[data-number="' + token + '"].focus-token').count()) === 1,
              "missing active number " + token,
            );
          for (const token of held)
            invariant(
              (await page.locator('[data-number="' + token + '"].hold-token').count()) === 1,
              "missing fixed number " + token,
            );
          invariant(
            (await page.getByTestId("spotlight").locator("dt").count()) === 3,
            "missing Look/Why/Do or Check",
          );
        };
        await focus("intro", ["first-denominator", "second-denominator", "operator"]);
        await audit(page, language, width, "intro");
        await click("next");
        await click("more");
        invariant(
          (await page.locator('[role="status"]').innerText()) !== "",
          "wrong prediction feedback absent",
        );
        invariant((await page.getByTestId("next").count()) === 0, "prediction skipped");
        await click("same");
        await click("next");
        await focus("cut", ["first-denominator", "second-denominator"], ["second-numerator"]);
        invariant(
          (await page.locator('svg [data-filled="true"]').count()) === 2,
          "initial pizza piece count",
        );
        await click("cut");
        await focus("cutDone", [
          "scaled-numerator",
          "scaled-denominator",
          "renamed-numerator",
          "renamed-denominator",
        ]);
        invariant(
          (await page.locator('svg [data-filled="true"]').count()) === 3,
          "cut quantity count",
        );
        await audit(page, language, width, "cut");
        if (width === 320)
          await page.screenshot({ path: out + "/cut-" + language + ".png", fullPage: true });
        await click("next");
        await focus(
          "join",
          ["first-numerator", "second-numerator", "operator"],
          ["first-denominator", "second-denominator"],
        );
        for (let i = 0; i < 3; i++) {
          const radii = await page
            .locator('svg [data-whole="true"]')
            .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("r")));
          invariant(
            radii.length === 3 && new Set(radii).size === 1,
            "source and destination whole sizes differ",
          );
          invariant(
            (await page.locator('svg [data-filled="true"]').count()) === 3,
            "quarter conservation during move",
          );
          invariant(
            (await page.locator('svg [data-focus-piece="true"]').count()) === 1,
            "next quarter not uniquely highlighted",
          );
          await click("move");
        }
        invariant(
          (await page.locator('svg [data-filled="true"]').count()) === 3,
          "joined quarter count",
        );
        invariant(
          (await page.locator('svg [data-focus-piece="true"]').count()) === 0,
          "finished move still highlights source",
        );
        await focus("joined", ["first-numerator", "second-numerator"]);
        await audit(page, language, width, "join");
        if (width === 320)
          await page.screenshot({ path: out + "/join-" + language + ".png", fullPage: true });
        await click("next");
        await click("denom-6");
        invariant((await page.getByTestId("next").count()) === 0, "denominator bypass");
        await click("denom-4");
        await focus(
          "solved",
          ["first-numerator", "second-numerator", "result-numerator"],
          ["result-denominator"],
        );
        await click("next");
        await focus("sense", ["comparison"]);
        await click("smaller");
        await click("bigger");
        await focus("checked", ["comparison"]);
        await click("next");
        await focus("guided", ["first-denominator", "second-denominator"]);
        await click("guided-cut");
        await focus(
          "guidedCount",
          ["first-numerator", "second-numerator"],
          ["first-denominator", "second-denominator"],
        );
        await click("guided-4");
        invariant((await page.getByTestId("next").count()) === 0, "guided check bypass");
        await click("guided-5");
        await audit(page, language, width, "guided");
        await click("next");
        invariant(
          (await page.getByTestId("spotlight").count()) === 0,
          "teaching cues in independent assessment",
        );
        await page.getByTestId("response").fill("1/0");
        await click("submit");
        invariant((await page.getByTestId("response").count()) === 1, "invalid response advanced");
        await audit(page, language, width, "independent");
        await page.getByTestId("response").fill("3/6");
        await click("submit");
        invariant(
          (await page.locator('[role="status"]').innerText()) === "",
          "feedback leaked before second check",
        );
        invariant(
          (await page.getByTestId("spotlight").count()) === 0,
          "teaching cues in second assessment",
        );
        await page.getByTestId("response").fill("6/10");
        await page.getByTestId("response").press("Enter");
        invariant(
          (await page.getByTestId("score").innerText()) === "2 / 2",
          "equivalent answers not accepted",
        );
        await audit(page, language, width, "result");
        if (width === 320)
          await page.screenshot({ path: out + "/result-" + language + ".png", fullPage: true });
        await click("restart");
        invariant((await page.getByTestId("score").count()) === 0, "restart did not reset");
        await focus("intro", ["first-denominator", "second-denominator"]);
        invariant(errors.length === 0, "page error " + errors.join(","));
        results.push({ language, width, score: "2 / 2", auditStages: 6 });
        await context.close();
      }
  } finally {
    await browser.close();
  }
  const summary = {
    runs: results.length,
    automatedAccessibilityChecks: results.reduce((n, x) => n + x.auditStages, 0),
    languages: ["en", "af"],
    widths: [320, 768],
    releaseAllowed: false,
    guidedAttentionChecks: true,
    educatorApproved: false,
    nativeMobileVerified: false,
  };
  writeFileSync(out + "/summary.json", JSON.stringify({ summary, results }, null, 2) + "\n");
  console.log("MTL2_RESULT " + JSON.stringify(summary));
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
