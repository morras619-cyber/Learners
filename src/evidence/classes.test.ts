/** Gap 7 (FD-0098): what one answer can show. Every case is worked out from facts, never stored. */
import { describe, expect, it } from "vitest";
import {
  afterABreak,
  classifyEvidence,
  EVIDENCE_CLASSES,
  isOwn,
  type AnswerFact,
  type Teaching,
} from "./classes";

/** 1 March 2027, South African time. */
const at = (day: number, hour = 12, minute = 0) =>
  new Date(Date.UTC(2027, 2, day, hour - 2, minute));
let n = 0;
const answer = (when: Date, more: Partial<AnswerFact> = {}): AnswerFact => ({
  id: `a${++n}`,
  at: when,
  session: "round",
  index: 1,
  objectiveId: "add",
  skillId: null,
  correct: true,
  base: "own",
  ...more,
});
const lesson = (when: Date, more: Partial<Teaching> = {}): Teaching => ({
  from: when,
  to: when,
  session: "round",
  index: 0,
  objectiveIds: ["add"],
  skillId: null,
  ...more,
});
const one = (a: AnswerFact, teaching: Teaching[] = [], others: AnswerFact[] = []) =>
  classifyEvidence([...others, a], teaching).get(a.id);

describe("right after teaching", () => {
  it("a lesson, then right in the same round", () => {
    expect(one(answer(at(1, 12, 5)), [lesson(at(1))])).toBe("after_teaching");
  });
  it("a lesson on another kind of question changes nothing", () => {
    expect(one(answer(at(1, 12, 5)), [lesson(at(1), { objectiveIds: ["shapes"] })])).toBe("own");
  });
  it("a question before the lesson in the round stays the child's own", () => {
    expect(one(answer(at(1, 11, 55), { index: 0 }), [lesson(at(1), { index: 1 })])).toBe("own");
  });
  it("on another phone, the same day: still right after", () => {
    expect(one(answer(at(1, 18), { session: "phone" }), [lesson(at(1, 8))])).toBe("after_teaching");
  });
  it("after midnight but within the Brain's hours: still right after; the next day: not", () => {
    const late = [lesson(at(1, 22))];
    expect(one(answer(at(2, 1), { session: "x" }), late)).toBe("after_teaching");
    expect(one(answer(at(2, 9), { session: "x" }), late)).toBe("own");
  });
  it("help with one question covers its own round only", () => {
    const help = [lesson(at(1), { help: true })];
    expect(one(answer(at(1, 12, 5)), help)).toBe("after_teaching");
    expect(one(answer(at(1, 15), { session: "later" }), help)).toBe("own");
  });
  it("a round taken up again days later is the child's own work again", () => {
    expect(one(answer(at(4)), [lesson(at(1), { help: true })])).toBe("own");
  });
  it("a wrong answer is classed too, so it is never lost", () => {
    expect(one(answer(at(1, 12, 5), { correct: false }), [lesson(at(1))])).toBe("after_teaching");
  });
});

describe("what the records cannot tell", () => {
  it("is not known, never on their own", () => {
    expect(one(answer(at(1), { base: "not_known" }))).toBe("not_known");
    expect(isOwn("not_known")).toBe(false);
  });
  it("a known fact still counts on an old record", () => {
    expect(one(answer(at(1, 13), { base: "not_known" }), [lesson(at(1))])).toBe("after_teaching");
    expect(one(answer(at(1), { base: "supported" }), [lesson(at(1, 8))])).toBe("supported");
  });
  it("a lesson opened in another round at an unknown moment", () => {
    const open = [lesson(at(1), { to: null, session: "tablet" })];
    expect(one(answer(at(1, 13)), open)).toBe("not_known");
    expect(one(answer(at(3)), open)).toBe("own");
  });
});

describe("after a break", () => {
  const first = () => answer(at(1), { session: "first" });
  it("shown alone, then nothing on it for the Brain's six days, then right", () => {
    expect(one(answer(at(7), { session: "s" }), [], [first()])).toBe("after_break");
    expect(one(answer(at(6), { session: "s" }), [], [first()])).toBe("own");
  });
  it("practice of it in between: not a break; practice of something else: still one", () => {
    const between = answer(at(5), { session: "mid" });
    expect(one(answer(at(8), { session: "s" }), [], [first(), between])).toBe("own");
    const other = answer(at(5), { session: "mid", objectiveId: "shapes" });
    expect(one(answer(at(8), { session: "s" }), [], [first(), other])).toBe("after_break");
  });
  it("practice with help or a lesson in between also ends the break", () => {
    const helped = answer(at(5), { session: "mid", base: "supported" });
    expect(one(answer(at(8), { session: "s" }), [], [first(), helped])).toBe("own");
    expect(one(answer(at(8), { session: "s" }), [lesson(at(5), { session: "l" })], [first()])).toBe(
      "own",
    );
  });
  it("never shown alone before: there is nothing to remember", () => {
    const wrong = { ...first(), correct: false };
    expect(one(answer(at(8), { session: "s" }), [], [wrong])).toBe("own");
  });
  it("every question of the later sitting counts as after the break", () => {
    const a = answer(at(8), { session: "s", index: 0 });
    const b = answer(at(8, 12, 2), { session: "s", index: 1 });
    const got = classifyEvidence([first(), a, b], []);
    expect([got.get(a.id), got.get(b.id)]).toEqual(["after_break", "after_break"]);
  });
  it("'still remembers it' of a check: only without work shortly before it (#106)", () => {
    expect(afterABreak("2027-03-10", ["2027-03-04"])).toBe(true);
    expect(afterABreak("2027-03-10", ["2027-03-05"])).toBe(false);
    expect(afterABreak("2027-03-10", ["2027-03-10", "2027-03-12"])).toBe(true);
  });
});

it("never says a new kind of task or a school result: nothing stored shows one", () => {
  const all = [answer(at(1)), answer(at(9)), answer(at(9), { base: "supported" })];
  const got = [...classifyEvidence(all, [lesson(at(9))]).values()];
  expect(got).not.toContain("transfer");
  expect(got).not.toContain("school");
  expect(EVIDENCE_CLASSES).toContain("transfer");
});

it("does not depend on the order the rows arrive in", () => {
  const xs = [1, 5, 9, 16, 30].map((d) => answer(at(d), { session: `s${d}` }));
  const a = classifyEvidence(xs, []);
  const b = classifyEvidence([...xs].reverse(), []);
  expect(xs.map((x) => b.get(x.id))).toEqual(xs.map((x) => a.get(x.id)));
});
