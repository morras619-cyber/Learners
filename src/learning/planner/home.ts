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
import { childTopicName } from "@/lib/topic-name";
import type { HomeMessages } from "@/i18n/home-en";
import { logServerError } from "@/lib/server-log";
import { howManyFirst } from "@/i18n/how-many-questions";
import { invitationFor, type Inviter } from "@/i18n/invitations";
import { missionsOn } from "@/missions/mission";
import { checkupSize } from "./checkup-size";
import { plannerFacts, type FactsOpts } from "./facts";
import { plan } from "./plan";
import { isHoliday, type Candidate, type Situation } from "./types";
import { childView, type ChildView } from "./view";

/** What the wooden board shows. */
export type Board = {
  title: string;
  mission: string;
  action: string;
  target: string;
  /** Only with the draft mascot library (`inviter`): `title` is then its curiosity hook. Its
   *  greeting by nickname (not for Grades 1-3), and its words for the equal other choice. */
  mascot?: { greeting?: string; other: { short: string; name: string } };
  /** The activity's subject, for Grades 1-3: they see its picture and name, not `mission`. */
  subject?: { code: string; name: string };
};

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
  topic: { title: string; subjectName: string; subjectCode?: string } | null,
  m: HomeMessages,
  inviter?: Inviter,
): Board {
  const invitation = view?.invitation;
  if (invitation && topic) {
    const purpose = invitation.continues ? "resume" : invitation.purpose;
    const target = `/kids/topics/${invitation.topicId}`;
    const subject = topic.subjectCode && {
      subject: { code: topic.subjectCode, name: topic.subjectName },
    };
    if (inviter) {
      const w = invitationFor(inviter, purpose, displayTitle(topic.title), topic.subjectName);
      return {
        title: w.hook,
        mission: w.purpose,
        action: w.action,
        target,
        mascot: { greeting: w.greeting, other: w.other },
        ...subject,
      };
    }
    const words = m.invitation[purpose];
    return {
      title: words.title,
      mission: words.line(displayTitle(topic.title), topic.subjectName),
      action: words.action,
      target,
      ...subject,
    };
  }
  const words = m.noInvitation[NO_INVITATION[view?.situation ?? "unavailable"]];
  return { title: words.title, mission: words.line, action: m.choose, target: DESTINATIONS_ANCHOR };
}

type Child = Parameters<typeof learnerOptions>[0] & { id: string };

/** "A few questions", said truly: how many a new check-up starts with, when only one or two. */
async function withCount(db: Db, child: Child, a: Candidate, topic: string, b: Board, o: HomeOpts) {
  if (a.kind !== "checkup" || a.purpose !== "diagnose") return b;
  const count = await checkupSize(db, child, a.topicId, o);
  const { gradeNumber } = child;
  // The youngest read a short note; the topic's own page says the rest.
  const long = gradeNumber <= 3 && topic.split(/\s+/).length > 4;
  const line = howManyFirst(child.language ?? "en", count, long ? null : topic);
  return line ? { ...b, mission: line } : b;
}

/** The parent who set up the child's phone or browser, or null (defence in depth). */
async function parentOf(db: Db, deviceId: string) {
  const device = await db.familyDevice.findFirst({
    where: { id: deviceId, revokedAt: null },
    select: { userId: true },
  });
  return device?.userId ?? null;
}

/**
 * The planner's invitation inside one subject (LE1, LE4: after a practice test, and on the
 * subject's own page): the same Brain, holds and rules as the board, limited to the subject the
 * child chose. After a test or a round (`topicIds`), an eligible step on one of its topics comes
 * before the subject's first one; after a test, a topic where not every answer was right yet
 * (`notYetIds`) comes first of all (LE4.16). That only chooses between steps the planner already
 * allows: a mark never makes a step, lifts a rest or changes what we know about the child.
 * Null when there is nothing to offer, the parent switched suggestions off, it is a school
 * holiday, or anything fails: the page then simply leaves it out.
 */
export async function subjectInvitation(
  db: Db,
  deviceId: string,
  child: Child,
  subjectCode: string,
  m: HomeMessages,
  opts: SubjectOpts,
): Promise<Board | null> {
  return (await subjectStep(db, deviceId, child, subjectCode, m, opts))?.board ?? null;
}

/** `inviter`: speak with the draft mascot library (src/lib/inviter.ts); absent, today's words. */
type HomeOpts = FactsOpts & { inviter?: Inviter };
type SubjectOpts = HomeOpts & {
  topicIds?: readonly string[];
  notYetIds?: readonly string[];
};

/**
 * The same invitation with, for the server only, the activity behind it, as homeInvitation does
 * for the board: the phone opens that activity (src/lib/mobile-tutor.ts), chosen here once for
 * both apps.
 */
export async function subjectStep(
  db: Db,
  deviceId: string,
  child: Child,
  subjectCode: string,
  m: HomeMessages,
  opts: SubjectOpts,
): Promise<{ board: Board; activity: Candidate } | null> {
  try {
    const [parentId, allowed] = await Promise.all([
      parentOf(db, deviceId),
      missionsOn(db, child.id),
    ]);
    if (!parentId || !allowed) return null;
    const facts = await plannerFacts(db, parentId, child.id, opts);
    if (isHoliday(facts.dayKind)) return null;
    const p = plan(facts, "subject", subjectCode);
    const steps = p.primary ? [p.primary, ...p.alternatives] : [];
    // A next topic after a finished one is reached only through its own (last) place: a round on it
    // never puts it before a memory check or teaching that is due (FD-0064, behaviour 4).
    const on = (ids?: readonly string[]) =>
      steps.find((s) => s.source !== "next_topic" && ids?.includes(s.topicId));
    const step = on(opts.notYetIds) ?? on(opts.topicIds) ?? steps[0];
    if (!step) return null;
    const topic = await topicForLearner(
      db,
      step.topicId,
      learnerOptions(child, opts.allowDraftContent),
    );
    if (!topic) return null;
    const title = childTopicName(child)(topic.title);
    const board = boardFor(
      childView({ ...p, primary: step }),
      { title, subjectName: topic.subject.name },
      m,
      opts.inviter,
    );
    return {
      board: await withCount(db, child, step, displayTitle(title), board, opts),
      activity: step,
    };
  } catch (error) {
    logServerError(error, { event: "subject_invitation" });
    return null;
  }
}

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
  opts: HomeOpts,
): Promise<Board> {
  return (await homeInvitation(db, deviceId, child, m, opts)).board;
}

/**
 * The same board with, for the server only, the activity behind it (null: nothing to invite to).
 * The phone's Start learning button (src/lib/mobile-tutor.ts) opens that activity, so the phone
 * and the website always invite to the same thing.
 */
export async function homeInvitation(
  db: Db,
  deviceId: string,
  child: Child,
  m: HomeMessages,
  opts: HomeOpts,
): Promise<{ board: Board; activity: Candidate | null }> {
  const none = { board: boardFor(null, null, m), activity: null };
  try {
    // Defence in depth: requireChild already turns away an unlinked phone.
    const parentId = await parentOf(db, deviceId);
    if (!parentId) return none;
    const p = plan(await plannerFacts(db, parentId, child.id, opts), "home");
    const view = childView(p);
    const id = view.invitation?.topicId;
    const topic = id
      ? await topicForLearner(db, id, learnerOptions(child, opts.allowDraftContent))
      : null;
    const title = topic ? childTopicName(child)(topic.title) : "";
    const board = boardFor(
      view,
      topic && { title, subjectName: topic.subject.name, subjectCode: topic.subject.code },
      m,
      opts.inviter,
    );
    if (!topic || !p.primary) return { board, activity: topic ? p.primary : null };
    return {
      board: await withCount(db, child, p.primary, displayTitle(title), board, opts),
      activity: p.primary,
    };
  } catch (error) {
    logServerError(error, { event: "intelligent_home" });
    return none;
  }
}
