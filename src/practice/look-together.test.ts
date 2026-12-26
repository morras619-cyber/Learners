/**
 * "Let's look at one together" is teaching (review of 26 December 2026). What the Brain may conclude
 * with and without the record of it, and which skills an example teaches. The Brain is not changed.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { Category } from "@/diagnosis/evidence";
import { familiarFlags, understandSkill, type HistoryAnswer } from "@/learning/brain";
import { skillsTaught } from "./look-together";

const CATS: Category[] = ["conceptual", "procedural", "application"];
/** 10:00 in South Africa on 1 March 2027 plus `d` days. */
const day = (d: number, minute = 0) => new Date(Date.UTC(2027, 2, 1 + d, 8, minute));
let n = 0;
const right = (d: number, count: number, minute = 0): HistoryAnswer[] =>
  Array.from({ length: count }, (_, i) => ({
    at: day(d, minute + i),
    activity: "independent",
    questionKey: `q${++n}`,
    form: `form${n % 3}`,
    category: CATS[n % 3],
    correct: true,
    notSure: false,
    misconception: null,
    couldShow: [],
    multipleChoice: false,
    hintBefore: false,
    exampleBefore: false,
  }));
const read = (answers: HistoryAnswer[], now: Date, opened: Date[]) =>
  understandSkill(
    {
      answers,
      helpTries: [],
      // As openTogether records it: opened, never finished.
      sessions: opened.map((startedAt) => ({ kind: "lesson", startedAt, completedAt: null })),
    },
    familiarFlags(answers, []),
    now,
  );

describe("a lesson looked at together, in the Brain", () => {
  it("restarts the wait for 'Remembers it': 4 right on days 0, 1, 2, a lesson on day 5, 3 right on day 8", () => {
    const answers = [...right(0, 4), ...right(1, 4), ...right(2, 4), ...right(8, 3)];
    expect(read(answers, day(8, 30), []).understanding.level).toBe("remembers_it");
    expect(read(answers, day(8, 30), [day(5)]).understanding.level).toBe("can_do_alone");
  });
  it("right answers later that day are 'after teaching', not the child's own yet", () => {
    const answers = right(0, 4, 10);
    expect(read(answers, day(0, 40), []).evidence.independent.answers).toBe(4);
    const taught = read(answers, day(0, 40), [day(0)]);
    expect(taught.evidence.independent.answers).toBe(0);
    expect(taught.evidence.supported.answers).toBe(4);
  });
  it("is not counted as a lesson read", () => {
    expect(read(right(0, 4), day(1), [day(0)]).activity.lessonsRead).toBe(0);
  });
});

describe("the skills an example teaches", () => {
  it.each([
    ["1/2 + 1/4 = ?", "3/4", ["FR6-ADDSUB", "FR6-EQUIV"]],
    ["2/5 + 1/5 = ?", "3/5", ["FR6-ADDSUB", "FR5-ADDSUB"]],
    ["1\u00a01/5 + 2\u00a02/5 = ?", "3\u00a03/5", ["FR6-ADDSUB", "FR5-ADDSUB", "FR6-MIXED"]],
    ["1/2 + 5/8 = ?", "1\u00a01/8", ["FR6-ADDSUB", "FR6-EQUIV", "FR6-MIXED"]],
    ["3/8 + 5/8 = ?", "1", ["FR6-ADDSUB", "FR5-ADDSUB", "FR6-MIXED"]],
  ])("%s", (prompt, answer, skills) => {
    expect(skillsTaught(prompt, answer)).toEqual(skills);
  });
});
