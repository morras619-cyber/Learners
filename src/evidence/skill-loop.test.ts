import { describe, expect, it } from "vitest";
import { asNothingExplained } from "./nothing-explained";
import { skillPlaces, type LoopAnswer, type LoopRound } from "./skill-loop";

const DAY = 86_400_000;
const on = (n: number, minutes = 0) =>
  new Date(Date.parse("2027-03-01T08:00:00Z") + (n - 1) * DAY + minutes * 60_000);

/**
 * A made-up child's work: rounds of one kind ("add") on one part ("o1") of one topic ("t"). `marked`:
 * the checks carry the server's mark that nothing was explained before their last answer.
 */
function work(marked = true) {
  const answers: LoopAnswer[] = [];
  const rounds: LoopRound[] = [];
  const asked = (session: string, at: Date, marks: string, change: Partial<LoopAnswer> = {}) => {
    let missed = false;
    [...marks].forEach((mark, index) => {
      const correct = mark === "1";
      answers.push({
        session,
        index,
        topicId: "t",
        at: new Date(+at + index * 20_000),
        objectiveId: "o1",
        correct,
        how: missed ? "after_teaching" : "own",
        unaided: true,
        seenBefore: false,
        about: "add",
        doubted: false,
        ...change,
      } as LoopAnswer);
      missed ||= !correct;
    });
  };
  const base = { topicId: "t", kind: "add", finished: true };
  const places = (n: number, minutes: number) => {
    const checks = rounds.flatMap((r) => (marked && r.step !== "help" ? [r.id] : []));
    const read = asNothingExplained(answers, new Set(checks));
    return skillPlaces({ answers: read, rounds, now: on(n, minutes) });
  };
  return {
    answers,
    rounds,
    asked,
    help: (n: number, wentWell = true, offered = true, way = "lesson") => {
      const r = { ...base, id: `help${n}`, at: on(n), step: "help" as const, level: 1 as const };
      rounds.push({ ...r, opened: true, way, wentWell, offered });
      asked(r.id, on(n), "11111", { how: "after_teaching" });
    },
    check: (
      n: number,
      step: "alone" | "later",
      marks: string,
      change: Partial<LoopAnswer> = {},
      finished = true,
    ) => {
      rounds.push({ ...base, id: `${step}${n}`, at: on(n), step, finished });
      asked(`${step}${n}`, on(n), marks, change);
    },
    state: (n: number, minutes = 60) => places(n, minutes)[0]?.state,
    place: (n: number, minutes = 60) => places(n, minutes)[0],
  };
}

describe("the shared skill step: where one taught kind stands", () => {
  it("nothing taught, nothing to ask", () => {
    const w = work();
    w.asked("r1", on(1), "00000");
    expect(skillPlaces({ answers: w.answers, rounds: [], now: on(2) })).toEqual([]);
  });

  it("alone only on another day, and only after help that went well", () => {
    const w = work();
    w.help(1);
    expect(w.state(1, 600)).toBe("taught");
    expect(w.state(2)).toBe("alone_due");
    const not = work();
    not.help(1, false);
    expect(not.state(2)).toBe("taught");
  });

  it("the level of the lesson goes with it, until another lesson", () => {
    const w = work();
    w.help(1);
    Object.assign(w.rounds[0], { level: 3 });
    expect(w.place(2)).toMatchObject({ state: "alone_due", level: 3 });
    w.check(2, "alone", "10101");
    expect(w.place(3)).toMatchObject({ more: true, level: 3 });
    w.check(3, "alone", "11111");
    expect(w.place(12)).toMatchObject({ state: "later_due", level: 3 });
    w.help(13);
    expect(w.place(14)).toMatchObject({ state: "alone_due", level: 1 });
  });

  it("just after midnight is not another day yet", () => {
    const w = work();
    w.help(1);
    // 23:50 and 00:10 in South Africa.
    w.rounds[0].at = new Date("2027-03-01T21:50:00Z");
    w.answers.forEach((a) => (a.at = new Date("2027-03-01T21:50:00Z")));
    const at = (now: string) =>
      skillPlaces({ answers: w.answers, rounds: w.rounds, now: new Date(now) })[0].state;
    expect(at("2027-03-01T22:10:00Z")).toBe("taught");
    expect(at("2027-03-02T05:00:00Z")).toBe("alone_due");
  });

  it("4 or 5 of 5: seen alone. 3: once more, once. Fewer: taught again", () => {
    for (const marks of ["11111", "01111", "11011"]) {
      const w = work();
      w.help(1);
      w.check(2, "alone", marks);
      expect(w.state(2)).toBe("alone_seen");
    }
    const w = work();
    w.help(1);
    w.check(2, "alone", "10101");
    expect(w.state(2)).toBe("taught");
    expect(w.place(3)).toMatchObject({ state: "alone_due", more: true });
    w.check(3, "alone", "10101");
    expect(w.place(4)).toMatchObject({ state: "taught", otherWay: true });
    const low = work();
    low.help(1);
    low.check(2, "alone", "10100");
    expect(low.place(3)).toMatchObject({ state: "taught", otherWay: true });
  });

  it("help, a question met before, a corrected and a doubted one never count", () => {
    for (const change of [
      { unaided: false },
      { seenBefore: true },
      { correct: null },
      { doubted: true },
      // One of two answers can be a guess.
      { ofTwo: true },
      { how: "after_teaching" },
      { about: "take-away" },
    ] as Partial<LoopAnswer>[]) {
      const w = work();
      w.help(1);
      w.check(2, "alone", "11111", change);
      expect(w.state(3)).toBe("not_known");
    }
  });

  it("where the answers were explained in between, what follows a mistake does not count", () => {
    const w = work(false);
    w.help(1);
    w.check(2, "alone", "01111");
    expect(w.state(3)).toBe("not_known");
    // The mark takes back only that: a lesson just before the check is still a lesson.
    const taught = work();
    taught.help(1);
    taught.check(2, "alone", "01111");
    taught.answers.forEach((a) => a.session === "alone2" && (a.how = "after_teaching"));
    expect(taught.state(3)).toBe("not_known");
    // And an example opened in the check itself stays help, for what comes after it too.
    const helped = work();
    helped.help(1);
    helped.check(2, "alone", "01111");
    helped.answers.find((a) => a.session === "alone2" && a.index === 0)!.unaided = false;
    expect(helped.state(3)).toBe("not_known");
  });

  it("a lesson, or the same parts somewhere else, before the last answer: nobody can tell", () => {
    const during = new Date(+on(2) + 30_000);
    const plain = () => {
      const w = work();
      w.help(1);
      w.check(2, "alone", "01111");
      return w;
    };
    expect(plain().state(2)).toBe("alone_seen");
    const lesson = plain();
    lesson.rounds.splice(1, 0, { ...(lesson.rounds[0] as LoopRound), id: "show", at: during });
    expect(lesson.state(2)).not.toBe("alone_seen");
    // A lesson about another kind on the topic too; the child chose it.
    const other = plain();
    const chosen = { ...other.rounds[0], id: "show", at: during, kind: "times", offered: false };
    other.rounds.push(chosen as LoopRound);
    expect(other.state(2)).toBe("not_known");
    const elsewhere = plain();
    elsewhere.asked("r2", during, "1");
    expect(elsewhere.state(2)).toBe("not_known");
    // Help on a question of another round, first answered before the check began, is teaching too.
    const helped = plain();
    helped.asked("r0", on(1, -60), "0", { helped: [during] });
    expect(helped.state(2)).toBe("not_known");
    const earlier = plain();
    earlier.asked("r0", on(1, -60), "0", { helped: [on(1, -59)] });
    expect(earlier.state(2)).toBe("alone_seen");
    // Afterwards, or on another part, it changes nothing.
    const after = plain();
    after.asked("r2", on(2, 30), "1");
    expect(after.state(2)).toBe("alone_seen");
    const part = plain();
    part.asked("r2", during, "1", { objectiveId: "o2" });
    expect(part.state(2)).toBe("alone_seen");
  });

  it("any lesson of the same kind in the topic starts the break again, whatever its setting", () => {
    const seen = () => {
      const w = work();
      w.help(1);
      w.check(2, "alone", "11111");
      w.rounds.forEach((r) => (r.kind = "add#in a row"));
      w.answers.forEach((a) => (a.about = "add#in a row"));
      return w;
    };
    expect(seen().state(10)).toBe("later_due");
    // A lesson of day 9 on a setting that may not be asked alone: it has no skill, only its kind.
    const mixed = (change: object) => {
      const w = seen();
      const r = { ...w.rounds[0], id: "mixed", at: on(9), kind: null, about: "add", ...change };
      w.rounds.push(r as LoopRound);
      return w.state(10);
    };
    expect(mixed({})).toBe("alone_seen");
    expect(mixed({ opened: false })).toBe("later_due");
    expect(mixed({ about: "take-away" })).toBe("later_due");
    expect(mixed({ topicId: "t2" })).toBe("later_due");
    // Or "Show me how" with one question of an ordinary round, on another part of the topic.
    const shown = seen();
    shown.asked("r9", on(9), "1", {
      objectiveId: "o2",
      about: null,
      lesson: { kind: "add", at: [on(9)] },
    });
    expect(shown.state(10)).toBe("alone_seen");
    // An older question of that kind, explained after a mistake on day 9.
    const later = seen();
    const lesson = { kind: "add", at: [on(9)] };
    later.asked("r0", on(1, -60), "0", { objectiveId: "o2", about: null, lesson });
    expect(later.state(10)).toBe("alone_seen");
    // It never starts a check by itself.
    const only = work();
    only.help(1);
    Object.assign(only.rounds[0], { kind: null, about: "add" });
    expect(only.state(5)).toBeUndefined();
    // And the first questions wait for a day without it too.
    const first = work();
    first.help(1);
    first.rounds.push({
      ...first.rounds[0],
      id: "mixed",
      at: on(2),
      kind: null,
      about: "add",
    } as LoopRound);
    expect(first.state(2)).toBe("taught");
    expect(first.state(3)).toBe("alone_due");
  });

  it("remembers every way whose check asked for another one, until the long pause", () => {
    const w = work();
    w.help(1);
    w.check(2, "alone", "10000");
    expect(w.place(3).tried).toEqual(["lesson"]);
    w.help(3, true, true, "second_way");
    w.check(4, "alone", "11111");
    w.check(10, "later", "000");
    expect(w.place(11).tried).toEqual(["lesson", "second_way"]);
    // Fourteen days after the last lesson it starts afresh.
    w.help(17, true, true, "lesson");
    w.check(18, "alone", "00000");
    expect(w.place(19).tried).toEqual(["lesson"]);
  });

  it("later: from the sixth day, and only without work on that part in between", () => {
    const w = work();
    w.help(1);
    w.check(2, "alone", "11111");
    expect(w.state(7)).toBe("alone_seen");
    expect(w.state(8)).toBe("later_due");
    w.asked("between", on(5), "11");
    expect(w.state(8)).toBe("alone_seen");
    expect([9, 10, 11, 12, 13].map((n) => w.state(n)).at(-1)).toBe("later_due");
    // Other parts of the topic do not spoil it.
    const o = work();
    o.help(1);
    o.check(2, "alone", "11111");
    o.asked("elsewhere", on(5), "11", { objectiveId: "o2" });
    expect(o.state(8)).toBe("later_due");
  });

  it("2 or 3 of 3: seen later. Fewer: another way may help, and no more than that", () => {
    for (const [marks, state] of [
      ["111", "later_seen"],
      ["011", "later_seen"],
      ["010", "later_not_seen"],
      ["000", "later_not_seen"],
    ]) {
      const w = work();
      w.help(1);
      w.check(2, "alone", "11111");
      w.check(8, "later", marks);
      expect(w.state(9)).toBe(state);
      expect(w.place(9).otherWay).toBe(state === "later_not_seen" ? true : undefined);
    }
  });

  it("a later check after work in between says nothing, and the wait starts again", () => {
    const w = work();
    w.help(1);
    w.check(2, "alone", "11111");
    w.asked("between", on(7), "1");
    w.check(8, "later", "111");
    expect(w.state(9)).toBe("alone_seen");
  });

  it("goes on with a check of today; one that was left on another day is asked anew", () => {
    const w = work();
    w.help(1);
    w.check(2, "alone", "11", {}, false);
    expect(w.place(2)).toMatchObject({ state: "alone_due", open: "alone2" });
    expect(w.place(3)).toMatchObject({ state: "alone_due", left: true });
    expect(w.place(3).open).toBeUndefined();
  });

  it("a lesson the child chose takes nothing back; help the planner gave starts again", () => {
    const w = work();
    w.help(1);
    w.check(2, "alone", "11111");
    w.help(4, true, false);
    expect(w.state(5)).toBe("alone_seen");
    // The lesson is work too: the break starts there.
    expect(w.state(8)).toBe("alone_seen");
    w.help(9);
    expect(w.state(10)).toBe("alone_due");
  });
});
