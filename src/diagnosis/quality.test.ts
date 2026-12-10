/**
 * The question-quality check (founder, 10 December 2026): practice quality and diagnostic quality
 * are judged separately, and every predicted answer is checked against guessing, copying, a
 * careless slip and other mix-ups.
 */
import { describe, expect, it } from "vitest";
import diagnostics from "../../data/diagnostics/grade6_fractions.json";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { GENERATORS, generateDx, isGeneratorKey } from "./generators";
import { assessQuestion, fromDxQuestion, type ReviewQuestion } from "./quality";

const typed = (over: Partial<ReviewQuestion>): ReviewQuestion => ({
  id: "t",
  skill: "FR6-ADDSUB",
  prompt: "2/5 + 1/3 = ?",
  format: "typed",
  right: "11/15",
  predicted: { "3/8": "ADDS_TOPS_AND_BOTTOMS" },
  ...over,
});

describe("diagnostic quality of one predicted answer", () => {
  it("is strong when typed and nothing but the mix-up explains it", () => {
    const r = assessQuestion(
      typed({ rivalAnswers: { NO_COMMON_DENOMINATOR: "3/5", ADDS_TOPS_AND_BOTTOMS: "3/8" } }),
    );
    const p = r.diagnostic.predictions[0];
    expect([p.guess.reach, p.copy.reach, p.slip.reach, p.otherMixUps.reach]).toEqual([
      "no",
      "no",
      "no",
      "no",
    ]);
    expect(p.rating).toBe("strong");
    expect(r.admit.evidence).toBe("counts as evidence");
  });

  it("is never strong while nobody has worked out what the other mix-ups would answer", () => {
    const p = assessQuestion(typed({})).diagnostic.predictions[0];
    expect(p.otherMixUps.reach).toBe("not checked");
    expect(p.rating).toBe("supporting");
    expect(p.better).toContain("work out what the other mix-ups would answer (a teacher question)");
  });

  it("is weak when the mix-up's answer is a number copied from the question", () => {
    const p = assessQuestion(
      typed({ prompt: "What is 25% of 80?", right: "20", predicted: { "25": "PERCENT" } }),
    ).diagnostic.predictions[0];
    expect(p.copy.reach).toBe("yes");
    expect(p.rating).toBe("weak");
  });

  it("counts a guess that gives the same AMOUNT (2 over 3 is the same as 4/6)", () => {
    const p = assessQuestion(
      typed({ prompt: "3/4 + 1/2 = ?", right: "1 1/4", predicted: { "4/6": "ADDS" } }),
    ).diagnostic.predictions[0];
    expect(p.guess.reach).toBe("yes");
    expect(p.guess.how).toContain("putting 2 over 3");
  });

  it("is weak when a simple guess from the numbers gives it", () => {
    const p = assessQuestion(
      typed({ prompt: "What is 1/2 of 16?", right: "8", predicted: { "32": "OF_MULTIPLIES" } }),
    ).diagnostic.predictions[0];
    expect(p.guess.reach).toBe("yes");
    expect(p.guess.how).toContain("multiplying");
    expect(p.rating).toBe("weak");
  });

  it("names a careless slip on the right answer as another explanation", () => {
    const p = assessQuestion(
      typed({ prompt: "What is 3/5 of 85?", right: "51", predicted: { "52": "X" } }),
    ).diagnostic.predictions[0];
    expect(p.slip.reach).toBe("yes");
    expect(p.rating).toBe("supporting");
    expect(p.better).toContain("numbers where the mix-up's answer is far from the right answer");
  });

  it("is weak, and asks for a separating question, when another mix-up gives the same answer", () => {
    const p = assessQuestion(
      typed({ rivalAnswers: { OTHER: "3/8", ADDS_TOPS_AND_BOTTOMS: "3/8" } }),
    ).diagnostic.predictions[0];
    expect(p.otherMixUps.codes).toEqual(["OTHER"]);
    expect(p.rating).toBe("weak");
    expect(p.better.some((b) => b.includes("give different answers"))).toBe(true);
  });

  it("treats a tap as weak evidence: a coin toss for two choices", () => {
    const r = assessQuestion({
      id: "c",
      skill: "FR6-COMPARE",
      prompt: "Which is bigger?",
      format: "tap",
      choices: [
        { key: "a", label: "1/3" },
        { key: "b", label: "1/5" },
      ],
      right: "a",
      predicted: { b: "WHOLE_NUMBER_THINKING" },
    });
    const p = r.diagnostic.predictions[0];
    expect(p.guess.chance).toBe(0.5);
    expect(p.format.enough).toBe(false);
    expect(p.rating).toBe("weak");
    expect(r.admit.evidence).toBe("practice only");
  });

  it("cannot show a mix-up whose answer is the right answer", () => {
    const r = assessQuestion(
      typed({ prompt: "What is 50% of 100?", right: "50", predicted: { "50": "PERCENT" } }),
    );
    expect(r.diagnostic.predictions[0].rating).toBe("cannot show");
  });

  it("reports mix-ups the question kind is meant to show but has no answer of its own for", () => {
    const r = assessQuestion(typed({ meantToReveal: ["ADDS_TOPS_AND_BOTTOMS", "NO_COMMON"] }));
    expect(r.diagnostic.hidden).toEqual(["NO_COMMON"]);
  });
});

describe("practice quality is judged separately", () => {
  it("keeps a diagnostically weak question for practice", () => {
    const r = assessQuestion(
      typed({ prompt: "What is 25% of 80?", right: "20", predicted: { "25": "PERCENT" } }),
    );
    expect(r.diagnostic.rating).toBe("weak");
    expect(r.practice.rating).toBe("fit for practice");
    expect(r.admit.practice).toBe(true);
  });

  it("stops a question with a second right choice from entering practice", () => {
    const r = assessQuestion({
      id: "x",
      skill: "FR6-EQUIV",
      prompt: "Which fraction is the same as 1/2?",
      format: "tap",
      choices: [
        { key: "a", label: "2/4" },
        { key: "b", label: "3/6" },
        { key: "c", label: "1/3" },
      ],
      right: "a",
      predicted: {},
    });
    expect(r.practice.problems).toContain("another choice is the same amount as the right answer");
    expect(r.admit.practice).toBe(false);
  });

  it("finds every app question kind fit for practice, whatever its diagnostic rating", () => {
    const m = messagesFor("en");
    for (const it of diagnostics.items) {
      if (!isGeneratorKey(it.generator)) continue;
      for (let s = 0; s < 40; s++) {
        const q = generateDx(it.generator, it.params, seededRng(s), m);
        const r = assessQuestion(
          fromDxQuestion(it.generator, it.skill, q, GENERATORS[it.generator].reveals),
        );
        expect(r.practice.problems, `${it.generator} seed ${s}`).toEqual([]);
      }
    }
  });
});
