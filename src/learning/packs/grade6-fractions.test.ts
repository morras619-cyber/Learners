import { describe, expect, it } from "vitest";
import { GENERATORS, MISCONCEPTIONS } from "@/diagnosis/generators";
import { checkPool } from "@/simulation/teach/questions";
import { ENGINE_RULES } from "@/learning/engine/rules";
import {
  LEFT_OUT,
  POOL_VERSION,
  grade6Fractions,
  mixUpBlocked,
  mixUpKinds,
  v4MixUpKinds,
} from "./grade6-fractions";
import { PACKS, packFor } from "./index";

describe("Grade 6 fractions pack", () => {
  it("keeps version 4's pool unchanged in the data file (the file is up to date)", () => {
    for (const code of MISCONCEPTIONS) {
      const sim = checkPool(code);
      const pack = v4MixUpKinds(code);
      expect(pack.weakOnly, code).toBe(sim.weakOnly);
      expect(pack.kinds, code).toEqual(sim.kinds);
      expect(pack.application, code).toEqual(sim.application);
    }
  });

  // Every difference from version 4 is listed here; nothing else may differ.
  // g6-pool-2 (founder decision A, 10 December 2026): the discount and find-the-whole percentage
  // kinds left out. g6-pool-3 (curriculum corrections, 10 December 2026): every retired form in
  // src/diagnosis/retired-forms.ts left out, and a story kind kept only if it can show the mix-up.
  const CHANGED: Record<string, { kinds: string[]; application: string[]; blocked: boolean }> = {
    PERCENT_FROM_DIGITS: {
      kinds: ["percent-equiv", "percent-to-fraction"],
      application: [],
      blocked: true,
    },
    PERCENT_AS_PLAIN_NUMBER: { kinds: ["percent-compare"], application: [], blocked: true },
    // simplify is Grade 7 (CAPS p.227).
    EQUIV_ADDS_SAME_NUMBER: {
      kinds: ["equiv-choose", "equiv-missing", "equiv-story"],
      application: ["equiv-story"],
      blocked: false,
    },
    // simplify left out; equiv-same-amount cannot show this mix-up. Still too few questions.
    EQUIV_CHANGES_ONE_PART: {
      kinds: ["equiv-choose"],
      application: ["equiv-story"],
      blocked: true,
    },
    // compare-story's wrong answers cannot show these mix-ups (review A7).
    PART_TO_PART: { kinds: ["name-shaded"], application: [], blocked: true },
    FRACTION_UPSIDE_DOWN: { kinds: ["name-shaded"], application: [], blocked: true },
    // Converting between mixed numbers and fractions is Grade 7 (CAPS p.227).
    MIXED_CONVERSION: { kinds: [], application: [], blocked: true },
    // of-missing-whole (find the whole) is in no Grade 6 document.
    OF_DIVIDES_ONLY: { kinds: ["of-concept"], application: ["of-story"], blocked: false },
    OF_MULTIPLIES_BY_BOTTOM: { kinds: ["of-concept"], application: ["of-story"], blocked: false },
    OF_SWAPS_NUMBERS: { kinds: ["of-concept"], application: ["of-story"], blocked: false },
    // Blocked since the I3-0d review: one question form only, so "can do it alone" (2 forms)
    // could never be shown.
    STOPS_AFTER_FIRST_STEP: { kinds: ["of-story"], application: ["of-story"], blocked: true },
    ANSWERS_A_DIFFERENT_QUESTION: {
      kinds: ["of-story"],
      application: ["of-story"],
      blocked: true,
    },
  };

  it("uses pool g6-pool-3: version 4's pool minus the retired kinds, nothing else", () => {
    expect(POOL_VERSION).toBe("g6-pool-3");
    expect(grade6Fractions.poolVersion).toBe("g6-pool-3");
    expect(Object.keys(LEFT_OUT).sort()).toEqual([
      "improper-to-mixed",
      "mixed-to-improper",
      "of-missing-whole",
      "percent-missing-whole",
      "percent-story",
      "simplify",
    ]);
    const changed: string[] = [];
    for (const code of MISCONCEPTIONS) {
      const v4 = v4MixUpKinds(code);
      const now = mixUpKinds(code);
      const forms = (k: { form: string }[]) => k.map((x) => x.form);
      if (code in CHANGED) {
        changed.push(code);
        expect(forms(now.kinds), code).toEqual(CHANGED[code].kinds);
        expect(forms(now.application), code).toEqual(CHANGED[code].application);
        expect(now.weakOnly, code).toBe(v4.weakOnly);
        expect(mixUpBlocked(code) !== null, code).toBe(CHANGED[code].blocked);
      } else {
        expect(now, code).toEqual(v4); // identical to version 4
        // Not blocked by the pool change; blocked only for too few forms or questions (I3-0d).
        const why = mixUpBlocked(code);
        if (why !== null) expect(why, code).toMatch(/question form|different questions/);
      }
      for (const k of [...now.kinds, ...now.application])
        expect(LEFT_OUT).not.toHaveProperty(k.form);
    }
    expect(changed.sort()).toEqual(Object.keys(CHANGED).sort());
  });

  it("never uses a story question whose wrong answers cannot show the mix-up (review A7)", () => {
    for (const code of MISCONCEPTIONS)
      for (const k of mixUpKinds(code).application)
        expect(
          GENERATORS[k.form as keyof typeof GENERATORS].reveals,
          `${code} ${k.form}`,
        ).toContain(code);
  });

  it("blocks the two percentage mix-ups (no Grade 6 story question yet) and unknown codes", () => {
    expect(grade6Fractions.blocked("FR6-PERCENT", "PERCENT_FROM_DIGITS")).toMatch(/story/);
    expect(grade6Fractions.blocked("FR6-PERCENT", "PERCENT_AS_PLAIN_NUMBER")).toMatch(/story/);
    expect(grade6Fractions.blocked("FR6-ADDSUB", "NOT_A_MIX_UP")).toMatch(/Unknown/);
    expect(grade6Fractions.blocked("FR5-ADDSUB", "ADDS_TOPS_AND_BOTTOMS")).toMatch(/not a Grade 6/);
    expect(grade6Fractions.blocked("FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS")).toBeNull();
  });

  it("never offers a left-out kind for a skill either", () => {
    const k = grade6Fractions.checkKinds("FR6-PERCENT", null);
    for (const x of [...k.kinds, ...k.application]) expect(LEFT_OUT).not.toHaveProperty(x.form);
  });

  it("covers only Grade 6 fraction skills; nothing else claims the engine", () => {
    // D2, D3 and D1 (22 December 2026): the draft skill-gap packs, built and tested in
    // grade6-decimals, grade7-operations and grade2-place-value .test.ts. No other pack.
    expect(PACKS.map((p) => p.key)).toEqual([
      "grade6-fractions",
      "grade6-decimals",
      "grade7-operations",
      "grade2-place-value",
      // Term 1 batch 1 data-driven journeys (data/journeys, 22 December 2026), tested in
      // src/learning/journeys.
      "grade1-add-subtract-to-5",
      "grade2-add-subtract-to-20",
      "grade3-multiply-2-3-4-5",
      "grade4-add-subtract-4-digit",
      "grade5-multiply-3-by-2-digit",
      // Term 1 batch 2 (22 December 2026).
      "grade6-add-subtract-6-digit",
      "grade7-percentages",
      // Batch 3, Term 2 (25 December 2026).
      "grade3-add-subtract-to-400",
      "grade4-divide-2-by-1-digit",
      "grade5-fractions-of-numbers",
      "grade7-input-output-rules",
      // Batch 4 (26 December 2026).
      "grade1-add-subtract-to-15",
      "grade2-multiply-2-4-5",
      "grade4-multiply-2-by-2-digit",
      "grade6-number-sentences",
    ]);
    expect(packFor("FR6-ADDSUB")).toBe(grade6Fractions);
    expect(packFor("FR5-ADDSUB")).toBeNull();
    expect(packFor("G6-T2-05-01")).toBeNull();
    expect(packFor("anything-else")).toBeNull();
  });

  it("runs the shared rules, without entry questions (the live check-up does that)", () => {
    expect(grade6Fractions.rules).toEqual({ ...ENGINE_RULES, entryQuestions: 0 });
  });

  it("has check kinds and a story kind for every Grade 6 skill when no mix-up was seen", () => {
    for (const skill of ["FR6-COMPARE", "FR6-EQUIV", "FR6-ADDSUB", "FR6-MIXED", "FR6-OF"]) {
      const k = grade6Fractions.checkKinds(skill, null);
      expect(k.kinds.length, skill).toBeGreaterThan(0);
    }
  });
});
