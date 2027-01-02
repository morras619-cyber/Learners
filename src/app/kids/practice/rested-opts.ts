import { getLearnerDb } from "@/db/learner-db";
import { challengeRests } from "@/learning/planner/practice-rests";
import { getConfig } from "@/lib/config";

/**
 * Question 373: what the quick, memory and mastery challenges may use on the website. With the
 * intelligent homepage switch, what the Brain rests or holds today is named, so no challenge asks
 * about it (the same as the phone and practice tests). Give a topic id, or subject codes.
 */
export async function restedOpts(
  learner: Parameters<typeof challengeRests>[1],
  on: string | { subjects: string[] },
) {
  const { allowDraftContent, intelligentHome } = getConfig();
  if (!intelligentHome) return { allowDraftContent };
  const where =
    typeof on === "string"
      ? [{ topicId: on }]
      : on.subjects.map((subjectCode) => ({ subjectCode }));
  const all = [];
  for (const w of where)
    all.push(await challengeRests(getLearnerDb(), learner, w, { allowDraftContent }));
  return {
    allowDraftContent,
    resting: new Set(all.flatMap((r) => [...r.resting])),
    heldObjectives: new Set(all.flatMap((r) => [...r.heldObjectives])),
  };
}
