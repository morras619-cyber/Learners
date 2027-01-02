/**
 * MIF1.1 item 5: every CAPS/ATP difference gets its own proposed resolution (the founder decides), with its sources kept and its
 * uncertainty stated. The register is data, read by no app code; this test keeps it whole and in
 * step with the framework (section 9.2).
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { z } from "zod";

/** "n/a" where one document has no text on the point (e.g. a CAPS misprint has no ATP side). */
const Quote = z.object({ quote: z.string().min(3), page: z.string().min(3) });
const Item = z.object({
  id: z.string().regex(/^D-\d{2}$/),
  title: z.string().min(5),
  kind: z.enum(["pacing", "content scope", "assessment", "method/guidance", "misprint/layout"]),
  caps: Quote,
  atp: Quote.extend({ doc: z.string().min(3) }),
  isRealDifference: z.boolean(),
  resolution: z.string().min(20),
  /** May point to an earlier item ("As D-01."). */
  ruleApplied: z.string().min(5),
  label: z.enum(["follows-DBE", "wraggies-default"]),
  confidence: z.string().regex(/^(high|medium|low)/),
  toRemoveDoubt: z.string().min(5),
  changesIn2027: z.string().min(2).nullable(),
  /** Items whose basis waits on another item, e.g. D-22 (which Grade 6-7 ATP applies). */
  dependsOn: z.array(z.string().regex(/^D-\d{2}$/)).optional(),
});
const register = z
  .object({
    verification: z.literal("ai-checked-not-teacher-reviewed"),
    governance: z
      .array(z.object({ quote: z.string(), source: z.string(), page: z.string() }).passthrough())
      .min(5),
    items: z.array(Item),
    fractionSymbols: z.object({ conclusion: z.string().min(50) }).passthrough(),
  })
  .passthrough()
  .parse(JSON.parse(readFileSync("data/curriculum/caps-atp-discrepancies.json", "utf8")));
const wpf = readFileSync("docs/standards/wraggies-pedagogical-framework.md", "utf8");

describe("CAPS/ATP discrepancy register (MIF1.1)", () => {
  it("numbers its items D-01 onwards, once each", () => {
    expect(register.items.map((i) => i.id)).toEqual(
      register.items.map((_, k) => `D-${String(k + 1).padStart(2, "0")}`),
    );
  });

  it("lists every item in the framework, section 9.2, with its basis", () => {
    const s92 = wpf.slice(wpf.indexOf("### 9.2"), wpf.indexOf("### 9.3"));
    for (const i of register.items)
      expect(s92, i.id).toMatch(new RegExp(`\\| ${i.id} \\|[^\\n]*\\| ${i.label}\\s+\\|`));
  });

  it("never claims a DBE ruling that the DBE did not make", () => {
    expect(wpf).toMatch(/No DBE document in `docs\/sources\/`[^.]*says the ATP overrides CAPS/);
    expect(register.fractionSymbols.conclusion).toMatch(/not a DBE prohibition/);
  });

  it("an item that waits on D-22 is a Wraggies choice, so a teacher reviews it", () => {
    const waiting = register.items.filter((i) => i.dependsOn?.includes("D-22"));
    expect(waiting.length).toBeGreaterThan(0);
    for (const i of waiting) expect(i.label, i.id).toBe("wraggies-default");
    for (const i of register.items)
      if (/^(As|Same as) D-01/.test(i.ruleApplied)) expect(i.dependsOn, i.id).toContain("D-22");
  });
});
