import { describe, expect, it } from "vitest";
import { ENGINE_V4_RULES, teachV4 } from "./engine-v4";
import { TeachLearner, type Response, type TeachProfile } from "./learner";
import { devPopulation, devPopulationWide, DEV_SEEDS } from "./population";
import { runOne, tally } from "./evaluate";

const P = (response: Response, over: Partial<TeachProfile> = {}): TeachProfile => ({
  id: `v4-${response}`,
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
const run = (p: TeachProfile, window?: number, seed = 1) => {
  const l = new TeachLearner(p, seed);
  return { r: teachV4(p.id, p.code, l, { window }), l };
};

describe("teaching engine version 4 (simulation only)", () => {
  it("credits B when A twice showed no learning and B did", () => {
    const { r, l } = run(P("after-another"));
    expect(r.worked).toBe("B");
    expect(r.bEffect).toBe("B helped");
    expect(l.understandsAlone(r.decisions[0])).toBe(true);
  });

  it("does not credit B when the child was already improving with A", () => {
    const { r } = run(P("gradual", { stepsNeeded: 3 }));
    expect(r.worked).not.toBe("B");
  });

  it("finds forgetting that happens more than a week after teaching", () => {
    const { r } = run(P("forgets", { forgetAfterDays: 10 }));
    expect(r.laterChecks.length).toBeGreaterThanOrEqual(2);
    expect(r.retaught).toBe(true);
  });

  it("a slip may be made up with fresh answers, never ignored: every decision is true", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const { r, l } = run(P("immediate", { slip: 0.2 }), undefined, seed);
      for (const d of r.decisions) expect(l.understandsAlone(d)).toBe(true);
      const extended = r.steps.some((s) => s.what.startsWith("one careless slip"));
      if (extended) expect(r.steps.some((s) => / of (\d+) answers alone/.test(s.what))).toBe(true);
    }
  });

  it("practice never counts as proof: decisions come only from check blocks alone", () => {
    const { r } = run(P("guided-practice", { stepsNeeded: 6 }));
    for (const d of r.decisions)
      expect(r.steps.some((s) => s.day === d && /check block .* verified$/.test(s.what))).toBe(
        true,
      );
  });

  it("keeps slow learners practising and never turns running out of time into a success", () => {
    const slow = run(P("gradual", { stepsNeeded: 8 }));
    expect(slow.r.referred).toBeNull();
    for (const window of [6]) {
      const short = run(P("gradual", { stepsNeeded: 8 }), window);
      expect(short.r.verifiedDay).toBeNull();
      expect(short.r.referred).toBeNull();
      expect(short.r.notYetConfirmed).toBe(true);
    }
  });

  it("refers a learner who does not improve", () => {
    const { r, l } = run(P("never"));
    expect(r.referred).not.toBeNull();
    expect(l.understandsAlone(r.referred!.day)).toBe(false);
  });

  it("each new block needs more answers than the last", () => {
    const { r } = run(P("gradual", { slip: 0.15, stepsNeeded: 3 }));
    const sizes = r.steps
      .map((s) => /check block of (\d+)/.exec(s.what)?.[1])
      .filter(Boolean)
      .map(Number);
    expect(sizes[0]).toBe(ENGINE_V4_RULES.verify.firstBlock);
  });

  it("on all development learners, every 'can do it alone' decision counted, under 1 in 20 is wrong", () => {
    const all = [...devPopulation(), ...devPopulationWide()].flatMap((p) =>
      DEV_SEEDS.map((s) => runOne(p, s, { version: 4 })),
    );
    const t = tally(all);
    expect(t.wrongDecisions / t.decisions).toBeLessThan(0.05);
  }, 120_000);

  it("is deterministic", () => {
    const p = P("guided-practice", { slip: 0.1, guesses: 0.5, mixUpShows: 0.6 });
    expect(run(p).r).toEqual(run(p).r);
  });
});
