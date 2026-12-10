import { describe, expect, it } from "vitest";
import {
  RESPONSES,
  TeachLearner,
  type Response,
  type TeachProfile,
  type TeachQuestion,
} from "./learner";
import { devPopulation } from "./population";
import { teachSetSchema } from "./schema";

const base = (response: Response, over: Partial<TeachProfile> = {}): TeachProfile => ({
  id: `t-${response}`,
  response,
  code: "ADDS_TOPS_AND_BOTTOMS",
  slip: 0,
  guesses: 0,
  mixUpShows: 1,
  stepsNeeded: 4,
  forgetAfterDays: 5,
  learnsWhenHelpFades: false,
  ...over,
});
const q = (key: string, kind: TeachQuestion["kind"] = "new", mc = false): TeachQuestion => ({
  key,
  form: "add-sub",
  category: "procedural",
  multipleChoice: mc,
  choices: 4,
  couldShow: ["ADDS_TOPS_AND_BOTTOMS"],
  kind,
});
/** Share right over many new questions. */
function rate(l: TeachLearner, day: number, kind: TeachQuestion["kind"] = "new", helped = false) {
  let right = 0;
  for (let i = 0; i < 400; i++) if (l.answer(q(`q${i}`, kind), day, helped).correct) right++;
  return right / 400;
}

describe("taught learner (T1)", () => {
  it("before teaching, no type can do it alone and the mix-up shows", () => {
    for (const r of RESPONSES) {
      const l = new TeachLearner(base(r), 1);
      expect(l.understandsAlone(0)).toBe(false);
      expect(rate(l, 0)).toBeLessThan(0.2);
      expect(l.answer(q("x9"), 0, false).misconception ?? "ADDS_TOPS_AND_BOTTOMS").toBe(
        "ADDS_TOPS_AND_BOTTOMS",
      );
    }
  });

  it("understands immediately: one explanation is enough", () => {
    const l = new TeachLearner(base("immediate"), 1);
    l.explain("A", 1);
    expect(l.understandsAlone(1)).toBe(true);
    expect(rate(l, 2)).toBeGreaterThan(0.85);
    expect(l.wouldRemember(2, 14)).toBe(true);
  });

  it("understands after another explanation: A does nothing, B works", () => {
    const l = new TeachLearner(base("after-another"), 1);
    l.explain("A", 1);
    l.explain("A", 2);
    expect(l.understandsAlone(2)).toBe(false);
    l.explain("B", 3);
    expect(l.understandsAlone(3)).toBe(true);
  });

  it("needs guided practice: explanations alone are not enough; guided steps build it", () => {
    const l = new TeachLearner(base("guided-practice", { stepsNeeded: 3 }), 1);
    l.explain("A", 1);
    l.explain("B", 1);
    expect(l.understandsAlone(1)).toBe(false);
    expect(rate(l, 1, "new", true)).toBeGreaterThan(0.75); // right with help
    l.practise("example", 2);
    l.practise("hint-on-request", 2);
    expect(l.understandsAlone(2)).toBe(false);
    l.practise("hint-after-wrong", 3);
    expect(l.understandsAlone(3)).toBe(true);
  });

  it("copies the example: right on the example's twin, wrong on new questions", () => {
    const l = new TeachLearner(base("copies-example"), 1);
    l.explain("A", 1);
    l.explain("B", 1);
    l.practise("example", 2);
    l.practise("none", 3);
    expect(rate(l, 3, "same-as-example")).toBeGreaterThan(0.85);
    expect(rate(l, 3, "new")).toBeLessThan(0.2);
    expect(l.understandsAlone(3)).toBe(false);
  });

  it("a copier who learns when help fades transfers only after faded practice", () => {
    const l = new TeachLearner(base("copies-example", { learnsWhenHelpFades: true }), 1);
    l.explain("A", 1);
    l.practise("example", 2);
    l.practise("hint-on-request", 2);
    expect(l.understandsAlone(2)).toBe(false);
    l.practise("hint-after-wrong", 3);
    l.practise("none", 3);
    expect(l.understandsAlone(3)).toBe(true);
  });

  it("improves gradually: each step adds a little", () => {
    const l = new TeachLearner(base("gradual", { stepsNeeded: 5 }), 1);
    const seen: number[] = [];
    for (let d = 1; d <= 5; d++) {
      l.practise("none", d);
      seen.push(l.skill(d));
    }
    for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeGreaterThan(seen[i - 1]);
    expect(l.understandsAlone(3)).toBe(false);
    expect(l.understandsAlone(5)).toBe(true);
  });

  it("retains temporarily, then forgets; teaching again lasts longer", () => {
    const l = new TeachLearner(base("forgets", { forgetAfterDays: 4 }), 1);
    l.explain("A", 1);
    expect(l.understandsAlone(3)).toBe(true);
    expect(l.understandsAlone(5)).toBe(false);
    expect(l.answer(q("f1"), 6, false).misconception).toBe("ADDS_TOPS_AND_BOTTOMS");
    l.explain("A", 6);
    expect(l.wouldRemember(6, 7)).toBe(true);
  });

  it("does not improve despite repeated explanations and practice", () => {
    const l = new TeachLearner(base("never"), 1);
    for (let d = 1; d <= 6; d++) {
      l.explain(d % 2 ? "A" : "B", d);
      l.practise("example", d);
    }
    expect(l.understandsAlone(6)).toBe(false);
    expect(rate(l, 6)).toBeLessThan(0.2);
  });

  it("is deterministic and reads the truth without side effects", () => {
    const a = new TeachLearner(base("gradual", { slip: 0.1, guesses: 0.5 }), 7);
    const b = new TeachLearner(base("gradual", { slip: 0.1, guesses: 0.5 }), 7);
    a.practise("none", 1);
    b.practise("none", 1);
    b.understandsAlone(30);
    expect(a.answer(q("d", "new", true), 2, false)).toEqual(
      b.answer(q("d", "new", true), 2, false),
    );
  });

  it("guessing on tap questions gives some lucky right answers", () => {
    const l = new TeachLearner(base("never", { guesses: 1 }), 1);
    let right = 0;
    for (let i = 0; i < 400; i++) if (l.answer(q(`g${i}`, "new", true), 1, false).correct) right++;
    expect(right / 400).toBeGreaterThan(0.2);
  });

  it("the development population covers every type and builds without errors", () => {
    const pop = devPopulation();
    for (const r of RESPONSES) expect(pop.some((p) => p.response === r)).toBe(true);
    expect(new Set(pop.map((p) => p.id)).size).toBe(pop.length);
  });

  it("the hidden-set format rejects a set missing a response type", () => {
    const one = {
      id: "a1",
      response: "immediate",
      code: "ADDS_TOPS_AND_BOTTOMS",
      slip: 0,
      guesses: 0,
      mixUpShows: 1,
      expect: {
        reachesIndependent: "yes",
        referral: "not needed",
        forgetsAndNeedsReteaching: "no",
        note: "",
      },
    };
    const set = {
      set: "teach-1",
      author: "test",
      writtenOn: "2026-12-10",
      seeds: [1],
      learners: Array.from({ length: 20 }, (_, i) => ({ ...one, id: `a${i}` })),
    };
    expect(teachSetSchema.safeParse(set).success).toBe(false);
  });
});
