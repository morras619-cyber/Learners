/**
 * Control cases for the two corrected engine-standard checks (corrected-checks.ts). Each rule is
 * shown to pass a record that keeps it (a positive control) and to catch a record that breaks it
 * (a negative control), so neither check can pass vacuously. Approved numbers only (rules.ts).
 */
import { describe, expect, it } from "vitest";
import {
  claimProblems,
  memoryProblems,
  wholeSkillProblems,
  type ClaimAnswer,
  type ClaimJourney,
  type MemoryDecision,
  type MemorySitting,
} from "./corrected-checks";

const T = "FR6-ADDSUB";
const NCD = "NO_COMMON_DENOMINATOR";
const ATB = "ADDS_TOPS_AND_BOTTOMS";

let n = 0;
const answer = (o: Partial<ClaimAnswer> & { day: number }): ClaimAnswer => ({
  id: `a${++n}`,
  at: o.day * 100 + n,
  skill: T,
  correct: true,
  mixUp: null,
  helped: false,
  purpose: "check",
  form: "add-sub",
  category: "procedural",
  couldShow: [NCD],
  item: `item ${n}`,
  ...o,
});
/** Lerato-B's real block (seed 20270301): six fresh right answers alone, 3 days, 4 forms. */
const block = () => [
  answer({ day: 14, form: "add-concept", category: "conceptual" }),
  answer({
    day: 14,
    form: "difference-story",
    category: "application",
    couldShow: [NCD, "WRONG_OPERATION"],
  }),
  answer({ day: 15, form: "add-concept", category: "conceptual" }),
  answer({ day: 15 }),
  answer({ day: 16 }),
  answer({
    day: 16,
    form: "add-story",
    category: "application",
    couldShow: ["WRONG_OPERATION", NCD],
  }),
];
const journey = (
  evidence: (ClaimAnswer | null)[],
  o: Partial<ClaimJourney> = {},
): ClaimJourney => ({
  skill: T,
  basis: "misconception",
  mixUp: NCD,
  decisions: [{ kind: "independent_confirmed", day: 16, independentOnly: true, evidence }],
  ...o,
});
const claim = (j: ClaimJourney, others: ClaimAnswer[] = []) =>
  claimProblems(
    j,
    [...j.decisions.flatMap((d) => d.evidence.filter((a) => a !== null)), ...others],
    "Adding fractions",
  );

describe("FD-0067 3b corrected: a mix-up journey's 'can do it alone' claim", () => {
  it("positive: Lerato-B's real claim meets the verify standard, with the competing mix-up still shown", () => {
    // Her adding mix-up (ATB) keeps showing alone on the same days: it is not this journey's.
    const others = [answer({ day: 14, correct: false, mixUp: ATB, purpose: "practice" })];
    expect(claim(journey(block()), others)).toEqual([]);
  });
  it("positive: the mix-up shown alone BEFORE the evidence does not contradict it", () => {
    expect(
      claim(journey(block()), [
        answer({ day: 10, correct: false, mixUp: NCD, purpose: "practice" }),
      ]),
    ).toEqual([]);
  });
  const broken: [string, (b: ClaimAnswer[]) => ClaimJourney, RegExp][] = [
    ["helped evidence", (b) => journey([{ ...b[0], helped: true }, ...b.slice(1)]), /helped/],
    [
      "a wrong answer",
      (b) => journey([{ ...b[0], correct: false }, ...b.slice(1)]),
      /wrong answer/,
    ],
    [
      "guided practice, not a check",
      (b) => journey([{ ...b[0], purpose: "practice" }, ...b.slice(1)]),
      /practice answer/,
    ],
    [
      "an earlier-skill answer",
      (b) => journey([{ ...b[0], skill: "FR6-EQUIV" }, ...b.slice(1)]),
      /on FR6-EQUIV/,
    ],
    ["a missing evidence link", (b) => journey([null, ...b.slice(1)]), /link is missing/],
    [
      "a repeated item",
      (b) => journey([b[0], { ...b[1], item: b[0].item }, ...b.slice(2)]),
      /repeated item/,
    ],
    ["too few fresh items", (b) => journey(b.slice(0, 4)), /fewer than 5/],
    ["one day", (b) => journey(b.map((a) => ({ ...a, day: 16 }))), /day\(s\)/],
    ["one form", (b) => journey(b.map((a) => ({ ...a, form: "add-sub" }))), /form\(s\)/],
    [
      "no story question",
      (b) => journey(b.map((a) => ({ ...a, category: "procedural" }))),
      /story/,
    ],
    [
      "non-discriminating questions",
      (b) => journey(b.map((a) => ({ ...a, couldShow: ["WRONG_OPERATION"] }))),
      /not discriminating/,
    ],
    [
      "evidence showing the mix-up",
      (b) => journey([{ ...b[0], mixUp: NCD }, ...b.slice(1)]),
      /shows the mix-up/,
    ],
    [
      "not independent-only",
      (b) => ({
        ...journey(b),
        decisions: [{ ...journey(b).decisions[0], independentOnly: false }],
      }),
      /independent-only/,
    ],
    [
      "a whole-skill claim (no named mix-up)",
      (b) => journey(b, { basis: "skill_gap", mixUp: null }),
      /whole-skill/,
    ],
  ];
  for (const [what, make, re] of broken)
    it(`negative: ${what}`, () => {
      const p = claim(make(block()));
      expect(p.join("\n")).toMatch(re);
    });
  it("negative: the mix-up shown alone during the evidence (temporally contradictory)", () => {
    const b = block();
    const against = answer({ day: 15, correct: false, mixUp: NCD, purpose: "practice" });
    expect(claim(journey(b), [against]).join("\n")).toMatch(/shown alone during the evidence/);
    // A helped answer showing it is not contradictory evidence about the child alone.
    expect(claim(journey(b), [{ ...against, helped: true }])).toEqual([]);
  });
});

describe("FD-0067 3b corrected: never a whole-skill or parent overclaim", () => {
  const claims = [{ mixUp: NCD, day: 16 }];
  const competing = [answer({ day: 20, correct: false, mixUp: ATB, purpose: "practice" })];
  it("positive: the skill stays 'getting it' while another mix-up is still shown alone", () => {
    expect(wholeSkillProblems(claims, competing, ["getting_it", "getting_it"])).toEqual([]);
  });
  it("negative: the skill's level rises while another mix-up is still shown alone", () => {
    expect(wholeSkillProblems(claims, competing, ["getting_it", "can_do_alone"])).toHaveLength(1);
    expect(wholeSkillProblems(claims, competing, ["remembers_it"])).toHaveLength(1);
  });
  it("positive: no competing mix-up shown alone (helped answers do not count): no restriction", () => {
    expect(
      wholeSkillProblems(claims, [{ ...competing[0], helped: true }], ["can_do_alone"]),
    ).toEqual([]);
  });
});

const days = (
  from: number,
  to: number,
  checks: number[] = [],
  scene: number[] = [],
): MemorySitting[] =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i).map((day) => ({
    day,
    laterCheck: checks.includes(day),
    scene: scene.includes(day),
  }));
const dec = (...xs: [string, number][]): MemoryDecision[] =>
  xs.map(([kind, day]) => ({ kind, day }));
const C = "independent_confirmed";

describe("memory checks corrected: the approved schedule, episode by episode", () => {
  it("positive: passed first on day M+7, second on day M+21 (Sipho-like)", () => {
    const r = memoryProblems(
      days(2, 45, [23, 37]),
      dec([C, 16], ["remembered", 23], ["remembered", 37]),
    );
    expect(r).toEqual({ problems: [], checks: 2, seconds: 1, failed: 0 });
  });
  it("positive: Lerato-B's real record: a failed first check, then no second check", () => {
    const r = memoryProblems(
      days(2, 45, [23]),
      dec([C, 16], ["not_shown_while_practising", 23], ["practise_again", 23]),
    );
    expect(r).toEqual({ problems: [], checks: 1, seconds: 0, failed: 1 });
  });
  it("positive: a failed first check, a new 'can do it alone', and its own new schedule", () => {
    const r = memoryProblems(
      days(2, 60, [23, 37, 51]),
      dec([C, 16], ["forgotten", 23], [C, 30], ["remembered", 37], ["remembered", 51]),
    );
    expect(r.problems).toEqual([]);
    expect(r.checks).toBe(3);
  });
  it("positive: an absence past the window gives 'insufficient' and a catch-up, then a later second", () => {
    // Away from day 20 to day 31 (window ends day 30); second due max(37, 32 + 14) = 46.
    const s = [...days(2, 19), ...days(32, 60, [32, 46])];
    const r = memoryProblems(
      s,
      dec(
        [C, 16],
        ["insufficient_recent_evidence", 32],
        ["late_check_passed", 32],
        ["remembered", 46],
      ),
    );
    expect(r.problems).toEqual([]);
    expect(r.seconds).toBe(1);
  });
  it("positive: follow-up questions at the next day's sitting decide the check", () => {
    const r = memoryProblems(
      days(2, 45, [23, 24, 37]),
      dec([C, 16], ["remembered", 24], ["remembered", 37]),
    );
    expect(r.problems).toEqual([]);
  });
  it("positive: follow-up questions too late give 'insufficient' and a catch-up the same sitting", () => {
    const s = [...days(2, 23, [23]), ...days(28, 45, [28, 42])];
    // Second due: max(37, 28 + 14) = 42.
    const r = memoryProblems(
      s,
      dec(
        [C, 16],
        ["insufficient_recent_evidence", 28],
        ["late_check_passed", 28],
        ["remembered", 42],
      ),
    );
    expect(r.problems).toEqual([]);
  });

  const broken: [string, MemorySitting[], MemoryDecision[], RegExp][] = [
    [
      "re-confirmed on day 30 and 'passed' on day 31 (no wait for the new first due day)",
      days(2, 45, [23, 31]),
      dec([C, 16], ["forgotten", 23], [C, 30], ["remembered", 31]),
      /before it was due|with no check due/,
    ],
    [
      "an extra check before the first due day",
      days(2, 45, [20, 23, 37]),
      dec([C, 16], ["remembered", 23], ["remembered", 37]),
      /before it was due \(day 23\)/,
    ],
    [
      "a check with no milestone",
      days(2, 45, [5]),
      dec(["remembered", 5]),
      /before any "can do it alone"/,
    ],
    [
      "a second failed check before re-confirmation",
      days(2, 45, [23, 27]),
      dec([C, 16], ["forgotten", 23], ["forgotten", 27]),
      /none due|no check due/,
    ],
    [
      "a second check after a failed first",
      days(2, 45, [23, 37]),
      dec([C, 16], ["forgotten", 23], ["remembered", 37]),
      /none due|no check due/,
    ],
    [
      "a missing second-cycle schedule",
      days(2, 45, [23]),
      dec([C, 16], ["forgotten", 23], [C, 30]),
      /day 37.*not a memory check/,
    ],
    [
      "a missing second check after a passed first",
      days(2, 45, [23]),
      dec([C, 16], ["remembered", 23]),
      /second check: due day 37/,
    ],
    [
      "a first check moved later than the first sitting on the due day",
      days(2, 45, [25, 39]),
      dec([C, 16], ["remembered", 25], ["remembered", 39]),
      /due day 23, but the sitting on day 23/,
    ],
    [
      "a catch-up shown as memory",
      [...days(2, 19), ...days(32, 45, [32])],
      dec([C, 16], ["remembered", 32]),
      /after the window/,
    ],
    [
      "an on-time check recorded as a catch-up",
      days(2, 45, [23, 37]),
      dec([C, 16], ["late_check_passed", 23], ["remembered", 37]),
      /on time, so not a catch-up/,
    ],
    [
      "a second check before day M+21",
      days(2, 45, [23, 30]),
      dec([C, 16], ["remembered", 23], ["remembered", 30]),
      /none due|no check due/,
    ],
    [
      "a scene in a memory check",
      days(2, 45, [23, 37], [23]),
      dec([C, 16], ["remembered", 23], ["remembered", 37]),
      /scene/,
    ],
    [
      "a stale schedule: a new milestone while the first check was due",
      days(2, 45, [29]),
      dec([C, 16], [C, 22], ["remembered", 29]),
      /still due/,
    ],
  ];
  for (const [what, s, d, re] of broken)
    it(`negative: ${what}`, () => {
      expect(memoryProblems(s, d).problems.join("\n")).toMatch(re);
    });
});
