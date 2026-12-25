/** LE9.03, LE9.04, LE9.31, LE9.36: every approved requirement has one row, and states stay apart. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { page, rows, trace, TRACE } from "./le-trace";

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

  it("never call software evidence proof that children learn", () => {
    expect(new Set(t.map((r) => r.kind))).toEqual(new Set(["Software, invented children", "None"]));
  });

  it("are up to date (run scripts/review/le-trace.ts after a change)", async () => {
    expect(readFileSync(TRACE, "utf8")).toBe(await page());
  });
});
