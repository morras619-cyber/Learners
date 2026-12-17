/**
 * The shared engine, run with version 4's frozen rules and a child who comes every day, makes
 * EXACTLY version 4's decisions (founder, 10 December 2026: "how Version 4's frozen decisions are
 * reproduced"). Version 4 itself (src/simulation/teach/engine-v4.ts) is not changed or imported
 * by the app; this test is the bridge between the two.
 */
import { describe, expect, it } from "vitest";
import { ENGINE_V4_RULES, teachV4 } from "@/simulation/teach/engine-v4";
import { lastTeaching } from "@/simulation/teach/engine";
import { TeachLearner } from "@/simulation/teach/learner";
import { devPopulation, devPopulationWide, DEV_SEEDS } from "@/simulation/teach/population";
import { ENGINE_RULES, FROZEN_V4 } from "./rules";
import { replay } from "./replay";
import { simulate } from "@/simulation/teach/shared-engine-driver";

const everyone = () =>
  [...devPopulation(), ...devPopulationWide()].flatMap((p) => DEV_SEEDS.map((s) => ({ p, s })));

describe("shared engine reproduces frozen version 4", () => {
  it("uses version 4's numbers, apart from the founder's approved timing and question 107", () => {
    const { checkup, changes, ...v4 } = ENGINE_V4_RULES;
    const {
      version,
      entryQuestions,
      calendarCapDays,
      forgottenTwice,
      extraPractice,
      retention,
      ...shared
    } = ENGINE_RULES;
    expect(shared).toEqual(v4);
    expect(changes.length).toBeGreaterThan(0);
    expect(version).toBe("v4.3");
    expect(retention.failedWhilePractising).toBe("v4.3");
    expect(FROZEN_V4.retention.failedWhilePractising).toBe("v4");
    // The memory-check schedule (founder approval): from the milestone, 7 and 21 days, windows.
    expect(retention.schedule).toBe("milestone");
    // Frozen version 4 keeps its own timing: second check 14 days after the first, no windows.
    expect(FROZEN_V4.retention.schedule).toBe("v4");
    expect(FROZEN_V4.retention.firstWindowDays).toBe(Infinity);
    expect(entryQuestions).toBe(checkup);
    expect(calendarCapDays).toBe(42);
    expect(forgottenTwice).toBe("revise");
    expect(extraPractice).toEqual({ questions: 3 }); // decision D; unused with one visit a day
    expect(FROZEN_V4.forgottenTwice).toBe("refer");
  });

  it("makes the same decisions on the same days, for every development learner and seed", () => {
    let n = 0;
    for (const { p, s } of everyone()) {
      const v4 = teachV4(p.id, p.code, new TeachLearner(p, s));
      const { outcome: o, trace, run } = simulate(p, s);
      const label = `${p.id} seed ${s}`;
      expect({ label, o: o.verifiedDay }).toEqual({ label, o: v4.verifiedDay });
      expect(o.decisions, label).toEqual(v4.decisions);
      expect(o.laterChecks, label).toEqual(v4.laterChecks);
      expect(o.referred, label).toEqual(v4.referred);
      expect(o.notYetConfirmed, label).toBe(!!v4.notYetConfirmed);
      expect(o.worked, label).toBe(v4.worked);
      expect(o.bEffect, label).toBe(v4.bEffect);
      expect(o.explanationsTried, label).toEqual(v4.explanationsTried);
      expect(o.copyingNoticed, label).toBe(v4.copyingNoticed);
      expect(o.lowestRung, label).toBe(v4.lowestRung);
      expect(o.retaught, label).toBe(v4.retaught);
      expect(o.lastTeachingDay, label).toBe(v4.lastTeachingDay);
      expect(o.lastTeachingDay, label).toBe(lastTeaching(run));
      expect(run.answers.length + run.helpTries.length, label).toBe(v4.questions);
      // The step-by-step record matches too (version 4's first line also names weak checks).
      expect(trace.steps.slice(1), label).toEqual(v4.steps.slice(1));
      expect(o.revised).toBe(false);
      expect(o.insufficientRecentEvidence).toBe(false);
      n++;
    }
    expect(n).toBeGreaterThan(100);
  }, 240_000);

  it("every confirmation rests on answers given alone in checks, never practice", () => {
    for (const { p, s } of everyone().slice(0, 60)) {
      const { trace } = simulate(p, s);
      for (const d of trace.decisions.filter((x) => x.kind === "independent-confirmed")) {
        expect(d.evidence.length).toBeGreaterThanOrEqual(5);
        for (const i of d.evidence) {
          expect(trace.answers[i].purpose).toBe("check");
          expect(trace.answers[i].helped).toBe(false);
        }
      }
    }
  }, 120_000);

  it("replaying the record from any point gives the same next step", () => {
    for (const { p, s } of everyone().slice(0, 12)) {
      const full = simulate(p, s);
      for (const cut of [0, 1, 5, 17, Math.floor(full.events.length / 2), full.events.length]) {
        if (cut > full.events.length) continue;
        const at = replay(p.code, FROZEN_V4, full.events.slice(0, cut));
        const again = replay(p.code, FROZEN_V4, full.events.slice(0, cut));
        expect(again).toEqual(at);
        if (cut === full.events.length) expect(at.outcome).toEqual(full.outcome);
        else expect(at.next).not.toBeNull();
      }
    }
  }, 120_000);
});
