/**
 * Phase 3, priority 4 (Grade 6 fractions milestone): the answer-pattern reader (investigation).
 * The founder's four requirements (10 December 2026) as tests. Simulation only.
 */
import { describe, expect, it } from "vitest";
import { RUN_SEEDS } from "../run";
import { scenarioMembers } from "../dx/population";
import { runCalendar } from "../dx/run";
import { heldCodes, named } from "../dx/evaluate/accuracy";
import { diagnose3, matchFormat } from "./run3";
import { ADAPTIVE } from "./system/adaptive";
import { BANK_P1 } from "./system/questions";
import { PATTERN_RULES, readPattern, type SkillAnswer } from "./system/patterns";

let n = 0;
const ans = (o: Partial<SkillAnswer>): SkillAnswer => ({
  day: 3,
  correct: false,
  notSure: false,
  matched: null,
  form: `form-${n++ % 4}`,
  wordy: false,
  tap: false,
  source: "practice",
  ...o,
});
const right = (k: number, o: Partial<SkillAnswer> = {}) =>
  Array.from({ length: k }, () => ans({ correct: true, ...o }));
const wrong = (k: number, o: Partial<SkillAnswer> = {}) => Array.from({ length: k }, () => ans(o));

describe("answer patterns: the founder's four requirements", () => {
  it("varied wrong answers are a pattern seen, never a 'general weakness', and nothing is confirmed", () => {
    const p = readPattern([...wrong(4), ...right(1)]);
    expect(p.pattern).toBe("varied wrong answers");
    expect(p.confirmed).toBe(false);
    expect(JSON.stringify(p)).not.toMatch(/weakness/i);
    expect(p.explanations.every((e) => e.status !== "points to")).toBe(true);
  });

  it("keeps guessing, reading and slips as competing explanations", () => {
    const names = readPattern([...wrong(4), ...right(1)]).explanations.map((e) => e.name);
    for (const n of ["the skill is not learnt yet", "guessing", "reading the question", "slips"])
      expect(names).toContain(n);
  });

  it("'not sure' answers make guessing less likely, never ruled out by a pattern alone", () => {
    const p = readPattern([...wrong(4), ans({ notSure: true }), ...right(1)]);
    expect(p.explanations.find((e) => e.name === "guessing")?.status).toBe("less likely");
  });

  it("says when there is not enough evidence", () => {
    const p = readPattern([...wrong(2), ...right(1)]);
    expect(p.pattern).toBe("not enough yet");
    expect(p.next).toBe("keep watching");
    expect(p.explanations).toEqual([]);
  });

  it("points to reading only when wordy questions go wrong and bare ones go right", () => {
    const p = readPattern([
      ...wrong(3, { wordy: true }),
      ...right(1, { wordy: true }),
      ...right(6),
    ]);
    expect(p.explanations.find((e) => e.name === "reading the question")?.status).toBe("points to");
    const q = readPattern([...wrong(3, { wordy: true }), ...wrong(3), ...right(2)]);
    expect(q.explanations.find((e) => e.name === "reading the question")?.status).not.toBe(
      "points to",
    );
  });

  it("tells child A (one repeated mix-up) from child B (varied wrong answers)", () => {
    const a = readPattern([
      ...wrong(4, { matched: "ADDS_TOPS_AND_BOTTOMS" }),
      ...wrong(1),
      ...right(1),
    ]);
    const b = readPattern([...wrong(5), ...right(1)]);
    expect(a.pattern).toBe("one mix-up");
    expect(b.pattern).toBe("varied wrong answers");
  });

  it("version 2: matches that are only taps do not make a 'one mix-up' pattern", () => {
    const taps = [
      ...wrong(3, { matched: "ADDS_TOPS_AND_BOTTOMS", tap: true }),
      ...wrong(1),
      ...right(1),
    ];
    expect(readPattern(taps).pattern).toBe("one mix-up");
    expect(readPattern(taps, { ...PATTERN_RULES, tapsWeak: true }).pattern).toBe(
      "varied wrong answers",
    );
  });
});

describe("answer patterns on the simulated populations", () => {
  it("reading patterns never changes a diagnosis (the pause is off)", () => {
    const P = new Set(["PERCENT_AS_PLAIN_NUMBER", "PERCENT_FROM_DIGITS"]);
    const base = {
      bank: BANK_P1,
      judgeFor: (c: string) => (P.has(c) ? "pattern" : "frozen"),
      adaptive: ADAPTIVE,
    } as const;
    for (const m of scenarioMembers())
      for (const s of RUN_SEEDS) {
        const cal = runCalendar(m.profile, s, m.traits);
        const a = diagnose3(cal, base);
        const b = diagnose3(runCalendar(m.profile, s, m.traits), {
          ...base,
          patternRules: { ...PATTERN_RULES, tapsWeak: true },
        });
        expect(b.days.map((d) => d.dx)).toEqual(a.days.map((d) => d.dx));
        expect(Object.keys(a.patterns ?? {}).length).toBe(a.days.length);
      }
  }, 120_000);
});

describe("weighed opening of mix-ups (priority 5 investigation, measurement only)", () => {
  const P = new Set(["PERCENT_AS_PLAIN_NUMBER", "PERCENT_FROM_DIGITS"]);
  const base = {
    bank: BANK_P1,
    judgeFor: (c: string) => (P.has(c) ? "pattern" : "frozen"),
    adaptive: ADAPTIVE,
  } as const;
  const weights = {
    "seen not sure": { "tap-2": 3.2, "tap-3": 4.1, "tap-4": 3.7, typed: 19.7, yesno: 3 },
    "never not sure": { "tap-2": 1, "tap-3": 1.4, "tap-4": 1, typed: 4.1, yesno: 1.1 },
  };

  it("classifies each practice answer's format (typed, yes/no, taps by number of options)", () => {
    const cal = runCalendar(
      scenarioMembers()[0].profile,
      RUN_SEEDS[0],
      scenarioMembers()[0].traits,
    );
    const seen = new Set(cal.system.skills.flatMap((s) => s.answers).map((a) => matchFormat(a)));
    expect([...seen].every((f) => ["typed", "yesno", "tap-2", "tap-3", "tap-4"].includes(f))).toBe(
      true,
    );
    expect(seen.has("typed")).toBe(true);
  });

  it("opens nothing when no weight can reach the threshold, and never names a mix-up wrongly", () => {
    for (const m of scenarioMembers())
      for (const s of RUN_SEEDS) {
        const never = diagnose3(runCalendar(m.profile, s, m.traits), {
          ...base,
          openRule: { weights, threshold: 1e9 },
        });
        expect(never.days.reduce((n, d) => n + d.probesAsked, 0)).toBe(0);
        const four = diagnose3(runCalendar(m.profile, s, m.traits), {
          ...base,
          openRule: { weights, threshold: 4 },
        });
        for (const d of four.days)
          expect(named(d, "DX").filter((c) => !heldCodes(d).has(c))).toEqual([]);
      }
  }, 120_000);
});
