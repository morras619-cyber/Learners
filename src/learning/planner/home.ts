/**
 * A-PLN-2 (#38): the intelligent homepage's invitation, behind INTELLIGENT_HOME (off by default).
 *
 * The board shows ONE invitation from the shared recommendation planner (one Brain), through the
 * child-safe view only: no exclusion, reason, rest, difficulty or launch detail reaches the page.
 * The invitation opens the topic's own page, which works out again on the server what may start
 * now (server revalidation): the home never starts, resumes or records an activity itself, and
 * a declined invitation leaves no trace and no penalty. The planner reads and writes nothing more
 * than it does in the shadow comparison (A-PLN-1).
 */
import type { Db } from "@/db/client";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { displayTitle } from "@/components/kids/title";
import type { HomeMessages } from "@/i18n/home-en";
import { plannerFacts } from "./facts";
import { plan } from "./plan";
import type { Situation } from "./types";
import { childView, type ChildView } from "./view";

/** What the wooden board shows. */
export type Board = { title: string; mission: string; action: string; target: string };

/** Where "Choose" and "I'd like to do something else" lead: the six destinations. */
export const DESTINATIONS_ANCHOR = "#destinations";

type NoInvitation = keyof HomeMessages["noInvitation"];
const NO_INVITATION: Record<Situation, NoInvitation> = {
  first_login: "first_login",
  completed: "completed",
  nothing_due: "nothing_due",
  safeguard_rest: "safeguard_rest",
  holiday: "holiday",
  unavailable: "unavailable",
  // Situations that always have an invitation; listed so every situation has words.
  valid_resume: "unavailable",
  difficulty: "unavailable",
  retention_due: "unavailable",
  upcoming_assessment: "unavailable",
  brain_next: "unavailable",
};

/**
 * The board from the child view and the topic's names (pure, so every situation is tested).
 * With no invitation, or a topic the child may not see, it says so plainly and offers the six
 * destinations: never a pretend action.
 */
export function boardFor(
  view: ChildView | null,
  topic: { title: string; subjectName: string } | null,
  m: HomeMessages,
): Board {
  const invitation = view?.invitation;
  if (invitation && topic) {
    const words = m.invitation[invitation.continues ? "resume" : invitation.purpose];
    return {
      title: words.title,
      mission: words.line(displayTitle(topic.title), topic.subjectName),
      action: words.action,
      target: `/kids/topics/${invitation.topicId}`,
    };
  }
  const words = m.noInvitation[NO_INVITATION[view?.situation ?? "unavailable"]];
  return { title: words.title, mission: words.line, action: m.choose, target: DESTINATIONS_ANCHOR };
}

type Child = Parameters<typeof learnerOptions>[0] & { id: string };

/**
 * The board for a signed-in child. The parent is the one who set up the child's phone or
 * browser; the planner checks the guardian link again (getChild), so another family's child
 * can never be read. Any failure gives the plain "unavailable" board (LE2 section 6).
 */
export async function homeBoard(
  db: Db,
  deviceId: string,
  child: Child,
  m: HomeMessages,
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<Board> {
  try {
    // Defence in depth: requireChild already turns away an unlinked phone.
    const device = await db.familyDevice.findFirst({
      where: { id: deviceId, revokedAt: null },
      select: { userId: true },
    });
    if (!device) return boardFor(null, null, m);
    const view = childView(plan(await plannerFacts(db, device.userId, child.id, opts), "home"));
    const id = view.invitation?.topicId;
    const topic = id
      ? await topicForLearner(db, id, learnerOptions(child, opts.allowDraftContent))
      : null;
    return boardFor(view, topic && { title: topic.title, subjectName: topic.subject.name }, m);
  } catch (error) {
    console.error("intelligent home: falling back to the plain board", error);
    return boardFor(null, null, m);
  }
}
