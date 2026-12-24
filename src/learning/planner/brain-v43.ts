/**
 * The v4.3 Brain's answers, in the planner's Brain-neutral words. This is the ONLY planner file
 * that knows the v4.3 tutor's shape. It is a pure translation: no rule, order or threshold is
 * added here. A later approved Brain gets its own translation (or produces BrainAdvice itself),
 * and the planner and every surface pick it up unchanged.
 */
import type { TutorStep } from "../tutor";
import type { BrainAdvice } from "./types";

export const V43 = "v4.3";

/** The tutor's answer for one topic, with the tutor's own step kept as launch detail. */
export function adviceFromTutor(
  topic: { topicId: string; subjectCode: string; approved: boolean; hasPractice: boolean },
  step: TutorStep,
): BrainAdvice {
  const a = translate(topic, step);
  return a.advice === "activity" ? { ...a, detail: step } : a;
}

/** Skills the tutor rests after asking a grown-up to help, as skill holds (a pure read). */
export function pausedHolds(
  topic: { topicId: string; subjectCode: string; approved: boolean },
  paused: readonly string[],
): BrainAdvice[] {
  return paused.map((skillId) => ({
    topicId: topic.topicId,
    subjectCode: topic.subjectCode,
    approved: topic.approved,
    brain: V43,
    advice: "hold" as const,
    why: "resting" as const,
    skillId,
  }));
}

function translate(
  topic: { topicId: string; subjectCode: string; approved: boolean; hasPractice: boolean },
  step: TutorStep,
): BrainAdvice {
  const base = {
    topicId: topic.topicId,
    subjectCode: topic.subjectCode,
    approved: topic.approved,
    brain: V43,
  };
  switch (step.kind) {
    case "none":
      return { ...base, advice: "not_led", hasPractice: topic.hasPractice };
    case "checkup":
      if (step.resume)
        return { ...base, advice: "activity", kind: "checkup", purpose: "resume", open: true };
      return {
        ...base,
        advice: "activity",
        kind: "checkup",
        // A check-up "memory_check" is the weekly filler check-up, not the fixed milestone check
        // (teaching may have come between): it is diagnosis, not a retention check.
        purpose: "diagnose",
      };
    case "journey":
      return {
        ...base,
        advice: "activity",
        kind: "journey",
        skillId: step.skillId,
        purpose:
          step.why === "carry_on"
            ? "resume"
            : step.why === "memory_check"
              ? "retention_check"
              : "teach",
        ...(step.why === "carry_on" ? { open: true } : {}),
      };
    case "step":
      return {
        ...base,
        advice: "activity",
        kind: "step",
        skillId: step.skillId,
        // The plan's own lesson/guided/retest steps: the check alone is the "independent" step
        // and the "retest"; everything else is teaching.
        purpose:
          step.step === "independent" || step.step === "retest" ? "independent_check" : "teach",
        strategy: `explanation-${step.explanation}`,
      };
    case "practice":
      return {
        ...base,
        advice: "activity",
        kind: "practice",
        skillId: step.skillId,
        purpose: "practice",
      };
    case "rest":
      if (step.why === "well_done") return { ...base, advice: "done" };
      // "today": nothing is due here today. That is not a safeguard and holds nothing.
      if (step.why === "today") return { ...base, advice: "nothing_due" };
      return { ...base, advice: "hold", why: "resting" };
  }
}
