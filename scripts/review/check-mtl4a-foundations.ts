import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { chromium, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const source = readFileSync("docs/specs/master-teaching-library/mtl4a-foundations.html", "utf8");
const out = "artifacts/mtl4a-foundations";
mkdirSync(out, { recursive: true });
writeFileSync(out + "/mtl4a-foundations.html", source);
const assert = (v: unknown, m: string) => {
  if (!v) throw Error(m);
};
const paths = [
  {
    id: "FR-001",
    stages: ["whole", "denominator", "select", "numerator", "check", "guided"],
    choices: ["cut", "4", "shade", "3", "3/4", "2/5"],
    wrong: [null, "3", null, "4", "4/3", "5/2"],
    answers: ["3/8", "2/3"],
  },
  {
    id: "FR-002",
    stages: ["unequal", "equalize", "fair", "total", "part", "guided"],
    choices: ["no", "equalize", "1/2", "8", "3/8", "2/6"],
    wrong: ["yes", null, "1/3", "5", "3/5", "2/4"],
    answers: ["4/7", "no"],
  },
  {
    id: "FR-003",
    stages: ["whole", "denominators", "check", "same-top", "different-top", "guided"],
    choices: ["cut", "1/2", "4/8 > 1/8", "2/5", "3/4", "1/3"],
    wrong: [null, "1/8", "4/8 < 1/8", "2/10", "1/2", "1/6"],
    answers: ["2/3", "3/8"],
  },
  {
    id: "FR-004",
    stages: ["half", "counts", "split-again", "same", "contrast", "guided"],
    choices: ["split", "2/4", "split-again", "4", "2/4", "4"],
    wrong: [null, "2/3", null, "2", "2/3", "2"],
    answers: ["6", "3"],
  },
];
async function rows(page: Page, expected: [number, number][]) {
  const r = await page.locator("rect[data-row]").evaluateAll((ns) =>
    ns.map((n) => ({
      i: Number(n.getAttribute("data-row")),
      x: Number(n.getAttribute("x")),
      w: Number(n.getAttribute("width")),
      filled: n.getAttribute("data-filled") === "true",
    })),
  );
  for (let i = 0; i < expected.length; i++) {
    const [d, n] = expected[i],
      a = r.filter((x) => x.i === i);
    assert(a.length === d && a.filter((x) => x.filled).length === n, "wrong row count");
    assert(
      a.every(
        (x, j) => Math.abs(x.w - 270 / d) < 1e-8 && Math.abs(x.x - (32 + (j * 270) / d)) < 1e-8,
      ),
      "unequal partitions or whole length",
    );
  }
}
async function geometry(page: Page, id: string, s: string) {
  if (id === "FR-001") {
    if (s === "whole") await rows(page, [[1, 1]]);
    if (s === "denominator" || s === "select") await rows(page, [[4, 0]]);
    if (s === "numerator" || s === "check") await rows(page, [[4, 3]]);
    if (s === "guided") await rows(page, [[5, 2]]);
  }
  if (id === "FR-002") {
    if (s === "unequal" || s === "equalize") {
      const ws = await page
        .locator("rect[data-row]")
        .evaluateAll((ns) => ns.map((n) => Number(n.getAttribute("width"))));
      assert(
        ws.length === 2 && ws[0] !== ws[1] && ws[0] + ws[1] === 270,
        "unequal whole not conserved",
      );
    }
    if (s === "fair") await rows(page, [[2, 1]]);
    if (s === "total" || s === "part") {
      assert(
        (await page.locator("[data-counter=red]").count()) === 3 &&
          (await page.locator("[data-counter=blue]").count()) === 5,
        "set counts",
      );
      assert(
        (await page.locator("[data-focus-counter=true]").count()) === (s === "total" ? 8 : 3),
        "wrong whole/part focus",
      );
    }
    if (s === "guided")
      assert((await page.locator("[data-counter]").count()) === 6, "guided set total");
  }
  if (id === "FR-003") {
    const pairs: Record<string, [number, number][]> = {
      whole: [
        [1, 1],
        [1, 1],
      ],
      denominators: [
        [2, 1],
        [8, 1],
      ],
      check: [
        [8, 4],
        [8, 1],
      ],
      "same-top": [
        [5, 2],
        [10, 2],
      ],
      "different-top": [
        [4, 3],
        [2, 1],
      ],
      guided: [
        [3, 1],
        [6, 1],
      ],
    };
    await rows(page, pairs[s]);
  }
  if (id === "FR-004") {
    const pairs: Record<string, [number, number][]> = {
      half: [[2, 1]],
      counts: [
        [2, 1],
        [4, 2],
      ],
      "split-again": [[4, 2]],
      same: [
        [2, 1],
        [8, 4],
      ],
      contrast: [
        [2, 1],
        [3, 2],
      ],
      guided: [
        [3, 2],
        [6, 4],
      ],
    };
    await rows(page, pairs[s]);
  }
}
async function main() {
  const browser = await chromium.launch(),
    results: { id: string; language: string; width: number; audits: number }[] = [];
  try {
    for (const [i, p] of paths.entries())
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
            await page.setContent(source);
            await page.locator("#lesson").selectOption(String(i));
            if (language === "af") await page.locator('[data-lang="af"]').click();
            let audits = 0;
            const audit = async (s: string) => {
              assert(
                await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
                s + " overflow",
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
                p.id + " " + s + " axe " + a.violations.map((v) => v.id).join(","),
              );
              audits++;
            };
            for (const [j, s] of p.stages.entries()) {
              assert(
                (await page.getByTestId("spotlight").getAttribute("data-focus-stage")) === s,
                "incorrect stage",
              );
              assert((await page.locator(".focus-token").count()) > 0, "no highlighted number");
              assert((await page.locator(".spotlight dt").count()) === 3, "missing look/why/do");
              await geometry(page, p.id, s);
              await audit(s);
              if (width === 320 && [1, 4].includes(j))
                await page.screenshot({
                  path: out + "/" + p.id + "-" + s + "-" + language + ".png",
                  fullPage: true,
                });
              if (p.wrong[j]) {
                await page.getByTestId("choice-" + p.wrong[j]).click();
                assert((await page.getByTestId("next").count()) === 0, "wrong answer advanced");
                assert(
                  (await page.locator('[role="status"]').innerText()).length > 10,
                  "no specific feedback",
                );
              }
              await page.getByTestId("choice-" + p.choices[j]).click();
              if (await page.getByTestId("next").count()) await page.getByTestId("next").click();
            }
            for (const [j, a] of p.answers.entries()) {
              assert(
                (await page.getByTestId("spotlight").count()) === 0 &&
                  (await page.locator("svg").count()) === 0,
                "teaching clues in independent task",
              );
              await audit("independent-" + j);
              if (a === "no") {
                await page.getByTestId("answer-no").click();
              } else {
                await page.getByTestId("response").fill("1/0");
                await page.getByTestId("submit").click();
                assert(
                  (await page.getByTestId("response").count()) === 1,
                  "invalid response advanced",
                );
                await page.getByTestId("response").fill(a);
                await page.getByTestId("response").press("Enter");
              }
              if (j === 0)
                assert(
                  (await page.locator('[role="status"]').innerText()) === "",
                  "feedback leaked",
                );
            }
            assert(
              (await page.getByTestId("score").innerText()) === "2 / 2",
              "independent answer incorrect",
            );
            await audit("result");
            await page.getByTestId("restart").click();
            assert((await page.getByTestId("score").count()) === 0, "restart retained score");
            assert(errors.length === 0, errors.join(","));
            results.push({ id: p.id, language, width, audits });
          } finally {
            await ctx.close();
          }
        }
  } finally {
    await browser.close();
  }
  const summary = {
    lessons: paths.length,
    runs: results.length,
    automatedAccessibilityChecks: results.reduce((n, x) => n + x.audits, 0),
    guidedAttention: true,
    geometryAndCountChecks: true,
    educatorApproved: false,
    nativeMobileVerified: false,
    releaseAllowed: false,
  };
  writeFileSync(out + "/summary.json", JSON.stringify({ summary, results }, null, 2) + "\n");
  console.log("MTL4A_RESULT " + JSON.stringify(summary));
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
