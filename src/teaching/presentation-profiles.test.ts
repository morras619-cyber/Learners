/**
 * MIF1.1: presentation profiles are flexible design defaults for Grades 1-7, with sources.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PRESENTATION_PROFILES, PresentationProfilesSchema } from "./presentation-profiles";
import { BANDS } from "./intervention-record";

describe("presentation profiles (WPF 3.5)", () => {
  it("one valid profile per grade, 1 to 7, each in its band", () => {
    const parsed = PresentationProfilesSchema.parse(PRESENTATION_PROFILES);
    expect(parsed.map((p) => p.grade)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    for (const p of parsed) expect(BANDS[p.band] as readonly number[]).toContain(p.grade);
  });

  it("reading lengths are defaults that move with the child, never limits", () => {
    for (const p of PRESENTATION_PROFILES) {
      expect(p.reading.flexible).toBe(true);
      expect(p.wraggiesDefaults.join(" ")).not.toMatch(/\b(maximum|never more than|at most)\b/i);
    }
    // Defaults grow with the grade (a starting point, not a ceiling).
    const words = PRESENTATION_PROFILES.map((p) => p.reading.instructionWordsDefault);
    for (let i = 1; i < words.length; i++) expect(words[i]).toBeGreaterThanOrEqual(words[i - 1]);
  });

  it("Foundation starts with concrete or picture work and offers instructions as pictures", () => {
    for (const p of PRESENTATION_PROFILES.filter((x) => x.band === "foundation")) {
      expect(p.startingModes.some((m) => m === "concrete" || m === "picture")).toBe(true);
      expect(p.reading.instructionAlsoAsPicture).toBe(true);
    }
  });

  it("every CAPS quote is word for word in the WPF grade profiles it comes from", () => {
    const wpf = readFileSync("docs/standards/wraggies-pedagogical-framework.md", "utf8")
      .replace(/\s+/g, " ")
      .replace(/[“”]/g, '"');
    for (const p of PRESENTATION_PROFILES)
      for (const c of p.sources.filter((s) => s.source.startsWith("CAPS")))
        expect(wpf, `${p.grade} ${c.page}`).toContain(c.quote.replace(/[“”]/g, '"'));
  });
});
