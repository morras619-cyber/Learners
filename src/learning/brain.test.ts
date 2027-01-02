/**
 * The Learning Brain's rules (Stage 49b), with made-up children. Each test says, in words, what
 * happened and what Learners may (and may not) conclude from it.
 */
import { describe, expect, it } from "vitest";
import {
  BRAIN_RULES,
  familiarFlags,
  understandSkill,
  type HistoryAnswer,
  type HistoryHelpTry,
  type HistorySession,
  type SkillHistory,
} from "./brain";
import type { Category } from "@/diagnosis/evidence";

const CATS: Category[] = ["conceptual", "procedural", "application"];
/** 10:00 in South Africa on 1 March 2027 plus `d` days. */
const day = (d: number, minute = 0) => new Date(Date.UTC(2027, 2, 1 + d, 8, minute));

let n = 0;
function answer(d: number, correct: boolean, more: Partial<HistoryAnswer> = {}): HistoryAnswer {
  n++;
  return {
    at: day(d, n % 50),
    activity: "independent",
    questionKey: `q${n}`,
    form: `form${n % 3}`,
    category: CATS[n % 3],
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
/** `right` of `count` independent answers on each of `days`, across all 3 kinds. */
function alone(days: number[], count: number, right: number, more: Partial<HistoryAnswer> = {}) {
  return days.flatMap((d) => Array.from({ length: count }, (_, i) => answer(d, i < right, more)));
}
function brain(
  answers: HistoryAnswer[],
  now: Date,
  extra: { helpTries?: HistoryHelpTry[]; sessions?: HistorySession[] } = {},
) {
  const h: SkillHistory = {
    answers,
    helpTries: extra.helpTries ?? [],
    sessions: extra.sessions ?? [],
  };
  return understandSkill(h, familiarFlags(h.answers, h.helpTries), now);
}

describe("not enough evidence: the Brain says so, and what is missing", () => {
  it("a child who has done nothing: find out first", () => {
    const b = brain([], day(0));
    expect(b.understanding.level).toBe("not_enough_evidence");
    expect(b.understanding.sure).toBe("not_sure_yet");
    expect(b.next.step).toBe("find_out");
    expect(b.understanding.missing.map((m) => m.need)).toContain("independent_answers");
  });

  it("ONE wrong answer is never a weakness", () => {
    const b = brain([answer(0, false)], day(0));
    expect(b.understanding.pattern).toBe("slips");
    expect(b.understanding.level).toBe("not_enough_evidence");
    expect(b.next.step).not.toBe("look_underneath");
  });

  it("a bad session (8 wrong in one day) is still not a pattern", () => {
    const b = brain(alone([0], 8, 0), day(0));
    expect(b.understanding.pattern).toBe("slips");
    expect(b.next.step).not.toBe("look_underneath");
  });
});

describe("activity, evidence and understanding are kept apart", () => {
  it("20 questions with hints, all right: lots of activity, no independent evidence", () => {
    const b = brain(alone([0, 1, 2, 3], 5, 5, { activity: "guided" }), day(4));
    expect(b.activity.questionsAnswered).toBe(20);
    expect(b.evidence.independent.answers).toBe(0);
    expect(b.evidence.supported.answers).toBe(20);
    expect(b.evidence.supported.because.supported_activity).toBe(20);
    // Right with support on several days: "Getting it", never "Can do it alone".
    expect(b.understanding.level).toBe("getting_it");
    expect(b.next.step).toBe("practise_alone");
  });

  it("hints opened in everyday practice make the answers supported", () => {
    const b = brain(alone([0, 1, 2, 3], 4, 4, { hintBefore: true }), day(4));
    expect(b.activity.hintsOpened).toBe(16);
    expect(b.evidence.independent.answers).toBe(0);
    expect(b.understanding.level).toBe("getting_it");
  });

  it("the same question again is familiar: only the first time counts as independent", () => {
    const same = alone([0, 1, 2, 3], 4, 4).map((a) => ({ ...a, questionKey: "same" }));
    const b = brain(same, day(4));
    expect(b.evidence.independent.answers).toBe(1);
    expect(b.evidence.supported.because.familiar).toBe(15);
    expect(b.understanding.level).not.toBe("can_do_alone");
  });

  it("a question shown as a twin after help is familiar later", () => {
    const tries: HistoryHelpTry[] = [
      { at: day(0), step: "twin", questionKey: "twin-1", correct: true, gaveUp: false },
    ];
    const later = [
      { at: day(2), questionKey: "twin-1" },
      { at: day(2), questionKey: "new" },
    ];
    expect(familiarFlags(later, tries)).toEqual([true, false]);
  });
});

describe("level 1: getting it", () => {
  it("right on 3 different questions over 2 days, counting tries after help", () => {
    const tries: HistoryHelpTry[] = [
      { at: day(1), step: "twin", questionKey: "t1", correct: true, gaveUp: false },
      { at: day(1), step: "again", questionKey: "t2", correct: true, gaveUp: false },
    ];
    const b = brain([answer(0, true)], day(1), { helpTries: tries });
    expect(b.understanding.level).toBe("getting_it");
    expect(b.activity.triesAfterHelp).toBe(2);
  });

  it("'Show me the answer' is not a right answer", () => {
    const tries: HistoryHelpTry[] = [
      { at: day(1), step: "again", questionKey: "t1", correct: false, gaveUp: true },
      { at: day(1), step: "twin", questionKey: "t2", correct: false, gaveUp: true },
    ];
    const b = brain([answer(0, true)], day(1), { helpTries: tries });
    expect(b.understanding.level).toBe("not_enough_evidence");
    expect(b.activity.answersShown).toBe(2);
  });

  it("all on one day is not enough", () => {
    const b = brain(alone([0], 5, 5, { activity: "guided" }), day(0));
    expect(b.understanding.level).toBe("not_enough_evidence");
    expect(b.understanding.missing).toContainEqual({
      need: "days_with_right_answers",
      have: 1,
      want: BRAIN_RULES.gettingIt.days,
    });
  });
});

describe("level 2: can do it alone", () => {
  it("12 independent answers, 3 days, 3 kinds, all right", () => {
    const b = brain(alone([0, 1, 2], 4, 4), day(2));
    expect(b.understanding.level).toBe("can_do_alone");
    expect(b.understanding.sure).toBe("quite_sure");
    expect(b.next).toEqual({ step: "check_later", from: expect.any(Date), due: false });
  });

  it("not on two days, however many answers", () => {
    const b = brain(alone([0, 1], 10, 10), day(1));
    expect(b.understanding.level).toBe("getting_it");
    expect(b.understanding.missing).toContainEqual({ need: "independent_days", have: 2, want: 3 });
  });

  it("a likely mix-up keeps the level down until it is grown out of", () => {
    const mixed = [
      ...alone([0, 1, 2], 4, 4),
      answer(3, false, { misconception: "adds_tops", form: "a", category: "procedural" }),
      answer(4, false, { misconception: "adds_tops", form: "b", category: "procedural" }),
    ];
    const b = brain(mixed, day(4));
    expect(b.understanding.level).not.toBe("can_do_alone");
    expect(b.understanding.missing).toContainEqual({
      need: "mix_up_to_grow_out_of",
      code: "adds_tops",
    });
    expect(b.understanding.pattern).toBe("pattern");
  });

  it("80% of recent answers must be right", () => {
    const b = brain(alone([0, 1, 2], 4, 2), day(2));
    expect(b.understanding.level).not.toBe("can_do_alone");
    expect(b.understanding.missing).toContainEqual({
      need: "more_right_alone",
      right: 6,
      of: 12,
      wantRight: 10,
    });
  });
});

describe("level 3: remembers it (a later check, no teaching in between)", () => {
  const level2 = () => alone([0, 1, 2], 4, 4);

  it("2 of 3 right a week later", () => {
    const b = brain([...level2(), ...alone([9], 3, 2)], day(9));
    expect(b.understanding.level).toBe("remembers_it");
    expect(b.understanding.laterCheck).toMatchObject({ right: 2, of: 3, passed: true });
    expect(b.understanding.history.map((h) => h.level)).toEqual([
      "getting_it",
      "can_do_alone",
      "remembers_it",
    ]);
    expect(b.next.step).toBe("keep_strong");
    // "Can use it" needs transfer questions (part 49f): never given now.
    expect(b.understanding.missing).toEqual([{ need: "transfer_questions" }]);
  });

  it("too soon is not a later check", () => {
    const b = brain([...level2(), ...alone([5], 3, 3)], day(5));
    expect(b.understanding.level).toBe("can_do_alone");
    expect(b.next).toMatchObject({ step: "check_later", due: false });
    expect(brain(level2(), day(9)).next).toMatchObject({ step: "check_later", due: true });
  });

  it("a lesson in between restarts the wait", () => {
    const lesson: HistorySession = { kind: "lesson", startedAt: day(5), completedAt: day(5) };
    const b = brain([...level2(), ...alone([9], 3, 3)], day(9), { sessions: [lesson] });
    expect(b.understanding.level).toBe("can_do_alone");
  });

  it("a failed later check: back to 'can do it alone', check again later", () => {
    const b = brain([...level2(), answer(9, true), answer(9, false), answer(9, false)], day(9));
    expect(b.understanding.level).toBe("can_do_alone");
    expect(b.understanding.laterCheck).toMatchObject({ passed: false });
    expect(b.understanding.missing.map((m) => m.need)).toContain("later_check_again");
  });

  it("a level can go down: remembered, then a later check a week on was not right", () => {
    const answers = [
      ...level2(),
      ...alone([9], 3, 3),
      answer(17, true),
      answer(17, false),
      answer(17, false),
    ];
    const b = brain(answers, day(17));
    expect(b.understanding.history.map((h) => h.level)).toContain("remembers_it");
    expect(b.understanding.level).not.toBe("remembers_it");
  });
});

describe("a pattern, and the next step", () => {
  it("under half right alone over 2 days and 2 kinds: look underneath", () => {
    const b = brain(alone([0, 1], 4, 1), day(1));
    expect(b.understanding.pattern).toBe("pattern");
    expect(b.next.step).toBe("look_underneath");
  });

  it("wrong alone and never taught: teach first", () => {
    const b = brain(alone([0], 4, 1), day(0));
    expect(b.next.step).toBe("teach");
  });

  it("a pattern eases with new evidence (recent answers only)", () => {
    const b = brain([...alone([0, 1], 4, 0), ...alone([3, 4, 5], 4, 4)], day(5));
    expect(b.understanding.pattern).not.toBe("pattern");
  });
});
