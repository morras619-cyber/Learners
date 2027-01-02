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
import { getConfig } from "@/lib/config";
import { childTopicName } from "@/lib/topic-name";
import { helpOfferFor } from "@/i18n/help-offer";
import { homeMessagesFor } from "@/i18n/home";
import type { HomeMessages } from "@/i18n/home-en";
import { logServerError } from "@/lib/server-log";
import { howManyFirst } from "@/i18n/how-many-questions";
import { kindNameFor } from "@/i18n/kind-names";
import { invitationFor, type Inviter } from "@/i18n/invitations";
import { missionsOn } from "@/missions/mission";
import { FOR_THE_CHILD } from "@/practice/brain-states";
import { kindIn } from "@/practice/lesson-first";
import { checkupSize } from "./checkup-size";
import { plannerFacts, type FactsOpts } from "./facts";
import {
  isQuiet,
  NO_WAY_LEFT,
  plan,
  quietOn,
  skillOf,
  WAYS_TRIED,
  type HelpWay,
  type Reason,
} from "./plan";
import { skillStepOn } from "./skill-check";
import { testChecks } from "./test-check";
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
  /** An ordinary round that leaves parts out: the link then says that the app invited to it. */
  invited?: true;
  /** The activity's subject, for Grades 1-3: they see its picture and name, not `mission`. */
  subject?: { code: string; name: string };
};

/** The page a board's button opens. */
export const linkOf = (b: Pick<Board, "target" | "invited">) =>
  b.invited ? `${b.target}?invited=1` : b.target;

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

/** Which way of helping an activity is, when it is the planner's own help round. */
const wayOf = (a: Candidate): HelpWay | null =>
  a.source === "difficulty" ? ((a.detail as { way?: HelpWay } | undefined)?.way ?? null) : null;

/**
 * The shared skill step in the words its purpose already has, with the name of the kind of question
 * in place of the topic's. Null: another step, one begun already, or a kind without a name.
 */
function skillWords(language: string | undefined, a: Candidate) {
  const skill = a.inProgress ? null : skillOf(a);
  const kind = skill && kindNameFor(kindIn(skill.kind), language ?? "en");
  if (!skill || !kind) return null;
  const { title, line, action } = homeMessagesFor(language).invitation[a.purpose];
  const mission = line(kind, "");
  // One line for a page that is about the topic already.
  return { title, mission, action, short: skill.step === "later" ? `${title} ${kind}` : mission };
}

/**
 * The planner's own two offers in their own words (help-offer.ts); everything else keeps the words
 * of its purpose. A help round already begun today is simply carried on with. Looking back leads to
 * the subject's page, where the memory challenge itself is.
 */
function ownWords(
  child: Child,
  a: Candidate,
  topic: { title: string; subjectName: string },
  b: Board,
): Board {
  const w = helpOfferFor(child.language ?? "en");
  if (a.source === "look_back")
    return {
      ...b,
      title: w.lookBack.title,
      mission: w.lookBack.line(topic.subjectName),
      action: w.lookBack.action,
      target: `/kids/subjects/${a.subjectCode}`,
    };
  const skill = skillWords(child.language, a);
  if (skill) return { ...b, title: skill.title, mission: skill.mission, action: skill.action };
  const way = wayOf(a);
  if (!way || a.inProgress) return b;
  // The youngest read a short note: a long topic name stands on the topic's own page.
  const long = child.gradeNumber <= 3 && topic.title.split(/\s+/).length > 4;
  return {
    ...b,
    title: w[way].title,
    mission: long ? topic.subjectName : w[way].line(topic.title),
    action: w[way].action,
  };
}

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

/** What the planner knows, for the child's own screens: with the topics the Brain covers in part. */
const childFacts = (db: Db, parentId: string, childId: string, opts: FactsOpts) =>
  plannerFacts(db, parentId, childId, { ...opts, ...FOR_THE_CHILD });

/**
 * At the tap on an ordinary invitation: the parts of this topic such a round leaves out now (plan.ts,
 * `quietParts`), worked out again. Only for what the app invites to; empty with SKILL_STEP off.
 */
export async function quietHere(
  db: Db,
  deviceId: string,
  child: { id: string },
  topicId: string,
  opts: FactsOpts,
): Promise<ReadonlySet<string>> {
  const parentId = skillStepOn(opts) ? await parentOf(db, deviceId) : null;
  if (!parentId) return new Set();
  return new Set(
    quietOn(await childFacts(db, parentId, child.id, opts), topicId)?.objectives ?? [],
  );
}

/** The parent who set up the child's phone or browser, or null (defence in depth). */
export async function parentOf(db: Db, deviceId: string) {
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
    const facts = await childFacts(db, parentId, child.id, opts);
    if (isHoliday(facts.dayKind)) return null;
    const p = plan(facts, "subject", subjectCode);
    const steps = p.primary ? [p.primary, ...p.alternatives] : [];
    // A next topic after a finished one is reached only through its own (last) place: a round on it
    // never puts it before a memory check or teaching that is due (FD-0064, behaviour 4).
    const on = (ids?: readonly string[]) =>
      steps.find((s) => s.source !== "next_topic" && ids?.includes(s.topicId));
    // What the planner puts first for a reason of its own (help on what is hard, a test tomorrow,
    // work begun today, looking back once the class work of today is done) is not put aside for
    // more of the topic the child has just worked on, so every surface offers the same.
    const first = p.chosenBy && LEADS.includes(p.chosenBy) ? p.primary : null;
    const step = on(opts.notYetIds) ?? first ?? on(opts.topicIds) ?? steps[0];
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
    const names = { title: displayTitle(title), subjectName: topic.subject.name };
    const shown = ownWords(child, step, names, board);
    return {
      board: await withCount(
        db,
        child,
        step,
        names.title,
        isQuiet(step) ? { ...shown, invited: true } : shown,
        opts,
      ),
      activity: step,
    };
  } catch (error) {
    logServerError(error, { event: "subject_invitation" });
    return null;
  }
}

/** What a study card says and opens, when that is more than an ordinary round on the topic. */
export type StudyStep = { title: string; action: string; activity: Candidate };

/**
 * The planner's own step on each of these topics, for today's study session (#176): the lesson, the
 * second way, the fresh check or the Brain's step that is right for the topic now. A topic without
 * one is simply practised as before. The same Brain, holds and rules as the board; one reading.
 */
export async function studySteps(
  db: Db,
  deviceId: string,
  child: Child,
  topics: readonly { id: string; subjectCode: string }[],
  m: HomeMessages,
  opts: FactsOpts,
): Promise<Map<string, StudyStep>> {
  const out = new Map<string, StudyStep>();
  if (topics.length === 0 || !getConfig().intelligentHome) return out;
  try {
    const [parentId, allowed] = await Promise.all([
      parentOf(db, deviceId),
      missionsOn(db, child.id),
    ]);
    if (!parentId || !allowed) return out;
    const facts = await childFacts(db, parentId, child.id, opts);
    if (isHoliday(facts.dayKind)) return out;
    const w = helpOfferFor(child.language ?? "en");
    for (const [code, mine] of Map.groupBy(topics, (t) => t.subjectCode)) {
      const p = plan(facts, "subject", code);
      const steps = p.primary ? [p.primary, ...p.alternatives] : [];
      for (const { id } of mine) {
        const activity = steps.find((c) => c.topicId === id && !ORDINARY.includes(c.source));
        if (!activity) continue;
        const way = activity.inProgress ? null : wayOf(activity);
        const { title, action } = way
          ? w[way]
          : m.invitation[activity.inProgress ? "resume" : activity.purpose];
        const named = skillWords(child.language, activity)?.short;
        out.set(id, { title: named ?? title, action, activity });
      }
    }
    return out;
  } catch (error) {
    logServerError(error, { event: "study_steps" });
    return new Map();
  }
}

/** The topic's own page: the shared skill step, or the fresh check after a practice test, when the planner has one here. */
export async function freshCheckHere(
  db: Db,
  deviceId: string,
  child: Child & Parameters<typeof testChecks>[1],
  topic: { id: string; subject: { code: string } },
  opts: FactsOpts,
): Promise<StudyStep | null> {
  // Asked first by itself: on most days there is none, and the planner need not be read.
  const any = await testChecks(db, child, opts).catch(() => []);
  if (!skillStepOn(opts) && !any.some((t) => t.topicId === topic.id)) return null;
  const m = homeMessagesFor(child.language);
  const on = [{ id: topic.id, subjectCode: topic.subject.code }];
  const step = (await studySteps(db, deviceId, child, on, m, opts)).get(topic.id);
  return step && (step.activity.source === "test_check" || skillOf(step.activity)) ? step : null;
}
const ORDINARY = ["class_topic", "calendar", "next_topic", "just_checked", "look_back"];

const LEADS: Reason[] = ["open_work", "test_very_soon", "difficulty", "look_back"];

/**
 * What the topic's own page says when the planner has help for it (FD-0098): the words and the way
 * of the lesson-first round, or that a grown-up can help now, once every way was tried. Null: the
 * page is as always, and so it is everywhere without the intelligent homepage switch. Starting an ordinary round there stays exactly as easy.
 */
export async function topicHelp(
  db: Db,
  deviceId: string,
  child: Child,
  topicId: string,
  opts: FactsOpts,
): Promise<{ way: HelpWay; words: { title: string; action: string } } | { way: null } | null> {
  if (!getConfig().intelligentHome) return null;
  try {
    const [parentId, allowed] = await Promise.all([
      parentOf(db, deviceId),
      missionsOn(db, child.id),
    ]);
    if (!parentId || !allowed) return null;
    const facts = await childFacts(db, parentId, child.id, opts);
    const d = facts.difficulties?.find((x) => x.topicId === topicId);
    if (!d || isHoliday(facts.dayKind)) return null;
    const p = plan(facts, "subject", d.subjectCode);
    const offer = [p.primary, ...p.alternatives].find((c) => c?.topicId === topicId && wayOf(c));
    const way = offer && wayOf(offer);
    if (way) {
      const { title, action } = helpOfferFor(child.language ?? "en")[way];
      return { way, words: { title, action } };
    }
    return p.forAdults.some(
      (a) => a.topicId === topicId && [WAYS_TRIED, NO_WAY_LEFT].includes(a.reason),
    )
      ? { way: null }
      : null;
  } catch (error) {
    logServerError(error, { event: "topic_help" });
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
    const p = plan(await childFacts(db, parentId, child.id, opts), "home");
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
    const names = { title: displayTitle(title), subjectName: topic.subject.name };
    const own = ownWords(child, p.primary, names, board);
    return {
      board: await withCount(db, child, p.primary, names.title, own, opts),
      activity: p.primary,
    };
  } catch (error) {
    logServerError(error, { event: "intelligent_home" });
    return none;
  }
}
