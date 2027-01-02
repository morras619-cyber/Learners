import { describe, it, expect } from "vitest";
import {
  library,
  findLesson,
  supportPriorities,
  markLessonTask,
  type Observation,
} from "./master-teaching-library";
import { MISCONCEPTIONS } from "../../src/diagnosis/generators";
import ideas from "../../data/diagnostics/grade6_fractions_ideas.json";
const obs = (id: string, extra: Partial<Observation> = {}): Observation => ({
  id,
  skill: "FR6-ADDSUB",
  taskKey: "task-" + id,
  format: "constructed",
  outcome: "incorrect",
  assistance: "none",
  attempt: 1,
  matched: ["ADDS_TOPS_AND_BOTTOMS"],
  sensitiveTo: ["ADDS_TOPS_AND_BOTTOMS"],
  ...extra,
});
const success = (id: string, extra: Partial<Observation> = {}) =>
  obs(id, { outcome: "correct", matched: [], ...extra });
describe("MTL1 stable learning-difficulty library", () => {
  it("has unique stable IDs and a complete bilingual lesson per difficulty", () => {
    expect(library).toHaveLength(11);
    expect(new Set(library.map((x) => x.id)).size).toBe(11);
    expect(new Set(library.map((x) => x.lessonId)).size).toBe(11);
    for (const x of library) {
      expect(x.steps.length).toBeGreaterThanOrEqual(4);
      expect(x.independent).toHaveLength(2);
      expect(x.reviewStatus).toBe("draft");
      for (const s of x.steps) {
        expect(s.text.en.length).toBeGreaterThan(20);
        expect(s.text.af.length).toBeGreaterThan(20);
      }
    }
  });
  it("maps all 18 existing pattern codes and references the existing A/B library without replacing it", () => {
    expect([...new Set(library.flatMap((x) => x.legacyPatterns))].sort()).toEqual(
      [...MISCONCEPTIONS].sort(),
    );
    for (const x of library) {
      const [id, variant] = x.alternative.split("-");
      expect(variant).toBe("B");
      expect(ideas.ideas.some((i) => i.code === id && i.B.screens.length > 0)).toBe(true);
    }
  });
  it("offers targeted teaching in one session after repeated fresh constructed matches", () => {
    const r = supportPriorities([obs("a"), obs("b")]);
    expect(r.proposedSupport).toMatchObject({
      struggleId: "FR-005",
      activeMatches: 2,
      confirmedCause: false,
    });
    expect(r.waitingDaysRequired).toBe(0);
    expect(r.releaseAllowed).toBe(false);
  });
  it("requires three choice-only matches, and permits help at the first clue", () => {
    const a = [obs("a", { format: "choice" }), obs("b", { format: "choice" })];
    expect(supportPriorities(a).proposedSupport).toBeNull();
    expect(supportPriorities(a.slice(0, 1)).nextAction).toBe("offer-help-or-one-check");
    expect(
      supportPriorities([...a, obs("c", { format: "choice" })]).proposedSupport?.struggleId,
    ).toBe("FR-005");
  });
  it("does not inflate counts from repeat tasks, hints, later attempts or uncertain responses", () => {
    const r = supportPriorities([
      obs("a"),
      obs("a"),
      obs("b", { taskKey: "task-a" }),
      obs("c", { assistance: "hint" }),
      obs("d", { attempt: 2 }),
      obs("e", { outcome: "not-sure", matched: [] }),
    ]);
    expect(r.findings[0].activeMatches).toBe(1);
    expect(r.proposedSupport).toBeNull();
  });
  it("does not assign ambiguous, unknown or out-of-scope answers to a named difficulty", () => {
    const r = supportPriorities([
      obs("a", { matched: [], sensitiveTo: [] }),
      obs("b", {
        matched: ["ADDS_TOPS_AND_BOTTOMS", "NO_COMMON_DENOMINATOR"],
        sensitiveTo: ["ADDS_TOPS_AND_BOTTOMS", "NO_COMMON_DENOMINATOR"],
      }),
      obs("c", { skill: "FR6-EQUIV" }),
    ]);
    expect(r.findings).toEqual([]);
  });
  it("keeps multiple skills and competing difficulties separate; does not break a tie arbitrarily", () => {
    const r = supportPriorities([
      obs("a"),
      obs("b"),
      obs("c", { matched: ["NO_COMMON_DENOMINATOR"], sensitiveTo: ["NO_COMMON_DENOMINATOR"] }),
      obs("d", { matched: ["NO_COMMON_DENOMINATOR"], sensitiveTo: ["NO_COMMON_DENOMINATOR"] }),
    ]);
    expect(r.nextAction).toBe("choose-or-ask-one-check");
    expect(r.proposedSupport).toBeNull();
  });
  it("records relevant subsequent independent success and permits recurrence without erasing history", () => {
    const prior = [obs("a"), obs("b")];
    expect(supportPriorities([...prior, success("c")]).findings[0].status).toBe(
      "mixed-check-again",
    );
    const resolved = [...prior, success("c"), success("d")];
    expect(supportPriorities(resolved).findings[0]).toMatchObject({
      status: "recent-success-observed",
      totalMatches: 2,
      activeMatches: 0,
      masteryConfirmed: false,
    });
    expect(supportPriorities([...resolved, obs("e"), obs("f")]).findings[0]).toMatchObject({
      status: "recurring-pattern",
      totalMatches: 4,
      activeMatches: 2,
    });
  });
  it("does not use unrelated successes or unassisted repeats after help as recovery", () => {
    const r = supportPriorities([
      obs("a"),
      obs("b"),
      success("c", { sensitiveTo: ["NO_COMMON_DENOMINATOR"] }),
      success("d", { assistance: "hint" }),
      success("e", { taskKey: "task-d" }),
    ]);
    expect(r.proposedSupport?.activeMatches).toBe(2);
  });
  it("permits manual access to every lesson including a difficulty with no unique automatic mapping", () => {
    expect(findLesson("FR-009")?.legacyPatterns).toEqual([]);
    expect(findLesson("FR-999")).toBeNull();
  });
  it("checks marking grammar, equivalent answers and both language yes/no forms", () => {
    for (const l of library)
      for (const t of [l.guided, ...l.independent])
        expect(markLessonTask(t, t.format === "yes-no" ? "no" : t.answer, "en")).toBe("correct");
    expect(markLessonTask(findLesson("FR-005")!.independent[0], "1/2", "en")).toBe("correct");
    expect(markLessonTask(findLesson("FR-002")!.independent[1], "nee", "af")).toBe("correct");
    expect(markLessonTask(findLesson("FR-005")!.independent[0], "1/0", "en")).toBe("invalid");
  });
});
