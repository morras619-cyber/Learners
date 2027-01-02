/**
 * MIF3.2 demonstration D1: the draft records are complete and consistent, the re-teaching
 * default behaves as the founder decided, and the simulated journeys route as required.
 * None of this shows that the teaching works: the learners are scripted.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readTaxonomyR2 } from "../difficulty/r2/taxonomy";
import {
  demonstrationProblems,
  InterventionRecordSchema,
  interventionProblems,
  approvalProblems,
} from "@/teaching/intervention-record";
import { createRequire } from "node:module";
import { d1Journeys, D1_PLAN, journeyQuestionKeys } from "./d1-journeys";
import {
  nextStep,
  outcome,
  outcomes,
  RETEACH_DEFAULT,
  type CheckAnswer,
  type Round,
} from "./reteach";
import { readStrategyLibrary } from "./strategies";

const file = JSON.parse(
  readFileSync("data/curriculum/teaching/mif3-records/d1-records.json", "utf8"),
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

describe("D1 draft records", () => {
  it("pass every record check, with curriculum placement checked before the demonstration", () => {
    for (const r of records) {
      expect(interventionProblems(r, ctx), r.id).toEqual([]);
      expect(demonstrationProblems(r), r.id).toEqual([]);
    }
  });
  it("are Grade 2 Term 2 place value, with numbers no higher than the term's 50", () => {
    for (const r of records.filter((x) => x.difficultyId === "PV-001")) {
      expect(r.grades).toEqual([2]);
      expect(r.curriculum.objectiveIds[0]).toMatch(/^G2-T2-06/);
      const numbers = [r.laterIndependentCheck.what, r.transfer.what, r.retention.laterCheck]
        .join(" ")
        .match(/\d+/g)!
        .map(Number);
      expect(Math.max(...numbers)).toBeLessThanOrEqual(50);
    }
  });
  it("name strategies that exist in the MIF3 library, and an alternative that differs", () => {
    const ids = new Set(readStrategyLibrary().strategies.map((s) => s.id));
    for (const r of records) expect(ids.has(r.strategyId!), r.id).toBe(true);
    const b = records.find((r) => r.id === "INT-PV-001-B")!;
    expect(b.alternativeTo).toBe("INT-PV-001-A");
    expect(b.approach.model).not.toBe(records[0].approach.model);
  });
  it("cannot go to the founder: drafts, no teacher reviews, unverified citations", () => {
    for (const r of records) {
      const p = approvalProblems(r, ctx);
      expect(p).toContain("only an in_review record can go to the founder");
      expect(p).toContain("has an unverified citation");
    }
  });
});

let n = 0;
const key = () => `q${++n}`;
/** Forms alternate, so two answers in a row are of two different forms. */
const form = () => (n % 2 ? "meaning" : "count");
const wrong = (): CheckAnswer => ({
  questionKey: key(),
  form: form(),
  facts: { attempt: "first" },
  right: false,
  mixUpShown: true,
});
const ok = (): CheckAnswer => ({
  questionKey: key(),
  form: form(),
  facts: { attempt: "first" },
  right: true,
  mixUpShown: false,
});
const fine = { difficulty: "CNT-001", gapShown: false, questionKeys: ["p1", "p2"] };
const gap = { difficulty: "CNT-001", gapShown: true, questionKeys: ["p3", "p4"] };
const round = (over: Partial<Round> = {}): Round => ({
  intervention: "INT-PV-001-A",
  guided: { asked: 3, rightFirstTime: 3 },
  laterCheck: [wrong(), wrong()],
  ...over,
});
const kind = (rounds: Round[]) => nextStep(D1_PLAN, rounds).kind;

describe("re-teaching default v3 (founder, 21 December 2026)", () => {
  it("is labelled a Wraggies default, not a scientific rule", () => {
    expect(RETEACH_DEFAULT.basis).toMatch(/not a scientifically established rule/);
    expect(RETEACH_DEFAULT.investigateAfterFailedChecks).toBe(1);
    expect(RETEACH_DEFAULT.alternativeAfterFailedRounds).toBe(2);
    expect(RETEACH_DEFAULT.minIndependentAnswers).toBe(2);
  });
  it("starts with the first way", () => {
    expect(nextStep(D1_PLAN, [])).toMatchObject({ kind: "teach", intervention: "INT-PV-001-A" });
  });
  it("counts only independent answers: every kind of support gives no evidence", () => {
    const supports = [
      { attempt: "after_help" as const },
      { attempt: "first" as const, hintBefore: true },
      { attempt: "first" as const, exampleBefore: true },
      { attempt: "first" as const, supportedActivity: true },
      { attempt: "first" as const, familiar: true },
      { attempt: "first" as const, afterTeaching: true },
      { attempt: "first" as const, gaveUp: true },
    ];
    for (const facts of supports) {
      const r = round({
        laterCheck: [
          { questionKey: key(), form: "meaning", facts, right: true, mixUpShown: false },
          { questionKey: key(), form: "count", facts, right: false, mixUpShown: true },
        ],
      });
      expect(outcome(r), JSON.stringify(facts)).toBe("no-evidence");
      expect(kind([r])).toBe("recheck");
    }
  });
  it("a question met before in the journey is familiar and never counts", () => {
    const first = round({ laterCheck: [ok(), ok()] });
    const repeat = round({ laterCheck: first.laterCheck });
    expect(outcomes([first, repeat])).toEqual(["succeeded", "no-evidence"]);
  });
  it("concludes nothing from one answer or from one slip", () => {
    expect(outcome(round({ laterCheck: [wrong()] }))).toBe("no-evidence");
    expect(outcome(round({ laterCheck: [ok()] }))).toBe("no-evidence");
    const slip = { ...wrong(), mixUpShown: false };
    expect(outcome(round({ laterCheck: [ok(), slip] }))).toBe("no-evidence");
    expect(outcome(round({ laterCheck: [ok(), wrong()] }))).toBe("unsuccessful");
  });
  it("one right answer, or right answers of one form only, never succeed (founder)", () => {
    const same = (k: string): CheckAnswer => ({ ...ok(), form: "meaning", questionKey: k });
    expect(RETEACH_DEFAULT.minForms).toBe(2);
    expect(outcome(round({ laterCheck: [same("a1"), same("a2"), same("a3")] }))).toBe(
      "no-evidence",
    );
    expect(kind([round({ laterCheck: [same("b1"), same("b2")] })])).toBe("recheck");
    const typed = { ...ok(), form: "count", questionKey: "b3" };
    expect(outcome(round({ laterCheck: [same("b4"), typed] }))).toBe("succeeded");
  });
  it("asks an adult in after three later checks in a row with no evidence", () => {
    const none = () => round({ laterCheck: [ok()] });
    expect(kind([none(), none()])).toBe("recheck");
    expect(kind([none(), none(), none()])).toBe("call-adult");
  });
  it("investigates after one unsuccessful check, before anything else", () => {
    expect(nextStep(D1_PLAN, [round()])).toMatchObject({
      kind: "investigate",
      prerequisite: "CNT-001",
    });
  });
  it("with the earlier skill fine: the same way once more, then a different way after two", () => {
    expect(kind([round({ prerequisiteProbe: fine })])).toBe("teach-again-new-example");
    const second = nextStep(D1_PLAN, [round({ prerequisiteProbe: fine }), round()]);
    expect(second).toMatchObject({ kind: "alternative", intervention: "INT-PV-001-B" });
  });
  it("changes earlier when the child clearly remains confused, but not for one slip", () => {
    const confused = round({ guided: { asked: 3, rightFirstTime: 1 }, prerequisiteProbe: fine });
    expect(nextStep(D1_PLAN, [confused])).toMatchObject({ kind: "alternative" });
    const few = round({ guided: { asked: 2, rightFirstTime: 0 }, prerequisiteProbe: fine });
    expect(kind([few])).toBe("teach-again-new-example");
  });
  it("steps back only on probe evidence, then returns to the first way", () => {
    const first = round({ prerequisiteProbe: gap });
    expect(nextStep(D1_PLAN, [first])).toMatchObject({
      kind: "step-back",
      prerequisite: "CNT-001",
    });
    const back = round({ intervention: "INT-CNT-001-A", laterCheck: [ok(), ok()] });
    expect(nextStep(D1_PLAN, [first, back])).toMatchObject({
      kind: "return",
      intervention: "INT-PV-001-A",
    });
  });
  it("teaches a failed step back once more before asking an adult in", () => {
    const first = round({ prerequisiteProbe: gap });
    const back = () => round({ intervention: "INT-CNT-001-A" });
    expect(nextStep(D1_PLAN, [first, back()])).toMatchObject({
      kind: "teach-again-new-example",
      intervention: "INT-CNT-001-A",
    });
    const end = nextStep(D1_PLAN, [first, back(), back()]);
    expect(end.kind).toBe("call-adult");
    if (end.kind === "call-adult") expect(end.tried).toEqual(["INT-PV-001-A", "INT-CNT-001-A"]);
  });
  it("steps back at most once: a second gap after the return asks an adult in", () => {
    const rounds = [
      round({ prerequisiteProbe: gap }),
      round({ intervention: "INT-CNT-001-A", laterCheck: [ok(), ok()] }),
      round(),
    ];
    expect(kind(rounds)).toBe("investigate");
    rounds[2] = { ...rounds[2], prerequisiteProbe: gap };
    expect(kind(rounds)).toBe("call-adult");
  });
  it("asks an adult in, with what was tried, when every way has failed", () => {
    const b = () => round({ intervention: "INT-PV-001-B" });
    const end = nextStep(D1_PLAN, [round({ prerequisiteProbe: fine }), round(), b(), b()]);
    expect(end.kind).toBe("call-adult");
    if (end.kind === "call-adult") expect(end.tried).toEqual(["INT-PV-001-A", "INT-PV-001-B"]);
  });
  it("never awards a level: success hands over to the Brain", () => {
    expect(kind([round({ laterCheck: [ok(), ok()] })])).toBe("brain-decides");
  });
});

describe("the D1 journeys", () => {
  const journeys = d1Journeys();
  const [j1, j2, j3, j4] = journeys;
  const kinds = (j: (typeof journeys)[number]) => j.steps.map((s) => s.decision.kind);
  it("J1: right alone after the first way; teaching stops for the Brain", () => {
    expect(kinds(j1)).toEqual(["brain-decides"]);
  });
  it("J2: investigate, the same way once more, then the number line", () => {
    expect(kinds(j2)).toEqual([
      "investigate",
      "teach-again-new-example",
      "alternative",
      "brain-decides",
    ]);
  });
  it("J3: investigate, step back to counting, return, then the Brain", () => {
    expect(kinds(j3)).toEqual(["investigate", "step-back", "return", "brain-decides"]);
  });
  it("J4: clearly confused, so the number line after one round", () => {
    expect(kinds(j4)).toEqual(["investigate", "alternative", "brain-decides"]);
  });
  it("asks only real D1 questions, and never the same one twice in a journey", () => {
    const require = createRequire(import.meta.url);
    const {
      lessons,
    } = require("../../../docs/specs/master-teaching-library/mif3/d1-place-value.cjs");
    const tasks = new Set<string>(
      (lessons() as { tasks: { id: string }[] }[]).flatMap((l) => l.tasks.map((t) => t.id)),
    );
    for (const j of journeys) {
      const keys = journeyQuestionKeys([j]);
      for (const k of keys) expect(tasks.has(k), `${j.id} ${k}`).toBe(true);
      expect(new Set(keys).size, j.id).toBe(keys.length);
    }
  });
  it("titles, summaries and stories claim no learning: every journey says it is scripted", () => {
    for (const j of journeys) {
      expect(j.title).toMatch(/^Scripted:/);
      for (const text of [j.title, j.summary, ...j.steps.map((s) => s.story)])
        expect(text).not.toMatch(/learn|master|understand|works|secure now/i);
    }
  });
});
