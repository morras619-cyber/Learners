/** UEI2, P3: one place says what a kind of question is like, the same as before for fractions. */
import { describe, expect, it } from "vitest";
import { misconceptionFindings, type EvidenceAttempt } from "./evidence";
import { GENERATORS } from "./generators";
import { questionTraits } from "./question-traits";
import { D_GENERATORS } from "./registry";
import { JOURNEY_GENERATORS } from "@/learning/journeys/forms";

describe("question traits", () => {
  it("every frozen fraction kind: exactly what the five readers worked out themselves", () => {
    const keys = Object.keys(GENERATORS) as (keyof typeof GENERATORS)[];
    expect(keys.length).toBeGreaterThan(20);
    for (const key of keys)
      expect(questionTraits(key), key).toEqual({
        multipleChoice: GENERATORS[key].type === "multiple_choice",
        reveals: GENERATORS[key].reveals,
      });
  });

  it("other kinds: a tap is a tap, and no mix-up is shown that nobody authored", () => {
    for (const [key, g] of Object.entries({ ...D_GENERATORS, ...JOURNEY_GENERATORS }))
      expect(questionTraits(key), key).toEqual({
        multipleChoice: g.type === "multiple_choice",
        reveals: [],
      });
    expect(questionTraits("dec-compare-pair").multipleChoice).toBe(true);
    expect(questionTraits("dec-hundredths").multipleChoice).toBe(false);
  });

  it("a kind the app does not know: no tap question, shows nothing", () => {
    for (const key of ["", "no-such-kind", "toString", "constructor"])
      expect(questionTraits(key)).toEqual({ multipleChoice: false, reveals: [] });
  });

  // A tap may be a guess: the existing rule asks for three, and now does outside fractions too.
  it("only tapped answers need a third sighting, also for a kind outside fractions", () => {
    const seen = (keys: string[]) =>
      misconceptionFindings(
        keys.map((key, i): EvidenceAttempt => ({
          skillCode: "MADE-UP",
          itemId: `${key}-${i}`,
          category: "conceptual",
          correct: false,
          notSure: false,
          misconception: "MADE_UP",
          couldShow: ["MADE_UP"],
          multipleChoice: questionTraits(key).multipleChoice,
          at: new Date(Date.UTC(2027, 2, 1 + i, 8)),
        })),
      )[0].status;
    expect(seen(["dec-compare-pair", "dec-order"])).toBe("possible");
    expect(seen(["dec-compare-pair", "dec-order", "dec-compare-pair"])).toBe("likely");
    expect(seen(["dec-hundredths", "dec-order"])).toBe("likely");
  });
});
