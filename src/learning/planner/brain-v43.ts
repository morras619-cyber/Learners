/**
 * The v4.3 Brain's answers, in the planner's Brain-neutral words. This is the ONLY planner file
 * that knows the v4.3 tutor's shape. It is a pure translation: no rule, order or threshold is
 * added here. A later approved Brain gets its own translation (or produces BrainAdvice itself),
 * and the planner and every surface pick it up unchanged.
 */
import type { TutorStep } from "../tutor";
import type { BrainAdvice } from "./types";

export const V43 = "v4.3";

export function adviceFromTutor(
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
        purpose: step.why === "memory_check" ? "retention_check" : "diagnose",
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
      return { ...base, advice: "hold", why: step.why === "grown_up" ? "resting" : "stopped" };
  }
}
