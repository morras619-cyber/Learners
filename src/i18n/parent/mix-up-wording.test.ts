/** A parent never reads "struggles", whatever mix-up a child has made (CLAUDE.md). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MIX_UPS_AF } from "@/learning/engine/parent-content-af";
import { MIX_UP_NAMES_AF } from "./checkup-content-af";
import { mixUpForParent } from "./mix-up-wording";

const bank = JSON.parse(readFileSync("data/diagnostics/grade6_fractions.json", "utf8")) as {
  misconceptions: { code: string; name: string; parentText: string; doTogether: string }[];
};
const NEVER = /struggl|sukkel/i;

describe("the mix-ups in a parent's words", () => {
  it.each(bank.misconceptions)("$code: never 'struggles', in English or Afrikaans", (m) => {
    for (const text of [m.name, m.doTogether, mixUpForParent(m.parentText)]) {
      expect(text).toBeTruthy();
      expect(text).not.toMatch(NEVER);
    }
    // The Afrikaans has its own words for every mix-up, so the English one never shows there.
    for (const text of [
      MIX_UP_NAMES_AF[m.code],
      MIX_UPS_AF[m.code]?.parentText,
      MIX_UPS_AF[m.code]?.doTogether,
    ]) {
      expect(text, m.code).toBeTruthy();
      expect(text).not.toMatch(NEVER);
    }
  });

  it("changes only that one sentence, also inside a longer text", () => {
    const changed = bank.misconceptions.filter(
      (m) => mixUpForParent(m.parentText) !== m.parentText,
    );
    expect(changed.map((m) => m.code)).toEqual(["MIXED_CONVERSION"]);
    expect(mixUpForParent(`At first it was this: ${changed[0].parentText} The rest.`)).toMatch(
      /^At first it was this: It is still hard to count .* The rest\.$/,
    );
  });
});
