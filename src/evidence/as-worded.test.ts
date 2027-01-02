import { describe, expect, it } from "vitest";
import { understandSkill, type SkillHistory } from "@/learning/brain";
import type { FractionsSkillBrain } from "@/learning/fractions-brain";
import { evidenceLines } from "@/i18n/parent/evidence";
import { progressWords } from "@/app/account/children/[childId]/progress/progress-words";
import { asWorded } from "./as-worded";
import type { EvidenceClass } from "./classes";

const NOW = new Date("2027-03-17T10:00:00Z");
const CATEGORIES = ["conceptual", "procedural", "application"] as const;
/** Four answers a day on three days: right or not, and what each can show. */
function skill(
  right: (i: number) => boolean,
  how: (i: number) => EvidenceClass,
  /** Answers to a question that had a mistake. */
  withdrawn: (i: number) => boolean = () => false,
  /** Answers of which only the mix-up they named was wrong; `mixUp`: what each one named. */
  misnamed: (i: number) => boolean = () => false,
  mixUp: string | null = null,
) {
  const answers = Array.from({ length: 12 }, (_, i) => ({
    attemptId: `a${i}`,
    at: new Date(NOW.getTime() - (3 - Math.floor(i / 4)) * 86_400_000 + i * 60_000),
    activity: "independent" as const,
    questionKey: `q${i}`,
    form: `f${i % 3}`,
    category: CATEGORIES[i % 3],
    correct: right(i),
    notSure: false,
    misconception: right(i) ? null : mixUp,
    couldShow: mixUp ? [mixUp] : [],
    multipleChoice: false,
    hintBefore: false,
    exampleBefore: false,
  }));
  const history: SkillHistory = { answers, helpTries: [], sessions: [] };
  const familiar = answers.map(() => false);
  const brain = {
    ...understandSkill(history, familiar, NOW),
    skillId: "s",
    code: "S",
    name: "S",
    childName: "S",
    childNameAf: "S",
    input: { history, familiar, now: NOW },
  } satisfies FractionsSkillBrain;
  const hows = new Map(answers.map((a, i) => [a.attemptId, how(i)]));
  const gone = new Set(answers.flatMap((a, i) => (withdrawn(i) ? [a.attemptId] : [])));
  const names = new Set(answers.flatMap((a, i) => (misnamed(i) ? [a.attemptId] : [])));
  return { brain, said: asWorded(brain, hows, { mark: gone, mixUp: gone.union(names) }) };
}

describe("what is said of a skill the Brain follows", () => {
  it("all alone: exactly the Brain's own words", () => {
    const { brain, said } = skill(
      () => true,
      () => "own",
    );
    expect(brain.understanding.level).toBe("can_do_alone");
    expect(said).toBe(brain);
  });
  it("all straight after teaching: getting it, with no answer alone and no step “alone”", () => {
    const { said } = skill(
      () => true,
      () => "after_teaching",
    );
    expect(said.understanding.level).toBe("getting_it");
    expect(said.evidence.independent.answers).toBe(0);
    expect(said.understanding.history.map((h) => h.level)).toEqual(["getting_it"]);
    expect(said.next.step).toBe("practise_alone");
  });
  it("a pattern of mistakes stays, although those answers came after teaching", () => {
    const { brain, said } = skill(
      (i) => i % 4 === 0,
      () => "after_teaching",
    );
    expect(brain.understanding.pattern).toBe("pattern");
    expect(said.understanding.pattern).toBe("pattern");
    expect(said.next.step).toBe("look_underneath");
  });
  it("never higher than the Brain: wrong answers left out do not make a child “alone”", () => {
    const { brain, said } = skill(
      (i) => i >= 6,
      (i) => (i < 6 ? "after_teaching" : "own"),
    );
    expect(brain.understanding.level).toBe("getting_it");
    expect(said.understanding.level).toBe("getting_it");
  });
});

describe("answers to a question that had a mistake (#117, WP01, E05)", () => {
  it("wrong by a wrong key: no pattern of mistakes is said of the child", () => {
    const wrong = (i: number) => i % 4 === 0;
    const { brain, said } = skill(
      wrong,
      () => "own",
      (i) => !wrong(i),
    );
    expect(brain.understanding.pattern).toBe("pattern");
    expect(said.understanding.pattern).not.toBe("pattern");
    expect(said.input.history.answers).toHaveLength(3);
    expect(said.input.familiar).toHaveLength(3);
    // The Brain itself, and what it read, are untouched.
    expect(brain.input.history.answers).toHaveLength(12);
  });
  it("only the mix-up was named wrongly: it is not said, and every mark stays", () => {
    const wrong = (i: number) => i % 4 === 0;
    const of = (misnamed: (i: number) => boolean) =>
      skill(
        (i) => !wrong(i),
        () => "own",
        undefined,
        misnamed,
        "MIX_UP",
      );
    const { brain, said } = of(() => true);
    expect(brain.evidence.mixUps.map((m) => m.code)).toEqual(["MIX_UP"]);
    expect(said.evidence.mixUps).toEqual([]);
    expect(said.input.history.answers.map((a) => a.correct)).toEqual(
      brain.input.history.answers.map((a) => a.correct),
    );
    // Rightly named: exactly what the Brain says.
    expect(of(() => false).said).toEqual(brain);
  });
  it("right by a wrong key: “alone” is not said from them", () => {
    const { brain, said } = skill(
      () => true,
      () => "own",
      (i) => i > 0,
    );
    expect(brain.understanding.level).toBe("can_do_alone");
    expect(said.understanding.level).toBe("not_enough_evidence");
  });
});

describe("the lines under the bars", () => {
  const n = (right: number, of: number) => ({ right, of });
  it("at most two in sight; the rest behind the fold, and nothing about what was not seen yet", () => {
    for (const language of ["en", "af"] as const) {
      const all = evidenceLines(
        { own: n(5, 6), helped: n(9, 12), kinds: { taught: n(8, 9), later: n(2, 2), unsure: 2 } },
        language,
      );
      expect(all.shown).toHaveLength(2);
      expect(all.folded).toHaveLength(4);
      const none = evidenceLines(
        { own: n(5, 6), helped: n(0, 0), kinds: { taught: n(0, 0), later: n(0, 0), unsure: 0 } },
        language,
      );
      expect(none.shown).toEqual([]);
      expect(none.folded).toHaveLength(2);
    }
  });
  it("the note promises no more than the rule: an explanation counts in its own round", () => {
    expect(progressWords("en").answersNote).toContain(
      "after a lesson that day or an explanation in the same round",
    );
    expect(progressWords("af").answersNote).toContain(
      "ná 'n les daardie dag of 'n verduideliking in dieselfde rondte",
    );
  });
});
