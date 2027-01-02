import { describe, expect, it } from "vitest";
import { readTaxonomyR2 } from "../difficulty/r2/taxonomy";
import {
  BOARD_MODELS,
  NEW_MODELS,
  NO_MODEL,
  RECORD_MODEL,
  boardReady,
  libraryProblems,
  readStrategyLibrary,
  type StrategyLibrary,
} from "./strategies";

const lib = readStrategyLibrary();
const taxonomy = readTaxonomyR2();
const clone = (): StrategyLibrary => structuredClone(lib);

describe("MIF3.1 strategy library (proposed, not read by the app)", () => {
  it("is consistent with itself and with the frozen r2 taxonomy", () => {
    expect(libraryProblems(lib, taxonomy)).toEqual([]);
  });

  it("covers every r2 manifestation it can teach with two genuinely different ways", () => {
    const taught = new Set(lib.strategies.flatMap((s) => s.targets));
    for (const m of taxonomy.manifestations)
      if (taught.has(m.id))
        expect(lib.strategies.filter((s) => s.targets.includes(m.id)).length).toBeGreaterThan(1);
  });

  it("never marks a citation verified and never says approved", () => {
    for (const s of lib.strategies) {
      expect(s.status).toBe("proposed");
      for (const c of s.evidence.citations) expect(c.verified).toBe(false);
    }
  });

  it("reports which strategies today's board can show", () => {
    const ready = lib.strategies.filter(boardReady).map((s) => s.id);
    expect(ready).toContain("ST-PV-01");
    expect(ready).toContain("ST-DEC-01");
    expect(ready).not.toContain("ST-EQ-01"); // the balance needs a new model
  });

  it("refuses an alternative that is the same model and reasoning", () => {
    const bad = clone();
    const a = bad.strategies.find((s) => s.id === "ST-DEC-02")!;
    a.representation.model = "grid";
    a.reasoning = "quantity";
    expect(libraryProblems(bad, taxonomy).join("\n")).toMatch(/same model and reasoning/);
  });

  it("refuses a target or mix-up that is not in r2", () => {
    const bad = clone();
    bad.strategies[0].targets = ["ZZ-999"];
    bad.strategies[1].confronts = ["DEC_LONGER_LARGER"];
    const p = libraryProblems(bad, taxonomy).join("\n");
    expect(p).toMatch(/ZZ-999 is not an r2 manifestation/);
    expect(p).toMatch(/DEC_LONGER_LARGER belongs to DEC-001, not a target/);
  });

  it("refuses a step back that is not an r2 prerequisite", () => {
    const bad = clone();
    bad.strategies.find((s) => s.id === "ST-PV-01")!.stepBack = {
      manifestation: "EQ-001",
      strategy: "ST-EQ-01",
    };
    expect(libraryProblems(bad, taxonomy).join("\n")).toMatch(/not an r2 prerequisite/);
  });

  it("refuses symbol-first Foundation teaching and watch-only participation", () => {
    const bad = clone();
    const s = bad.strategies.find((x) => x.id === "ST-CNT-01")!;
    s.representation.modes = ["symbol", "picture"];
    s.participation = ["continue", "choose"];
    const p = libraryProblems(bad, taxonomy).join("\n");
    expect(p).toMatch(/Foundation teaching starts concrete/);
    expect(p).toMatch(/must act on the model/);
  });

  it("refuses an experimental strategy with no experiment plan", () => {
    const bad = clone();
    const s = bad.strategies.find((x) => x.evidence.basis === "experimental")!;
    s.evidence.experimentPlan = null;
    expect(libraryProblems(bad, taxonomy).join("\n")).toMatch(/needs an experiment plan/);
  });

  it("needs two different ways in every grade a difficulty is claimed for", () => {
    const bad = clone();
    bad.strategies.find((x) => x.id === "ST-PV-02")!.grades = [4, 5, 6];
    bad.strategies.find((x) => x.id === "ST-PV-03")!.grades = [2, 3, 4];
    expect(libraryProblems(bad, taxonomy).join("\n")).toMatch(
      /PV-001 in Grade 5: needs at least two/,
    );
  });

  it("refuses a strategy whose only actions are predict, choose or explain", () => {
    const bad = clone();
    bad.strategies.find((x) => x.id === "ST-OP-01")!.participation = [
      "predict",
      "choose",
      "explain",
    ];
    expect(libraryProblems(bad, taxonomy).join("\n")).toMatch(
      /ST-OP-01: the child must act on the model/,
    );
  });

  it("refuses a CAPS placement without a page, or an unlabelled source", () => {
    const bad = clone();
    bad.strategies[0].curriculum = { source: "CAPS FP", page: null, note: "no page given here" };
    bad.strategies[1].curriculum = { source: "my idea", page: null, note: "not a labelled source" };
    const p = libraryProblems(bad, taxonomy).join("\n");
    expect(p).toMatch(/needs a page/);
    expect(p).toMatch(/must be CAPS, ATP, DBE or "Wraggies default"/);
  });

  it("maps every strategy model to the intervention record's models", () => {
    for (const m of [...BOARD_MODELS, ...NEW_MODELS, NO_MODEL])
      expect((RECORD_MODEL as Record<string, string>)[m]).toBeTruthy();
  });
});
