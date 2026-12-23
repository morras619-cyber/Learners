import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { chromium, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const source = readFileSync("docs/specs/master-teaching-library/mtl4b-advanced.html", "utf8");
const out = "artifacts/mtl4b-advanced";
mkdirSync(out, { recursive: true });
writeFileSync(out + "/mtl4b-advanced.html", source);
const assert = (v: unknown, m: string) => {
  if (!v) throw Error(m);
};
const paths = [
  {
    id: "FR-007",
    stages: ["build", "need", "rename", "remove", "check", "guided"],
    choices: ["2 1/4", "exchange", "5", "remove", "1 2/4", "2 3/4"],
    wrong: ["1/4", null, "3", null, "2/4", "3/4"],
    answers: ["8/5", "3 1/4"],
  },
  {
    id: "FR-008",
    stages: ["whole", "divide", "select", "multiply", "check", "guided"],
    choices: ["share", "5", "select", "15", "15", "12"],
    wrong: [null, "4", null, "5", "5", "6"],
    answers: ["15", "8"],
  },
  {
    id: "FR-009",
    stages: ["whole", "half", "scale", "compare", "order", "guided"],
    choices: ["half", "1/2", "6", "6/8", "1/4, 1/2, 3/4", "2/3"],
    wrong: [null, "2/2", "3", "5/8", "3/4, 1/2, 1/4", "3/6"],
    answers: ["7/10", "3/8"],
  },
  {
    id: "FR-010",
    stages: ["goal", "operation", "act", "answer", "contrast", "guided"],
    choices: ["3/4", "−", "cut", "2/4", "+", "1/4"],
    wrong: ["1/4", "+ ", null, "1/4", "−", "2/4"],
    answers: ["7/8", "3/10"],
  },
  {
    id: "FR-011",
    stages: ["whole", "count", "money", "select", "check", "guided"],
    choices: ["shade", "25%", "share", "select", "R10", "15"],
    wrong: [null, "4%", null, null, "R25", "25"],
    answers: ["15", "8"],
  },
];
async function bars(page: Page, expected: [number, number][]) {
  const rs = await page.locator("rect[data-row]").evaluateAll((ns) =>
    ns.map((n) => ({
      i: Number(n.getAttribute("data-row")),
      x: Number(n.getAttribute("x")),
      w: Number(n.getAttribute("width")),
      f: n.getAttribute("data-filled") === "true",
    })),
  );
  for (const [i, [d, n]] of expected.entries()) {
    const r = rs.filter((x) => x.i === i);
    assert(r.length === d && r.filter((x) => x.f).length === n, "bar counts");
    assert(
      r.every(
        (x, j) => Math.abs(x.w - 270 / d) < 1e-8 && Math.abs(x.x - (32 + (j * 270) / d)) < 1e-8,
      ),
      "unequal bar geometry",
    );
  }
}
async function groups(page: Page, g: number, n: number, selected: number) {
  assert((await page.locator("[data-group]").count()) === g, "group count");
  assert((await page.locator("[data-selected=true]").count()) === selected, "selection count");
  assert((await page.locator("[data-counter]").count()) === g * n, "object conservation");
  for (let i = 0; i < g; i++)
    assert((await page.locator('[data-counter="' + i + '"]').count()) === n, "unequal group sizes");
}
async function numberLine(page: Page, d: number, marks: [string, number, number][]) {
  const ticks = await page
    .locator("[data-tick]")
    .evaluateAll((ns) => ns.map((n) => Number(n.getAttribute("x1"))));
  assert(
    ticks.length === d + 1 && ticks.every((x, i) => Math.abs(x - (32 + (i * 270) / d)) < 1e-8),
    "unequal number-line ticks",
  );
  for (const [label, n, den] of marks) {
    const x = Number(await page.locator('[data-mark="' + label + '"]').getAttribute("cx"));
    assert(Math.abs(x - (32 + (270 * n) / den)) < 1e-8, "incorrect fraction position");
  }
}
async function geometry(page: Page, id: string, s: string) {
  if (id === "FR-007") {
    const map: Record<string, [number, number][]> = {
      build: [
        [1, 1],
        [1, 1],
        [4, 1],
      ],
      need: [
        [1, 1],
        [1, 1],
        [4, 1],
      ],
      rename: [
        [1, 1],
        [4, 4],
        [4, 1],
      ],
      remove: [
        [1, 1],
        [4, 4],
        [4, 1],
      ],
      check: [
        [1, 1],
        [4, 2],
        [4, 3],
      ],
      guided: [
        [1, 1],
        [1, 1],
        [4, 4],
        [4, 1],
      ],
    };
    await bars(page, map[s]);
  }
  if (id === "FR-008") {
    const map: Record<string, [number, number, number]> = {
      whole: [1, 20, 0],
      divide: [4, 5, 0],
      select: [4, 5, 0],
      multiply: [4, 5, 3],
      check: [4, 5, 3],
      guided: [3, 6, 2],
    };
    await groups(page, ...map[s]);
  }
  if (id === "FR-009") {
    const map: Record<string, [number, [string, number, number][]]> = {
      whole: [1, []],
      half: [2, [["?", 1, 2]]],
      scale: [8, [["3/4", 3, 4]]],
      compare: [
        8,
        [
          ["5/8", 5, 8],
          ["6/8", 6, 8],
        ],
      ],
      order: [
        8,
        [
          ["1/4", 1, 4],
          ["1/2", 1, 2],
          ["3/4", 3, 4],
        ],
      ],
      guided: [
        6,
        [
          ["2/3", 2, 3],
          ["3/6", 3, 6],
        ],
      ],
    };
    await numberLine(page, ...map[s]);
  }
  if (id === "FR-010") {
    const map: Record<string, [number, number][]> = {
      goal: [[4, 3]],
      operation: [[4, 3]],
      act: [[4, 3]],
      answer: [
        [4, 2],
        [4, 1],
      ],
      contrast: [
        [4, 1],
        [4, 2],
      ],
      guided: [[4, 3]],
    };
    await bars(page, map[s]);
  }
  if (id === "FR-011") {
    if (s === "whole" || s === "count") {
      assert((await page.locator("[data-grid-cell]").count()) === 100, "hundred grid count");
      assert(
        (await page.locator("[data-grid-cell][data-filled=true]").count()) ===
          (s === "whole" ? 0 : 25),
        "wrong shaded percentage",
      );
    } else {
      const map: Record<string, [number, number, number]> = {
        money: [1, 4, 0],
        select: [4, 1, 0],
        check: [4, 1, 1],
        guided: [4, 15, 1],
      };
      await groups(page, ...map[s]);
    }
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
              assert((await page.locator(".focus-token").count()) > 0, "no number highlighted");
              assert(
                (await page.locator(".spotlight dt").count()) === 3,
                "missing teaching prompts",
              );
              await geometry(page, p.id, s);
              await audit(s);
              if (width === 320 && [1, 4].includes(j))
                await page.screenshot({
                  path: out + "/" + p.id + "-" + s + "-" + language + ".png",
                  fullPage: true,
                });
              if (p.wrong[j]) {
                await page.getByTestId("choice-" + p.wrong[j]!.trim()).click();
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
              await page.getByTestId("response").fill("1/0");
              await page.getByTestId("submit").click();
              assert((await page.getByTestId("response").count()) === 1, "invalid advanced");
              if (p.id === "FR-007") {
                await page.getByTestId("response").fill("1 5/4");
                await page.getByTestId("submit").click();
                assert(
                  (await page.getByTestId("response").count()) === 1,
                  "invalid mixed number advanced",
                );
              }
              await page.getByTestId("response").fill(a);
              await page.getByTestId("response").press("Enter");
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
    exactMixedNumberMarking: true,
    educatorApproved: false,
    nativeMobileVerified: false,
    releaseAllowed: false,
  };
  writeFileSync(out + "/summary.json", JSON.stringify({ summary, results }, null, 2) + "\n");
  console.log("MTL4B_RESULT " + JSON.stringify(summary));
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
