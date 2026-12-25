/**
 * GET /api/mobile/v1/next (founder direction, 18 December 2026): the one activity the child's
 * single "Start learning" button opens, decided by the tutor (src/learning/tutor.ts) from the
 * existing Educational Brain. The phone decides nothing: it opens what this names, through the
 * existing check-up, lesson, step and journey routes, which check everything again.
 *
 * With the intelligent homepage switch the shared planner decides instead (#67 gap 1), exactly as
 * on the website's board, for every subject: `next` is the planner's own invitation (a tutor step
 * where the Brain leads, or `topic`: everyday practice on that topic) and `board` holds the
 * board's own words. No exclusion, rest or other reason is ever sent.
 */
import { getDb } from "@/db/client";
import { homeMessagesFor } from "@/i18n/home";
import { boardFor, homeInvitation } from "@/learning/planner/home";
import type { Candidate } from "@/learning/planner/types";
import { tutorNextStep, type TutorStep } from "@/learning/tutor";
import { missionsOn } from "@/missions/mission";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";

export async function mobileNextStep(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const db = getDb();
  const learner = auth.session.learner;
  const allowDraftContent = getConfig().allowDraftContent;
  let next: TutorStep | { kind: "topic"; topicId: string; subjectCode: string };
  let board: { title: string; line: string; action: string } | undefined;
  if (getConfig().intelligentHome) {
    const m = homeMessagesFor(learner.language);
    // The parent's daily-mission setting also governs the invitation (founder decision 5, #38).
    const invited = (await missionsOn(db, learner.id))
      ? await homeInvitation(db, auth.session.deviceId, learner, m, { allowDraftContent })
      : { board: boardFor(null, null, m), activity: null };
    next = launchOf(invited.activity);
    board = {
      title: invited.board.title,
      line: invited.board.mission,
      action: invited.board.action,
    };
  } else next = await tutorNextStep(db, learner, { allowDraftContent });
  let skillName: string | null = null;
  if ("skillId" in next) {
    const skill = await db.diagnosticSkill.findUnique({
      where: { id: next.skillId },
      select: { childName: true, childNameAf: true },
    });
    if (skill) skillName = learner.language === "af" ? skill.childNameAf : skill.childName;
  }
  // Grade 6 fractions content is still a draft: the phone shows the prototype banner.
  return mobileJson({
    version: 1,
    next,
    skillName,
    showsDraft: next.kind !== "none",
    ...(board && { board }),
  });
}

/** The planner's activity as something the phone can open. Its routes check everything again. */
function launchOf(
  a: Candidate | null,
): TutorStep | { kind: "topic"; topicId: string; subjectCode: string } {
  if (!a) return { kind: "none" };
  // Where the Brain leads, the launch detail is the tutor's own step (brain-v43.ts).
  if (a.source.startsWith("brain:") && a.detail) return a.detail as TutorStep;
  return { kind: "topic", topicId: a.topicId, subjectCode: a.subjectCode };
}
