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
import { z } from "zod";
import type { Db } from "@/db/client";
import { getLearnerDb } from "@/db/learner-db";
import { openTutorStep } from "@/diagnosis/held-steps";
import { homeMessagesFor } from "@/i18n/home";
import type { Inviter } from "@/i18n/invitations";
import { subjectStep, type Board } from "@/learning/planner/home";
import { isQuiet, skillOf } from "@/learning/planner/plan";
import type { Candidate } from "@/learning/planner/types";
import { tutorNextStep, type TutorStep } from "@/learning/tutor";
import { getConfig } from "@/lib/config";
import { childInvitation, homeView, invitationAtTap } from "@/lib/home-view";
import { testWithParts } from "@/exams/test-parts";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import type { MobileLearner } from "@/lib/mobile-curriculum";
import { mobileBody } from "@/lib/mobile-device-api";

type Launch =
  | TutorStep
  | {
      kind: "topic";
      topicId: string;
      subjectCode: string;
      /** The round begins with its lesson ("Show me first"), is the memory challenge, or asks
       *  a few new questions (the shared skill step, or after a practice test), or ("fresh" too) is an ordinary round that
       *  the app invites to and that leaves parts out (planner/home.ts, `quietHere`). A phone
       *  that does not know these yet opens an ordinary round on the topic. */
      begin?: "lesson" | "memory" | "fresh";
      /** The child's own test of which only some parts of this topic are asked (#176). */
      forTest?: string;
    };
/** `keeps`: this build of the app can do a check of the shared skill step (mobile-api.ts). */
type Session = { deviceId: string; learner: MobileLearner; keeps?: boolean };

/** What the planner is told for every phone screen (planner/facts.ts, `noChecks`). */
export const onPhone = ({ keeps }: Pick<Session, "keeps">) => ({ noChecks: !keeps });

/** What the child's one button opens now, and with the switch the board's own words. */
export async function phoneNext(
  db: Db,
  session: Session,
): Promise<{ next: Launch; board?: Board }> {
  const { learner } = session;
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) {
    const step = await tutorNextStep(db, learner, { allowDraftContent });
    return { next: await openTutorStep(db, learner, step, { allowDraftContent }) };
  }
  const { board, activity } = await childInvitation(db, session, onPhone(session));
  return { next: await phoneLaunch(db, learner, activity), board };
}

/** What the phone opens for the planner's activity. */
export const phoneLaunch = async (db: Db, learner: MobileLearner, activity: Candidate | null) => {
  const step = withoutReason(await openable(db, learner, launchOf(activity)));
  // A coming test of which only some parts of the topic are asked: a round on those (#176).
  const forTest =
    activity && step.kind === "topic" && !activity.source.startsWith("brain:") && !skillOf(activity)
      ? await testWithParts(db, learner.id, activity)
      : null;
  return forTest ? { ...step, forTest } : step;
};

/**
 * GET home (LE2.14): the website's own home page for this child, with what the one invitation
 * opens. Only with the intelligent homepage switch; without it the phone keeps its earlier home.
 */
export async function mobileHome(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const { intelligentHome, pizzaShop } = getConfig();
  if (!intelligentHome) return mobileJson({ error: "not_available" }, 404);
  const db = getLearnerDb();
  const { activity, board, showsDraft, ...page } = await homeView(db, auth.session, {
    world: pizzaShop,
    ...onPhone(auth.session),
  });
  return mobileJson({
    version: 1,
    ...page,
    showsDraft,
    board: {
      title: board.title,
      line: board.mission,
      action: board.action,
      // The mascot's own words: the title is then its hook, said big.
      hook: !!board.mascot,
      subject: board.subject ?? null,
    },
    next: await phoneLaunch(db, auth.session.learner, activity),
  });
}

const Tap = z
  .object({ topicId: z.uuid(), subjectCode: z.string().min(1).max(20).optional() })
  .strict();

/**
 * POST home {topicId, subjectCode?}: the child tapped an invitation, on the home or (with
 * `subjectCode`) on that subject's page. The server asks the one planner again, as the website
 * does at the tap, and answers what to do now. It starts nothing: the start routes check again.
 */
export async function mobileInvitationTap(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  if (!getConfig().intelligentHome) return mobileJson({ error: "not_available" }, 404);
  const input = Tap.safeParse(await mobileBody(request));
  if (!input.success) return mobileJson({ error: "invalid_request" }, 400);
  const { topicId, subjectCode } = input.data;
  const db = getLearnerDb();
  const learner = auth.session.learner;
  if (subjectCode) {
    // The child is on the subject's own page already: a changed invitation simply shows anew there.
    const step = (await phoneSubjectStep(db, auth.session, subjectCode))?.step;
    return mobileJson(
      step && "topicId" in step && step.topicId === topicId
        ? { version: 1, go: "activity", next: step }
        : { version: 1, go: "stay" },
    );
  }
  const tap = await invitationAtTap(db, auth.session, topicId, onPhone(auth.session));
  if (tap.go !== "activity") return mobileJson({ version: 1, ...tap });
  const next = await phoneLaunch(db, learner, tap.activity);
  return mobileJson({ version: 1, go: "activity", next });
}

/** One step from the planner as the phone gets it: the board's words, and what the button opens. */
export type PhoneStep = {
  title: string;
  line: string;
  action: string;
  /** The equal other choice (LE2 section 4), in the words of the website. */
  other: { short: string; name: string };
  step: Launch;
};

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
  { deviceId, learner, keeps }: Session,
  subjectCode: string,
  opts: { topicIds?: readonly string[]; notYetIds?: readonly string[]; inviter?: Inviter } = {},
): Promise<PhoneStep | null> {
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) return null;
  const m = homeMessagesFor(learner.language);
  const found = await subjectStep(db, deviceId, learner, subjectCode, m, {
    ...opts,
    ...onPhone({ keeps }),
    allowDraftContent,
  });
  if (!found) return null;
  const next = await openable(db, learner, launchOf(found.activity));
  const { title, mission, action, mascot } = found.board;
  const other = mascot?.other ?? m.somethingElse;
  return { title, line: mission, action, other, step: withoutReason(next) };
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
export function launchOf(a: Candidate | null): Launch {
  if (!a) return { kind: "none" };
  // Where the Brain leads, the launch detail is the tutor's own step (brain-v43.ts).
  if (a.source.startsWith("brain:") && a.detail) return a.detail as TutorStep;
  const alone = !!(a.detail as { alone?: true } | undefined)?.alone;
  const begin =
    a.source === "difficulty" && !alone
      ? "lesson"
      : a.source === "look_back"
        ? "memory"
        : a.source === "test_check" || skillOf(a) || isQuiet(a)
          ? "fresh"
          : undefined;
  return {
    kind: "topic",
    topicId: a.topicId,
    subjectCode: a.subjectCode,
    ...(begin && { begin }),
  };
}
