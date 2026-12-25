import { getDb } from "@/db/client";
import { restingTopics } from "@/learning/planner/practice-rests";
import { getConfig } from "@/lib/config";

/**
 * Question 373: what the quick, memory and mastery challenges may use on the website. With the
 * intelligent homepage switch, the topics the Brain rests today are named, so no challenge asks
 * about them (the same rests as the phone and practice tests). Give a topic id, or subject codes.
 */
export async function restedOpts(
  learner: Parameters<typeof restingTopics>[1],
  on: string | { subjects: string[] },
) {
  const { allowDraftContent, intelligentHome } = getConfig();
  if (!intelligentHome) return { allowDraftContent };
  const where =
    typeof on === "string"
      ? [{ topicId: on }]
      : on.subjects.map((subjectCode) => ({ subjectCode }));
  const resting = new Set<string>();
  for (const w of where)
    for (const id of await restingTopics(getDb(), learner, w, { allowDraftContent }))
      resting.add(id);
  return { allowDraftContent, resting };
}
