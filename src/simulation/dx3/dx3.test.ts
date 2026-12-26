/**
 * Phase 3 (Grade 6 fractions milestone): tests for the improvements. Simulation only.
 */
import { describe, expect, it } from "vitest";
import { RUN_SEEDS } from "../run";
import { s1Members, scenarioMembers, stressMembers } from "../dx/population";
import { diagnose, runCalendar } from "../dx/run";
import { heldCodes, named } from "../dx/evaluate/accuracy";
import { diagnose3 } from "./run3";
import { guessProfile, patternGuessChance } from "./system/guessing";
import { PATTERN_BAR } from "./system/model3";
import { BANK_FROZEN, BANK_P1, EXPLANATIONS, questionsFor } from "./system/questions";

const PERCENT = new Set(["PERCENT_AS_PLAIN_NUMBER", "PERCENT_FROM_DIGITS"]);
const C = {
  bank: BANK_P1,
  judgeFor: (c: string) => (PERCENT.has(c) ? "pattern" : "frozen"),
} as const;

describe("phase 3 runner", () => {
  it("reproduces the frozen system exactly with the frozen bank and judge", () => {
    for (const m of [...s1Members().slice(0, 15), ...scenarioMembers()])
      for (const s of RUN_SEEDS) {
        const cal = runCalendar(m.profile, s, m.traits);
        const a = diagnose(cal).days.map((d) => [d.dx, d.probesAsked]);
        const b = diagnose3(cal, { bank: BANK_FROZEN }).days.map((d) => [d.dx, d.probesAsked]);
        expect(b, `${m.profile.id}/${s}`).toEqual(a);
      }
  });
});

describe("percentage questions (Grade 6 only)", () => {
  const sets = Array.from({ length: 300 }, (_, i) =>
    questionsFor(BANK_P1, "PERCENT_AS_PLAIN_NUMBER", i + 1),
  );

  it("every question documents its purpose", () => {
    for (const q of sets.flat()) {
      expect(q.purpose.aim.length).toBeGreaterThan(10);
      expect(q.purpose.separates.length).toBeGreaterThan(1);
      expect(q.purpose.cannotJustify.length).toBeGreaterThan(0);
      for (const e of Object.keys(q.purpose.expected))
        expect(EXPLANATIONS as readonly string[]).toContain(e);
    }
  });

  it("asks only Grade 6 forms: no finding the whole, no discounts", () => {
    for (const q of sets.flat()) {
      expect(q.view.prompt).not.toMatch(/What is the number|takes .*% off/);
      const f = /^(\d+)\/(\d+) is the same/.exec(q.view.prompt);
      if (f) expect([2, 4, 5, 10, 20, 25, 50]).toContain(Number(f[2]));
    }
  });

  it("sensitive questions predict a wrong answer; the control predicts the right one", () => {
    for (const q of sets.flat()) {
      if (q.role === "sensitive") {
        expect(q.isPredicted(q.predicted)).toBe(true);
        expect(q.isRight(q.predicted)).toBe(false);
      } else expect(q.isRight(q.predicted)).toBe(true);
    }
  });

  it("the ordering differs from the order shown, its reverse and sorting by the biggest number", () => {
    for (const q of sets.flat().filter((x) => x.structure === "percent-order")) {
      const g = guessProfile(q);
      expect(g.collides).toEqual([]);
      expect(g.mixed).toBeCloseTo(1 / 24);
    }
  });
});

describe("pattern guessing model", () => {
  const [of, toPct, order] = questionsFor(BANK_P1, "PERCENT_AS_PLAIN_NUMBER", 7);

  it("one consistent habit cannot explain a copy and a biggest-number match together", () => {
    expect(guessProfile(of).collides).toContain("copy");
    expect(guessProfile(toPct).collides).toContain("biggest");
    const both = patternGuessChance([guessProfile(of), guessProfile(toPct)]);
    expect(both.chance).toBeLessThanOrEqual(0.05);
    // ...but two matches are still not enough for the pattern bar (1 in 400).
    expect(both.chance).toBeGreaterThan(PATTERN_BAR);
    const three = patternGuessChance([of, toPct, order].map(guessProfile));
    expect(three.chance).toBeLessThanOrEqual(PATTERN_BAR);
  });

  it("the same habit twice is explained by guessing", () => {
    const again = questionsFor(BANK_P1, "PERCENT_AS_PLAIN_NUMBER", 8)[0];
    const p = patternGuessChance([guessProfile(of), guessProfile(again)]);
    expect(p.worst).toMatch(/copying/);
    expect(p.chance).toBeGreaterThan(0.2);
  });
});

describe("phase 3 variant C (new percentage questions, pattern judge for percentages)", () => {
  it("never calls a mix-up likely that the learner does not hold that day", () => {
    for (const m of [...s1Members(), ...stressMembers(), ...scenarioMembers()])
      for (const s of RUN_SEEDS) {
        const run = diagnose3(runCalendar(m.profile, s, m.traits), C);
        for (const d of run.days) {
          const h = heldCodes(d);
          expect(
            named(d, "DX").filter((c) => !h.has(c)),
            `${m.profile.id}/${s}/day ${d.day}`,
          ).toEqual([]);
        }
      }
  }, 120_000);
});
