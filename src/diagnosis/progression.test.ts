import { describe, expect, it } from "vitest";
import { RULES, type EvidenceAttempt, type SkillEvidence } from "./evidence";
import {
  changeAfterPractice,
  chooseSkills,
  daysBetween,
  freshForms,
  isPaused,
  recentForms,
  nextRound,
  recheckOutcome,
  retentionDue,
  retentionOutcome,
  skillLoop,
  howSure,
  overallWord,
  wordHistory,
  skillWord,
  type LoopSession,
  type Change,
  type PlanCandidate,
  type SkillWord,
} from "./progression";

const DAY = 24 * 3600_000;
const at = (day: number, hour = 10) => new Date(Date.UTC(2026, 10, 2 + day, hour - 2)); // SAST

describe("days", () => {
  it("counts South African calendar days, not 24-hour periods", () => {
    expect(daysBetween(at(0, 23), at(1, 1))).toBe(1); // 23:00 -> 01:00 next day
    expect(daysBetween(at(0, 1), at(0, 23))).toBe(0);
    expect(daysBetween(at(0), at(7))).toBe(7);
  });
});

describe("choosing skills to work on", () => {
  const s = (
    code: string,
    state: SkillEvidence["state"],
    learnAfter: string[] = [],
    kind: PlanCandidate["kind"] = "target",
  ): PlanCandidate => ({ code, kind, state, learnAfter });

  it("puts 'needs help' first, then the learning order, at most 2", () => {
    const skills = [
      s("COMPARE", "still_learning"),
      s("EQUIV", "needs_help"),
      s("OF", "needs_help"),
      s("PERCENT", "needs_help"),
    ];
    expect(chooseSkills(skills, 2).map((x) => x.code)).toEqual(["EQUIV", "OF"]);
  });

  it("leaves out strong skills, earlier-grade skills and skills without enough evidence", () => {
    const skills = [
      s("A", "strong"),
      s("B", "not_enough_evidence"),
      s("OLD", "needs_help", [], "earlier"),
      s("C", "still_learning"),
    ];
    expect(chooseSkills(skills, 2).map((x) => x.code)).toEqual(["C"]);
  });

  it("waits for a skill that should be learnt first", () => {
    const skills = [
      s("EQUIV", "still_learning"),
      s("ADDSUB", "needs_help", ["EQUIV"]),
      s("MIXED", "needs_help", ["ADDSUB"]),
    ];
    // ADDSUB waits for EQUIV, MIXED waits for ADDSUB.
    expect(chooseSkills(skills, 2).map((x) => x.code)).toEqual(["EQUIV"]);
    // Once EQUIV is strong, ADDSUB is next; MIXED still waits.
    skills[0] = s("EQUIV", "strong");
    expect(chooseSkills(skills, 2).map((x) => x.code)).toEqual(["ADDSUB"]);
  });

  it("does not hold a skill back for a 'learn first' skill we know nothing about", () => {
    const skills = [s("EQUIV", "not_enough_evidence"), s("ADDSUB", "needs_help", ["EQUIV"])];
    expect(chooseSkills(skills, 2).map((x) => x.code)).toEqual(["ADDSUB"]);
  });

  it("skips paused skills and the skills waiting for them", () => {
    const skills = [
      s("EQUIV", "needs_help"),
      s("ADDSUB", "needs_help", ["EQUIV"]),
      s("OF", "needs_help"),
    ];
    expect(chooseSkills(skills, 2, new Set(["EQUIV"])).map((x) => x.code)).toEqual(["OF"]);
  });
});

describe("after 'show what you learnt'", () => {
  it("4 or 5 of 5 is learnt for now, 3 means practise once more, 2 or fewer a new round", () => {
    expect([5, 4, 3, 2, 1, 0].map(recheckOutcome)).toEqual([
      "learnt_for_now",
      "learnt_for_now",
      "practise_once_more",
      "new_round",
      "new_round",
      "new_round",
    ]);
  });

  it("first tries another way, goes back a step only with evidence, pauses after 3 rounds", () => {
    const base = { state: "needs_help" as const, earlier: "starts_earlier" as const };
    expect(nextRound({ ...base, roundsWithoutProgress: 1 })).toBe("another_way");
    expect(nextRound({ ...base, roundsWithoutProgress: 2 })).toBe("go_back_a_step");
    expect(nextRound({ ...base, roundsWithoutProgress: 2, earlier: "unknown" })).toBe(
      "another_way",
    );
    expect(nextRound({ ...base, roundsWithoutProgress: 2, earlier: "earlier_fine" })).toBe(
      "another_way",
    );
    expect(nextRound({ ...base, roundsWithoutProgress: 2, state: "still_learning" })).toBe(
      "another_way",
    );
    expect(nextRound({ ...base, roundsWithoutProgress: 3 })).toBe("pause_and_tell_parent");
  });

  it("a pause lasts two weeks", () => {
    expect(isPaused(null, at(0))).toBe(false);
    expect(isPaused(at(0), at(13))).toBe(true);
    expect(isPaused(at(0), at(14))).toBe(false);
  });
});

describe("the re-check about a week later", () => {
  it("is due from day 6 after the skill was learnt", () => {
    expect(retentionDue(at(0), at(5))).toBe(false);
    expect(retentionDue(at(0), at(6))).toBe(true);
    expect(retentionDue(at(0), at(30))).toBe(true);
  });

  it("2 or 3 of 3 right confirms it; 0 or 1 means it slipped", () => {
    expect([3, 2, 1, 0].map(retentionOutcome)).toEqual([
      "learnt",
      "learnt",
      "fell_back",
      "fell_back",
    ]);
  });
});

describe("the word a parent sees", () => {
  const ev = (answers: number, state: SkillEvidence["state"]) => ({ answers, state });

  it("separates 'not checked' from 'not enough evidence'", () => {
    expect(skillWord(ev(0, "not_enough_evidence"), null)).toBe("not_checked");
    expect(skillWord(ev(3, "not_enough_evidence"), null)).toBe("not_enough_evidence");
  });

  it("only says 'learnt' when it was still right a week later", () => {
    expect(skillWord(ev(12, "strong"), null)).toBe("strong");
    expect(skillWord(ev(12, "strong"), "learnt")).toBe("learnt");
    expect(skillWord(ev(12, "strong"), "fell_back")).toBe("still_developing");
    expect(skillWord(ev(12, "still_learning"), "learnt")).toBe("still_developing");
    expect(skillWord(ev(12, "needs_help"), null)).toBe("needs_help");
  });
});

describe("before and after practice", () => {
  it("shows nothing without enough answers on both sides and 2 days after", () => {
    expect(
      changeAfterPractice({ answers: 5, right: 1 }, { answers: 9, right: 9, days: 3 }),
    ).toBeNull();
    expect(
      changeAfterPractice({ answers: 8, right: 1 }, { answers: 5, right: 5, days: 3 }),
    ).toBeNull();
    expect(
      changeAfterPractice({ answers: 8, right: 1 }, { answers: 8, right: 8, days: 1 }),
    ).toBeNull();
  });

  it("says improved, no clear change or went back", () => {
    const after = (right: number) => ({ answers: 10, right, days: 2 });
    expect(changeAfterPractice({ answers: 10, right: 4 }, after(9))?.word).toBe("improved");
    expect(changeAfterPractice({ answers: 10, right: 6 }, after(7))?.word).toBe("no_clear_change");
    expect(changeAfterPractice({ answers: 10, right: 8 }, after(5))?.word).toBe("went_back");
    expect(changeAfterPractice({ answers: 10, right: 4 }, after(9))).toMatchObject({
      before: { answers: 10, right: 4 },
      after: { answers: 10, right: 9 },
    });
  });
});

describe("fresh question forms for a re-check", () => {
  it("counts a form as too recent for 3 days, by South African day", () => {
    const practised = [
      { form: "A", at: at(2) },
      { form: "B", at: at(1) },
      { form: "A", at: at(0) },
    ];
    expect([...recentForms(practised, at(4))]).toEqual(["A"]);
    expect([...recentForms(practised, at(5))]).toEqual([]);
  });

  it("avoids forms practised in the last 3 days", () => {
    const practised = [
      { form: "A", at: at(4) },
      { form: "B", at: at(0) }, // 5 days ago: fine again
    ];
    expect(freshForms(["A", "B", "C"], practised, at(5), 2)).toEqual({
      forms: ["B", "C"],
      reused: false,
    });
  });

  it("uses the longest-ago practised forms when there are not enough, and says so", () => {
    const practised = [
      { form: "A", at: at(4) },
      { form: "B", at: at(3) },
      { form: "A", at: at(2) },
    ];
    expect(freshForms(["A", "B", "C"], practised, at(5), 3)).toEqual({
      forms: ["C", "B", "A"],
      reused: true,
    });
  });

  it("returns fewer forms when there are fewer (each is asked with new numbers)", () => {
    expect(freshForms(["A"], [], at(0), 5)).toEqual({ forms: ["A"], reused: false });
  });
});

/**
 * The example children in docs/specs/stage-24-rules.md. If a rule changes, this test fails
 * until the document is updated too.
 */
describe("example children (docs/specs/stage-24-rules.md)", () => {
  it("Ayanda: re-check 5 of 5, then 3 of 3 a week later -> Learnt", () => {
    expect(recheckOutcome(5)).toBe("learnt_for_now");
    expect(retentionDue(at(0), at(7))).toBe(true);
    expect(skillWord({ answers: 20, state: "strong" }, retentionOutcome(3))).toBe("learnt");
  });

  it("Ben: re-check 3 of 5 -> one more 'practise on my own', then 4 of 5", () => {
    expect(recheckOutcome(3)).toBe("practise_once_more");
    expect(recheckOutcome(4)).toBe("learnt_for_now");
  });

  it("Carmen: 2 of 5 -> another way; 1 of 5 again with a weak Grade 5 skill -> go back", () => {
    expect(recheckOutcome(2)).toBe("new_round");
    expect(nextRound({ roundsWithoutProgress: 1, state: "needs_help", earlier: "unknown" })).toBe(
      "another_way",
    );
    expect(recheckOutcome(1)).toBe("new_round");
    expect(
      nextRound({ roundsWithoutProgress: 2, state: "needs_help", earlier: "starts_earlier" }),
    ).toBe("go_back_a_step");
  });

  it("Dineo: three rounds without progress -> pause and tell the parent", () => {
    expect(
      nextRound({ roundsWithoutProgress: 3, state: "needs_help", earlier: "earlier_fine" }),
    ).toBe("pause_and_tell_parent");
  });

  it("Eli: learnt, but 1 of 3 a week later -> Still developing", () => {
    expect(skillWord({ answers: 20, state: "strong" }, retentionOutcome(1))).toBe(
      "still_developing",
    );
  });

  it("Fatima: one check-up of 2 questions per skill -> Not enough evidence yet, no numbers", () => {
    expect(skillWord({ answers: 2, state: "not_enough_evidence" }, null)).toBe(
      "not_enough_evidence",
    );
    expect(
      changeAfterPractice({ answers: 2, right: 0 }, { answers: 0, right: 0, days: 0 }),
    ).toBeNull();
  });

  it("the numbers in the document match RULES", () => {
    expect(RULES.recheck).toEqual({ questions: 5, passRight: 4, onceMoreRight: 3 });
    expect(RULES.retention).toEqual({ afterDays: 7, earliestDays: 6, questions: 3, passRight: 2 });
    expect(RULES.rounds).toEqual({ goBackAfter: 2, pauseAfter: 3, pauseDays: 14 });
    expect(RULES.change).toEqual({ before: 6, after: 6, afterDays: 2, improvedBy: 0.2 });
    expect(RULES.fresh).toEqual({ avoidDays: 3 });
    expect(DAY).toBe(86_400_000);
  });
});

describe("where a skill is in the loop (Stage 24d)", () => {
  const retest = (day: number, right: number): LoopSession => ({
    kind: "retest",
    completedAt: at(day),
    right,
  });
  const loop = (
    sessions: LoopSession[],
    opts: Partial<{
      state: SkillEvidence["state"];
      earlier: "starts_earlier" | "earlier_fine" | "unknown";
      fellBackAt: Date | null;
      now: Date;
    }> = {},
  ) =>
    skillLoop({
      sessions,
      state: opts.state ?? "needs_help",
      earlier: opts.earlier ?? "unknown",
      fellBackAt: opts.fellBackAt ?? null,
      now: opts.now ?? at(30),
    });

  it("starts with the first round, with the first explanation and every step", () => {
    const l = loop([{ kind: "lesson", completedAt: at(0) }]);
    expect(l).toMatchObject({ phase: "learning", why: "first", short: false, explanation: 1 });
  });

  it("4 or 5 of 5 right: learnt for now", () => {
    expect(loop([retest(1, 4)])).toEqual({ phase: "learnt", since: at(1) });
    expect(loop([retest(1, 5)]).phase).toBe("learnt");
  });

  it("3 of 5 right: practise once more on my own, then the re-check (a short round)", () => {
    const l = loop([retest(1, 3)]);
    expect(l).toMatchObject({ phase: "learning", why: "once_more", short: true, start: at(1) });
  });

  it("2 or fewer right: a new round with the other explanation", () => {
    const l = loop([retest(1, 2)]);
    expect(l).toMatchObject({
      phase: "learning",
      why: "another_way",
      short: false,
      explanation: 2,
      start: at(1),
      roundsWithoutProgress: 1,
    });
  });

  it("goes back a step after 2 rounds only if the earlier skill looks like the reason", () => {
    const two = [retest(1, 1), retest(3, 2)];
    expect(loop(two, { earlier: "starts_earlier" })).toEqual({
      phase: "go_back",
      start: at(3),
      roundsWithoutProgress: 2,
    });
    expect(loop(two, { earlier: "earlier_fine" }).phase).toBe("learning");
    expect(loop(two, { earlier: "starts_earlier", state: "still_learning" }).phase).toBe(
      "learning",
    );
  });

  it("pauses after 3 rounds without progress, and offers it again 14 days later", () => {
    const three = [retest(1, 1), retest(3, 2), retest(5, 0)];
    const paused = loop(three, { now: at(10) });
    expect(paused).toMatchObject({ phase: "paused", since: at(5), roundsWithoutProgress: 3 });
    if (paused.phase === "paused") expect(daysBetween(at(5), paused.until)).toBe(14);
    expect(loop(three, { now: at(19) }).phase).toBe("learning");
  });

  it("only counts rounds since the skill was last learnt; 'nearly' rounds do not count", () => {
    const l = loop([retest(1, 1), retest(2, 1), retest(3, 5), retest(20, 3), retest(21, 2)]);
    expect(l).toMatchObject({ why: "another_way", roundsWithoutProgress: 1 });
  });

  it("order of the sessions given does not matter", () => {
    expect(loop([retest(3, 5), retest(1, 1)]).phase).toBe("learnt");
  });

  it("slipped on the re-check a week later: a short round from that day", () => {
    const l = loop([retest(1, 5)], { fellBackAt: at(8) });
    expect(l).toMatchObject({ phase: "learning", why: "fell_back", short: true, start: at(8) });
    // An older slip, before the skill was learnt again, does not count.
    expect(loop([retest(10, 5)], { fellBackAt: at(8) }).phase).toBe("learnt");
  });

  it("never pauses or goes back from one session alone", () => {
    const one = loop([retest(1, 0)], { earlier: "starts_earlier" });
    expect(one.phase).toBe("learning");
  });
});

describe("the parent report over time (Stage 24e)", () => {
  const kinds = ["conceptual", "procedural", "application"] as const;
  /** n answers on day d, `right` of them right, of 3 kinds. */
  const answers = (d: number, n: number, right: number, laterRecheck = false) =>
    Array.from({ length: n }, (_, i) => ({
      laterRecheck,
      attempt: {
        skillCode: "S",
        itemId: `i${i % 3}`,
        category: kinds[i % 3],
        correct: i < right,
        notSure: false,
        misconception: null,
        couldShow: [],
        multipleChoice: false,
        at: at(d, 10 + (i % 8)),
      } satisfies EvidenceAttempt,
    }));

  it("lists only the days the word changed, never before there is enough evidence", () => {
    const h = wordHistory(
      [...answers(0, 4, 1), ...answers(1, 4, 1), ...answers(2, 4, 4), ...answers(3, 8, 8)],
      [],
    );
    expect(h.map((x) => x.word)).toEqual(["needs_help", "still_developing", "strong"]);
    expect(h[0].day).toBe("2026-11-03");
  });

  it("'learnt' only after the re-check a week later; slipping shows as still developing", () => {
    const strong = [...answers(0, 6, 6), ...answers(1, 6, 6), ...answers(2, 6, 6)];
    const pass = at(2, 12);
    const learnt = wordHistory([...strong, ...answers(9, 3, 2, true)], [pass]);
    expect(learnt.map((x) => x.word)).toEqual(["strong", "learnt"]);
    const slipped = wordHistory([...strong, ...answers(9, 3, 1, true)], [pass]);
    expect(slipped.at(-1)!.word).toBe("still_developing");
  });

  it("one word for the topic", () => {
    const s = (
      word: SkillWord,
      history: SkillWord[] = [],
      change: Change["word"] | null = null,
    ) => ({
      word,
      history: history.map((w) => ({ day: "x", word: w })),
      change: change && {
        before: { answers: 6, right: 1 },
        after: { answers: 6, right: 6 },
        word: change,
      },
    });
    expect(overallWord([s("not_enough_evidence"), s("not_checked")])).toBe("not_enough_evidence");
    expect(
      overallWord([s("strong", ["needs_help", "strong"]), s("needs_help", ["needs_help"])]),
    ).toBe("improving");
    expect(
      overallWord([
        s("strong", ["needs_help", "strong"]),
        s("needs_help", ["strong", "needs_help"]),
      ]),
    ).toBe("mixed");
    expect(overallWord([s("strong", ["strong"]), s("learnt", ["strong", "learnt"])])).toBe(
      "improving",
    );
    expect(overallWord([s("strong", ["strong"])])).toBe("doing_well");
    expect(overallWord([s("needs_help", ["needs_help"])])).toBe("keep_practising");
    expect(overallWord([s("needs_help", ["needs_help"], "improved")])).toBe("improving");
  });

  it("how sure: honest about little evidence", () => {
    expect(howSure(8, 1)).toBe("not_sure_yet");
    expect(howSure(30, 2)).toBe("not_sure_yet");
    expect(howSure(20, 3)).toBe("fairly_sure");
    expect(howSure(46, 6)).toBe("quite_sure");
  });
});
