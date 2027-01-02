/**
 * The child's home page (LE1.03, LE2.02, LE2.03, LE2.14), worked out once for the website and the
 * phone: the one invitation from the shared planner, the six destinations, the subjects and every
 * word on the page. The website (src/app/kids/home/page.tsx) and the phone
 * (GET /api/mobile/v1/home) only draw it, so they cannot say or offer different things. Used only
 * with the intelligent homepage switch on. It reads; it never starts or records anything.
 */
import type { Db } from "@/db/client";
import { learnerOptions, subjectsForGrade, topicForLearner } from "@/curriculum/browse";
import { messagesFor } from "@/i18n";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { homeMessagesFor } from "@/i18n/home";
import { homeworkMessagesFor } from "@/i18n/homework";
import { invitationLibrary } from "@/i18n/invitations";
import { notOpenYet } from "@/i18n/not-open-yet";
import { boardFor, homeInvitation } from "@/learning/planner/home";
import type { FactsOpts } from "@/learning/planner/facts";
import type { Candidate } from "@/learning/planner/types";
import { addDays, childCalendar, isReminderDue, todayInSA } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { gradeGroup } from "@/lib/grade-group";
import { inviterFor } from "@/lib/inviter";
import type { MobileLearner } from "@/lib/mobile-curriculum";
import { missionsOn } from "@/missions/mission";

/** The signed-in child, as both sessions (website and phone) have them. */
type Session = { deviceId: string; learner: MobileLearner };
export type HomeSession = Session & { learner: { nickname: string; avatarKey: string } };

/** What this screen cannot open (planner/facts.ts): an older phone app has no skill check. */
type Surface = Pick<FactsOpts, "noChecks">;

/** The six LE2 destinations, in the approved order. */
export const DESTINATIONS = [
  "learn",
  "exams",
  "homework",
  "world",
  "calendar",
  "progress",
] as const;
export type DestinationId = (typeof DESTINATIONS)[number];
export type Destination = {
  id: DestinationId;
  label: string;
  /** One small line; null where the youngest see only a picture and a name. */
  note: string | null;
  /** False: not there yet, so the tile says so instead of leading nowhere. */
  ready: boolean;
};

/**
 * The one invitation. The parent's daily-mission setting also governs it (founder decision 5, #38
 * comment 8037029768): with missions off, the plain choice, never a suggestion they switched off.
 */
export async function childInvitation(
  db: Db,
  { deviceId, learner }: Session,
  surface: Surface = {},
) {
  const m = homeMessagesFor(learner.language);
  if (!(await missionsOn(db, learner.id)))
    return { board: boardFor(null, null, m), activity: null };
  return homeInvitation(db, deviceId, learner, m, {
    ...surface,
    allowDraftContent: getConfig().allowDraftContent,
    inviter: inviterFor(learner),
  });
}

/**
 * The tap on the invitation, for the website and the phone (#67 gap 11, LE2.13): the one planner
 * is asked again, so a page left open never starts what is no longer offered. "stay": the parent
 * switched suggestions off, or the child has no such topic. "topic": the invitation has changed,
 * so the page of the topic the child tapped opens and nothing starts.
 */
export async function invitationAtTap(
  db: Db,
  session: Session,
  shownTopicId: string,
  surface: Surface = {},
): Promise<
  | { go: "activity"; activity: Candidate }
  | { go: "topic"; topicId: string; subjectCode: string }
  | { go: "stay" }
> {
  const { learner } = session;
  if (!(await missionsOn(db, learner.id))) return { go: "stay" };
  const { activity } = await childInvitation(db, session, surface);
  if (activity?.topicId === shownTopicId) return { go: "activity", activity };
  const opts = learnerOptions(learner, getConfig().allowDraftContent);
  const topic = await topicForLearner(db, shownTopicId, opts);
  return topic
    ? { go: "topic", topicId: topic.id, subjectCode: topic.subject.code }
    : { go: "stay" };
}

/** Everything the home page shows. `world`: whether the caller can open Wraggies World now. */
export async function homeView(
  db: Db,
  session: HomeSession,
  { world, ...surface }: { world: boolean } & Surface,
) {
  const { learner } = session;
  const { allowDraftContent } = getConfig();
  const m = messagesFor(learner.language);
  const h = homeMessagesFor(learner.language);
  const grades = gradeGroup(learner.gradeNumber);
  const { board, activity } = await childInvitation(db, session, surface);
  const { subjects, showsDraft } = await subjectsForGrade(
    db,
    learnerOptions(learner, allowDraftContent),
  );
  // The calendar tile's line: a reminder that is due, or simply what is coming up.
  const today = todayInSA();
  const week = await childCalendar(db, learner.id, today, addDays(today, 7));
  const calendarDue = week.some((e) => isReminderDue(e, today));

  const n = h.sketch.notes;
  // Draft help: only where drafts may be shown (the Homework Helper itself checks the same).
  const notes: Record<DestinationId, string | null> = {
    learn: n.learn,
    exams: n.exams,
    homework: allowDraftContent ? homeworkMessagesFor(learner.language).note : null,
    world: world ? n.world : null,
    calendar: calendarDue ? m.calendar.dontForget : m.calendar.comingUp,
    progress: childProgressMessagesFor(learner.language).note,
  };
  const destinations = DESTINATIONS.map((id): Destination => {
    const ready = notes[id] !== null;
    // The youngest get a picture and a name: only a line that changes something stays (LE1.08).
    const quiet = grades === "young" && ready && !(id === "calendar" && calendarDue);
    return { id, label: h.destinations[id], note: quiet ? null : (notes[id] ?? n.soon), ready };
  });
  const names = m.names as Record<string, string>;
  const other = board.mascot?.other ?? h.somethingElse;
  return {
    activity,
    board,
    grades,
    avatar: learner.avatarKey,
    buddyName: Object.hasOwn(names, learner.avatarKey) ? names[learner.avatarKey] : "",
    greeting: m.kids.hi(learner.nickname),
    grade: m.kids.grade(learner.gradeNumber),
    somethingElse: { label: other.short, name: other.name },
    destinations,
    subjects: subjects.map((s) => ({ code: s.code, name: s.name })),
    showsDraft,
    words: {
      homeName: h.sketch.homeName,
      logoAlt: h.sketch.logoAlt,
      prototype: h.sketch.prototype,
      warning: m.prototype,
      // LE1.08: the grade group's own words only where the draft library may be shown.
      pinned:
        grades !== "middle" && inviterFor(learner)
          ? invitationLibrary(learner.language).page[grades].pinned
          : h.sketch.pinned,
      subjects: m.kids.whatToLearn,
      noSubjects: m.kids.nothingForGrade,
      later: notOpenYet(learner.language),
      soon: n.soon,
      close: h.close,
      logOut: m.kids.logOut,
    },
  };
}
