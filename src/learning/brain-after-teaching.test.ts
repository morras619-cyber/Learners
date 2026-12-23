/**
 * MIF1.2 (founder, 20 December 2026): the Brain relates teaching to later answers ACROSS
 * session boundaries. A first try after teaching of the skill (a lesson, hints practice or a
 * journey sitting earlier that South African day; help earlier in the same session) is
 * immediate recall: it counts towards "Getting it" and towards reading a pattern or mix-up,
 * never towards "Can do it alone" or "Remembers it". Made-up children only. Replaces the
 * MIF1.1 known-gap test. Review findings F1-F12: docs/review/mif12-review-passes.md.
 */
import { describe, expect, it } from "vitest";
import {
  afterTeachingFlags,
  BRAIN_RULES,
  familiarFlags,
  understandSkill,
  type HistoryAnswer,
  type HistoryHelpTry,
  type HistorySession,
} from "./brain";
import { evidenceKinds } from "./evidence-kinds";

const cats = ["conceptual", "procedural", "application"] as const;
/** A South African time on day `d` of November 2026 (day 1 = 1 November). */
const sa = (d: number, hh: number, mm = 0) =>
  new Date(
    `2026-11-${String(d).padStart(2, "0")}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00+02:00`,
  );

let n = 0;
function ans(at: Date, correct = true, more: Partial<HistoryAnswer> = {}): HistoryAnswer {
  n++;
  return {
    at,
    activity: "independent",
    questionKey: `q${n}`,
    form: `f${n % 3}`,
    category: cats[n % 3],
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
/** Four new questions, all right, from `hh:mm` on day `d`. */
const four = (d: number, hh: number, mm = 0, more: Partial<HistoryAnswer> = {}) =>
  [0, 1, 2, 3].map((i) => ans(sa(d, hh, mm + i), true, more));
const lesson = (at: Date, completed = true): HistorySession => ({
  kind: "lesson",
  startedAt: at,
  completedAt: completed ? new Date(at.getTime() + 4 * 60_000) : null,
});
const session = (kind: HistorySession["kind"], at: Date): HistorySession => ({
  kind,
  startedAt: at,
  completedAt: new Date(at.getTime() + 20 * 60_000),
});
const none = { sessions: [] as HistorySession[], helpTries: [] as HistoryHelpTry[] };
const help = (at: Date, sessionId?: string): HistoryHelpTry => ({
  at,
  step: "again",
  questionKey: `again-${at.getTime()}`,
  correct: true,
  gaveUp: false,
  sessionId,
});

function run(
  answers: HistoryAnswer[],
  sessions: HistorySession[] = [],
  helpTries: HistoryHelpTry[] = [],
  now = sa(30, 12),
) {
  const h = { answers, sessions, helpTries };
  return understandSkill(h, familiarFlags(answers, helpTries), now);
}

describe("the gap MIF1.1 found is closed", () => {
  it("a lesson, then a separate practice session minutes later, on three days: Getting it, not Can do it alone", () => {
    const answers = [1, 3, 5].flatMap((d) => four(d, 10, 5));
    const b = run(
      answers,
      [1, 3, 5].map((d) => lesson(sa(d, 10))),
    );
    expect(b.understanding.level).toBe("getting_it");
    expect(b.evidence.independent.answers).toBe(0);
    expect(b.evidence.onlyAfterTeaching).toBe(12);
  });

  it("the same answers with no lesson that day are the child's own work", () => {
    const answers = [1, 3, 5].flatMap((d) => four(d, 10, 5));
    expect(run(answers).understanding.level).toBe("can_do_alone");
  });
});

describe("across session boundaries", () => {
  it("session restart or another device later the same day: still straight after teaching", () => {
    // The lesson opened on one phone at 09:00 and left unfinished; answers on a tablet at 18:00.
    const later = four(2, 18, 0, { sessionId: "tablet-session" });
    expect(afterTeachingFlags(later, { ...none, sessions: [lesson(sa(2, 9), false)] })).toEqual([
      true,
      true,
      true,
      true,
    ]);
  });

  it("an opened, unfinished (interrupted) lesson counts as teaching", () => {
    const b = run(four(2, 10, 10), [lesson(sa(2, 10), false)]);
    expect(b.evidence.independent.answers).toBe(0);
    expect(b.evidence.onlyAfterTeaching).toBe(4);
  });

  it("answers BEFORE a mid-day lesson stay independent; those after it do not", () => {
    const flags = afterTeachingFlags([...four(2, 8), ...four(2, 14)], {
      ...none,
      sessions: [lesson(sa(2, 12))],
    });
    expect(flags).toEqual([false, false, false, false, true, true, true, true]);
  });

  it("hints practice and a teaching journey sitting are teaching for the rest of the day", () => {
    for (const kind of ["guided", "journey"] as const)
      expect(
        afterTeachingFlags(four(2, 15), { ...none, sessions: [session(kind, sa(2, 9))] }),
      ).toEqual([true, true, true, true]);
  });

  it("a check-up, retest or 'show what you learnt' session is NOT teaching", () => {
    for (const kind of ["checkup", "retest", "independent"] as const)
      expect(
        afterTeachingFlags(four(2, 15), { ...none, sessions: [session(kind, sa(2, 9))] }),
      ).toEqual([false, false, false, false]);
  });

  it("help after a wrong answer is teaching for the rest of THAT session only (review F1)", () => {
    const wrong = ans(sa(2, 10), false, { sessionId: "s1" });
    const sameSession = ans(sa(2, 10, 3), true, { sessionId: "s1" });
    const nextSession = ans(sa(2, 16), true, { sessionId: "s2" });
    expect(
      afterTeachingFlags([wrong, sameSession, nextSession], {
        ...none,
        helpTries: [help(sa(2, 10, 1), "s1")],
      }),
    ).toEqual([false, true, false]);
  });

  it("help with no session ids falls back to the rest of the day", () => {
    expect(
      afterTeachingFlags([ans(sa(2, 16)), ans(sa(3, 9))], {
        ...none,
        helpTries: [help(sa(2, 10))],
      }),
    ).toEqual([true, false]);
  });

  it("a worked example or hint is NOT teaching for later questions (open question, review F4)", () => {
    const withExample = ans(sa(2, 10), true, { exampleBefore: true, hintBefore: true });
    const next = ans(sa(2, 10, 2));
    const b = run([withExample, next]);
    expect(b.evidence.independent.answers).toBe(1);
  });
});

describe("patterns and mix-ups still read answers given straight after teaching", () => {
  // Pass 1 (F1) read this as "not a pattern"; pass 3 (F3, founder point 4) changed it: the
  // child's OWN first try was wrong on six different days, and right answers straight after
  // help cannot outweigh that. Open question for the founder (docs/review/mif12-review-passes.md).
  it("F1 revised: wrong on her own first try on six days, right only after help: her own answers show a pattern", () => {
    const answers: HistoryAnswer[] = [];
    const tries: HistoryHelpTry[] = [];
    for (let d = 1; d <= 6; d++) {
      const s = `day${d}`;
      answers.push(ans(sa(d, 10), false, { sessionId: s }));
      tries.push(help(sa(d, 10, 1), s));
      for (let i = 0; i < 10; i++) answers.push(ans(sa(d, 10, 2 + i), true, { sessionId: s }));
    }
    const b = run(answers, [], tries);
    expect(b.evidence.independent.answers).toBe(6);
    expect(b.understanding.pattern).toBe("pattern");
    // The right answers came straight after help, so they cannot show "Can do it alone".
    expect(b.understanding.level).not.toBe("can_do_alone");
    expect(b.evidence.onlyAfterTeaching).toBe(60);
  });

  it("F5: the same mix-up straight after a lesson on three days is still a likely mix-up", () => {
    const answers = [1, 3, 5].flatMap((d) =>
      [0, 1, 2].map((i) =>
        ans(sa(d, 10, i), false, {
          misconception: "ADD_TOPS_AND_BOTTOMS",
          form: `f${i}`,
          category: cats[i],
        }),
      ),
    );
    const b = run(
      answers,
      [1, 3, 5].map((d) => lesson(sa(d, 9))),
    );
    expect(b.evidence.independent.answers).toBe(0);
    expect(b.evidence.mixUps[0]).toMatchObject({ code: "ADD_TOPS_AND_BOTTOMS", status: "likely" });
    expect(b.understanding.pattern).toBe("pattern");
  });
});

describe("repeated questions, new questions, other skills", () => {
  it("the same question again the next day is familiar, never independent", () => {
    const b = run([
      ans(sa(2, 10), true, { questionKey: "same" }),
      ans(sa(3, 10), true, { questionKey: "same" }),
    ]);
    expect(b.evidence.independent.answers).toBe(1);
    expect(b.evidence.supported.because.familiar).toBe(1);
  });

  it("a repeated question straight after teaching is familiar AND after teaching, not recall alone", () => {
    const b = run(
      [ans(sa(2, 8), true, { questionKey: "same" }), ans(sa(2, 11), true, { questionKey: "same" })],
      [lesson(sa(2, 10))],
    );
    expect(b.evidence.supported.because).toMatchObject({ familiar: 1, after_teaching: 1 });
    expect(b.evidence.onlyAfterTeaching).toBe(0);
  });

  it("new questions on the same idea the next day count as the child's own work", () => {
    const b = run([...four(2, 10, 5), ...four(3, 10)], [lesson(sa(2, 10))]);
    expect(b.evidence.independent.answers).toBe(4);
    expect(b.evidence.onlyAfterTeaching).toBe(4);
  });
  // Teaching ANOTHER skill: each skill's history holds only its own sessions. The live loader
  // is tested in src/learning/fractions-brain-after-teaching.db.test.ts.
});

describe("irregular returns, the planned order and retention", () => {
  it("back after nine days: the 6-day later check is unchanged", () => {
    expect(BRAIN_RULES.remembers.afterDays).toBe(6);
    const answers = [
      ...four(1, 10),
      ...four(2, 10),
      ...four(3, 10),
      ...four(4, 10),
      ...four(13, 10),
    ];
    expect(run(answers, [lesson(sa(1, 8))]).understanding.level).toBe("remembers_it");
  });

  it("gaps of 1, 5 and 20 days with a mid-morning lesson on each day: only work before it counts", () => {
    const days = [1, 2, 7, 27];
    const answers = days.flatMap((d) => [...four(d, 8), ...four(d, 12)]);
    const b = run(
      answers,
      days.map((d) => lesson(sa(d, 10))),
    );
    expect(b.evidence.independent.answers).toBe(16);
    expect(b.evidence.onlyAfterTeaching).toBe(16);
    expect(b.understanding.level).not.toBe("not_enough_evidence");
  });

  it("F7: lesson, hints practice and practice on day 1, practice on later days, can reach Can do it alone", () => {
    const answers = [...four(1, 11), ...four(2, 10), ...four(3, 10), ...four(4, 10)];
    const b = run(answers, [lesson(sa(1, 9)), session("guided", sa(1, 9, 30))]);
    expect(b.evidence.onlyAfterTeaching).toBe(4);
    expect(b.understanding.level).toBe("can_do_alone");
  });

  it("teaching on the day of the later check resets it (unchanged rule)", () => {
    const answers = [...four(1, 10), ...four(2, 10), ...four(3, 10), ...four(12, 10)];
    const b = run(answers, [lesson(sa(12, 9))]);
    expect(b.understanding.level).toBe("can_do_alone");
    expect(b.understanding.laterCheck).toBeNull();
  });

  it("F10 / founder point 1: the window is the rest of the South African day OR 6 hours, a Wraggies policy", () => {
    expect(BRAIN_RULES.afterTeaching).toEqual({ sameDay: true, withinHours: 6 });
    const after = (t: Date, a: Date) =>
      afterTeachingFlags([ans(a)], { ...none, sessions: [lesson(t)] })[0];
    // Across midnight, minutes later: still straight after teaching.
    expect(after(sa(2, 23, 50), sa(3, 0, 5))).toBe(true);
    expect(after(sa(2, 22, 0), sa(3, 3, 59))).toBe(true);
    // After a night's sleep (more than 6 hours) on a new day: the child's own work.
    expect(after(sa(2, 21, 30), sa(3, 6, 30))).toBe(false);
    expect(after(sa(2, 23, 50), sa(3, 6, 0))).toBe(false); // 6 hours after it ended (23:54)
    // Early morning lesson, late evening answer, same day: still after teaching.
    expect(after(sa(3, 0, 5), sa(3, 23, 50))).toBe(true);
  });

  it("review 2, finding 1: help on day 1 does not cover a session resumed on day 5", () => {
    const wrong = ans(sa(1, 10), false, { sessionId: "S" });
    const resumed = ans(sa(5, 10), true, { sessionId: "S" });
    expect(
      afterTeachingFlags([wrong, resumed], { ...none, helpTries: [help(sa(1, 10, 1), "S")] }),
    ).toEqual([false, false]);
  });

  it("review 2, finding 2: hints practice resumed on a later day teaches that day too", () => {
    const guidedSession: HistorySession = {
      kind: "guided",
      startedAt: sa(1, 9),
      completedAt: sa(3, 10),
    };
    const guidedAnswer = ans(sa(3, 9, 55), true, { activity: "guided" });
    const later = ans(sa(3, 10, 30));
    expect(
      afterTeachingFlags([guidedAnswer, later], { ...none, sessions: [guidedSession] }),
    ).toEqual([true, true]);
    // Unfinished, resumed: its own guided answers mark the day.
    const open: HistorySession = { kind: "guided", startedAt: sa(1, 9), completedAt: null };
    expect(afterTeachingFlags([guidedAnswer, later], { ...none, sessions: [open] })[1]).toBe(true);
  });
});

describe("founder point 4: supported success never resolves a mix-up", () => {
  const mixUp = (d: number, i: number) =>
    ans(sa(d, 10, i), false, {
      misconception: "ADD_TOPS_AND_BOTTOMS",
      form: `m${i}`,
      category: cats[i % 3],
    });
  const rightCouldShow = (d: number, hh: number, i: number) =>
    ans(sa(d, hh, i), true, { couldShow: ["ADD_TOPS_AND_BOTTOMS"] });

  it("three right answers straight after a lesson leave the mix-up likely", () => {
    const answers = [mixUp(1, 0), mixUp(2, 1), ...[0, 1, 2].map((i) => rightCouldShow(4, 11, i))];
    const b = run(answers, [lesson(sa(4, 10))]);
    expect(b.evidence.mixUps[0]).toMatchObject({ code: "ADD_TOPS_AND_BOTTOMS", status: "likely" });
  });

  it("the same three right answers on the child's own grow it out (unchanged rule)", () => {
    const answers = [mixUp(1, 0), mixUp(2, 1), ...[0, 1, 2].map((i) => rightCouldShow(4, 11, i))];
    expect(run(answers).evidence.mixUps[0]).toMatchObject({ status: "grown_out_of" });
  });
});

describe("the five kinds of evidence are told apart (review F8)", () => {
  it("guided, immediate recall, independent, retention and transfer", () => {
    const guided = [0, 1].map((i) => ans(sa(1, 9, 5 + i), true, { activity: "guided" }));
    const answers = [
      ...guided,
      ...four(1, 10, 5),
      ...four(2, 10),
      ...four(3, 10),
      ...four(4, 10),
      ...four(13, 10),
    ];
    const k = evidenceKinds(run(answers, [session("guided", sa(1, 9)), lesson(sa(1, 10))]));
    expect(k.guided).toBe(2);
    // Hints-practice answers are guided, never counted again as immediate recall.
    expect(k.immediateRecall).toBe(4);
    expect(k.independent).toBe(16);
    expect(k.retention).toMatchObject({ checked: true, current: true, passed: true });
    expect(k.transfer).toBe("not_measured_yet");
  });

  it("no later check yet", () => {
    expect(evidenceKinds(run(four(2, 10))).retention).toEqual({ checked: false });
  });
});

describe("MIF1.2 review pass 3", () => {
  it("F1: a second opening late at night covers practice just after midnight", () => {
    const morning = lesson(sa(1, 7), false);
    const lateNight = lesson(sa(1, 23, 50), false);
    expect(
      afterTeachingFlags([ans(sa(2, 0, 10))], { ...none, sessions: [morning, lateNight] }),
    ).toEqual([true]);
    // Without the late-night record (the earlier bug), 00:10 would read as the child's own work.
    expect(afterTeachingFlags([ans(sa(2, 0, 10))], { ...none, sessions: [morning] })).toEqual([
      false,
    ]);
  });

  it("F4: locked on purpose - a lesson at 06:30 still covers practice at 22:00 that day (a Wraggies policy)", () => {
    expect(
      afterTeachingFlags([ans(sa(3, 22))], { ...none, sessions: [lesson(sa(3, 6, 30))] }),
    ).toEqual([true]);
    expect(
      afterTeachingFlags([ans(sa(4, 0, 1))], { ...none, sessions: [lesson(sa(3, 18), false)] }),
    ).toEqual([false]);
  });

  it("F3 / founder point 4: right answers straight after teaching never clear a pattern the child's own answers show", () => {
    // 4 of 6 wrong on the child's own, over 2 days and 2 kinds: a pattern.
    const own = [
      ans(sa(1, 10), false),
      ans(sa(1, 10, 1), false),
      ans(sa(1, 10, 2), true),
      ans(sa(2, 10), false),
      ans(sa(2, 10, 1), false),
      ans(sa(2, 10, 2), true),
    ];
    expect(run(own, [], [], sa(2, 12)).understanding.pattern).toBe("pattern");
    // A lesson, then four new questions right at once: still a pattern.
    const b = run([...own, ...four(3, 10)], [lesson(sa(3, 9))], [], sa(3, 12));
    expect(b.evidence.onlyAfterTeaching).toBe(4);
    expect(b.understanding.pattern).toBe("pattern");
    // The child's own right answers on a later day do ease it.
    const later = run(
      [...own, ...four(3, 10), ...four(5, 10), ...four(6, 10)],
      [lesson(sa(3, 9))],
      [],
      sa(6, 12),
    );
    expect(later.understanding.pattern).not.toBe("pattern");
  });
});
