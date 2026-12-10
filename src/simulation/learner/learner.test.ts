/**
 * The simulated learner (S1, part 1). These tests may use Learners' generators to get real
 * questions; the learner code itself never does (see simulation.test.ts, boundaries).
 */
import { describe, expect, it } from "vitest";
import { generateDx, markDx, type DxQuestion } from "@/diagnosis/generators";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { pilotItems } from "../sut/fractions";
import { writeUsual } from "./arith";
import { solve } from "./beliefs";
import { SimLearner, readingCapacity, unknownWords } from "./learner";
import { coverage, pairwiseRows } from "./pairwise";
import {
  FACTORS,
  hardCombinations,
  pairwisePopulation,
  population,
  typicalLearners,
} from "./population";
import { BELIEFS, DIMENSIONS, profileSchema, type Belief } from "./profile";
import { readTask, type QuestionView } from "./reader";

const en = messagesFor("en");
const viewOf = (q: DxQuestion): QuestionView => ({
  prompt: q.prompt,
  kind: q.type === "multiple_choice" ? "choice" : q.type === "numeric" ? "number" : "fraction",
  choices: q.type === "multiple_choice" ? q.choices : undefined,
});
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);

function rawFor(q: DxQuestion, beliefs: Belief[]): string | null {
  const view = viewOf(q);
  const task = readTask(view);
  if (!task) return null;
  const r = solve(task, beliefs, view);
  if (!r.intent) return null;
  if ("choice" in r.intent) return r.intent.choice;
  const v = r.intent.value;
  if (q.type === "numeric") return String(v.n / v.d);
  return r.intent.write === "improper" ? `${v.n}/${v.d}` : writeUsual(v);
}

const typical = (grade: number, over: Record<string, string> = {}) =>
  profileSchema.parse({
    id: `t${grade}`,
    grade,
    dims: { ...Object.fromEntries(DIMENSIONS.map((d) => [d, "mid"])), ...over },
  });

describe("reading the real Grade 6 questions", () => {
  it("reads every pilot question kind, and a learner with no mistaken belief gets every one right", () => {
    for (const item of pilotItems()) {
      for (const seed of SEEDS) {
        const q = generateDx(item.generator, item.params, seededRng(seed), en);
        const raw = rawFor(q, []);
        expect(raw, `${item.id} seed ${seed}: ${q.prompt}`).not.toBeNull();
        const m = markDx(q, raw!);
        expect(
          m.ok && m.correct,
          `${item.id} seed ${seed}: ${q.prompt} -> ${raw} (answer ${q.answer})`,
        ).toBe(true);
      }
    }
  });

  it("each mistaken belief produces the mix-up Learners predicts for it, on at least one question kind", () => {
    const wanted: Record<Belief, string> = {
      ADDS_TOPS_AND_BOTTOMS: "ADDS_TOPS_AND_BOTTOMS",
      WHOLE_NUMBER_THINKING: "WHOLE_NUMBER_THINKING",
      OF_MULTIPLIES_BY_BOTTOM: "OF_MULTIPLIES_BY_BOTTOM",
      EQUIV_ADDS_SAME_NUMBER: "EQUIV_ADDS_SAME_NUMBER",
      PERCENT_AS_PLAIN_NUMBER: "PERCENT_AS_PLAIN_NUMBER",
      MIXED_SUBTRACTS_BACKWARDS: "MIXED_SUBTRACTS_BACKWARDS",
    };
    for (const b of BELIEFS) {
      let seen = false;
      for (const item of pilotItems()) {
        for (const seed of SEEDS.slice(0, 20)) {
          const q = generateDx(item.generator, item.params, seededRng(seed), en);
          const raw = rawFor(q, [b]);
          if (raw === null) continue;
          const m = markDx(q, raw);
          if (m.ok && m.misconception === wanted[b]) seen = true;
        }
      }
      expect(seen, b).toBe(true);
    }
  });
});

describe("population", () => {
  it("covers 100% of the pairs of factor levels", () => {
    const c = coverage(pairwiseRows(FACTORS), FACTORS);
    expect(c.total).toBeGreaterThan(1000);
    expect(c.covered).toBe(c.total);
  });

  it("the coverage measure notices a missing pair", () => {
    const rows = pairwiseRows(FACTORS);
    const c = coverage(rows.slice(1), FACTORS);
    expect(c.covered).toBeLessThan(c.total);
  });

  it("has ten dimensions with three levels each, and every learner is valid", () => {
    expect(DIMENSIONS).toHaveLength(10);
    for (const p of population()) expect(profileSchema.parse(p)).toEqual(p);
    expect(hardCombinations().length).toBeGreaterThanOrEqual(12);
    expect(typicalLearners().map((p) => p.grade)).toEqual([4, 5, 6, 7]);
  });

  it("is the same every time (deterministic)", () => {
    expect(pairwisePopulation()).toEqual(pairwisePopulation());
  });
});

describe("developmental context by grade", () => {
  it("a higher grade reads more words comfortably; the learner's own reading level moves it", () => {
    expect(readingCapacity(typical(5))).toBeLessThan(readingCapacity(typical(6)));
    expect(readingCapacity(typical(6))).toBeLessThan(readingCapacity(typical(7)));
    // A strong Grade 5 reader reads more than a weak Grade 7 reader: grade is not destiny.
    expect(readingCapacity(typical(5, { reading: "high" }))).toBeGreaterThan(
      readingCapacity(typical(7, { reading: "low" })),
    );
  });

  it("subject words depend on grade and on the learner's vocabulary", () => {
    const prompt = "1/2 is the same as what percentage?";
    expect(unknownWords(typical(5), prompt)).toContain("percentage");
    expect(unknownWords(typical(6), prompt)).toEqual([]);
    expect(unknownWords(typical(5, { vocabulary: "high" }), prompt)).toEqual([]);
    expect(unknownWords(typical(7, { vocabulary: "low" }), prompt)).toContain("percentage");
  });
});

describe("the learner", () => {
  const view: QuestionView = { prompt: "3/4 + 1/2 = ?", kind: "fraction" };
  const ctx = {
    skill: "FR6-ADDSUB",
    category: "procedural" as const,
    day: 0,
    activity: "checkup" as const,
    hint: false,
    attempt: 0,
  };

  it("answers the same way every time for the same question and day", () => {
    const p = typical(6);
    expect(new SimLearner(p).answer(view, ctx)).toEqual(new SimLearner(p).answer(view, ctx));
  });

  it("uses its mistaken belief and says so in its true reasons", () => {
    const p = {
      ...typical(6, { procedural: "high", abstract: "high" }),
      beliefs: ["ADDS_TOPS_AND_BOTTOMS" as const],
    };
    const r = new SimLearner(p).answer(view, ctx);
    expect(r.raw).toBe("2/3");
    expect(r.why).toContain("belief");
  });

  it("taps 'not sure' on a skill it was never taught, unless it guesses", () => {
    const p = { ...typical(6), notTaught: ["FR6-ADDSUB"] };
    expect(new SimLearner(p).answer(view, ctx).raw).toBeNull();
    const g = new SimLearner({ ...p, guesser: true }).answer(view, ctx);
    expect(g.raw).not.toBeNull();
    expect(g.why).toContain("guessed");
  });

  it("a memoriser repeats an answer it was shown; a forgetter forgets after its days", () => {
    const m = new SimLearner({ ...typical(6, { conceptual: "low" }), memoriser: true });
    m.sawAnswer(view, "1 1/4");
    expect(m.answer(view, { ...ctx, category: "conceptual" }).why).toContain("remembered");

    const f = new SimLearner({
      ...typical(6, { procedural: "high", conceptual: "high" }),
      forgetsAfterDays: 5,
    });
    f.answer(view, { ...ctx, day: 0 });
    expect(f.answer(view, { ...ctx, day: 12, activity: "retest" }).why).toContain("forgot");
  });

  it("drops its belief after help only if it learns from help", () => {
    const base = { ...typical(6), beliefs: ["OF_MULTIPLIES_BY_BOTTOM" as const] };
    const stays = new SimLearner(base);
    stays.afterHelp("FR6-OF");
    expect(stays.heldBeliefs()).toEqual(["OF_MULTIPLIES_BY_BOTTOM"]);
    const learns = new SimLearner({ ...base, learnsFromHelp: true });
    learns.afterHelp("FR6-OF");
    expect(learns.heldBeliefs()).toEqual([]);
  });
});
