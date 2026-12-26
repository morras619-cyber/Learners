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
import type { Db } from "@/db/client";
import { getLearnerDb } from "@/db/learner-db";
import { openTutorStep } from "@/diagnosis/held-steps";
import { homeMessagesFor } from "@/i18n/home";
import type { Inviter } from "@/i18n/invitations";
import { boardFor, homeInvitation, subjectStep, type Board } from "@/learning/planner/home";
import type { Candidate } from "@/learning/planner/types";
import { tutorNextStep, type TutorStep } from "@/learning/tutor";
import { missionsOn } from "@/missions/mission";
import { getConfig } from "@/lib/config";
import { inviterFor } from "@/lib/inviter";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import type { MobileLearner } from "@/lib/mobile-curriculum";

type Launch =
  | TutorStep
  | {
      kind: "topic";
      topicId: string;
      subjectCode: string;
      /** The round begins with its lesson ("Show me first"), or is the memory challenge. A phone
       *  that does not know these yet opens an ordinary round on the topic. */
      begin?: "lesson" | "memory";
    };
type Session = { deviceId: string; learner: MobileLearner };

/** What the child's one button opens now, and with the switch the board's own words. */
export async function phoneNext(
  db: Db,
  { deviceId, learner }: Session,
): Promise<{ next: Launch; board?: Board }> {
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) {
    const step = await tutorNextStep(db, learner, { allowDraftContent });
    return { next: await openTutorStep(db, learner, step, { allowDraftContent }) };
  }
  const m = homeMessagesFor(learner.language);
  // The parent's daily-mission setting also governs the invitation (founder decision 5, #38).
  const { board, activity } = (await missionsOn(db, learner.id))
    ? await homeInvitation(db, deviceId, learner, m, {
        allowDraftContent,
        inviter: inviterFor(learner),
      })
    : { board: boardFor(null, null, m), activity: null };
  const next = await openable(db, learner, launchOf(activity));
  return { next: withoutReason(next), board };
}

/** One step from the planner as the phone gets it: the board's words, and what the button opens. */
export type PhoneStep = { title: string; line: string; action: string; step: Launch };

/** Only what opening it needs: never why the Brain chose it. */
function withoutReason(step: Launch): Launch {
  const copy: Record<string, unknown> = { ...step };
  for (const key of ["why", "on", "skillIds"]) delete copy[key];
  return copy as Launch;
}

/**
 * The planner's one step inside a subject, for the phone's subject page, the end of a practice
 * round and a practice test's result: chosen by the website's own function. Null: none is offered.
 */
export async function phoneSubjectStep(
  db: Db,
  { deviceId, learner }: Session,
  subjectCode: string,
  opts: { topicIds?: readonly string[]; notYetIds?: readonly string[]; inviter?: Inviter } = {},
): Promise<PhoneStep | null> {
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) return null;
  const m = homeMessagesFor(learner.language);
  const found = await subjectStep(db, deviceId, learner, subjectCode, m, {
    ...opts,
    allowDraftContent,
  });
  if (!found) return null;
  const next = await openable(db, learner, launchOf(found.activity));
  const { title, mission, action } = found.board;
  return { title, line: mission, action, step: withoutReason(next) };
}

export async function mobileNextStep(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const db = getLearnerDb();
  const learner = auth.session.learner;
  const { next, board } = await phoneNext(db, auth.session);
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
    ...(board && { board: { title: board.title, line: board.mission, action: board.action } }),
  });
}

/** #114: a held "another way" is offered as the practice that stands in its place. */
const openable = async (db: Db, learner: MobileLearner, step: Launch): Promise<Launch> =>
  step.kind === "topic"
    ? step
    : openTutorStep(db, learner, step, { allowDraftContent: getConfig().allowDraftContent });

/** The planner's activity as something the phone can open. Its routes check everything again. */
function launchOf(a: Candidate | null): Launch {
  if (!a) return { kind: "none" };
  // Where the Brain leads, the launch detail is the tutor's own step (brain-v43.ts).
  if (a.source.startsWith("brain:") && a.detail) return a.detail as TutorStep;
  const alone = !!(a.detail as { alone?: true } | undefined)?.alone;
  const begin =
    a.source === "difficulty" && !alone
      ? "lesson"
      : a.source === "look_back"
        ? "memory"
        : undefined;
  return {
    kind: "topic",
    topicId: a.topicId,
    subjectCode: a.subjectCode,
    ...(begin && { begin }),
  };
}
