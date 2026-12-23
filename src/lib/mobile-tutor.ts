/**
 * GET /api/mobile/v1/next (founder direction, 18 December 2026): the one activity the child's
 * single "Start learning" button opens, decided by the tutor (src/learning/tutor.ts) from the
 * existing Educational Brain. The phone decides nothing: it opens what this names, through the
 * existing check-up, lesson, step and journey routes, which check everything again.
 */
import { getDb } from "@/db/client";
import { tutorNextStep } from "@/learning/tutor";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";

export async function mobileNextStep(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const db = getDb();
  const learner = auth.session.learner;
  const allowDraftContent = getConfig().allowDraftContent;
  const next = await tutorNextStep(db, learner, { allowDraftContent });
  let skillName: string | null = null;
  if ("skillId" in next) {
    const skill = await db.diagnosticSkill.findUnique({
      where: { id: next.skillId },
      select: { childName: true, childNameAf: true },
    });
    if (skill) skillName = learner.language === "af" ? skill.childNameAf : skill.childName;
  }
  // Grade 6 fractions content is still a draft: the phone shows the prototype banner.
  return mobileJson({ version: 1, next, skillName, showsDraft: next.kind !== "none" });
}
