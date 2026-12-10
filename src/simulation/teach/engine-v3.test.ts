import { describe, expect, it } from "vitest";
import { ENGINE_V3_RULES, teachV3 } from "./engine-v3";
import { TeachLearner, type Response, type TeachProfile } from "./learner";
import { devPopulation, DEV_SEEDS } from "./population";
import { runOne, tally } from "./evaluate";

const P = (response: Response, over: Partial<TeachProfile> = {}): TeachProfile => ({
  id: `v3-${response}`,
  response,
  code: "ADDS_TOPS_AND_BOTTOMS",
  slip: 0,
  guesses: 0,
  mixUpShows: 1,
  stepsNeeded: 4,
  forgetAfterDays: 4,
  learnsWhenHelpFades: false,
  ...over,
});
const run = (p: TeachProfile, window?: number) => {
  const l = new TeachLearner(p, 1);
  return { r: teachV3(p.id, p.code, l, { window }), l };
};

describe("teaching engine version 3 (simulation only)", () => {
  it("switches to B when A does not work, and confirms independence that is true", () => {
    const { r, l } = run(P("after-another"));
    expect(r.explanationsTried).toEqual(["A", "B"]);
    expect(r.verifiedDay).not.toBeNull();
    expect(l.understandsAlone(r.verifiedDay!)).toBe(true);
  });

  it("keeps a slow learner practising instead of referring", () => {
    for (const resp of ["guided-practice", "gradual"] as const) {
      const { r } = run(P(resp, { stepsNeeded: 8 }));
      expect(r.referred).toBeNull();
    }
  });

  it("never turns running out of time into a success", () => {
    // A learner still improving at the end of a short window: "not yet confirmed".
    const { r } = run(P("gradual", { stepsNeeded: 8 }), 8);
    expect(r.verifiedDay).toBeNull();
    expect(r.referred).toBeNull();
    expect(r.notYetConfirmed).toBe(true);
  });

  it("refers a learner who does not improve", () => {
    const { r, l } = run(P("never"));
    expect(r.referred).not.toBeNull();
    expect(l.understandsAlone(r.referred!.day)).toBe(false);
  });

  it("finds forgetting and teaches again", () => {
    const { r } = run(P("forgets"));
    expect(r.laterChecks[0]?.shown).toBe(false);
    expect(r.retaught).toBe(true);
  });

  it("each check block uses fresh answers and needs more than the last", () => {
    const { r } = run(P("gradual", { slip: 0.15, stepsNeeded: 3 }));
    const needs = r.steps
      .map((s) => /check block of (\d+)/.exec(s.what)?.[1])
      .filter(Boolean)
      .map(Number);
    for (let i = 1; i < needs.length; i++)
      expect(needs[i]).toBe(needs[i - 1] + ENGINE_V3_RULES.verify.growBy);
  });

  it("on the development learners, false 'can do it alone' stays under 1 in 20", () => {
    const all = devPopulation().flatMap((p) => DEV_SEEDS.map((s) => runOne(p, s, { version: 3 })));
    const t = tally(all);
    expect(t.engineWrongUnderstood / t.engineVerified).toBeLessThan(0.05);
  }, 120_000);

  it("is deterministic", () => {
    const p = P("guided-practice", { slip: 0.1, guesses: 0.5, mixUpShows: 0.6 });
    expect(run(p).r).toEqual(run(p).r);
  });
});
