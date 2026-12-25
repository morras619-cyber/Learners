/**
 * A-B51-3 G1: the next-intervention choice (spec 0.9.1, 0.9.2 point 4; FD-0076 D1). Pure.
 */
import { describe, expect, it } from "vitest";
import { RULES } from "@/diagnosis/evidence";
import {
  EARLIER_LESSON_NOT_AVAILABLE,
  causesOf,
  chooseNext,
  helpedNotAlone,
  sufficient,
  type Cause,
} from "./choose";
import {
  ANOTHER_WAY,
  EXPLANATION_A,
  EXPLANATION_B,
  REGISTER,
  earlierLesson,
  kindOf,
} from "./strategies";

const ALL = [EXPLANATION_A, EXPLANATION_B, ANOTHER_WAY];
const choose = (o: {
  causes?: Cause[];
  failed?: string[];
  delivered?: string[];
  available?: string[];
}) =>
  chooseNext({
    causes: o.causes ?? [],
    failed: o.failed ?? [],
    delivered: o.delivered ?? [],
    available: o.available ?? ALL,
  });

describe("sufficient: RULES.some, no new number", () => {
  it("needs RULES.some answers, days and kinds of question", () => {
    const s = RULES.some;
    expect(sufficient({ answers: s.answers, days: s.days, categories: s.categories })).toBe(true);
    expect(sufficient({ answers: s.answers - 1, days: s.days, categories: s.categories })).toBe(
      false,
    );
    expect(sufficient({ answers: s.answers, days: s.days - 1, categories: s.categories })).toBe(
      false,
    );
    expect(sufficient({ answers: s.answers, days: s.days, categories: s.categories - 1 })).toBe(
      false,
    );
  });
});

describe("helpedNotAlone: independence.ts, called and unchanged", () => {
  it("right only with a hint, an example, after help or in a supported activity", () => {
    for (const support of [
      { hintBefore: true },
      { exampleBefore: true },
      { supportedActivity: true },
      { afterTeaching: true },
      { familiar: true },
    ])
      expect(helpedNotAlone([{ attempt: "first", correct: true, ...support }])).toBe(true);
    expect(helpedNotAlone([{ attempt: "after_help", correct: true }])).toBe(true);
  });
  it("one right answer alone, or no right answer at all, is not 'helped, not alone'", () => {
    expect(
      helpedNotAlone([
        { attempt: "first", correct: true, hintBefore: true },
        { attempt: "first", correct: true },
      ]),
    ).toBe(false);
    expect(helpedNotAlone([{ attempt: "first", correct: false, hintBefore: true }])).toBe(false);
    expect(helpedNotAlone([])).toBe(false);
  });
});

describe("causesOf: only existing rules", () => {
  const enough = { answers: 6, days: 2, categories: 2 };
  const base = { evidence: enough, earlier: null, earlierSkill: null, answers: [], repeated: null };
  it("records nothing when no existing rule applies", () => {
    expect(causesOf(base, ALL)).toEqual([]);
  });
  it("starts earlier, insufficient, helped not alone, repeated method, no approved teaching", () => {
    expect(
      causesOf(
        {
          evidence: { answers: 2, days: 1, categories: 1 },
          earlier: "starts_earlier",
          earlierSkill: "FR5-EQUIV",
          answers: [{ attempt: "first", correct: true, hintBefore: true }],
          repeated: EXPLANATION_A,
        },
        [],
      ).map((c) => c.kind),
    ).toEqual([
      "starts-earlier",
      "insufficient-evidence",
      "helped-not-alone",
      "repeated-method",
      "no-approved-teaching",
    ]);
    expect(causesOf({ ...base, evidence: null }, ALL)).toEqual([{ kind: "insufficient-evidence" }]);
    expect(causesOf({ ...base, earlier: "earlier_fine" }, ALL)).toEqual([]);
  });
});

describe("chooseNext", () => {
  it("no cause, nothing failed or delivered: explanation A first (register order)", () => {
    expect(choose({})).toMatchObject({ strategy: EXPLANATION_A, excluded: [] });
    expect(choose({ available: [ANOTHER_WAY, EXPLANATION_B, EXPLANATION_A] })).toMatchObject({
      strategy: EXPLANATION_A,
    });
  });

  it("a failed strategy is never chosen; the next one not failed is", () => {
    expect(choose({ failed: [EXPLANATION_A] })).toMatchObject({
      strategy: EXPLANATION_B,
      excluded: [EXPLANATION_A],
    });
    expect(choose({ failed: [EXPLANATION_A, EXPLANATION_B] })).toMatchObject({
      strategy: ANOTHER_WAY,
    });
  });

  it("A and B failed, no another-way scene: not available (no request, no invented content)", () => {
    const c = choose({
      failed: [EXPLANATION_A, EXPLANATION_B],
      available: [EXPLANATION_A, EXPLANATION_B],
    });
    expect(c).toMatchObject({
      notAvailable: "no-appropriate-strategy-remains",
      excluded: [EXPLANATION_A, EXPLANATION_B],
    });
  });

  it("prefers a strategy not yet delivered in the chain; a delivered one not failed may follow", () => {
    expect(choose({ delivered: [EXPLANATION_A] })).toMatchObject({ strategy: EXPLANATION_B });
    expect(choose({ delivered: ALL })).toMatchObject({ strategy: EXPLANATION_A });
  });

  it("repeated method: that strategy is not given again now", () => {
    expect(
      choose({ causes: [{ kind: "repeated-method", strategy: EXPLANATION_A }] }),
    ).toMatchObject({
      strategy: EXPLANATION_B,
      excluded: [EXPLANATION_A],
    });
    expect(
      choose({
        causes: [{ kind: "repeated-method", strategy: EXPLANATION_B }],
        failed: [EXPLANATION_A],
        available: [EXPLANATION_A, EXPLANATION_B],
      }),
    ).toMatchObject({ notAvailable: "no-appropriate-strategy-remains" });
  });

  it("the gap starts earlier: A is still chosen, with the earlier lesson recorded as not available", () => {
    const earlier: Cause = { kind: "starts-earlier", earlierSkill: "FR5-EQUIV" };
    const c = choose({ causes: [earlier] });
    expect(c).toMatchObject({ strategy: EXPLANATION_A, excluded: [] });
    expect(c.limitations).toEqual([`${EARLIER_LESSON_NOT_AVAILABLE} (FR5-EQUIV)`]);
    // observed.earlier alone never removes an otherwise available journey: the same choice as
    // without it, on every input (v4.3's own A, then B, unless failed).
    for (const failed of [[], [EXPLANATION_A], [EXPLANATION_A, EXPLANATION_B]])
      for (const delivered of [[], [EXPLANATION_A]]) {
        const without = choose({ failed, delivered });
        const withIt = choose({ causes: [earlier], failed, delivered });
        const { limitations: none, ...rest } = without;
        expect(none).toEqual([]);
        const { limitations: some, ...restWith } = withIt;
        expect(some).toHaveLength(1);
        expect(restWith).toEqual(rest);
      }
  });

  it("the gap starts earlier and A and B both failed: not available, with the limitation", () => {
    const c = choose({
      causes: [{ kind: "starts-earlier", earlierSkill: null }],
      failed: [EXPLANATION_A, EXPLANATION_B],
      available: [EXPLANATION_A, EXPLANATION_B],
    });
    expect(c).toMatchObject({
      notAvailable: "no-appropriate-strategy-remains",
      limitations: [EARLIER_LESSON_NOT_AVAILABLE],
    });
  });

  it("insufficient evidence, or helped but not alone: gather, never a new strategy", () => {
    expect(choose({ causes: [{ kind: "insufficient-evidence" }] })).toMatchObject({ gather: true });
    expect(
      choose({ causes: [{ kind: "helped-not-alone" }], failed: [EXPLANATION_A] }),
    ).toMatchObject({
      gather: true,
    });
  });

  it("no approved teaching: not available", () => {
    expect(choose({ available: [] })).toMatchObject({ notAvailable: "no-approved-teaching" });
    expect(choose({ causes: [{ kind: "no-approved-teaching" }] })).toMatchObject({
      notAvailable: "no-approved-teaching",
    });
  });

  it("never chooses anything outside the slice register: no G3 hypothesis, no earlier lesson", () => {
    const strange = ["language-probe@1", "representation-probe@1", earlierLesson("FR5-EQUIV", 1)];
    const c = choose({ available: strange });
    expect(c).toMatchObject({ notAvailable: "no-approved-teaching" });
    // Over many inputs, every chosen strategy is an in-slice register strategy.
    const inSlice = new Set(REGISTER.filter((r) => r.inSlice).map((r) => r.kind));
    for (const failed of [[], [EXPLANATION_A], [EXPLANATION_B], [EXPLANATION_A, ANOTHER_WAY]])
      for (const delivered of [[], [EXPLANATION_A], ALL]) {
        const got = choose({ failed, delivered, available: [...ALL, ...strange] });
        if ("strategy" in got) {
          expect(inSlice.has(kindOf(got.strategy)!)).toBe(true);
          expect(failed).not.toContain(got.strategy);
        }
      }
  });
});
