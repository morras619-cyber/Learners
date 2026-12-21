import { describe, expect, it } from "vitest";
import { readAcrossR2 } from "./across";
import type { Observation } from "./reader";
import { readTaxonomyR2 } from "./taxonomy";

const t = readTaxonomyR2();
let n = 0;
const o = (day: number, probeId: string, questionKey: string, response: string): Observation => ({
  at: new Date(Date.UTC(2026, 10, day, 7, 0, n++)),
  probeId,
  questionKey,
  response,
  facts: { attempt: "first" },
});
const origin = (obs: Observation[], grade: number, id: string) =>
  readAcrossR2(t, obs, { grade }).origins.find((x) => x.manifestationId === id);
const swaps = () => [
  o(1, "sub-regroup-tens", "s1", "SUB_SMALLER_FROM_LARGER"),
  o(2, "sub-regroup-hundreds", "s2", "SUB_SMALLER_FROM_LARGER"),
];

describe("MIF2 r2 prerequisite intelligence", () => {
  it("undetermined until the earlier idea is checked, with the most informative question about it", () => {
    const r = origin(swaps(), 4, "SUB-001")!;
    expect(r.origin).toBe("undetermined");
    const p = t.probes.find((x) => x.id === r.nextProbe)!;
    expect(p.for).toBe("PV-001");
    expect(p.grade).toBeLessThanOrEqual(4);
    expect(p.quarantined).toBeUndefined();
  });

  it("current concept: place value is in place on its own questions, so the swaps count for subtraction", () => {
    const obs = [
      ...swaps(),
      o(2, "pv-digit-worth", "p1", "correct"),
      o(2, "pv-write-number-name", "p2", "correct"),
    ];
    const across = readAcrossR2(t, obs, { grade: 4 });
    expect(across.origins.find((x) => x.manifestationId === "SUB-001")!.origin).toBe(
      "current concept",
    );
    expect(across.readings.find((r) => r.manifestationId === "SUB-001")!.stage).toBe("likely");
  });

  it("prerequisite gap: place value likely missing and every swap is what that gap gives; no causal claim", () => {
    const obs = [
      ...swaps(),
      o(1, "pv-digit-worth", "p1", "PV_DIGIT_FACE"),
      o(2, "pv-write-number-name", "p2", "PV_CONCATENATES"),
    ];
    const across = readAcrossR2(t, obs, { grade: 4 });
    const r = across.origins.find((x) => x.manifestationId === "SUB-001")!;
    expect(across.readings.find((x) => x.manifestationId === "PV-001")!.stage).toBe("likely");
    expect(r.origin).toBe("prerequisite gap");
    expect(r.causeEstablished).toBe(false);
    expect(r.test).toContain("teach PV-001 first");
    // Subtraction itself is not concluded from answers the gap explains.
    expect(across.readings.find((x) => x.manifestationId === "SUB-001")!.stage).toBe(
      "no conclusion",
    );
  });

  it("both present: coexistence is reported without attributing one to the other", () => {
    const obs = [
      o(1, "dec-number-line", "d1", "DEC_LONGER_LARGER"),
      o(2, "dec-pair-longer-smaller", "d2", "DEC_LONGER_LARGER"),
      o(1, "pv-digit-worth", "p1", "PV_DIGIT_FACE"),
      o(2, "pv-write-number-name", "p2", "PV_CONCATENATES"),
    ];
    const r = origin(obs, 6, "DEC-001")!;
    expect(r.origin).toBe("both present");
    expect(r.causeEstablished).toBe(false);
    expect(r.why.join(" ")).toContain("neither is claimed to cause the other");
  });

  it("every origin reading keeps causeEstablished false", () => {
    for (const obs of [swaps(), [...swaps(), o(3, "pv-digit-worth", "x", "PV_DIGIT_FACE")]])
      for (const r of readAcrossR2(t, obs, { grade: 5 }).origins)
        expect(r.causeEstablished).toBe(false);
  });
});

describe("MIF2 r2 across: several difficulties at once, and the underlying summary", () => {
  it("two difficulties in different underlying areas are both reported", () => {
    const obs = [
      o(1, "eq-open-middle", "e1", "EQ_ANSWER_BEFORE"),
      o(2, "eq-same-value", "e2", "EQ_ANSWER_BEFORE"),
      o(1, "meas-shifted", "m1", "MEAS_READS_END"),
      o(2, "meas-shifted-ribbon", "m2", "MEAS_READS_END"),
    ];
    const a = readAcrossR2(t, obs, { grade: 4 });
    const stage = (id: string) => a.readings.find((r) => r.manifestationId === id)!.stage;
    expect(stage("EQ-001")).toBe("likely");
    expect(stage("MEAS-001")).toBe("likely");
    expect(a.underlying.find((u) => u.underlying === "U-EQUALITY")!.showing).toEqual(["EQ-001"]);
  });

  it("R6: the reading-load lead ignores quarantined, above-grade and repeated questions", () => {
    const wordy = [
      o(1, "wp-how-many-more", "w1", "other-wrong"),
      o(1, "pv-write-number-name", "w2", "other-wrong"),
      o(2, "wp-fewer-picture", "w3", "other-wrong"),
      o(2, "wp-bare-subtraction", "l1", "correct"),
    ];
    const lead = (obs: Observation[]) =>
      readAcrossR2(t, obs, { grade: 3 }).leads.some((l) => l.kind === "reading-load");
    expect(lead([...wordy, o(3, "meas-paper-clips", "q", "correct")])).toBe(false);
    expect(lead([...wordy, o(3, "sub-no-regroup", "g", "correct")])).toBe(false);
    expect(lead([...wordy, o(3, "wp-bare-subtraction", "l1", "correct")])).toBe(false);
    expect(lead([...wordy, o(3, "meas-from-zero", "z", "correct")])).toBe(true);
  });
});

describe("MIF2 r2 prerequisite intelligence: independent review of r2", () => {
  it("finding 6: place value is in place again once right answers follow the last gap answer", () => {
    const obs = [
      o(1, "pv-digit-worth", "p1", "PV_DIGIT_FACE"),
      o(3, "pv-digit-worth", "p2", "correct"),
      o(3, "pv-write-number-name", "p3", "correct"),
      o(4, "sub-regroup-tens", "s1", "SUB_SMALLER_FROM_LARGER"),
      o(5, "sub-regroup-hundreds", "s2", "SUB_SMALLER_FROM_LARGER"),
    ];
    expect(origin(obs, 4, "SUB-001")!.origin).toBe("current concept");
    // Right answers before the gap answer do not show it in place.
    const early = [
      o(1, "pv-digit-worth", "q2", "correct"),
      o(1, "pv-write-number-name", "q3", "correct"),
      o(2, "pv-digit-worth", "q1", "PV_DIGIT_FACE"),
      o(4, "sub-regroup-tens", "t1", "SUB_SMALLER_FROM_LARGER"),
    ];
    expect(origin(early, 4, "SUB-001")!.origin).not.toBe("current concept");
  });

  it("finding 7: one answer in the later topic never names a prerequisite gap", () => {
    const obs = [
      o(1, "pv-digit-worth", "p1", "PV_DIGIT_FACE"),
      o(2, "pv-write-number-name", "p2", "PV_CONCATENATES"),
      o(2, "sub-regroup-tens", "s1", "SUB_SMALLER_FROM_LARGER"),
    ];
    const r = origin(obs, 4, "SUB-001")!;
    expect(r.origin).toBe("undetermined");
    expect(r.nextProbe).toBeNull();
    expect(r.causeEstablished).toBe(false);
  });
});

describe("MIF2 r2 prerequisite intelligence: second review of r2", () => {
  it("O1: one answer is undetermined even when the prerequisite is in place", () => {
    const obs = [
      o(1, "pv-digit-worth", "a1", "correct"),
      o(1, "pv-write-number-name", "a2", "correct"),
      o(2, "sub-regroup-tens", "a3", "SUB_SMALLER_FROM_LARGER"),
    ];
    const r = origin(obs, 4, "SUB-001")!;
    expect(r.origin).toBe("undetermined");
    expect(r.nextProbe).toBeNull();
  });

  it("a prerequisite is never in place while it reads likely or persistent", () => {
    const obs = [
      o(1, "pv-digit-worth", "b1", "PV_DIGIT_FACE"),
      o(2, "pv-write-number-name", "b2", "PV_CONCATENATES"),
      o(3, "pv-digit-worth", "b3", "correct"),
      o(3, "pv-write-number-name", "b4", "correct"),
      o(4, "sub-regroup-tens", "b5", "SUB_SMALLER_FROM_LARGER"),
      o(5, "sub-regroup-hundreds", "b6", "SUB_SMALLER_FROM_LARGER"),
    ];
    const across = readAcrossR2(t, obs, { grade: 4 });
    const pv = across.readings.find((x) => x.manifestationId === "PV-001")!;
    const r = across.origins.find((x) => x.manifestationId === "SUB-001")!;
    // Two right answers after the gap answers, but place value still reads likely: not in place.
    expect(pv.stage).toBe("likely");
    expect(r.prerequisiteInPlace).toBe(false);
    expect(r.origin).toBe("prerequisite gap");
  });
});
