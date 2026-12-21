/**
 * MIF3.3 demonstration D2 (Grade 6 decimals, draft): the records are complete and consistent,
 * and the simulated journeys route as the founder's default requires. None of this shows that
 * the teaching works: the learners are scripted.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { readTaxonomyR2 } from "../difficulty/r2/taxonomy";
import {
  approvalProblems,
  demonstrationProblems,
  InterventionRecordSchema,
  interventionProblems,
} from "@/teaching/intervention-record";
import { journeyQuestionKeys } from "./d1-journeys";
import { D2_PLAN, d2Journeys } from "./d2-journeys";
import { readStrategyLibrary } from "./strategies";

const file = JSON.parse(
  readFileSync("data/curriculum/teaching/mif3-records/d2-records.json", "utf8"),
) as { records: unknown[] };
const records = file.records.map((r) => InterventionRecordSchema.parse(r));
const tax = readTaxonomyR2();
const ctx = {
  difficulties: new Map(
    tax.manifestations.map((m) => [
      m.id,
      tax.errorPatterns.filter((e) => e.of === m.id).map((e) => e.code),
    ]),
  ),
  prerequisites: new Map(tax.manifestations.map((m) => [m.id, m.prerequisites.map((p) => p.id)])),
  others: records,
};

const require = createRequire(import.meta.url);
const script = require("../../../docs/specs/master-teaching-library/mif3/decimal-script.cjs");
const { lessons } = require("../../../docs/specs/master-teaching-library/mif3/d2-decimals.cjs");
type Task = { id: string; type?: boolean; ask: unknown; options?: unknown[] };
const tasks = new Map<string, Task>(
  (lessons() as { tasks: Task[] }[]).flatMap((l) => l.tasks.map((t) => [t.id, t] as const)),
);

describe("D2 draft records", () => {
  it("pass every record check", () => {
    expect(records.map((r) => r.id)).toEqual(["INT-DEC-001-A", "INT-DEC-001-B", "INT-PV-001-C"]);
    for (const r of records) {
      expect(interventionProblems(r, ctx), r.id).toEqual([]);
      expect(demonstrationProblems(r), r.id).toEqual([]);
    }
  });
  it("are Grade 6, and step back only through the prerequisite r2 lists for DEC-001", () => {
    for (const r of records) expect(r.grades).toEqual([6]);
    const back = D2_PLAN.stepBack!;
    expect(ctx.prerequisites.get("DEC-001")).toContain(back.prerequisite);
    expect(records[2].difficultyId).toBe(back.prerequisite);
  });
  it("name strategies that exist, and an alternative that differs from the first way", () => {
    const ids = new Set(readStrategyLibrary().strategies.map((s) => s.id));
    for (const r of records) expect(ids.has(r.strategyId!), r.id).toBe(true);
    const [a, b] = records;
    expect(b.alternativeTo).toBe(a.id);
    expect(b.strategyId).not.toBe(a.strategyId);
    expect(b.approach.model).not.toBe(a.approach.model);
  });
  it("cannot go to the founder: drafts, no teacher reviews", () => {
    for (const r of records)
      expect(approvalProblems(r, ctx)).toContain("only an in_review record can go to the founder");
  });
});

describe("the D2 journeys", () => {
  const journeys = d2Journeys();
  const [j1, j2, j3, j4] = journeys;
  const kinds = (j: (typeof journeys)[number]) => j.steps.map((s) => s.decision.kind);
  it("route as the default requires", () => {
    expect(kinds(j1)).toEqual(["brain-decides"]);
    expect(kinds(j2)).toEqual([
      "investigate",
      "teach-again-new-example",
      "alternative",
      "brain-decides",
    ]);
    expect(kinds(j3)).toEqual(["investigate", "step-back", "return", "brain-decides"]);
    expect(kinds(j4)).toEqual(["investigate", "alternative", "brain-decides"]);
  });
  it("ask only real D2 questions, never the same one twice in a journey", () => {
    for (const j of journeys) {
      const keys = journeyQuestionKeys([j]);
      for (const k of keys) expect(tasks.has(k), `${j.id} ${k}`).toBe(true);
      expect(new Set(keys).size, j.id).toBe(keys.length);
    }
  });
  it("end every decimals path with a question 'longer is larger' gets wrong (auditor F2)", () => {
    for (const j of journeys) {
      const last = [...j.steps]
        .reverse()
        .find((s) => s.kind === "lesson" && s.intervention.startsWith("INT-DEC-001"));
      expect(last, j.id).toBeDefined();
      if (last?.kind !== "lesson") continue;
      const trap = last.laterCheck.some((a) => {
        const t = tasks.get(a.questionKey)!;
        return !t.type && script.mixUpsOf(t.ask, t.options).longer != null;
      });
      expect(trap, j.id).toBe(true);
    }
  });
  it("claim no learning: every journey says it is scripted", () => {
    for (const j of journeys) {
      expect(j.title).toMatch(/^Scripted:/);
      for (const text of [j.title, j.summary, ...j.steps.map((s) => s.story)])
        expect(text).not.toMatch(/learn|master|understand|works|secure now/i);
    }
  });
});
