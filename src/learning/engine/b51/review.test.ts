/**
 * A-B51-3 D2 and D6: the checkpoint review (spec 0.9.2; FD-0076 D2). Pure.
 */
import { describe, expect, it } from "vitest";
import { RULES } from "@/diagnosis/evidence";
import { ENGINE_RULES } from "../rules";
import {
  changeForParent,
  improvingOf,
  reviewCheckpoint,
  type ReviewInput,
  type ReviewOutcome,
  type ReviewPoint,
} from "./review";
import { EXPLANATION_B } from "./strategies";

const POINTS: ReviewPoint[] = ["start", "day-12", "window-end", "q107"];
const review = (o: Partial<ReviewInput>) =>
  reviewCheckpoint({
    point: "day-12",
    humanNeed: false,
    remaining: false,
    improving: false,
    sufficient: true,
    ...o,
  });

describe("reviewCheckpoint outcomes", () => {
  it("(a) continue: a strategy remains, at every checkpoint, with no request", () => {
    for (const point of POINTS)
      for (const sufficient of [true, false]) {
        const r = review({ point, remaining: true, chosen: EXPLANATION_B, sufficient });
        expect(r).toMatchObject({ outcome: "a", chosen: EXPLANATION_B, request: false });
      }
  });

  it("(a) continue: improving now, even with nothing left (spec 0.9.2, review X3)", () => {
    for (const point of POINTS) {
      const r = review({ point, improving: true });
      expect(r).toMatchObject({ outcome: "a", chosen: null, request: false });
    }
  });

  it("(b) gather: too thin to decide; we don't know yet; never a request", () => {
    const r = review({ sufficient: false });
    expect(r).toMatchObject({ outcome: "b", limitation: false, request: false });
    expect(r.reasons.join(" ")).toMatch(/we don't know yet/);
  });

  it("(b) at a final checkpoint: an honest limitation, information and not a request", () => {
    for (const point of ["window-end", "q107"] as const)
      expect(review({ point, sufficient: false })).toMatchObject({
        outcome: "b",
        limitation: true,
        request: false,
      });
  });

  it("(c) a request: sufficient evidence, nothing appropriate left, not improving", () => {
    for (const point of ["day-12", "window-end", "q107"] as const)
      expect(review({ point })).toMatchObject({ outcome: "c", request: true });
  });

  it("the start never returns (c), on every input: only (a), or (b) with the honest limitation", () => {
    // An earlier episode's (c) request stays as recorded: the start review has no input that
    // could read, change or withdraw it, and never makes one of its own.
    for (const remaining of [true, false])
      for (const improving of [true, false])
        for (const sufficient of [true, false]) {
          const r = review({ point: "start", remaining, improving, sufficient });
          expect(r.outcome).not.toBe("c");
          expect(r.request).toBe(false);
          if (r.outcome === "b") expect(r.limitation).toBe(true);
        }
  });

  it("the journey start never makes a request (one check-up is never enough)", () => {
    expect(review({ point: "start" })).toMatchObject({
      outcome: "b",
      limitation: true,
      request: false,
    });
  });

  it("no request from a date or a count alone: every checkpoint with a strategy left continues", () => {
    for (const point of POINTS) expect(review({ point, remaining: true }).outcome).toBe("a");
  });

  it("(d) is typed but never returned, over every input", () => {
    const seen = new Set<ReviewOutcome>();
    for (const point of POINTS)
      for (const remaining of [true, false])
        for (const improving of [true, false])
          for (const sufficient of [true, false]) {
            const r = review({ point, remaining, improving, sufficient });
            seen.add(r.outcome);
            expect(r.request).toBe(r.outcome === "c");
          }
    expect([...seen].sort()).toEqual(["a", "b", "c"]);
    // humanNeed can only be false (R2 inactive): a true value does not type-check.
    const bad: ReviewInput = {
      point: "day-12",
      // @ts-expect-error humanNeed is the literal false
      humanNeed: true,
      remaining: false,
      improving: false,
      sufficient: true,
    };
    void bad;
  });
});

describe("improvingOf: v4.3's own window measure, no new number", () => {
  const R = ENGINE_RULES;
  const run = (bits: string) => [...bits].map((b) => ({ correct: b === "1" }));
  it("uses progress.recent, goodShare and gain as they are", () => {
    expect(R.progress).toMatchObject({ recent: 6, goodShare: 0.6, gain: 0.15 });
  });
  it("the latest checks mostly right: improving", () => {
    expect(improvingOf(R, run("000000" + "111100"))).toBe(true); // 4/6 >= 0.6
  });
  it("the latest checks better than before by the gain: improving", () => {
    expect(improvingOf(R, run("100000" + "111000"))).toBe(true); // 3/6 >= 1/6 + 0.15
  });
  it("no better than before, or nothing yet: not improving", () => {
    expect(improvingOf(R, run("110000" + "110000"))).toBe(false);
    expect(improvingOf(R, run("111"))).toBe(true); // 3/3: the current trajectory
    expect(improvingOf(R, run("100"))).toBe(false); // 1/3, nothing before to compare
    expect(improvingOf(R, [])).toBe(false);
  });
  it("judges the current trajectory, not an old good start", () => {
    expect(improvingOf(R, run("111111" + "000000"))).toBe(false);
  });
});

describe("changeForParent: RULES.change through changeAfterPractice", () => {
  const c = RULES.change;
  it("too few answers on either side: too early to tell", () => {
    expect(
      changeForParent({ answers: c.before - 1, right: 0 }, { answers: 10, right: 9, days: 3 }),
    ).toBe("too-early-to-tell");
    expect(changeForParent({ answers: 10, right: 1 }, { answers: 10, right: 9, days: 1 })).toBe(
      "too-early-to-tell",
    );
  });
  it("enough on both sides: the existing words", () => {
    expect(
      changeForParent({ answers: 10, right: 2 }, { answers: 10, right: 8, days: 2 }),
    ).toMatchObject({
      word: "improved",
    });
    expect(
      changeForParent({ answers: 10, right: 5 }, { answers: 10, right: 5, days: 2 }),
    ).toMatchObject({
      word: "no_clear_change",
    });
  });
});
