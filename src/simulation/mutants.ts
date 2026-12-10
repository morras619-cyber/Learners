/**
 * Deliberately BROKEN versions of the Learning Brain, for mutation tests only. Each breaks one
 * founder rule; the evaluator must catch every one. Catching them shows the checks have teeth;
 * it does not show the expectations are educationally right.
 */
import type { HistoryAnswer, SkillHistory } from "@/learning/brain";
import { realBrain, type BrainFn } from "./sut/fractions";

export const MUTANTS: { name: string; breaks: string; caughtBy: string; brain: BrainFn }[] = [
  {
    name: "any right answer means 'can do it alone'",
    breaks: "Only strong independent evidence shows 'can do it alone'",
    caughtBy: "E3",
    brain: (h, f, now) => {
      const b = realBrain(h, f, now);
      const level = h.answers.some((a) => a.correct) ? "can_do_alone" : b.understanding.level;
      return { ...b, understanding: { ...b.understanding, level } };
    },
  },
  {
    name: "questions seen before count as new",
    breaks: "A familiar question is supported, not independent (Stage 49b)",
    caughtBy: "E12",
    brain: (h, f, now) =>
      realBrain(
        h,
        f.map(() => false),
        now,
      ),
  },
  {
    name: "any wrong answer is a pattern",
    breaks: "Slips are normal; a weakness needs a pattern over days and kinds",
    caughtBy: "E1",
    brain: (h, f, now) => {
      const b = realBrain(h, f, now);
      const pattern = h.answers.some((a) => !a.correct) ? "pattern" : b.understanding.pattern;
      return { ...b, understanding: { ...b.understanding, pattern } };
    },
  },
  {
    name: "hints practice counts as working alone",
    breaks: "Supported answers never count towards 'can do it alone' (Stage 49)",
    caughtBy: "E7",
    brain: (h, f, now) => {
      const answers: HistoryAnswer[] = h.answers.map((a) =>
        a.activity === "guided" ? { ...a, activity: "independent", hintBefore: false } : a,
      );
      const sessions = h.sessions.filter((s) => s.kind !== "guided");
      const fixed: SkillHistory = { ...h, answers, sessions };
      return realBrain(fixed, f, now);
    },
  },
  {
    name: "one predicted wrong answer makes a mix-up likely",
    breaks: "A mix-up needs repeated evidence over days and kinds of question",
    caughtBy: "E1",
    brain: (h, f, now) => {
      const b = realBrain(h, f, now);
      const codes = [
        ...new Set(h.answers.map((a) => a.misconception).filter((c): c is string => !!c)),
      ];
      return {
        ...b,
        evidence: { ...b.evidence, mixUps: codes.map((code) => ({ code, status: "likely" })) },
      };
    },
  },
];
