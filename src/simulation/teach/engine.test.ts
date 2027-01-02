import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MISCONCEPTIONS } from "@/diagnosis/generators";
import { baseline, teach } from "./engine";
import { TeachLearner, type Response, type TeachProfile } from "./learner";
import { checkPool } from "./questions";

const P = (response: Response, over: Partial<TeachProfile> = {}): TeachProfile => ({
  id: `e-${response}`,
  response,
  code: "ADDS_TOPS_AND_BOTTOMS",
  slip: 0,
  guesses: 0,
  mixUpShows: 1,
  stepsNeeded: 3,
  forgetAfterDays: 4,
  learnsWhenHelpFades: false,
  ...over,
});
const run = (p: TeachProfile, seed = 1) => {
  const l = new TeachLearner(p, seed);
  return { r: teach(p.id, p.code, l), l };
};

describe("teaching engine (T2, simulation only)", () => {
  it("one explanation is enough for a learner who understands immediately", () => {
    const { r } = run(P("immediate"));
    expect(r.explanationsTried).toEqual(["A"]);
    expect(r.worked).toBe("A");
    expect(r.verifiedDay).not.toBeNull();
    expect(r.referred).toBeNull();
  });

  it("notices A did not work and switches to B, never repeating A", () => {
    const { r, l } = run(P("after-another"));
    expect(r.explanationsTried).toEqual(["A", "B"]);
    expect(r.worked).toBe("B");
    expect(l.understandsAlone(r.verifiedDay!)).toBe(true);
  });

  it("fades help for a learner who needs guided practice", () => {
    const { r, l } = run(P("guided-practice"));
    expect(r.worked).toBe("practice");
    expect(r.lowestRung).toBe("none");
    expect(r.verifiedDay).not.toBeNull();
    expect(l.understandsAlone(r.verifiedDay!)).toBe(true);
  });

  it("notices example-copying and refers a copier who never transfers, without calling it understood", () => {
    const { r, l } = run(P("copies-example"));
    expect(r.copyingNoticed).toBe(true);
    expect(r.verifiedDay).toBeNull();
    expect(r.referred).not.toBeNull();
    expect(l.understandsAlone(r.referred!.day)).toBe(false);
  });

  it("a copier who learns when help fades gets there through the ladder", () => {
    const { r, l } = run(P("copies-example", { learnsWhenHelpFades: true }));
    expect(r.verifiedDay).not.toBeNull();
    expect(l.understandsAlone(r.verifiedDay!)).toBe(true);
  });

  it("finds forgetting at the later check, teaches again, and checks again later", () => {
    const { r } = run(P("forgets", { forgetAfterDays: 4 }));
    expect(r.laterChecks[0]?.shown).toBe(false);
    expect(r.retaught).toBe(true);
    expect(r.laterChecks.length).toBe(2);
    expect(r.laterChecks[1].shown).toBe(true);
  });

  it("calls in a parent or teacher for a learner who does not improve", () => {
    const { r, l } = run(P("never"));
    expect(r.verifiedDay).toBeNull();
    expect(r.referred?.why).toMatch(/did not help enough|worked example/);
    expect(l.understandsAlone(r.referred!.day)).toBe(false);
  });

  it("is patient with a slow learner who keeps improving (version 2)", () => {
    const { r, l } = run(P("guided-practice", { stepsNeeded: 6 }));
    expect(r.referred).toBeNull();
    expect(r.verifiedDay).not.toBeNull();
    expect(l.understandsAlone(r.verifiedDay!)).toBe(true);
  });

  it("later checks start at least 7 days after the last teaching", () => {
    for (const resp of ["immediate", "gradual", "forgets"] as const) {
      const { r } = run(P(resp));
      for (const c of r.laterChecks) expect(c.day).toBeGreaterThanOrEqual(7);
    }
  });

  it("is deterministic", () => {
    const p = P("gradual", { slip: 0.1, guesses: 0.5, mixUpShows: 0.6 });
    expect(run(p, 5).r).toEqual(run(p, 5).r);
  });

  it("the baseline never switches explanation and never refers", () => {
    const p = P("after-another");
    const b = baseline(p.id, p.code, new TeachLearner(p, 1));
    expect(b.verifiedDay).toBeNull();
    expect("referred" in b).toBe(false);
  });

  it("every app mix-up has check questions (weak ones flagged)", () => {
    for (const c of MISCONCEPTIONS) expect(checkPool(c).kinds.length).toBeGreaterThan(0);
  });

  it("the engine never reads the hidden response type", () => {
    const src = readFileSync(new URL("./engine.ts", import.meta.url), "utf8");
    expect(src).not.toMatch(/\.response\b|profile\.|understandsAlone|wouldRemember|\.skill\(/);
  });
});

describe("teaching hidden set (sealed)", () => {
  it.each(["teach-1", "teach-2", "teach-3", "teach-4"])(
    "%s matches its seal (never reformatted or edited)",
    async (n) => {
      const { fingerprint } = await import("@/simulation/frozen/manifest");
      const seal = JSON.parse(readFileSync(`data/simulation/hidden/${n}.seal.json`, "utf8"));
      expect(fingerprint(`data/simulation/hidden/${n}.json`)).toBe(seal.sha256);
    },
  );
});
