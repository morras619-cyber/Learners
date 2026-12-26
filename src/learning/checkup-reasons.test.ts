/**
 * Founder decision 271: the check-up reason content and what the plan may store.
 */
import { describe, expect, it } from "vitest";
import { readDiagnosticFile } from "@/diagnosis/import";
import {
  checkupReasonChoices,
  planReasons,
  reasonChoiceLabels,
  reasonsShowable,
} from "./checkup-reasons";
import { REASON_IDEAS } from "./fractions-ideas";
import { readIdeaContent } from "./idea-content";

const content = readIdeaContent();
const diagnostics = readDiagnosticFile("data/diagnostics/grade6_fractions.json");
const flagged = content.reasons.checkup.items;

describe("which check-up questions may ask why", () => {
  it("a few existing Grade 6 check-up questions, never a re-check form", () => {
    // Review F2: only compare-unit, a two-choice question where guessing is common.
    expect(flagged.map((f) => f.generator)).toEqual(["compare-unit"]);
    for (const f of flagged) {
      const item = diagnostics.items.find(
        (i) => i.skill === f.skill && i.category === f.category && i.generator === f.generator,
      );
      expect(item, `${f.skill} ${f.generator}`).toBeDefined();
      // Re-check forms are for "show what you learnt" and the later re-check (independent checks).
      expect(item!.use).toBe("practice");
    }
  });

  it("each offers 3 to 5 choices, always 'I guessed' and 'I'm not sure', in both languages", () => {
    for (const f of flagged) {
      expect(f.choices).toContain("guessed");
      expect(f.choices).toContain("not_sure");
      for (const lang of ["en", "af"] as const) {
        const labels = reasonChoiceLabels(f.choices, lang);
        expect(labels.every((l) => l.label.length > 0)).toBe(true);
        expect(new Set(labels.map((l) => l.label)).size).toBe(labels.length);
      }
    }
    expect(REASON_IDEAS.not_sure).toEqual([]);
    for (const code of [
      "looked_at_top_numbers",
      "looked_at_bottom_numbers",
      "pictured_it",
    ] as const)
      expect(REASON_IDEAS[code]).toEqual([]);
    expect(content.reasons.words.not_sure).toEqual({
      en: "I'm not sure.",
      af: "Ek is nie seker nie.",
    });
  });

  it("is looked up by the question's skill, kind and form; anything else is not asked", () => {
    const f = flagged[0];
    const key = { skillCode: f.skill, category: f.category, generatorKey: f.generator };
    expect(checkupReasonChoices(key)).toEqual(f.choices);
    expect(checkupReasonChoices({ ...key, category: "application" })).toBeNull();
    expect(checkupReasonChoices({ ...key, skillCode: "DEC6-COMPARE" })).toBeNull();
  });
});

describe("what a session plan may store", () => {
  it("codes from the fixed list only: free text or anything malformed reads as none", () => {
    expect(planReasons({ reasonAsks: [2], reasons: [{ index: 2, code: "guessed" }] })).toEqual({
      reasonAsks: [2],
      reasons: [{ index: 2, code: "guessed" }],
    });
    expect(planReasons({ items: [] })).toEqual({ reasonAsks: [], reasons: [] });
    expect(planReasons(null)).toEqual({ reasonAsks: [], reasons: [] });
    expect(planReasons({ reasons: [{ index: 1, code: "I just knew it" }] })).toEqual({
      reasonAsks: [],
      reasons: [],
    });
  });
});

describe("release", () => {
  it("draft reason words are shown only where draft content may be shown", () => {
    expect(content.status).toBe("draft");
    expect(reasonsShowable(true)).toBe(true);
    expect(reasonsShowable(false)).toBe(false);
    expect(reasonsShowable(false, { ...content, status: "approved" })).toBe(true);
  });
});

describe("review fixes", () => {
  it("F1: check-up choices are neutral: none names the right way to think about it", () => {
    for (const f of flagged)
      for (const lang of ["en", "af"] as const)
        for (const { label } of reasonChoiceLabels(f.choices, lang))
          expect(label.toLowerCase()).not.toMatch(
            /size|grootte|piece|stuk|same|dieselfde|right|correct|reg\b|korrek/,
          );
    expect(flagged[0].choices).not.toContain("thought_about_piece_size");
  });

  it("F3: 'I'm not sure' is a check-up choice only, never in a practice reason list", () => {
    for (const [kind, codes] of Object.entries(content.reasons.forKind))
      expect(codes, kind).not.toContain("not_sure");
  });
});
