/**
 * Improvement after teaching (founder, 10 December 2026), with made-up children: improvement,
 * independent understanding and retention are separate conclusions, and one right answer after
 * help never erases a mix-up.
 */
import { describe, expect, it } from "vitest";
import type { HistoryAnswer, HistorySession, SkillHistory } from "../brain";
import { checkImprovement, learningOutcomes } from "./outcomes";

const CODE = "ADDS_TOPS_AND_BOTTOMS";
const at = (day: number, h = 9) => new Date(Date.UTC(2027, 2, 1 + day, h));
let n = 0;
function ans(day: number, over: Partial<HistoryAnswer> = {}): HistoryAnswer {
  n++;
  return {
    at: at(day, 8 + (n % 8)),
    activity: "independent",
    questionKey: `q${n}`,
    form: n % 2 ? "add-sub" : "add-story",
    category: "procedural",
    correct: true,
    notSure: false,
    misconception: null,
    couldShow: [CODE],
    multipleChoice: false,
    hintBefore: false,
    exampleBefore: false,
    ...over,
  };
}
const wrong = (day: number, over: Partial<HistoryAnswer> = {}) =>
  ans(day, { correct: false, misconception: CODE, ...over });
const lesson = (day: number): HistorySession => ({
  kind: "lesson",
  startedAt: at(day, 7),
  completedAt: at(day, 7),
});
const hist = (answers: HistoryAnswer[], sessions: HistorySession[] = []): SkillHistory => ({
  answers,
  helpTries: [],
  sessions,
});
const flags = (h: SkillHistory) => h.answers.map(() => false);
const check = (h: SkillHistory, nowDay: number) =>
  checkImprovement(h, flags(h), CODE, at(0, 0), at(nowDay, 23));

describe("improvement after teaching", () => {
  it("waits for teaching before checking anything", () => {
    const h = hist([wrong(0), wrong(0), wrong(1)]);
    const c = check(h, 1);
    expect(c.mixUp).toBe("not taught yet");
    expect(c.improvement.status).toBe("not checked yet");
  });

  it("does not let one right answer after help erase the mix-up", () => {
    const h = hist(
      [wrong(0), wrong(0), ans(1, { activity: "guided", hintBefore: true }), ans(2)],
      [lesson(1)],
    );
    const c = check(h, 2);
    // The answer with a hint does not count; one answer alone is not enough.
    expect(c.improvement.status).toBe("not enough evidence yet");
    expect(c.independent.status).toBe("not enough evidence yet");
    expect(c.mixUp).toBe("not seen since teaching");
  });

  it("can show improvement without independent understanding", () => {
    // After teaching: no more mix-up answers, but one answer still wrong for another reason.
    const h = hist(
      [wrong(0), wrong(0), ans(2), ans(2), ans(3, { correct: false }), ans(3)],
      [lesson(1)],
    );
    const c = check(h, 3);
    expect(c.improvement.status).toBe("shown");
    expect(c.independent.status).toBe("not shown");
    expect(c.retention.status).toBe("not checked yet");
  });

  it("shows independent understanding only from several right answers, on 2 days, 2 kinds", () => {
    const h = hist([wrong(0), wrong(0), ans(2), ans(2), ans(3), ans(3)], [lesson(1)]);
    const c = check(h, 3);
    expect(c.improvement.status).toBe("shown");
    expect(c.independent.status).toBe("shown");
    expect(c.retention.status).toBe("not checked yet");
    expect(c.retention.why).toContain("later check is due");
  });

  it("checks retention separately, on a later check with no teaching in between", () => {
    const before = () => [wrong(0), wrong(0), ans(2), ans(2), ans(3), ans(3)];
    const kept = hist([...before(), ans(9), ans(9), ans(9, { correct: false })], [lesson(1)]);
    expect(check(kept, 9).retention.status).toBe("shown");
    const lost = hist([...before(), wrong(9), ans(9), wrong(9)], [lesson(1)]);
    const c = check(lost, 9);
    expect(c.retention.status).toBe("not shown");
    expect(c.mixUp).toBe("came back");
  });

  it("keeps an append-only history of each change", () => {
    const h = hist([wrong(0), wrong(0), ans(2), ans(2), ans(3), ans(3), wrong(5)], [lesson(1)]);
    const c = check(h, 5);
    expect(c.history.map((e) => `${e.day.slice(8)} ${e.what}: ${e.status}`)).toEqual([
      "04 improvement: shown",
      "04 independent understanding: shown",
      "06 improvement: not shown",
      "06 independent understanding: not shown",
    ]);
    expect(c.mixUp).toBe("came back");
  });

  it("never counts an answer to a question seen before", () => {
    const h = hist([wrong(0), wrong(0), ans(2), ans(2), ans(3), ans(3)], [lesson(1)]);
    const familiar = h.answers.map((_, i) => i >= 2);
    const c = checkImprovement(h, familiar, CODE, at(0, 0), at(3, 23));
    expect(c.improvement.status).toBe("not enough evidence yet");
  });
});

describe("the four learning outcomes are separate", () => {
  it("can show independent ability without understanding or application", () => {
    const h = hist(
      [
        ans(1),
        ans(2),
        ans(2),
        ans(1, { category: "conceptual", correct: false }),
        ans(2, { category: "conceptual" }),
        ans(3, { category: "conceptual" }),
      ],
      [lesson(0)],
    );
    const o = learningOutcomes(h, flags(h), at(3, 23));
    expect(o["independent ability"].status).toBe("shown");
    expect(o.understanding.status).toBe("not shown");
    expect(o.application.status).toBe("not checked yet");
    expect(o.retention.status).toBe("not checked yet");
  });
});
