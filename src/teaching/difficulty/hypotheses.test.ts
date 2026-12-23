/**
 * MIF2: the difficulty hypothesis reader, on small hand-made probes. The synthetic learner
 * cases against the real taxonomy are in synthetic-cases.test.ts.
 */
import { describe, expect, it } from "vitest";
import { GENERIC, readDifficulty, TAP_WEIGHT, type Observation, type Probe } from "./hypotheses";

// Equals sign: "3 + 4 = __ + 5". Operational view writes 7; adds everything writes 12.
const probes: Probe[] = [
  {
    id: "eq-open-right",
    form: "constructed",
    languageLoad: "low",
    predicts: { "EQ-001": "EQ_ANSWER_BEFORE", "ADDS-ALL": "EQ_ADDS_ALL" },
  },
  {
    id: "eq-true-false",
    form: "tap",
    languageLoad: "low",
    predicts: { "EQ-001": "EQ_SAYS_FALSE", "ADDS-ALL": "any" },
  },
  {
    id: "eq-story",
    form: "constructed",
    languageLoad: "high",
    predicts: { "EQ-001": "EQ_ANSWER_BEFORE", "ADDS-ALL": "EQ_ADDS_ALL" },
  },
  {
    id: "eq-same-both",
    form: "constructed",
    languageLoad: "low",
    predicts: { "EQ-001": "EQ_ANSWER_BEFORE", "ADDS-ALL": "EQ_ANSWER_BEFORE" },
  },
  {
    id: "eq-same-both-2",
    form: "constructed",
    languageLoad: "low",
    predicts: { "EQ-001": "EQ_ANSWER_BEFORE", "ADDS-ALL": "EQ_ANSWER_BEFORE" },
  },
  // Separates the two the other way: EQ-001 is right here, adding everything is not.
  {
    id: "eq-balance",
    form: "constructed",
    languageLoad: "low",
    predicts: { "EQ-001": "correct", "ADDS-ALL": "EQ_ADDS_ALL" },
  },
];

let n = 0;
const at = (day: number, h = 10) =>
  new Date(`2026-11-${String(day).padStart(2, "0")}T${String(h).padStart(2, "0")}:00:00+02:00`);
const obs = (
  day: number,
  probeId: string,
  response: string,
  extra: Partial<Observation> = {},
): Observation => ({
  at: at(day, 9 + (n % 8)),
  probeId,
  questionKey: `${probeId}-${n++}`,
  response,
  facts: { attempt: "first" },
  ...extra,
});
const read = (o: Observation[], p: Probe[] = probes) => readDifficulty("EQ-001", p, o);

describe("difficulty hypothesis reader (MIF2): stages", () => {
  // Adjudication 1 policy (READER_RULES): one fitting answer is no conclusion; a working
  // hypothesis ("possible") may form in one sitting; "likely" needs two days, "persistent" three.
  it("one answer: no conclusion, a slip not ruled out", () => {
    const r = read([obs(1, "eq-open-right", "EQ_ANSWER_BEFORE")]);
    expect(r.stage).toBe("no conclusion");
    expect(r.confirmed).toBe(false);
    expect(r.notRuledOut).toContain(GENERIC.slip);
  });

  it("strong discriminating answers in ONE session: possible, ask again on another day", () => {
    const r = read([
      obs(1, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(1, "eq-story", "EQ_ANSWER_BEFORE"),
    ]);
    expect(r.stage).toBe("possible");
    expect(r.notRuledOut).toEqual([]);
    expect(r.why.join(" ")).toMatch(/one sitting never makes a pattern/);
    const many = Array.from({ length: 8 }, (_, i) =>
      obs(1, i % 2 ? "eq-open-right" : "eq-story", "EQ_ANSWER_BEFORE"),
    );
    expect(read(many).stage).toBe("possible");
  });

  it("likely on two days, taught provisionally; persistent only on three", () => {
    const two = read([
      obs(1, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-story", "EQ_ANSWER_BEFORE"),
    ]);
    expect(two.stage).toBe("likely");
    expect(two.teaching).toEqual({ action: "teach-targeted", provisional: true });
    const three = read([
      obs(1, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-story", "EQ_ANSWER_BEFORE"),
      obs(5, "eq-open-right", "EQ_ANSWER_BEFORE"),
    ]);
    expect(three.stage).toBe("persistent");
  });

  it("resolved only with right answers since, one constructed, on more than one day", () => {
    const base = [
      obs(1, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-story", "EQ_ANSWER_BEFORE"),
      obs(4, "eq-open-right", "EQ_ANSWER_BEFORE"),
    ];
    const oneDay = [
      obs(6, "eq-open-right", "correct"),
      obs(6, "eq-story", "correct"),
      obs(6, "eq-open-right", "correct"),
    ];
    const sameDay = read([...base, ...oneDay]);
    expect(sameDay.stage).toBe("persistent");
    expect(sameDay.why.join(" ")).toMatch(/one day only/);
    const r = read([
      ...base,
      obs(6, "eq-true-false", "correct"),
      obs(7, "eq-true-false", "correct"),
      obs(8, "eq-open-right", "correct"),
    ]);
    expect(r.stage).toBe("resolved");
    expect(r.teaching).toEqual({ action: "check-later" });
  });
});

describe("repetition, help and taps", () => {
  it("repeating the same question is not more evidence", () => {
    const one = obs(1, "eq-open-right", "EQ_ANSWER_BEFORE");
    const r = read([one, { ...one, at: at(3) }, { ...one, at: at(5) }]);
    expect(r.counted.support.times).toBe(1);
    expect(r.counted.notCounted.repeated).toBe(2);
    expect(r.stage).toBe("no conclusion");
  });

  it("answers after help never count; straight after teaching only a WRONG fitting answer counts (MIF1.2)", () => {
    const r = read([
      obs(1, "eq-open-right", "EQ_ANSWER_BEFORE", {
        facts: { attempt: "first", hintBefore: true },
      }),
      obs(3, "eq-story", "EQ_ANSWER_BEFORE", { facts: { attempt: "first", afterTeaching: true } }),
    ]);
    expect(r.counted.notCounted.assisted).toBe(1);
    expect(r.counted.support.times).toBe(1);
    expect(r.stage).toBe("no conclusion");
  });

  it("right answers straight after teaching never count against a difficulty or resolve it (founder point 4)", () => {
    const base = [
      obs(1, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-story", "EQ_ANSWER_BEFORE"),
      obs(4, "eq-open-right", "EQ_ANSWER_BEFORE"),
    ];
    const taught = (day: number, p: string) =>
      obs(day, p, "correct", { facts: { attempt: "first", afterTeaching: true } });
    const r = read([
      ...base,
      taught(4, "eq-open-right"),
      taught(4, "eq-story"),
      taught(5, "eq-same-both"),
      taught(6, "eq-same-both-2"),
    ]);
    expect(r.stage).toBe("persistent");
    expect(r.counted.against.times).toBe(0);
    expect(r.counted.notCounted.assisted).toBe(4);
    const own = (day: number, p: string) => obs(day, p, "correct");
    const later = read([
      ...base,
      own(5, "eq-open-right"),
      own(6, "eq-same-both"),
      own(6, "eq-same-both-2"),
    ]);
    expect(later.stage).toBe("resolved");
  });

  it("taps count for less, and alone leave guessing not ruled out", () => {
    expect(TAP_WEIGHT).toBeCloseTo(2 / 3);
    const r = read([
      obs(1, "eq-true-false", "EQ_SAYS_FALSE"),
      obs(3, "eq-true-false", "EQ_SAYS_FALSE"),
    ]);
    expect(r.counted.support.weight).toBeCloseTo(4 / 3);
    expect(r.stage).toBe("possible");
    expect(r.notRuledOut).toContain(GENERIC.guess);
  });

  // Adjudication 3 (general rule): a lone fitting answer is set aside by the bar a pattern needs.
  it("one fitting answer, then right on two later days (one constructed): not supported", () => {
    const first = obs(1, "eq-open-right", "EQ_ANSWER_BEFORE");
    expect(
      read([first, obs(2, "eq-story", "correct"), obs(3, "eq-open-right", "correct")]).stage,
    ).toBe("not supported");
    // The same two right answers on ONE day are not enough: one sitting never decides.
    expect(
      read([
        first,
        obs(2, "eq-story", "correct", { at: at(2, 9) }),
        obs(2, "eq-open-right", "correct", { at: at(2, 11) }),
      ]).stage,
    ).toBe("no conclusion");
    // Right straight after teaching never sets it aside.
    const taught = { facts: { attempt: "first" as const, afterTeaching: true } };
    expect(
      read([
        first,
        obs(2, "eq-story", "correct", taught),
        obs(3, "eq-open-right", "correct", taught),
      ]).stage,
    ).toBe("no conclusion");
  });

  // Held-out set 2 investigation (general rules, founder review point 1).
  it("a wrong answer where the difficulty predicts a right one weakens it, without deleting its evidence", () => {
    const fitting = [
      obs(1, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-story", "EQ_ANSWER_BEFORE"),
    ];
    expect(read(fitting).stage).toBe("likely");
    const r = read([...fitting, obs(3, "eq-balance", "other-wrong")]);
    expect(r.stage).toBe("possible");
    expect(r.counted.support.times).toBe(2);
    expect(r.counted.contradicting).toEqual({ times: 1, weight: 1 });
    expect(r.why.join(" ")).toMatch(/something else may explain/);
    // Outweighed by a long pattern, one contradiction no longer caps it.
    const strong = [
      ...fitting,
      obs(5, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(6, "eq-story", "EQ_ANSWER_BEFORE"),
    ];
    expect(read([...strong, obs(6, "eq-balance", "other-wrong")]).stage).toBe("persistent");
  });

  it("resolved needs different questions, not one question with new numbers", () => {
    const base = [
      obs(1, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-story", "EQ_ANSWER_BEFORE"),
    ];
    const same = [
      obs(6, "eq-open-right", "correct"),
      obs(7, "eq-open-right", "correct"),
      obs(8, "eq-open-right", "correct"),
    ];
    expect(read([...base, ...same]).stage).not.toBe("resolved");
    const varied = [
      obs(6, "eq-open-right", "correct"),
      obs(7, "eq-story", "correct"),
      obs(8, "eq-open-right", "correct"),
    ];
    expect(read([...base, ...varied]).stage).toBe("resolved");
  });

  it("only the difficulty's own questions contradict it (two difficulties at once)", () => {
    const fitting = [
      obs(1, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-story", "EQ_ANSWER_BEFORE"),
    ];
    const owned = probes.map((p) => ({
      ...p,
      for: p.id === "eq-balance" ? "OTHER-001" : "EQ-001",
    }));
    expect(
      readDifficulty("EQ-001", owned, [...fitting, obs(3, "eq-balance", "other-wrong")]).stage,
    ).toBe("likely");
  });

  it("a quarantined question is never read and never proposed", () => {
    const q = probes.map((p) =>
      p.id === "eq-story" ? { ...p, quarantined: "no picture yet, incomplete" } : p,
    );
    const r = readDifficulty("EQ-001", q, [
      obs(1, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-story", "EQ_ANSWER_BEFORE"),
    ]);
    expect(r.stage).toBe("no conclusion");
    expect(r.nextProbe).not.toBe("eq-story");
  });

  it("answers to questions above the child's grade are not difficulty evidence", () => {
    const graded = probes.map((p) =>
      p.id === "eq-story" ? { ...p, grade: 5 } : { ...p, grade: 2 },
    );
    const o = [obs(1, "eq-open-right", "EQ_ANSWER_BEFORE"), obs(3, "eq-story", "EQ_ANSWER_BEFORE")];
    expect(readDifficulty("EQ-001", graded, o, { grade: 5 }).stage).toBe("likely");
    const r = readDifficulty("EQ-001", graded, o, { grade: 3 });
    expect(r.stage).toBe("no conclusion");
    expect(r.counted.notCounted.aboveGrade).toBe(1);
  });

  it("lucky taps alone never make it 'not supported'", () => {
    const taps = [
      obs(1, "eq-true-false", "correct"),
      obs(2, "eq-true-false", "correct"),
      obs(3, "eq-true-false", "correct"),
    ];
    expect(read(taps).stage).toBe("no conclusion");
    expect(read([...taps, obs(4, "eq-open-right", "correct")]).stage).toBe("not supported");
  });

  it("one early fitting answer does not stick when the answers since do not fit", () => {
    const r = read([
      obs(1, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(2, "eq-open-right", "correct"),
      obs(2, "eq-story", "correct"),
      obs(3, "eq-open-right", "correct"),
    ]);
    expect(r.stage).toBe("not supported");
  });
});

describe("rivals", () => {
  it("an answer two explanations both predict does not separate them", () => {
    const r = read([
      obs(1, "eq-same-both", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-same-both-2", "EQ_ANSWER_BEFORE"),
    ]);
    expect(r.stage).toBe("possible");
    expect(r.notRuledOut).toEqual(["ADDS-ALL"]);
    // Either separates them: eq-open-right (12 vs 7) or eq-balance (right vs 12).
    expect(["eq-open-right", "eq-balance"]).toContain(r.nextProbe);
  });

  it("a rival is ruled out by an answer that fits this difficulty but not the rival", () => {
    const r = read([
      obs(1, "eq-same-both", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-same-both-2", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-balance", "correct"),
    ]);
    expect(r.notRuledOut).toEqual([]);
    expect(r.stage).toBe("likely");
  });

  it("when only wordy questions fit, it cannot tell the maths from the wording", () => {
    const r = read(
      [obs(1, "eq-story", "EQ_ANSWER_BEFORE"), obs(3, "eq-story-2", "EQ_ANSWER_BEFORE")],
      [probes[2], { ...probes[2], id: "eq-story-2" }],
    );
    expect(r.stage).toBe("possible");
    expect(r.notRuledOut).toContain(GENERIC.language);
  });

  it("right answers on sensitive questions before the last fitting one: conflicting, no conclusion", () => {
    const r = read([
      obs(1, "eq-open-right", "correct"),
      obs(2, "eq-story", "correct"),
      obs(3, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-story", "EQ_ANSWER_BEFORE"),
    ]);
    expect(r.conflicting).toBe(true);
    expect(r.stage).toBe("possible");
  });
});

describe("difficulty hypothesis reader (MIF2): developmental suitability", () => {
  const graded: Probe[] = probes.map((p) => ({ ...p, grade: p.id === "eq-balance" ? 5 : 2 }));
  it("never proposes a question above the learner's grade", () => {
    const one = [obs(1, "eq-open-right", "EQ_ANSWER_BEFORE")];
    expect(readDifficulty("EQ-001", graded, one, { grade: 7 }).nextProbe).not.toBeNull();
    for (const g of [1, 2, 3, 4]) {
      const r = readDifficulty("EQ-001", graded, one, { grade: g });
      if (r.nextProbe)
        expect(graded.find((p) => p.id === r.nextProbe)!.grade!).toBeLessThanOrEqual(g);
    }
  });
  it("while still developing, even persistent evidence is taught provisionally, never as a lasting difficulty", () => {
    const o = [
      obs(1, "eq-open-right", "EQ_ANSWER_BEFORE"),
      obs(3, "eq-story", "EQ_ANSWER_BEFORE"),
      obs(5, "eq-open-right", "EQ_ANSWER_BEFORE"),
    ];
    const young = readDifficulty("EQ-001", probes, o, { grade: 1, stillDevelopingUntilGrade: 1 });
    expect(young.stillDeveloping).toBe(true);
    expect(young.teaching).toEqual({ action: "teach-targeted", provisional: true });
    const older = readDifficulty("EQ-001", probes, o, { grade: 2, stillDevelopingUntilGrade: 1 });
    expect(older.stillDeveloping).toBe(false);
    expect(older.teaching).toEqual({ action: "teach-targeted", provisional: false });
  });
});
