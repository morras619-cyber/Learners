import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { chromium, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const source = readFileSync("docs/specs/master-teaching-library/mtl3-scissors.html", "utf8");
const out = "artifacts/mtl3-scissors";
mkdirSync(out, { recursive: true });
writeFileSync(out + "/mtl3-scissors.html", source);
const assert = (v: unknown, m: string) => {
  if (!v) throw Error(m);
};
async function geometry(page: Page, expected: Record<string, [number, number]>, next: number) {
  const rows = await page.locator("svg rect[data-role]").evaluateAll((nodes) =>
    nodes.map((n) => ({
      role: n.getAttribute("data-role")!,
      x: Number(n.getAttribute("x")),
      w: Number(n.getAttribute("width")),
      filled: n.getAttribute("data-filled") === "true",
      focus: n.getAttribute("data-focus-piece") === "true",
    })),
  );
  for (const [role, [d, n]] of Object.entries(expected)) {
    const r = rows.filter((x) => x.role === role);
    assert(r.length === d && r.filter((x) => x.filled).length === n, role + " count incorrect");
    assert(
      r.every(
        (x, i) => Math.abs(x.w - 270 / d) < 1e-8 && Math.abs(x.x - (32 + (i * 270) / d)) < 1e-8,
      ),
      role + " unequal partition or whole",
    );
  }
  assert(rows.filter((x) => x.focus).length === next, "wrong number of outlined pieces");
  assert(
    rows.filter((x) => x.focus).every((x) => x.role === "remaining" && x.filled),
    "outlined piece not removable",
  );
}
async function main() {
  const browser = await chromium.launch(),
    results: { language: string; width: number; score: string; audits: number }[] = [];
  try {
    for (const language of ["en", "af"])
      for (const width of [320, 768]) {
        const ctx = await browser.newContext({
          viewport: { width, height: 900 },
          reducedMotion: "reduce",
        });
        try {
          const page = await ctx.newPage(),
            errors: string[] = [];
          page.on("pageerror", (e) => errors.push(e.message));
          const click = (id: string) => page.getByTestId(id).click();
          const focus = async (stage: string, active: string[], held: string[] = []) => {
            assert(
              (await page.getByTestId("spotlight").getAttribute("data-focus-stage")) === stage,
              "wrong spotlight stage " + stage,
            );
            for (const k of active)
              assert(
                (await page.locator('[data-number="' + k + '"].focus-token').count()) === 1,
                "missing active " + k,
              );
            for (const k of held)
              assert(
                (await page.locator('[data-number="' + k + '"].hold-token').count()) === 1,
                "missing fixed " + k,
              );
          };
          let audits = 0;
          const audit = async (stage: string) => {
            assert(
              await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
              stage + " overflow",
            );
            assert(
              (await page.locator("html").getAttribute("lang")) === language,
              "incorrect language",
            );
            const a = await new AxeBuilder({ page })
              .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
              .analyze();
            assert(
              a.violations.length === 0,
              stage + " axe: " + a.violations.map((v) => v.id).join(","),
            );
            audits++;
            if (width === 320)
              await page.screenshot({
                path: out + "/" + stage + "-" + language + ".png",
                fullPage: true,
              });
          };
          await page.setContent(source);
          if (language === "af") await page.locator('[data-lang="af"]').click();
          await focus("goal", ["operator", "first-numerator"]);
          await geometry(page, { remaining: [6, 5], reference: [3, 1] }, 0);
          await audit("goal");
          await click("next");
          await focus("compare", ["first-denominator", "second-denominator"]);
          await click("next");
          await focus("predict", ["factor", "second-denominator"]);
          await click("predict-3");
          assert((await page.getByTestId("next").count()) === 0, "wrong prediction advanced");
          await click("predict-2");
          await click("next");
          await focus("cutting", ["second-denominator"], ["first-numerator", "first-denominator"]);
          assert(
            (await page.locator("[data-cut-guide=true]").count()) === 3,
            "third partition guides missing",
          );
          await click("split");
          assert(
            (await page.locator("[data-cut-guide=true]").count()) === 0,
            "guide remains after cut",
          );
          await focus("renamed", [
            "scaled-numerator",
            "scaled-denominator",
            "converted-numerator",
            "converted-denominator",
          ]);
          await geometry(page, { remaining: [6, 5], reference: [6, 2] }, 0);
          await audit("rename");
          await click("next");
          await focus(
            "removing",
            ["first-numerator", "second-numerator", "operator"],
            ["first-denominator", "second-denominator"],
          );
          await geometry(page, { remaining: [6, 5], reference: [6, 2], removed: [6, 0] }, 1);
          await click("remove");
          await geometry(page, { remaining: [6, 4], reference: [6, 2], removed: [6, 1] }, 1);
          await audit("remove-one");
          await click("remove");
          await geometry(page, { remaining: [6, 3], reference: [6, 2], removed: [6, 2] }, 0);
          await focus("removed", ["result-numerator"], ["result-denominator"]);
          await audit("remove-two");
          await click("next");
          await click("bigger");
          assert((await page.getByTestId("next").count()) === 0, "wrong sense check advanced");
          await click("smaller");
          await focus("checked", ["reverse", "result-numerator", "removed-numerator"]);
          await click("next");
          await focus("guidedStart", ["first-denominator", "second-denominator"]);
          assert(
            (await page.locator("[data-cut-guide=true]").count()) === 2,
            "half partition guides missing",
          );
          await click("guided-split");
          await focus(
            "guidedRemove",
            ["first-numerator", "second-numerator"],
            ["first-denominator", "second-denominator"],
          );
          await geometry(page, { remaining: [4, 3], reference: [4, 2], removed: [4, 0] }, 1);
          await click("guided-remove");
          await click("guided-remove");
          await geometry(page, { remaining: [4, 1], reference: [4, 2], removed: [4, 2] }, 0);
          await click("guided-2");
          assert((await page.getByTestId("next").count()) === 0, "wrong guided answer advanced");
          await click("guided-1");
          await focus("guidedDone", ["result-numerator"], ["result-denominator"]);
          await audit("guided");
          await click("next");
          assert(
            (await page.getByTestId("spotlight").count()) === 0 &&
              (await page.locator("svg").count()) === 0,
            "teaching clues in independent check",
          );
          await audit("independent");
          await page.getByTestId("response").fill("1/0");
          await click("submit");
          assert((await page.getByTestId("response").count()) === 1, "invalid advanced");
          await page.getByTestId("response").fill("10/16");
          await click("submit");
          assert(
            (await page.getByTestId("spotlight").count()) === 0 &&
              (await page.locator('[role="status"]').innerText()) === "",
            "feedback or teaching clue leaked",
          );
          await page.getByTestId("response").fill("5/10");
          await page.getByTestId("response").press("Enter");
          assert(
            (await page.getByTestId("score").innerText()) === "2 / 2",
            "equivalent answers not marked correct",
          );
          await audit("results");
          await click("restart");
          await focus("goal", ["operator"]);
          assert((await page.getByTestId("score").count()) === 0, "restart retained score");
          assert(errors.length === 0, errors.join(","));
          results.push({ language, width, score: "2 / 2", audits });
        } finally {
          await ctx.close();
        }
      }
  } finally {
    await browser.close();
  }
  const summary = {
    runs: results.length,
    automatedAccessibilityChecks: results.reduce((n, x) => n + x.audits, 0),
    guidedAttention: true,
    equalWholeGeometry: true,
    quantityConservation: true,
    educatorApproved: false,
    nativeMobileVerified: false,
    releaseAllowed: false,
  };
  writeFileSync(out + "/summary.json", JSON.stringify({ summary, results }, null, 2) + "\n");
  console.log("MTL3_RESULT " + JSON.stringify(summary));
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
