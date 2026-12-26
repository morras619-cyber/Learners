/**
 * LE3.22, LE9.02, LE9.03, LE9.04, LE9.31, LE9.36, LE9.37: every approved requirement has one row,
 * its link to CAR1 and its evidence, and states stay apart. No test here reads git: GitHub checks
 * out one commit only, so commits and dates are not compared.
 */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  acceptanceChecks,
  decisions,
  EVIDENCE,
  linkProblems,
  links,
  namedTests,
  page,
  rowLinkProblems,
  rowLinks,
  rows,
  trace,
  TRACE,
  type Evidence,
} from "./le-trace";

const COUNTS = { LE1: 10, LE2: 24, LE3: 22, LE4: 26, LE5: 26, LE6: 28, LE7: 30, LE8: 44, LE9: 40 };

describe("the LE1–LE9 records", () => {
  const t = trace();

  it("have each of the 250 approved requirements exactly once", () => {
    for (const [le, n] of Object.entries(COUNTS))
      expect(
        t.filter((r) => r.id.startsWith(le)).map((r) => r.id),
        le,
      ).toEqual(Array.from({ length: n }, (_, i) => `${le}.${String(i + 1).padStart(2, "0")}`));
    expect(t).toHaveLength(250);
  });

  it("sort every requirement that is not verified, and no verified one", () => {
    const open = rows("docs/review/le-register.md").filter((r) => !r[2].startsWith("V"));
    const sorted = rows("docs/review/le-outstanding.md").map((r) => r[0]);
    expect(sorted.sort()).toEqual(open.map((r) => r[0]).sort());
  });

  it("name evidence for every verified row", () => {
    const bare = rows("docs/review/le-register.md").filter(
      (r) => r[2].startsWith("V") && !/`[^`]+`|browser test|LE\d\.\d\d/i.test(r[3]),
    );
    expect(bare.map((r) => r[0])).toEqual([]);
  });

  it("name only test files that still exist, and keep a commit and date for each", () => {
    const { files } = JSON.parse(readFileSync(EVIDENCE, "utf8")) as Evidence;
    const named = [...new Set(t.flatMap((r) => r.tests))].sort();
    expect(named.filter((f) => !existsSync(f))).toEqual([]);
    expect(Object.keys(files).sort()).toEqual(named);
    for (const [f, x] of Object.entries(files)) {
      expect(x.commit, f).toMatch(/^[0-9a-f]{7,}$/);
      expect(x.date, f).toMatch(/^\d{4}-\d\d-\d\d$/);
    }
  });

  it("refuse a test file that is gone, or a short name that fits two", () => {
    const all = ["src/a/plan.test.ts", "src/b/plan.test.ts", "e2e/x.spec.ts"];
    expect(namedTests("`a/plan.test.ts`; `x.spec.ts`", all)).toEqual([
      "e2e/x.spec.ts",
      "src/a/plan.test.ts",
    ]);
    expect(() => namedTests("`gone.test.ts`", all)).toThrow("fits 0 files");
    expect(() => namedTests("`plan.test.ts`", all)).toThrow("fits 2 files");
  });

  it("compare every requirement with CAR1, and refuse an unknown item or a missing row", () => {
    const car1 = JSON.parse(readFileSync("docs/reconciliation/car1/register.json", "utf8"));
    const ids = t.map((r) => r.id);
    const l = links();
    expect(linkProblems(l, ids, car1)).toEqual([]);
    const { "LE1.01": first, ...rest } = l.links;
    expect(linkProblems({ ...l, links: rest }, ids, car1).join()).toContain("LE1.01: named by no");
    const wrong = { ...l.links, "LE1.01": { ...first, car1: ["EDI-99"] } };
    expect(linkProblems({ ...l, links: wrong }, ids, car1)).toEqual([
      "LE1.01: no CAR1 item EDI-99",
    ]);
  });

  it("know every acceptance check: 7 points in LE1, 84 numbers in LE2 to LE8, 16 in LE9", () => {
    const all = acceptanceChecks();
    expect(new Set(all).size).toBe(all.length);
    expect(all.filter((c) => /^LE1-\d$/.test(c))).toHaveLength(7);
    expect(all.filter((c) => /^LE[2-8]-AC/.test(c))).toHaveLength(84);
    expect(all.filter((c) => c.startsWith("LE9-AC"))).toHaveLength(16);
  });

  it("link each row to checks, decisions and issues that exist, and refuse the rest", () => {
    const ids = t.map((r) => r.id);
    const l = rowLinks();
    expect(rowLinkProblems(l, ids)).toEqual([]);
    const { "LE1.01": first, ...rest } = l.rows;
    expect(rowLinkProblems({ ...l, rows: rest }, ids).join()).toContain("LE1.01: not in");
    const wrong = { ...first, checks: ["LE4-AC99"], decisions: ["FD-9999"], issues: [9999] };
    expect(rowLinkProblems({ ...l, rows: { ...l.rows, "LE1.01": wrong } }, ids)).toEqual([
      "LE1.01: no check LE4-AC99",
      "LE1.01: no decision FD-9999",
      "LE1.01: no title for issue #9999",
    ]);
    const twice = { ...first, issues: [38, 38] };
    expect(rowLinkProblems({ ...l, rows: { ...l.rows, "LE1.01": twice } }, ids)).toEqual([
      "LE1.01: a link is named twice",
    ]);
  });

  it("show a missing link as a gap, and a replaced decision as replaced", async () => {
    const text = await page();
    const bare = t.find((r) => !r.checks.length && !r.decisions.length && !r.issues.length)!;
    expect(text).toContain(`| ${bare.id} | ${bare.name} | none found | none found | none found |`);
    expect(decisions().get("FD-0022")).toEqual({ superseded: true });
    expect(decisions().get("FD-0092")).toEqual({ superseded: false });
    expect(text).toContain("FD-0022 (replaced)");
  });

  it("add up in the summaries of the register and of what is left", () => {
    const cells = (file: string, start: string) =>
      readFileSync(file, "utf8")
        .split("\n")
        .filter((l) => l.startsWith(start))
        .map((l) => l.split("|").map((c) => c.replaceAll("*", "").trim()));
    const register = rows("docs/review/le-register.md");
    const states = (of: typeof register) =>
      [..."VIPMDA"].map((s) => String(of.filter((r) => r[2][0] === s).length));
    for (const le of Object.keys(COUNTS))
      expect(cells("docs/review/le-register.md", `| ${le} `)[0].slice(2, 8), le).toEqual(
        states(register.filter((r) => r[0].startsWith(le))),
      );
    expect(cells("docs/review/le-register.md", "| **All**")[0].slice(2, 8)).toEqual(
      states(register),
    );
    const left = rows("docs/review/le-outstanding.md");
    for (const group of new Set(left.map((r) => r[2])))
      expect(
        cells("docs/review/le-outstanding.md", `| ${group} `).find((c) => c[1] === group)?.[2],
        group,
      ).toBe(String(left.filter((r) => r[2] === group).length));
    expect(cells("docs/review/le-outstanding.md", "| **All not")[0][2]).toBe(String(left.length));
  });

  it("never call software evidence proof that children learn", () => {
    expect(new Set(t.map((r) => r.kind))).toEqual(new Set(["Software, invented children", "None"]));
  });

  it("are up to date (run scripts/review/le-trace.ts after a change)", async () => {
    expect(readFileSync(TRACE, "utf8")).toBe(await page());
  });
});
