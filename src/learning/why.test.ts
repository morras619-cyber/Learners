/**
 * Why a skill may be hard (Stage 49b-2), with the made-up children of plan section 10.1. Each test
 * says what the child did and what Learners may, and may not, conclude.
 */
import { describe, expect, it } from "vitest";
import type { Category } from "@/diagnosis/evidence";
import { seededRng } from "@/practice/numbers";
import { familiarFlags, type HistoryAnswer } from "./brain";
import type { Idea } from "./fractions-ideas";
import {
  SESSION_LIMITS,
  checkResult,
  chooseCheck,
  separates,
  shouldAskCheckupReason,
  shouldAskReason,
  suspicion,
  whyHard,
  withinLimit,
  type CheckInstance,
  type CheckupReasonFacts,
  type IdeaCheck,
  type ReasonAskFacts,
  type ReasonRecord,
  type WhyInput,
} from "./why";
import { parentWhy, WHY_WORDS } from "./why-wording";

/** 10:00 in South Africa on 1 March 2027 plus `d` days. */
const day = (d: number, minute = 0) => new Date(Date.UTC(2027, 2, 1 + d, 8, minute));
let n = 0;
function answer(
  d: number,
  category: Category,
  correct: boolean,
  more: Partial<HistoryAnswer> = {},
): HistoryAnswer {
  n++;
  return {
    at: day(d, n % 50),
    activity: "independent",
    questionKey: `q${n}`,
    form: `${category}-form`,
    category,
    correct,
    notSure: false,
    misconception: null,
    couldShow: [],
    multipleChoice: false,
    hintBefore: false,
    exampleBefore: false,
    ...more,
  };
}
const calc = (d: number, correct: boolean, more: Partial<HistoryAnswer> = {}) =>
  answer(d, "procedural", correct, more);
const idea = (d: number, correct: boolean, more: Partial<HistoryAnswer> = {}) =>
  answer(d, "conceptual", correct, more);
function check(d: number, i: Idea, correct: boolean, more: Partial<IdeaCheck> = {}): IdeaCheck {
  n++;
  return {
    at: day(d, n % 50),
    idea: i,
    correct,
    activity: "independent",
    afterTeaching: false,
    mixUp: null,
    ...more,
  };
}
function child(
  answers: readonly HistoryAnswer[],
  checks: readonly IdeaCheck[] = [],
  reasons: readonly ReasonRecord[] = [],
): WhyInput {
  return {
    answers,
    familiar: familiarFlags(answers, []),
    afterTeaching: answers.map(() => false),
    checks,
    reasons,
  };
}
const ADDS = { misconception: "ADDS_TOPS_AND_BOTTOMS" };

// The made-up children (plan 10.1).
const lindi = () =>
  child(
    [calc(0, false), calc(1, false), calc(2, false), calc(0, true), calc(1, true)],
    [check(1, "I2", true), check(1, "I3", true), check(2, "I2", true)],
  );
const sipho = () =>
  child(
    [calc(0, false, { ...ADDS, form: "add" }), calc(1, false, { ...ADDS, form: "sub" })],
    [
      check(0, "I1", false, { mixUp: "ADDS_TOPS_AND_BOTTOMS" }),
      check(1, "I1", false, { mixUp: "ADDS_TOPS_AND_BOTTOMS" }),
    ],
  );
const ayanda = (misconception = "EQUIV_ADDS_SAME_NUMBER") =>
  child([
    ...[0, 1, 2].flatMap((d) => [calc(d, true), idea(d, false, { misconception })]),
    calc(2, true, { form: "other" }),
  ]);
const musa = () => child([0, 0, 1, 1].map((d) => calc(d, false, { notSure: true })));

describe("the four cases need several questions and days", () => {
  it("Zola: one wrong answer in one session gives no case", () => {
    const w = whyHard(child([calc(0, false)]));
    expect(w).toMatchObject({ show: null, because: "not_enough_evidence" });
  });

  it("Lindi: slips only once wrong sums AND right idea checks span 2 days", () => {
    const early = lindi();
    const before = whyHard({ ...early, checks: early.checks.slice(0, 2) });
    expect(before.show).toBeNull();
    expect(whyHard(early)).toMatchObject({ show: "slips", sure: "quite_sure" });
  });

  it("Lerato: one wrong sum and one right idea check is never a slip (correction A)", () => {
    const c = check(0, "I3", true);
    expect(whyHard(child([calc(0, false)], [c])).show).toBeNull();
    expect(checkResult(c, "I3")).toBe("gap_not_shown");
  });

  it("Sipho: 1/2 + 1/4 = 2/6 on 2 days, 2 kinds, and failed I1 checks: the meaning", () => {
    expect(whyHard(sipho())).toMatchObject({ show: "meaning", sure: "fairly_sure" });
  });

  it("one wrong idea check never gives 'the meaning' on its own", () => {
    const s = sipho();
    expect(whyHard({ ...s, checks: s.checks.slice(0, 1) }).show).toBeNull();
    const onlyChecks = child([], s.checks);
    expect(whyHard(onlyChecks).show).toBeNull();
  });

  it("Ayanda: sums right, idea questions wrong over 3 days: steps without why", () => {
    expect(whyHard(ayanda())).toMatchObject({ show: "steps_not_why", sure: "quite_sure" });
  });

  it("Musa: 'not sure' on 2 days: guessing or unsure", () => {
    expect(whyHard(musa()).show).toBe("unsure");
  });

  it("Musa again: wrong taps scattered over 3 different mix-ups, none repeating", () => {
    const w = whyHard(
      child([
        calc(0, false, { misconception: "NO_COMMON_DENOMINATOR" }),
        calc(0, false, { misconception: "EQUIV_CHANGES_ONE_PART" }),
        calc(1, false, { misconception: "MIXED_DROPS_WHOLE" }),
      ]),
    );
    expect(w.show).toBe("unsure");
  });

  it("'I guessed' counts only with other signals, on 2 days", () => {
    const guessed: ReasonRecord[] = [{ at: day(1), chosen: "guessed" }];
    const answers = [calc(0, false, { notSure: true }), calc(0, false, { notSure: true })];
    expect(whyHard(child(answers)).show).toBeNull();
    expect(whyHard(child(answers, [], guessed)).show).toBe("unsure");
  });

  it("Tumi: very fast answers, all right: no case (speed is never read, correction B)", () => {
    const w = whyHard(child([0, 1, 2].flatMap((d) => [calc(d, true), idea(d, true)])));
    expect(w).toMatchObject({ show: null, because: "not_enough_evidence", fits: [] });
  });

  it("answers with hints, or after teaching, never make a case", () => {
    const s = sipho();
    const supported = {
      ...s,
      answers: s.answers.map((a) => ({ ...a, activity: "guided" as const })),
      checks: s.checks.map((c) => ({ ...c, afterTeaching: true })),
    };
    expect(whyHard(supported).show).toBeNull();
  });
});

describe("revision 2: evidence must match what it claims (founder review)", () => {
  // Sipho's answers keep their meaning mix-up; only the idea checks change.
  const siphoWith = (checks: IdeaCheck[]) => ({ ...sipho(), checks });

  it("an unrelated wrong answer on an I1 check is not evidence about the meaning", () => {
    const unrelated = [
      check(0, "I1", false, { mixUp: null }),
      check(1, "I1", false, { mixUp: "OF_DIVIDES_ONLY" }),
    ];
    for (const c of unrelated) expect(checkResult(c, "I1")).toBe("wrong_other");
    expect(whyHard(siphoWith(unrelated)).show).not.toBe("meaning");
  });

  it("an unrelated wrong answer on an I7 check is not evidence about the meaning", () => {
    const unrelated = [
      check(0, "I7", false, { mixUp: "NO_COMMON_DENOMINATOR" }),
      check(1, "I7", false, { mixUp: null }),
    ];
    for (const c of unrelated) expect(checkResult(c, "I7")).toBe("wrong_other");
    expect(whyHard(siphoWith(unrelated)).show).not.toBe("meaning");
  });

  it("wrong answers that match the predicted mix-up do count (I1 and I7)", () => {
    expect(whyHard(sipho()).show).toBe("meaning");
    const i7 = [
      check(0, "I7", false, { mixUp: "PART_TO_PART" }),
      check(1, "I7", false, { mixUp: "PART_TO_PART" }),
    ];
    for (const c of i7) expect(checkResult(c, "I7")).toBe("gap_shown");
    expect(whyHard(siphoWith(i7))).toMatchObject({ show: "meaning" });
  });

  it("unrelated errors can never make case B on their own, however many", () => {
    const many = [0, 1, 2, 3].flatMap((d) => [
      check(d, "I1", false, { mixUp: null }),
      check(d, "I7", false, { mixUp: "OF_DIVIDES_ONLY" }),
    ]);
    // With a likely meaning mix-up in the answers: still not shown, and the checks add nothing.
    expect(whyHard(siphoWith(many)).show).toBeNull();
    // Checks alone: not even a partial fit.
    const alone = whyHard(child([], many));
    expect(alone.show).toBeNull();
    if (alone.show === null) expect(alone.fits).not.toContain("meaning");
  });

  it("a check not yet reviewed by a teacher is never evidence", () => {
    const reviewOnly = sipho().checks.map((c) => ({ ...c, reviewOnly: true }));
    expect(whyHard(siphoWith(reviewOnly)).show).toBeNull();
    const right = [0, 2].map((d) => check(d, "I5", true, { reviewOnly: true }));
    expect(suspicion([check(0, "I5", false, { mixUp: "OF_DIVIDES_ONLY" }), ...right], "I5")).toBe(
      "open",
    );
  });

  it("case D through scattered mistakes alone never says the child was unsure or guessed", () => {
    const w = whyHard(
      child([
        calc(0, false, { misconception: "NO_COMMON_DENOMINATOR" }),
        calc(0, false, { misconception: "EQUIV_CHANGES_ONE_PART" }),
        calc(1, false, { misconception: "MIXED_DROPS_WHOLE" }),
      ]),
    );
    expect(w).toMatchObject({ show: "unsure", route: "scattered" });
    for (const lang of ["en", "af"] as const) {
      const words = parentWhy(w, "Musa", lang);
      expect(`${words.saw} ${words.think}`).not.toMatch(/sure|guess|seker|geraai/i);
    }
  });

  it("case D from what the child said: says so", () => {
    const w = whyHard(musa());
    expect(w).toMatchObject({ show: "unsure", route: "said" });
    expect(parentWhy(w, "Musa", "en").saw).toMatch(/I'm not sure yet/);
  });
});

describe("parent wording (draft, plan 8.1)", () => {
  const all = Object.entries(WHY_WORDS).flatMap(([key, w]) =>
    (["saw", "think", "next"] as const).flatMap((part) =>
      (["en", "af"] as const).map((l) => ({ where: `${key}.${part}.${l}`, text: w[part][l] })),
    ),
  );

  it("case B speaks of what a fraction represents (it covers I1 and I7)", () => {
    expect(WHY_WORDS.meaning.think.en).toMatch(/what a fraction represents/);
    expect(WHY_WORDS.meaning.think.en).not.toMatch(/top and bottom/);
  });

  it("never labels, never certain, no percentages; both languages filled", () => {
    for (const { where, text } of all) {
      expect(text, where).toBeTruthy();
      expect(text, where).not.toMatch(
        /struggl|master|proven|prove|diagnos|identified|definitely|certainly|%|sukkel|bemeester|bewys dat/i,
      );
    }
    // The "what we think" part is always tentative.
    for (const [key, w] of Object.entries(WHY_WORDS))
      expect(w.think.en, key).toMatch(/suggest|appears|may|don't know|Not enough/);
  });

  it("only the 'said' routes mention being unsure or guessing", () => {
    for (const [key, w] of Object.entries(WHY_WORDS))
      if (!key.startsWith("unsure_said") && key !== "unsure_both")
        expect(`${w.saw.en} ${w.think.en}`, key).not.toMatch(/sure yet|guess/i);
  });
});

describe("a reason the child chose is a clue, never evidence", () => {
  it("Thandi: says she added tops and bottoms, then passes the I1 check: nothing concluded", () => {
    const said: ReasonRecord[] = [{ at: day(0), chosen: "added_tops_and_bottoms" }];
    const c = check(0, "I1", true);
    const w = whyHard(child([calc(0, false, ADDS)], [c], said));
    expect(w.show).toBeNull();
    expect(checkResult(c, "I1")).toBe("gap_not_shown");
    // The idea stays open until right checks on 2 different days.
    expect(suspicion([c], "I1")).toBe("open");
    expect(suspicion([c, check(0, "I1", true)], "I1")).toBe("open");
    expect(suspicion([c, check(2, "I1", true)], "I1")).toBe("set_aside");
  });

  it("Bongi: skipping every reason question changes nothing", () => {
    const skipped: ReasonRecord[] = [0, 1, 2].map((d) => ({ at: day(d), chosen: "skipped" }));
    for (const c of [lindi(), sipho(), ayanda(), musa()])
      expect(whyHard({ ...c, reasons: skipped })).toEqual(whyHard(c));
  });

  it("a wrong check in another way concludes nothing", () => {
    expect(checkResult({ correct: false, mixUp: null }, "I1")).toBe("wrong_other");
    expect(checkResult({ correct: false, mixUp: "OF_DIVIDES_ONLY" }, "I1")).toBe("wrong_other");
    expect(checkResult({ correct: false, mixUp: "ADDS_TOPS_AND_BOTTOMS" }, "I3")).toBe("gap_shown");
  });

  it("a right check after teaching does not set an idea aside", () => {
    const after = [0, 2].map((d) => check(d, "I3", true, { afterTeaching: true }));
    expect(suspicion(after, "I3")).toBe("open");
  });
});

describe("overlapping cases: one reason or none (correction C)", () => {
  it("Naledi: sums right, idea answers wrong with a meaning mix-up: fits C and B, none shown", () => {
    const w = whyHard(ayanda("ADDS_TOPS_AND_BOTTOMS"));
    expect(w).toMatchObject({ show: null, because: "mixed_evidence" });
    if (w.show === null) {
      expect(w.fits).toEqual(expect.arrayContaining(["steps_not_why", "meaning"]));
      expect(w.planCheck).toEqual(["I1", "I7", "I3"]);
    }
  });

  it("every combination of the four children: a reason is shown only when nothing else fits", () => {
    const all = { A: lindi, B: sipho, C: ayanda, D: musa };
    const keys = Object.keys(all) as (keyof typeof all)[];
    const CASE = { A: "slips", B: "meaning", C: "steps_not_why", D: "unsure" } as const;
    const seen: string[] = [];
    for (let mask = 1; mask < 16; mask++) {
      const picked = keys.filter((_, i) => mask & (1 << i)).map((k) => all[k]());
      const merged = child(
        picked.flatMap((c) => c.answers),
        picked.flatMap((c) => c.checks),
      );
      const w = whyHard(merged);
      const cases = keys.flatMap((k, i) => (mask & (1 << i) ? [CASE[k]] : []));
      // Whatever is shown is one of the picked children's own cases, never an invented one.
      if (w.show !== null) expect(cases).toContain(w.show);
      if (picked.length === 1) expect(w.show).toBe(cases[0]);
      seen.push(`${cases.join("+")} -> ${w.show ?? w.because}`);
    }
    expect(seen).toMatchInlineSnapshot(`
      [
        "slips -> slips",
        "meaning -> meaning",
        "slips+meaning -> meaning",
        "steps_not_why -> steps_not_why",
        "slips+steps_not_why -> not_enough_evidence",
        "meaning+steps_not_why -> meaning",
        "slips+meaning+steps_not_why -> meaning",
        "unsure -> unsure",
        "slips+unsure -> mixed_evidence",
        "meaning+unsure -> mixed_evidence",
        "slips+meaning+unsure -> mixed_evidence",
        "steps_not_why+unsure -> unsure",
        "slips+steps_not_why+unsure -> unsure",
        "meaning+steps_not_why+unsure -> mixed_evidence",
        "slips+meaning+steps_not_why+unsure -> mixed_evidence",
      ]
    `);
    // Slips and guessing together: both met, neither shown.
    const both = child([...lindi().answers, ...musa().answers], lindi().checks);
    expect(whyHard(both)).toMatchObject({ show: null, because: "mixed_evidence" });
  });
});

describe("telling ideas apart honestly (correction D)", () => {
  const inst = (correct: string, a1: string, a3: string): CheckInstance => ({
    question: null,
    correct,
    predicted: [
      { idea: "I1", answer: a1 },
      { idea: "I3", answer: a3 },
    ],
  });

  it("separates only when every candidate gives a different answer", () => {
    expect(separates(inst("3/4", "2/6", "2/4"), ["I1", "I3"])).toBe(true);
    expect(separates(inst("3/4", "2/4", "2/4"), ["I1", "I3"])).toBe(false);
    // One candidate may predict the right answer: a wrong answer still says which idea.
    expect(separates(inst("3/4", "3/4", "2/4"), ["I1", "I3"])).toBe(true);
    // ...but not both, and a lone candidate must predict a wrong answer.
    expect(separates(inst("3/4", "3/4", "3/4"), ["I1", "I3"])).toBe(false);
    expect(separates(inst("3/4", "3/4", "2/4"), ["I1"])).toBe(false);
    expect(separates(inst("3/4", "2/6", "2/4"), ["I1", "I5"])).toBe(false);
  });

  it("new numbers first, then another kind of check", () => {
    let i = 0;
    const sometimes = () => (++i % 3 === 0 ? inst("1", "2", "3") : inst("1", "2", "2"));
    expect(chooseCheck([sometimes], ["I1", "I3"], seededRng(1))).toMatchObject({
      ok: true,
      kind: 0,
    });
    const never = () => inst("1", "2", "2");
    const picture = () => inst("1", "2", "3");
    expect(chooseCheck([never, picture], ["I1", "I3"], seededRng(1))).toMatchObject({
      ok: true,
      kind: 1,
    });
  });

  it("Kgosi: two mix-ups always give the same answer: 'could not tell', the basic idea taught", () => {
    const never = () => inst("1", "2", "2");
    expect(chooseCheck([never, never], ["I3", "I1"], seededRng(1))).toEqual({
      ok: false,
      couldNotTell: true,
      teach: "I1",
    });
  });
});

describe("when 'How did you work it out?' may be asked (plan 4.2)", () => {
  const base: ReasonAskFacts = {
    now: day(10),
    activity: "independent",
    correct: false,
    notSure: false,
    mixUps: ["EQUIV_ADDS_SAME_NUMBER"],
    category: "procedural",
    askedThisSession: 0,
    askedLastQuestion: false,
    earlierMixUps: [],
    earlierAsks: [],
  };
  const ask = (more: Partial<ReasonAskFacts>) => shouldAskReason({ ...base, ...more });

  it("asked for each of the four reasons", () => {
    expect(ask({ mixUps: ["NO_COMMON_DENOMINATOR", "ADDS_TOPS_AND_BOTTOMS"] })).toEqual({
      ask: true,
      because: "clashing_or_two_ideas",
    });
    expect(ask({ mixUps: ["ADDS_TOPS_AND_BOTTOMS"] }).because).toBe("clashing_or_two_ideas");
    expect(ask({ mixUps: [] }).because).toBe("no_known_mix_up");
    expect(ask({ earlierMixUps: ["EQUIV_ADDS_SAME_NUMBER"] }).because).toBe("second_time");
    expect(ask({}).because).toBe("not_asked_lately");
  });

  it("never in check-ups, after a right answer or 'not sure', twice in a row, or past the limit", () => {
    expect(ask({ activity: "checkup" }).ask).toBe(false);
    expect(ask({ activity: "retest" }).ask).toBe(false);
    expect(ask({ correct: true }).ask).toBe(false);
    expect(ask({ notSure: true }).ask).toBe(false);
    expect(ask({ askedLastQuestion: true }).ask).toBe(false);
    expect(ask({ askedThisSession: SESSION_LIMITS.reasons })).toEqual({
      ask: false,
      because: "session_limit",
    });
  });

  it("not about the same idea within 3 days; not about the same mix-up within 14", () => {
    const yesterday = { at: day(9), mixUps: [], ideas: ["I2"] as Idea[] };
    expect(ask({ earlierAsks: [yesterday] }).because).toBe("same_idea_lately");
    const lastWeek = { at: day(5), mixUps: ["EQUIV_ADDS_SAME_NUMBER"], ideas: ["I2"] as Idea[] };
    expect(ask({ earlierAsks: [lastWeek] })).toEqual({ ask: false, because: "no_reason_to_ask" });
    const longAgo = { ...lastWeek, at: day(-10) };
    expect(ask({ earlierAsks: [longAgo] }).ask).toBe(true);
  });
});

describe("limits per session (founder decision 3)", () => {
  it("2 reasoning questions, 2 idea checks, 1 full teaching sequence", () => {
    expect(SESSION_LIMITS).toEqual({ reasons: 2, ideaChecks: 2, teaching: 1 });
    expect(withinLimit("reasons", 1)).toBe(true);
    expect(withinLimit("reasons", 2)).toBe(false);
    expect(withinLimit("ideaChecks", 2)).toBe(false);
    expect(withinLimit("teaching", 0)).toBe(true);
    expect(withinLimit("teaching", 1)).toBe(false);
  });
});

describe("decision 271: 'How did you choose your answer?' in check-ups", () => {
  const base: CheckupReasonFacts = {
    activity: "checkup",
    flagged: true,
    followUp: false,
    laterRecheck: false,
    laterSameSkill: false,
    notSure: false,
    askedThisSession: 0,
    askedLastQuestion: false,
  };
  const ask = (more: Partial<CheckupReasonFacts>) => shouldAskCheckupReason({ ...base, ...more });

  it("asks only after a flagged check-up question", () => {
    expect(ask({})).toEqual({ ask: true, because: "flagged_question" });
    expect(ask({ flagged: false })).toEqual({ ask: false, because: "not_flagged" });
  });

  it("never in journeys, practice or any independent check", () => {
    for (const activity of [
      "journey",
      "guided",
      "independent",
      "retest",
      "lesson",
      "after-explain",
      "verify",
      "memory",
      "transfer",
      "earlier-check",
      "lesson-check",
      "check",
      "extra",
    ])
      expect(ask({ activity }), activity).toEqual({ ask: false, because: "not_a_checkup" });
  });

  it("never on a follow-up (earlier-grade or second look) or the later re-check (memory)", () => {
    expect(ask({ followUp: true }).because).toBe("follow_up");
    expect(ask({ laterRecheck: true }).because).toBe("later_recheck");
  });

  it("only on a skill's last question, so the reason cannot prime a later one (review F1)", () => {
    expect(ask({ laterSameSkill: true })).toEqual({ ask: false, because: "same_skill_later" });
  });

  it("not after 'I'm not sure yet', at most twice per session, never twice in a row", () => {
    expect(ask({ notSure: true }).because).toBe("said_not_sure");
    expect(ask({ askedThisSession: SESSION_LIMITS.reasons - 1 }).ask).toBe(true);
    expect(ask({ askedThisSession: SESSION_LIMITS.reasons }).because).toBe("session_limit");
    expect(ask({ askedLastQuestion: true }).because).toBe("asked_just_before");
  });

  it("whether the answer was right is not even an input (check-ups show no marks)", () => {
    // Extra fields are ignored: the same facts give the same answer, right or wrong.
    const right = shouldAskCheckupReason({ ...base, correct: true } as CheckupReasonFacts);
    const wrong = shouldAskCheckupReason({ ...base, correct: false } as CheckupReasonFacts);
    expect(right).toEqual(wrong);
  });

  it("'I'm not sure' as a reason counts for nothing; 'I guessed' only in case D, as before", () => {
    const answers = [calc(0, true), calc(1, true)];
    const at = (d: number, chosen: ReasonRecord["chosen"]) => ({ at: day(d, 55), chosen });
    const plain = whyHard(child(answers));
    const notSure = [0, 0, 1].map((d) => at(d, "not_sure"));
    expect(whyHard(child(answers, [], notSure))).toEqual(plain);
    for (const c of [lindi(), sipho(), ayanda(), musa()])
      expect(whyHard({ ...c, reasons: notSure })).toEqual(whyHard(c));
    const guessed = [0, 0, 1].map((d) => at(d, "guessed"));
    expect(whyHard(child(answers, [], guessed))).toMatchObject({ show: "unsure", route: "said" });
  });
});
