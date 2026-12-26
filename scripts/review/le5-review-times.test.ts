import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decisions } from "./le-trace";
import { fromText, GROUPS, LEFT_OUT, page, PAGE } from "./le5-review-times";

const rows = GROUPS.flatMap((g) => g.rows);
const read = (f: string) => readFileSync(f, "utf8");

describe("the table of review times (LE5.25)", () => {
  it("is up to date with the values in the code (run scripts/review/le5-review-times.ts)", async () => {
    expect(await page()).toBe(read(PAGE));
  });

  it("names a file that exists, and a constant that is in it", () => {
    for (const r of rows) {
      expect(existsSync(r.file), r.file).toBe(true);
      // The first word: "RULES.retention.afterDays" is `RULES` and `afterDays` in that file.
      const words = r.name
        .replace(/^a (number|rule) inside /, "")
        .split(/[.,\s]+/)
        .filter(Boolean);
      for (const w of words) expect(read(r.file), `${r.name} in ${r.file}`).toMatch(`${w}`);
    }
  });

  it("names only decisions and open questions that exist", () => {
    const known = decisions();
    const questions = read("docs/open-questions.md");
    const text = read(PAGE);
    const fds = [...new Set(text.match(/FD-\d{4}/g))];
    const oqs = [...new Set([...text.matchAll(/question (\d+)/g)].map((m) => m[1]))];
    expect(fds.length).toBeGreaterThan(0);
    expect(oqs.length).toBeGreaterThan(0);
    for (const d of fds) expect(known.has(d), d).toBe(true);
    for (const q of oqs) expect(questions).toMatch(new RegExp(`^\\| ${q} +\\|`, "m"));
  });

  it("leaves out no constant with days, weeks or months in its name", () => {
    const named = rows.map((r) => `${r.name} ${r.file}`).join("\n");
    const missing = ["exams", "diagnosis", "homework", "learning", "lib", "missions"]
      .concat("notifications", "practice")
      .flatMap((d) =>
        readdirSync(`src/${d}`, { recursive: true, encoding: "utf8" })
          .filter(
            (f) =>
              /\.tsx?$/.test(f) && !/\.test\.|regression|__fixtures__|guided-journey-suite/.test(f),
          )
          .map((f) => `src/${d}/${f}`),
      )
      .flatMap((f) =>
        [...read(f).matchAll(/^(?:export )?const ([A-Z_]*(?:DAYS|WEEKS|MONTHS)[A-Z_]*) =/gm)]
          .filter(([, c]) => !rows.some((r) => r.file === f && r.name.includes(c)))
          .map(([, c]) => `${c} in ${f}`)
          .filter((c) => !LEFT_OUT[c]),
      );
    expect(named).toContain("PLAN_DAYS src/lib/study-plan.ts");
    expect(missing).toEqual([]);
  });

  it("stops when a number read from a file's text is not there exactly once", () => {
    expect(() => fromText("src/lib/calendar.ts", /const NOT_THERE = (\d+);/)).toThrow(/0 times/);
  });
});
