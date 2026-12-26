/**
 * Control cases for the two corrected engine-standard checks (corrected-checks.ts). Each rule is
 * shown to pass a record that keeps it (a positive control) and to catch a record that breaks it
 * (a negative control), so neither check can pass vacuously. Approved numbers only (rules.ts).
 */
import { describe, expect, it } from "vitest";
import {
  journeyFocusWords,
  journeyForParent,
  type ParentJourneyInput,
} from "@/learning/engine/parent-words";
import {
  claimProblems,
  memoryProblems,
  parentClaimProblems,
  wholeSkillProblems,
  type ClaimAnswer,
  type ClaimDecision,
  type ClaimJourney,
  type MemoryDecision,
  type MemorySitting,
  type ParentClaimJourney,
  type ParentClaimView,
} from "./corrected-checks";

const T = "FR6-ADDSUB";
const NCD = "NO_COMMON_DENOMINATOR";
const ATB = "ADDS_TOPS_AND_BOTTOMS";

let n = 0;
const answer = (o: Partial<ClaimAnswer> & { day: number }): ClaimAnswer => ({
  id: `a${++n}`,
  // Within a day, answers keep the order they are made in (n stays far below 100 000).
  at: o.day * 100_000 + n,
  skill: T,
  correct: true,
  mixUp: null,
  notSure: false,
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
/** The check, with every answer as both target-skill answer and earlier exposure. */
const claim = (j: ClaimJourney, others: ClaimAnswer[] = []) => {
  const all = [
    ...new Set([...j.decisions.flatMap((d) => d.evidence.filter((a) => a !== null)), ...others]),
  ];
  return claimProblems(j, all, all);
};
const confirmed = (evidence: (ClaimAnswer | null)[], day = 16): ClaimDecision => ({
  kind: "independent_confirmed",
  day,
  independentOnly: true,
  evidence,
});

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

  // OQ316 closeout (ChatGPT #51 comment 8041233068, item 1): time, episode, freshness, form.
  it("negative: future evidence (an answer from a day after the decision)", () => {
    const b = block();
    const later = answer({ day: 17, form: "add-sub" });
    const p = claim(journey([...b, later])).join("\n");
    expect(p).toMatch(/day 17, after the decision \(future evidence\)/);
  });
  it("negative: evidence from before the previous decision (an earlier verify episode)", () => {
    const b = block();
    // A conclusion on day 15, resting on an answer after her day-14 checks: those two belong
    // to an earlier stretch, not to the verify block that ends in the day-16 claim.
    const prior = answer({ day: 15, purpose: "after-explain" });
    const j = journey(b, {
      decisions: [
        { kind: "explanation_worked", day: 15, independentOnly: true, evidence: [prior] },
        confirmed(b),
      ],
    });
    expect(claim(j).join("\n")).toMatch(/before the previous decision.*not this verify episode/);
  });
  it("negative: evidence reused from an earlier decision (a stale earlier block)", () => {
    const b = block();
    const check = answer({ day: 23, purpose: "later-check" });
    const j = journey(b, {
      decisions: [
        confirmed(b),
        { kind: "forgotten", day: 23, independentOnly: true, evidence: [check] },
        confirmed(b, 30),
      ],
    });
    const p = claim(j).join("\n");
    expect(p).toMatch(/day 30: evidence an earlier decision already used/);
    expect(p).toMatch(/day 30: evidence from day 14, before the previous decision/);
  });
  it("negative: an evidence question the child met before (not fresh), though unique in the block", () => {
    const b = block();
    const seenEarlier = answer({ day: 5, purpose: "practice", item: b[3].item });
    const p = claim(journey(b), [seenEarlier]).join("\n");
    expect(p).toMatch(/seen before \(day 5\), not fresh/);
    expect(p).not.toMatch(/repeated item/);
    // The same question met only AFTER the evidence answer does not make it stale.
    expect(claim(journey(b), [{ ...seenEarlier, day: 20, at: 20 * 100_000 }])).toEqual([]);
  });
  it("negative: a null form never counts as the second form", () => {
    const b = block().map((a, i) => ({ ...a, form: i === 1 ? null : "add-sub" }));
    const p = claim(journey(b)).join("\n");
    expect(p).toMatch(/no stored form/);
    expect(p).toMatch(/1 form\(s\), fewer than 2/);
  });
  it("negative: the mix-up shown alone on the decision day, before the last evidence answer", () => {
    const b = block();
    const against = answer({ day: 16, correct: false, mixUp: NCD, purpose: "practice" });
    const p = claim(journey(b), [{ ...against, at: b[5].at - 1 }]).join("\n");
    expect(p).toMatch(/shown alone during the evidence, before the decision \(day 16\)/);
  });
  it("ambiguous: the mix-up shown alone later on the decision day is reported as a tie, never passed", () => {
    const b = block();
    const against = answer({ day: 16, correct: false, mixUp: NCD, purpose: "practice" });
    expect(against.at).toBeGreaterThan(b[5].at);
    expect(claim(journey(b), [against]).join("\n")).toMatch(/ambiguous tie/);
  });
  it("positive: a later recurrence (a later day) is not retroactive: the claim stands", () => {
    const b = block();
    const later = answer({ day: 17, correct: false, mixUp: NCD, purpose: "practice" });
    expect(claim(journey(b), [later])).toEqual([]);
  });
});

// FD-0081 (open question 332): the one approved route for a wrong answer in the evidence, the
// slip-then-clean extension of policy.ts `teachDaily` (lines 715-747; rules.ts verify: firstBlock
// 5, growBy 1, extendBy 4). Simulated records only: these test the checker's logic, not learning.
describe("FD-0081: the checker accepts the approved slip-then-clean path, nothing more", () => {
  const V = { firstBlock: 5, growBy: 1, extendBy: 4, minDays: 2, minForms: 2 } as const;
  /**
   * A journey's record: `before` earlier check answers (a failed block), then the claimed block
   * of `size` check answers, two a day from day 20, each day after a helped practice answer. The
   * story questions are the 4th and 8th of the block. `wrong` gives block positions answered
   * wrong (no mix-up unless `slip` says otherwise); `skip` drops block positions from the
   * evidence, though the child answered them.
   */
  const record = (
    o: {
      size?: number;
      before?: number;
      wrong?: number[];
      slip?: Partial<ClaimAnswer>;
      skip?: number[];
      /** What the block's right answers could show (default: the journey's mix-up). */
      rightCouldShow?: string[];
    } = {},
  ) => {
    const size = o.size ?? V.firstBlock + V.extendBy;
    const before = o.before ?? 0;
    const wrong = o.wrong ?? [2];
    const asked: ClaimAnswer[] = [];
    const block: ClaimAnswer[] = [];
    let day = 20;
    for (let k = 0; k < before + size; k++) {
      if (k % 2 === 0) {
        if (k) day++;
        asked.push(answer({ day, purpose: "practice", helped: true }));
      }
      const p = k - before;
      const bad = p >= 0 ? wrong.includes(p) : p === -1 || p === -2;
      const c = answer({
        day,
        form: k % 2 ? "add-concept" : "add-sub",
        category: p >= 0 && p % 4 === 3 ? "application" : "procedural",
        ...(p >= 0 && !bad && o.rightCouldShow ? { couldShow: o.rightCouldShow } : {}),
        ...(bad ? { correct: false, ...(p >= 0 ? o.slip : {}) } : {}),
      });
      asked.push(c);
      if (p >= 0) block.push(c);
    }
    const evidence = block.filter((_, p) => !(o.skip ?? []).includes(p));
    const j = journey(evidence, { decisions: [confirmed(evidence, day)], asked });
    return { j, asked, evidence, where: `${T} (${NCD}) day ${day}` };
  };
  const run = (r: ReturnType<typeof record>, others: ClaimAnswer[] = []) =>
    claim(r.j, [...r.asked, ...others]);
  const NOT = "a wrong answer as evidence, not the approved slip-then-clean path";

  it("positive: one wrong answer in the first block of 5, then 4 more right (exactly extendBy)", () => {
    const r = record();
    expect(r.evidence).toHaveLength(V.firstBlock + V.extendBy);
    expect(run(r)).toEqual([]);
    // The wrong answer stays wrong in the evidence trail: it is never turned into a right one.
    expect(r.evidence.filter((a) => !a.correct)).toHaveLength(1);
  });
  it("positive: the wrong answer as the last of the first block (the block boundary)", () => {
    expect(run(record({ wrong: [V.firstBlock - 1] }))).toEqual([]);
  });
  it("positive: the wrong answer shows a different mix-up (the policy reads only the journey's own)", () => {
    expect(run(record({ slip: { mixUp: ATB } }))).toEqual([]);
  });
  it("positive: a grown block of 6 after a failed block of 5, then 4 more right", () => {
    expect(run(record({ before: V.firstBlock, size: 6 + V.extendBy, wrong: [5] }))).toEqual([]);
  });
  it("negative: the extension one short of extendBy (5 + 3)", () => {
    const r = record({ size: V.firstBlock + V.extendBy - 1 });
    expect(run(r)).toEqual([
      `${r.where}: ${NOT}: 8 answers is not a block of 5 (or one grown by 1 after each failed block) plus an extension of 4`,
    ]);
  });
  it("negative: a grown block's extension one short (6 + 3) puts its wrong answer in the extension", () => {
    const r = record({ before: V.firstBlock, size: 6 + V.extendBy - 1, wrong: [5] });
    expect(run(r)).toEqual([
      `${r.where}: ${NOT}: a wrong answer in the extension (answers 6 to 9): every extension answer must be right`,
    ]);
  });
  it("negative: one answer beyond the extension, with no failed block before it, is not a grown block", () => {
    const r = record({ size: V.firstBlock + V.extendBy + 1 });
    expect(run(r)).toEqual([
      `${r.where}: ${NOT}: a grown block of 6 needs 5 earlier check answers in this episode, found 0 (provenance unknown)`,
    ]);
  });
  it("negative: a grown block one earlier check answer short of the failed block (boundary)", () => {
    const r = record({ before: V.firstBlock - 1, size: 6 + V.extendBy, wrong: [5] });
    expect(run(r)).toEqual([
      `${r.where}: ${NOT}: a grown block of 6 needs 5 earlier check answers in this episode, found 4 (provenance unknown)`,
    ]);
  });
  it("positive: a block grown twice (7 + 4) after failed blocks of 5 and 6", () => {
    expect(run(record({ before: V.firstBlock + 6, size: 7 + V.extendBy, wrong: [0] }))).toEqual([]);
  });
  it("negative: a wrong answer inside the extension", () => {
    const r = record({ wrong: [6] });
    expect(run(r)).toEqual([
      `${r.where}: ${NOT}: a wrong answer in the extension (answers 6 to 9): every extension answer must be right`,
    ]);
  });
  it("negative: two wrong answers in the block", () => {
    const r = record({ wrong: [1, 2] });
    expect(run(r)).toEqual([
      `${r.where}: ${NOT}: 2 wrong answers in the block: an extension follows exactly one`,
    ]);
  });
  it("negative: a second wrong answer left out of the evidence (the block skips it)", () => {
    // Ten check answers, two wrong; the evidence drops the second wrong one, so by count it
    // looks like one slip. It is not one block.
    const r = record({ size: 10, wrong: [2, 5], skip: [5] });
    expect(run(r)).toEqual([
      `${r.where}: ${NOT}: the evidence skips 1 of the journey's check answer(s) inside it (not one block)`,
    ]);
  });
  it("negative: the target mix-up shown in the block (the wrong answer repeats it)", () => {
    const r = record({ slip: { mixUp: NCD } });
    const p = run(r);
    expect(p).toContain(`${r.where}: evidence shows the mix-up`);
    expect(p).toContain(`${r.where}: ${NOT}: the block shows the mix-up: no extension`);
    expect(p).toContain(
      `${r.where}: the mix-up was shown alone during the evidence, before the decision (day 21)`,
    );
    expect(p).toHaveLength(3);
  });
  it('negative: the wrong answer marked "not sure"', () => {
    const r = record({ slip: { notSure: true } });
    expect(run(r)).toEqual([`${r.where}: ${NOT}: the wrong answer was "not sure": no extension`]);
  });
  it("negative: a helped wrong answer", () => {
    const r = record({ slip: { helped: true } });
    expect(run(r)).toEqual([
      `${r.where}: a helped answer as evidence`,
      `${r.where}: ${NOT}: the wrong answer was helped: no extension`,
    ]);
  });
  it("negative: unknown provenance (no stored question order)", () => {
    const r = record();
    expect(claim({ ...r.j, asked: undefined }, r.asked)).toEqual([
      `${r.where}: ${NOT}: the journey's stored question order is missing (provenance unknown)`,
    ]);
  });
  it("negative: unknown provenance (an evidence answer not in the journey's order)", () => {
    const r = record();
    const asked = r.asked.filter((a) => a.id !== r.evidence[0].id);
    expect(claim({ ...r.j, asked }, r.asked)).toEqual([
      `${r.where}: ${NOT}: an evidence answer is not one of the journey's asked answers (provenance unknown)`,
    ]);
  });
  it("negative: unknown provenance (a missing answer link inside the block)", () => {
    const r = record();
    const k = r.asked.indexOf(r.evidence[3]) + 1;
    const asked = [...r.asked.slice(0, k), null, ...r.asked.slice(k)];
    expect(claim({ ...r.j, asked }, r.asked)).toEqual([
      `${r.where}: ${NOT}: a missing answer link inside the block (provenance unknown)`,
    ]);
  });
  it("negative: ineligible provenance (the wrong answer was not a check answer)", () => {
    const r = record({ slip: { purpose: "practice" } });
    expect(run(r)).toEqual([
      `${r.where}: a practice answer as evidence`,
      `${r.where}: ${NOT}: an evidence answer is not one of the journey's check answers (provenance unknown)`,
    ]);
  });
  it("negative: only the wrong answer's question could show the mix-up (no credit for it)", () => {
    const r = record({ rightCouldShow: ["WRONG_OPERATION"] });
    expect(r.evidence.find((a) => !a.correct)!.couldShow).toEqual([NCD]);
    expect(run(r)).toEqual([
      `${r.where}: no evidence question could show the mix-up (not discriminating)`,
    ]);
  });
  it("the all-correct route is unchanged: a full block needs no stored order", () => {
    const r = record({ wrong: [] });
    expect(claim({ ...r.j, asked: undefined }, r.asked)).toEqual([]);
  });
});

describe("FD-0067 3b corrected: never a whole-skill overclaim", () => {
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

// The parent side, through the REAL parent wording (journeyFocusWords, journeyForParent), as
// the parent projection (mobile-parent-insights.ts) builds it. OQ316 closeout, item 2.
describe("FD-0067 3b corrected: the parent reads the claim for its mix-up only", () => {
  const WORDS = "Adds fractions without first making the bottom numbers the same.";
  const ATB_WORDS = "Adds the top numbers and the bottom numbers.";
  const words = new Map([
    [NCD, { parentText: WORDS, status: "approved" }],
    [ATB, { parentText: ATB_WORDS, status: "approved" }],
  ]);
  const START = new Date(Date.UTC(2027, 2, 2));
  const on = (day: number) => new Date(START.getTime() + day * 86_400_000);
  const decision = (kind: ParentJourneyInput["decisions"][number]["kind"], day: number) => ({
    kind,
    decidedOn: on(day),
    evidence: [0, 1, 2, 3, 4, 5],
    note: "",
    laterCheck: null,
    mixUpShown: null,
    practiceSessions: null,
    day,
  });
  const input = (o: Partial<ParentJourneyInput>): ParentJourneyInput => ({
    mixUp: NCD,
    basis: "misconception",
    episode: 1,
    phase: "waiting_for_later_check",
    startedOn: START,
    nextDueOn: null,
    finished: false,
    decisions: [decision("independent_confirmed", 14)],
    answers: [12, 12, 13, 13, 14, 14].map((day) => ({ day, correct: true, helped: false })),
    observations: [],
    ...o,
  });
  /** One journey as the projection gives it: the stored mix-up's words, the real view. */
  const shown = (i: ParentJourneyInput, text?: string): ParentClaimJourney => ({
    basis: i.basis ?? "misconception",
    mixUp: i.mixUp,
    mixUpText:
      text ??
      journeyFocusWords(
        i.basis,
        "adding fractions",
        i.mixUp ? words.get(i.mixUp)!.parentText : null,
      ),
    view: journeyForParent(i, "Lerato", "2027-04-01"),
  });
  const real = (): ParentClaimView => ({
    journeys: [shown(input({})), shown(input({ mixUp: ATB, phase: "practising", decisions: [] }))],
    level: "getting_it",
    words,
  });
  const witness = (v: ParentClaimView) => parentClaimProblems(v, NCD, [ATB]);

  it("positive: Lerato-B's claim reaches the parent in the mix-up's approved words, the skill stays 'getting it'", () => {
    const v = real();
    expect(v.journeys[0].mixUpText).toBe(WORDS);
    expect(v.journeys[0].view.timeline.map((t) => t.text).join(" ")).toMatch(/without help/);
    expect(witness(v)).toEqual([]);
  });
  const sabotage: [string, (v: ParentClaimView) => ParentClaimView, RegExp][] = [
    [
      "the raw code instead of words (the projection's fallback when the words are missing)",
      (v) => ({ ...v, journeys: [shown(input({}), NCD), v.journeys[1]] }),
      /raw code/,
    ],
    [
      "whole-skill words for the claim",
      (v) => ({
        ...v,
        journeys: [
          shown(input({}), journeyFocusWords("skill_gap", "adding fractions", null)),
          v.journeys[1],
        ],
      }),
      /whole-skill words/,
    ],
    [
      "words that are not yet approved",
      (v) => ({ ...v, words: new Map([...words, [NCD, { parentText: WORDS, status: "draft" }]]) }),
      /draft, not approved/,
    ],
    [
      "the whole skill's level 'can do it alone'",
      (v) => ({ ...v, level: "can_do_alone" }),
      /level can_do_alone/,
    ],
    [
      "the whole skill's level 'remembers it'",
      (v) => ({ ...v, level: "remembers_it" }),
      /level remembers_it/,
    ],
    [
      "the mix-up still shown alone is also claimed as done without help",
      (v) => ({ ...v, journeys: [v.journeys[0], shown(input({ mixUp: ATB }))] }),
      /"without help" for ADDS_TOPS_AND_BOTTOMS/,
    ],
    [
      "a whole-skill (skill gap) journey claims 'without help'",
      (v) => ({
        ...v,
        journeys: [...v.journeys, shown(input({ basis: "skill_gap", mixUp: null }))],
      }),
      /"without help" for the whole skill/,
    ],
    [
      "a parent line calls the skill mastered",
      (v) => ({
        ...v,
        journeys: [
          {
            ...v.journeys[0],
            view: { ...v.journeys[0].view, status: "Lerato has mastered this." },
          },
          v.journeys[1],
        ],
      }),
      /overclaim/,
    ],
    [
      "the claim never reaches the parent (a vacuous witness)",
      (v) => ({ ...v, journeys: [shown(input({ decisions: [] })), v.journeys[1]] }),
      /shows no "can do it alone"/,
    ],
  ];
  for (const [what, make, re] of sabotage)
    it(`negative (sabotage): ${what}`, () => {
      expect(witness(make(real())).join("\n")).toMatch(re);
    });
  it("no stored claim (some selection seeds): positive with no 'without help', negative with one", () => {
    const none: ParentClaimView = {
      ...real(),
      journeys: [shown(input({ decisions: [] })), real().journeys[1]],
    };
    expect(parentClaimProblems(none, null, [ATB])).toEqual([]);
    expect(parentClaimProblems(real(), null, [ATB]).join("\n")).toMatch(/with no stored claim/);
    expect(parentClaimProblems({ ...none, level: "can_do_alone" }, null, [ATB]).join("\n")).toMatch(
      /level can_do_alone/,
    );
  });
  it("positive: with no competing mix-up still shown, the skill's level may rise", () => {
    expect(parentClaimProblems({ ...real(), level: "can_do_alone" }, NCD, [])).toEqual([]);
  });
});

const days = (
  from: number,
  to: number,
  checks: number[] = [],
  scene: number[] = [],
): MemorySitting[] =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i).map((day) => ({
    id: `s${day}`,
    day,
    laterCheck: checks.includes(day),
    scene: scene.includes(day),
    completed: true,
  }));
const C = "independent_confirmed";
/** Decisions in stored order; a check decision rests on its own day's sitting unless given. */
const dec = (...xs: ([string, number] | [string, number, string[]])[]): MemoryDecision[] =>
  xs.map(([kind, day, sittings]) => ({
    kind,
    day,
    sittings:
      sittings ?? (kind === C || kind === "insufficient_recent_evidence" ? [] : [`s${day}`]),
  }));
const none = { onTimeFirsts: 0, onTimeSeconds: 0 };

describe("memory checks corrected: the approved schedule, episode by episode", () => {
  it("positive: passed first on day M+7, second on day M+21 (Sipho-like)", () => {
    const r = memoryProblems(
      days(2, 45, [23, 37]),
      dec([C, 16], ["remembered", 23], ["remembered", 37]),
    );
    expect(r).toEqual({
      problems: [],
      checks: 2,
      seconds: 1,
      onTimeFirsts: 1,
      onTimeSeconds: 1,
      failed: 0,
    });
  });
  it("positive: Lerato-B's real record: a failed first check, then no second check", () => {
    const r = memoryProblems(
      days(2, 45, [23]),
      dec([C, 16], ["not_shown_while_practising", 23], ["practise_again", 23]),
    );
    expect(r).toEqual({ ...none, problems: [], checks: 1, seconds: 0, onTimeFirsts: 1, failed: 1 });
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
    // The catch-up is a check, never an on-time (memory) witness; the second was on time.
    expect([r.onTimeFirsts, r.onTimeSeconds]).toEqual([0, 1]);
  });
  it("on-time witness: a late second check counts as a second, never as an on-time one", () => {
    // Second due day 37, on time to day 51; away from day 38 to day 52.
    const s = [...days(2, 37, [23, 37]).slice(0, -1), ...days(53, 60, [53])];
    const r = memoryProblems(
      s,
      dec(
        [C, 16],
        ["remembered", 23],
        ["insufficient_recent_evidence", 53],
        ["late_check_passed", 53],
      ),
    );
    expect(r.problems).toEqual([]);
    expect([r.seconds, r.onTimeFirsts, r.onTimeSeconds]).toEqual([1, 1, 0]);
  });
  it("positive: a check continued later the same day, its evidence in both sittings", () => {
    const s = days(2, 45, [23, 37]);
    s.splice(22, 0, { id: "s23b", day: 23, laterCheck: true, scene: false, completed: true });
    const r = memoryProblems(
      s,
      dec([C, 16], ["remembered", 23, ["s23", "s23b"]], ["remembered", 37]),
    );
    expect(r.problems).toEqual([]);
  });
  it("positive: a pending check, then a finished same-day extra sitting at the end of the record, is not bypassed", () => {
    // policy.ts memoryCheck: a same-day sitting while the follow-up is pending is practice.
    const s = [...days(2, 23, [23]), { ...days(23, 23)[0], id: "s23x", laterCheck: false }];
    const r = memoryProblems(s, dec([C, 16]));
    expect(r.problems).toEqual([]);
    expect([r.checks, r.seconds, r.failed]).toEqual([1, 0, 0]);
  });
  it("positive: an unfinished end of record: a check still due is open, no outcome made up", () => {
    const r = memoryProblems(days(2, 23, [23]), dec([C, 16]));
    expect(r).toEqual({ ...none, problems: [], checks: 1, seconds: 0, failed: 0 });
    // A later sitting the child left unfinished does not bypass it either.
    const s = [...days(2, 23, [23]), { ...days(24, 24)[0], completed: false }];
    expect(memoryProblems(s, dec([C, 16])).problems).toEqual([]);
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
    // OQ316 closeout (ChatGPT #51 comment 8041233068, item 3): sittings, not days.
    [
      "an extra, separate memory-check sitting on the check's own day",
      (() => {
        const s = days(2, 45, [23, 37]);
        s.splice(22, 0, { id: "s23b", day: 23, laterCheck: true, scene: false, completed: true });
        return s;
      })(),
      dec([C, 16], ["remembered", 23], ["remembered", 37]),
      /day 23: a memory check with none due/,
    ],
    [
      "a check decision with no resolved sitting (a broken evidence link)",
      days(2, 45, [23, 37]),
      dec([C, 16], ["remembered", 23, []], ["remembered", 37]),
      /remembered on day 23 rests on no resolved sitting/,
    ],
    [
      "a check decision resting on answers from another sitting",
      days(2, 45, [23, 37]),
      dec([C, 16], ["remembered", 23, ["s20"]], ["remembered", 37]),
      /rests on answers from another sitting \(day 20\)/,
    ],
    [
      "a prior episode taking a decision stored after the next milestone",
      days(2, 30, [23, 24]),
      dec([C, 16], [C, 24], ["forgotten", 24]),
      /first check: undecided at the sitting on day 23, yet a later sitting \(day 24\) was finished: the due check was bypassed[\s\S]*day 24: forgotten with no check due/,
    ],
    [
      "a later finished ordinary sitting silently bypassing the due check (no decision)",
      days(2, 45, [23]),
      dec([C, 16]),
      /undecided at the sitting on day 23, yet a later sitting \(day 24\) was finished: the due check was bypassed/,
    ],
    [
      "a later finished ordinary sitting bypassing a pending follow-up (left unfinished)",
      days(2, 45, [23, 24]).map((x) => (x.day === 24 ? { ...x, completed: false } : x)),
      dec([C, 16]),
      /undecided at the sitting on day 23, yet a later sitting \(day 25\) was finished: the due check was bypassed/,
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
