/**
 * MIF1.2 (review F6): the parent page's definition of "on their own" matches the Brain. An
 * answer straight after teaching (a lesson, hints practice or a guided lesson that day, or help
 * earlier in the same practice) is never "on their own" (src/learning/brain.ts).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// OQ346: the page's English sentences moved, unchanged, from page.tsx to page-words.tsx.
const page = readFileSync(path.join(__dirname, "page-words.tsx"), "utf8").replace(/\s+/g, " ");

describe("parent page: what 'on their own' means", () => {
  it("says answers straight after teaching do not count as on their own", () => {
    expect(page).toContain("and not straight after teaching");
    expect(page).toContain("help earlier in the same practice");
    expect(page).toContain("With help or straight after teaching:");
    expect(page).toContain("BRAIN_RULES.afterTeaching.withinHours");
    expect(page).toContain("never shows that a mix-up has gone");
    expect(page).toContain("with no lesson, hints or help in between");
    expect(page).not.toContain("with no lesson or hints in between");
    expect(page).toContain("on a day without a lesson on it");
    expect(page).toContain("lesson (opened, even if not finished)");
  });
});
