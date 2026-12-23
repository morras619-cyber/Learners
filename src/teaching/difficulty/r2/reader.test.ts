import { describe, expect, it } from "vitest";
import type { AnswerFacts } from "@/learning/independence";
import { readManifestation, type Observation, type ReadContextR2 } from "./reader";
import { informationGain, mostInformative } from "./select";
import { readTaxonomyR2 } from "./taxonomy";

const t = readTaxonomyR2();
const owners = new Map(t.errorPatterns.map((e) => [e.code, e.of]));
let n = 0;
const at = (day: number) => new Date(Date.UTC(2026, 10, day, 7, 0, n++));
const o = (
  day: number,
  probeId: string,
  questionKey: string,
  response: string,
  facts: AnswerFacts = { attempt: "first" },
): Observation => ({ at: at(day), probeId, questionKey, response, facts });
const ctx = (id: string, extra: ReadContextR2 = {}): ReadContextR2 => {
  const m = t.manifestations.find((x) => x.id === id)!;
  return {
    rivals: m.rivals.map((r) => r.id),
    prerequisites: m.prerequisites.map((p) => p.id),
    stillDevelopingUntilGrade: m.development.stillDevelopingUntilGrade,
    owners,
    ...extra,
  };
};
const read = (id: string, obs: Observation[], extra: ReadContextR2 = {}) =>
  readManifestation(id, t.probes, obs, ctx(id, extra));

/** EQ-001 likely: two constructed fitting answers on two probes, two days. */
const eqLikely = () => [
  o(1, "eq-open-middle", "e1", "EQ_ANSWER_BEFORE"),
  o(2, "eq-same-value", "e2", "EQ_ANSWER_BEFORE"),
];

describe("MIF2 r2 reader: the stages", () => {
  it("one fitting answer is no conclusion; two on different questions in one sitting are possible", () => {
    expect(
      read("EQ-001", [o(1, "eq-open-middle", "a", "EQ_ANSWER_BEFORE")], { grade: 4 }).stage,
    ).toBe("no conclusion");
    const r = read(
      "EQ-001",
      [
        o(1, "eq-open-middle", "a", "EQ_ANSWER_BEFORE"),
        o(1, "eq-same-value", "b", "EQ_ANSWER_BEFORE"),
      ],
      { grade: 4 },
    );
    expect(r.stage).toBe("possible");
    expect(r.why.join(" ")).toContain("one sitting never makes a pattern");
  });

  it("likely on two days, persistent on three", () => {
    expect(read("EQ-001", eqLikely(), { grade: 4 }).stage).toBe("likely");
    const r = read("EQ-001", [...eqLikely(), o(3, "eq-open-middle", "e3", "EQ_ANSWER_BEFORE")], {
      grade: 4,
    });
    expect(r.stage).toBe("persistent");
    expect(r.confirmed).toBe(false);
  });

  it("earned resolution: was likely, then 3 right on 2 probes over 2 days, one constructed", () => {
    const r = read(
      "EQ-001",
      [
        ...eqLikely(),
        o(3, "eq-open-middle", "r1", "correct"),
        o(3, "eq-true-false-easy", "r2", "correct"),
        o(4, "eq-same-value", "r3", "correct"),
      ],
      { grade: 4 },
    );
    expect(r.wasLikely).toBe(true);
    expect(r.stage).toBe("resolved");
    expect(r.teaching).toEqual({ action: "check-later" });
  });
});

describe("MIF2 r2 reader: the r1 review defects (docs/review/mif2-review-passes.md)", () => {
  it("R11: a helped first try makes the unhelped retry of the same question a repeat", () => {
    const r = read(
      "EQ-001",
      [
        o(1, "eq-open-middle", "k1", "EQ_ANSWER_BEFORE", { attempt: "first", hintBefore: true }),
        o(1, "eq-open-middle", "k1", "EQ_ANSWER_BEFORE"),
        o(2, "eq-same-value", "k2", "EQ_ANSWER_BEFORE"),
      ],
      { grade: 4 },
    );
    expect(r.counted.notCounted.assisted).toBe(1);
    expect(r.counted.notCounted.seenBefore).toBe(1);
    expect(r.counted.support.times).toBe(1);
    expect(r.stage).toBe("no conclusion");
  });

  it("R3: never likely (one day only), then right answers: set aside, never 'resolved'", () => {
    const r = read(
      "EQ-001",
      [
        o(1, "eq-open-middle", "a", "EQ_ANSWER_BEFORE"),
        o(1, "eq-same-value", "b", "EQ_ANSWER_BEFORE"),
        o(2, "eq-open-middle", "c", "correct"),
        o(3, "eq-same-value", "d", "correct"),
        o(3, "eq-true-false-easy", "e", "correct"),
      ],
      { grade: 4 },
    );
    expect(r.wasLikely).toBe(false);
    expect(r.stage).toBe("not supported");
  });

  it("R3: a wrong answer on its own questions since the last fitting one blocks resolution", () => {
    const r = read(
      "EQ-001",
      [
        ...eqLikely(),
        o(3, "eq-open-middle", "r1", "correct"),
        o(3, "eq-same-value", "w", "other-wrong"),
        o(4, "eq-true-false-easy", "r2", "correct"),
        o(4, "eq-same-value", "r3", "correct"),
      ],
      { grade: 4 },
    );
    expect(r.counted.ownWrongSinceLastSupport).toBe(1);
    expect(r.stage).not.toBe("resolved");
  });

  it("R15: a contradiction caps the stage and blocks resolution; the fitting answers stay counted", () => {
    const r = read(
      "MEAS-001",
      [
        o(1, "meas-shifted", "a", "MEAS_READS_END"),
        o(2, "meas-shifted-ribbon", "b", "MEAS_READS_END"),
        o(3, "meas-from-zero", "c", "other-wrong"),
        o(3, "meas-from-zero", "d", "other-wrong"),
        o(4, "meas-shifted", "e", "correct"),
        o(4, "meas-shifted-ribbon", "f", "correct"),
        o(5, "meas-shifted", "g", "correct"),
      ],
      { grade: 3 },
    );
    expect(r.contradicted).toBe(true);
    expect(r.counted.support.times).toBe(2);
    expect(r.stage).toBe("possible");
  });

  it("R7: no fitting answer and two right answers in one sitting is no conclusion, not 'not supported'", () => {
    const oneDay = read(
      "PV-001",
      [o(1, "pv-digit-worth", "a", "correct"), o(1, "pv-write-number-name", "b", "correct")],
      { grade: 3 },
    );
    expect(oneDay.stage).toBe("no conclusion");
    const twoDays = read(
      "PV-001",
      [o(1, "pv-digit-worth", "a", "correct"), o(2, "pv-write-number-name", "b", "correct")],
      { grade: 3 },
    );
    expect(twoDays.stage).toBe("not supported");
  });

  it("R1: pv-blocks is quarantined, so its right answers never count against PV-001", () => {
    const r = read(
      "PV-001",
      [o(1, "pv-blocks", "a", "correct"), o(2, "pv-blocks", "b", "correct")],
      { grade: 3 },
    );
    expect(r.counted.notCounted.notEligible).toBe(2);
    expect(r.counted.against.times).toBe(0);
    expect(r.stage).toBe("no conclusion");
  });
});

describe("MIF2 r2 reader: evidence rules", () => {
  it("'other-wrong' is never evidence for a difficulty", () => {
    const r = read(
      "CNT-001",
      [o(1, "flu-near-double", "a", "other-wrong"), o(2, "flu-bond-ten", "b", "other-wrong")],
      { grade: 2 },
    );
    expect(r.counted.support.times).toBe(0);
  });

  it("a code counts only for the manifestation that owns it (a subtraction swap is not place-value evidence)", () => {
    const r = read(
      "PV-001",
      [
        o(1, "sub-regroup-tens", "a", "SUB_SMALLER_FROM_LARGER"),
        o(2, "sub-regroup-hundreds", "b", "SUB_SMALLER_FROM_LARGER"),
      ],
      { grade: 4 },
    );
    expect(r.counted.support.times).toBe(0);
  });

  it("answers shared with a prerequisite wait for it; once it is in place they count", () => {
    const swaps = [
      o(1, "sub-regroup-tens", "a", "SUB_SMALLER_FROM_LARGER"),
      o(2, "sub-regroup-hundreds", "b", "SUB_SMALLER_FROM_LARGER"),
    ];
    const waiting = read("SUB-001", swaps, { grade: 4 });
    expect(waiting.stage).toBe("no conclusion");
    expect(waiting.counted.shared).toEqual({ times: 2, with: ["PV-001"] });
    expect(waiting.teaching).toEqual({ action: "check-earlier-first", prerequisite: "PV-001" });
    const counted = read("SUB-001", swaps, { grade: 4, prerequisitesInPlace: ["PV-001"] });
    expect(counted.counted.support.times).toBe(2);
    expect(counted.stage).toBe("likely");
  });

  it("a prerequisite predicting 'any answer' does not share the evidence", () => {
    const r = read(
      "FLU-001",
      [o(1, "flu-near-double", "a", "FLU_OFF_BY_ONE"), o(2, "flu-bond-ten", "b", "FLU_OFF_BY_ONE")],
      { grade: 2 },
    );
    expect(r.counted.shared.times).toBe(0);
    expect(r.stage).toBe("likely");
  });

  it("right answers after the last fitting one are not a conflict: likely stays likely until resolved", () => {
    const r = read(
      "EQ-001",
      [
        ...eqLikely(),
        o(3, "eq-open-middle", "r1", "correct"),
        o(4, "eq-open-middle", "r2", "correct"),
      ],
      { grade: 4 },
    );
    expect(r.conflicting).toBe(false);
    expect(r.stage).toBe("likely");
  });

  it("right answers before the last fitting one that weigh as much are a conflict", () => {
    const r = read(
      "EQ-001",
      [
        o(1, "eq-open-middle", "r1", "correct"),
        o(1, "eq-same-value", "r2", "correct"),
        ...eqLikely(),
      ],
      { grade: 4 },
    );
    expect(r.conflicting).toBe(true);
    expect(r.stage).toBe("possible");
  });

  it("MIF1.2: a wrong fitting answer straight after teaching counts; a right one never does", () => {
    const after = { attempt: "first" as const, afterTeaching: true };
    const wrong = read(
      "EQ-001",
      [
        o(1, "eq-open-middle", "a", "EQ_ANSWER_BEFORE", after),
        o(2, "eq-same-value", "b", "EQ_ANSWER_BEFORE"),
      ],
      { grade: 4 },
    );
    expect(wrong.counted.support.times).toBe(2);
    const right = read(
      "EQ-001",
      [o(1, "eq-open-middle", "a", "correct", after), o(2, "eq-same-value", "b", "correct", after)],
      { grade: 4 },
    );
    expect(right.counted.against.times).toBe(0);
    expect(right.counted.notCounted.assisted).toBe(2);
  });

  it("questions above the child's grade are left out and never proposed", () => {
    const r = read(
      "EQ-001",
      [
        o(1, "eq-same-value", "a", "EQ_ANSWER_BEFORE"),
        o(1, "eq-open-middle", "b", "EQ_ANSWER_BEFORE"),
      ],
      { grade: 2 },
    );
    expect(r.counted.notCounted.aboveGrade).toBe(1);
    if (r.nextProbe)
      expect(t.probes.find((p) => p.id === r.nextProbe)!.grade).toBeLessThanOrEqual(2);
  });

  it("live mode reads nothing: no question is teacher-approved yet", () => {
    const r = read("EQ-001", eqLikely(), { grade: 4, mode: "live" });
    expect(r.stage).toBe("no conclusion");
    expect(r.counted.notCounted.notEligible).toBe(2);
  });

  it("names mathematical and language explanations only", () => {
    const banned =
      /dyscalculia|dyslexia|adhd|autis|disorder|disabilit|lazy|careless|effort|clever|stupid|anxi|intelligen/i;
    const readings = t.manifestations.map((m) => read(m.id, eqLikely(), { grade: 4 }));
    for (const r of readings) expect(JSON.stringify(r)).not.toMatch(banned);
  });
});

describe("MIF2 r2: the most informative next question", () => {
  const P = (id: string) => ({ id, form: "constructed" as const, languageLoad: "low" as const });
  it("gain is 1 bit for two explanations predicting different answers, 0 when they agree", () => {
    const h = (x: string) => ({ id: x, predict: () => [x] });
    expect(informationGain(P("q"), [h("a"), h("b")])).toBeCloseTo(1);
    expect(informationGain(P("q"), [h("a"), { id: "b", predict: () => ["a"] }])).toBe(0);
    const partial = informationGain(P("q"), [h("a"), { id: "b", predict: () => "any" as const }]);
    expect(partial).toBeGreaterThan(0);
    expect(partial).toBeLessThan(1);
  });

  it("never proposes a question that cannot change the picture", () => {
    expect(
      mostInformative(
        [P("q")],
        [
          { id: "a", predict: () => ["x"] },
          { id: "b", predict: () => ["x"] },
        ],
      ),
    ).toBeNull();
  });

  it("a possible reading proposes an eligible, grade-suitable question that separates something", () => {
    const r = read(
      "EQ-001",
      [
        o(1, "eq-open-middle", "a", "EQ_ANSWER_BEFORE"),
        o(1, "eq-true-false-easy", "b", "EQ_SAYS_FALSE"),
      ],
      {
        grade: 3,
      },
    );
    expect(r.stage).toBe("possible");
    expect(r.nextProbe).not.toBeNull();
    const p = t.probes.find((x) => x.id === r.nextProbe)!;
    expect(p.quarantined).toBeUndefined();
    expect(p.grade).toBeLessThanOrEqual(3);
  });
});

describe("MIF2 r2 reader: independent review of r2 (before freeze r2)", () => {
  const decLikely = () => [
    o(1, "dec-pair-longer-smaller", "d1", "DEC_LONGER_LARGER"),
    o(1, "dec-number-line", "d2", "DEC_LONGER_LARGER"),
    o(2, "dec-order-built", "d3", "DEC_LONGER_LARGER"),
  ];
  const teach: AnswerFacts = { attempt: "first", afterTeaching: true };

  it("finding 3: later answers shared with an unchecked prerequisite stop 'not supported'", () => {
    const obs = [
      o(1, "sub-regroup-tens", "s1", "correct"),
      o(2, "sub-regroup-hundreds", "s2", "correct"),
      o(3, "sub-regroup-tens", "s3", "SUB_SMALLER_FROM_LARGER"),
      o(4, "sub-regroup-hundreds", "s4", "SUB_SMALLER_FROM_LARGER"),
    ];
    const sub = read("SUB-001", obs, { grade: 4 });
    expect(sub.stage).not.toBe("not supported");
    expect(sub.counted.shared.times).toBe(2);
    expect(read("PV-001", obs, { grade: 4 }).stage).not.toBe("not supported");
  });

  it("finding 4: a wrong answer straight after teaching counts only if it fits", () => {
    const helped = [
      o(2, "dec-pair-longer-larger", "d4", "other-wrong", teach),
      o(2, "dec-pair-longer-larger", "d5", "other-wrong", teach),
    ];
    const r = read("DEC-001", [...decLikely(), ...helped], { grade: 7 });
    expect(r.stage).toBe("likely");
    expect(r.counted.notCounted.assisted).toBe(2);
    // A fitting one after teaching still counts (MIF1.2).
    const f = read(
      "DEC-001",
      [...decLikely(), o(3, "dec-order-built", "d6", "DEC_LONGER_LARGER", teach)],
      {
        grade: 7,
      },
    );
    expect(f.stage).toBe("persistent");
  });

  it("finding 4: a non-fitting wrong answer after teaching does not block resolution", () => {
    const rights = [
      o(3, "dec-order-built", "r1", "correct"),
      o(3, "dec-number-line", "r2", "correct"),
      o(4, "dec-pair-longer-smaller", "r3", "correct"),
    ];
    const r = read(
      "DEC-001",
      [...decLikely(), ...rights, o(4, "dec-order-built", "r4", "other-wrong", teach)],
      { grade: 7 },
    );
    expect(r.stage).toBe("resolved");
  });

  // Synthetic probes (not in the taxonomy) for rules no current probe can reach.
  const base = t.probes.find((p) => p.id === "eq-open-middle")!;
  const synth = (id: string, form: "tap" | "constructed", predicts: Record<string, string>) => ({
    ...base,
    id,
    form,
    predicts,
  });

  it("finding 5: any wrong answer on its own questions since the last fitting one blocks 'resolved'", () => {
    const blind = synth("x-blind", "constructed", {
      "EQ-001": "EQ_ANSWER_BEFORE",
      "EQ-002": "any",
      "FLU-001": "any",
      "guessing-on-choices": "any",
      "LANG-001": "any",
    });
    const probes = [...t.probes, blind];
    const obs = [
      ...eqLikely(),
      o(3, "eq-open-middle", "r1", "correct"),
      o(3, "eq-true-false-easy", "r2", "correct"),
      o(4, "eq-same-value", "r3", "correct"),
      o(4, "x-blind", "r4", "EQ_ANSWER_BEFORE"),
    ];
    const r = readManifestation("EQ-001", probes, obs, ctx("EQ-001", { grade: 4 }));
    expect(r.counted.notCounted.notDiscriminating).toBe(1);
    expect(r.stage).not.toBe("resolved");
  });

  it("finding 8: a right answer never separates a rival, so it cannot raise the stage", () => {
    const p = { "EQ-001": "EQ_ANSWER_BEFORE", "EQ-002": "correct", "FLU-001": "correct" };
    const probes = [...t.probes, synth("x-tap1", "tap", p), synth("x-tap2", "tap", p)];
    const taps = [
      o(1, "x-tap1", "a1", "EQ_ANSWER_BEFORE"),
      o(1, "x-tap2", "a2", "EQ_ANSWER_BEFORE"),
      o(2, "x-tap1", "a3", "EQ_ANSWER_BEFORE"),
    ];
    const before = readManifestation("EQ-001", probes, taps, ctx("EQ-001", { grade: 4 }));
    expect(before.stage).toBe("possible");
    const after = readManifestation(
      "EQ-001",
      probes,
      [...taps, o(2, "eq-open-middle", "a4", "correct")],
      ctx("EQ-001", { grade: 4 }),
    );
    expect(after.stage).toBe("possible");
  });
});
