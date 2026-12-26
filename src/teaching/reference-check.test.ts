/**
 * MIF1.1 item 8: the research register's verification record stays honest.
 * - every row says how much of the source was read, and no row claims a person checked it;
 * - a row whose study was not read (publication details only, or not reached) makes no claim
 *   about participants or findings, unless it says plainly that they come from a secondary source;
 * - every register row in the framework (section 8) has its record, with the same DOI.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";

const ROOT = join(__dirname, "..", "..");
const Ref = z.object({
  row: z.number().int().min(1),
  candidate: z.boolean(),
  citation: z.string().min(20),
  doi: z.string().nullable(),
  access: z.enum(["full-text", "abstract", "publisher-record", "not-reached"]),
  participants: z.string().nullable(),
  findings: z.string().nullable(),
  usedFor: z.string().min(10),
  checkedBy: z.literal("ai-agent"),
  humanVerified: z.literal(false),
});
const record = z
  .object({ references: z.array(Ref.passthrough()).min(20) })
  .parse(JSON.parse(readFileSync(join(ROOT, "docs/research/reference-check.json"), "utf8")));
const wpf = readFileSync(join(ROOT, "docs/standards/wraggies-pedagogical-framework.md"), "utf8");
const register = wpf.slice(wpf.indexOf("## 8. Research register"), wpf.indexOf("## 9. "));

describe("research reference verification (MIF1.1)", () => {
  it("has rows 1-20 once each, all marked as AI-checked only", () => {
    const rows = record.references.filter((r) => !r.candidate).map((r) => r.row);
    expect(rows).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(register).toMatch(/not verification by a\s+person/);
  });

  it("claims nothing about a study that was not read", () => {
    for (const r of record.references) {
      if (r.access === "full-text" || r.access === "abstract") continue;
      for (const field of [r.participants, r.findings]) {
        if (field === null) continue;
        expect(field, `row ${r.row}`).toMatch(/not (confirmed|read)|secondary/i);
      }
      // MIF1.1 assessment review: the "Used for" line must also say it was not read.
      expect(r.usedFor, `row ${r.row} usedFor`).toMatch(
        /not (yet )?(read|confirmed|verified)|secondary/i,
      );
    }
  });

  it("every register row in the framework matches its record", () => {
    for (const r of record.references.filter((x) => !x.candidate)) {
      expect(register, `row ${r.row}`).toMatch(new RegExp(`\\|\\s*${r.row}\\s*\\|`));
      if (r.doi) expect(register, `row ${r.row} DOI`).toContain(r.doi);
    }
  });
});
