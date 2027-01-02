/**
 * Gathers the planner's facts from the database, READ-ONLY and scoped to the signed-in parent's
 * own child (getChild refuses another family's child). It asks the existing Brain for each topic
 * (tutorStepInTopic, unchanged rules) and translates the answer with brain-v43.ts; it computes
 * nothing educational itself. Used by the home, the subject page and the phone behind
 * INTELLIGENT_HOME (home.ts).
 */
import type { Db } from "@/db/client";
import { learnerOptions, subjectsForGrade, topicFilter } from "@/curriculum/browse";
import { TOPIC_KINDS, addDays, childCalendar, timeInSA, todayInSA } from "@/lib/calendar";
import { classTopicIds } from "@/lib/class-topics";
import { activeDayKind, type DayKindOf } from "@/lib/day-kind";
import { getConfig } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { PREPARE_UNTIL, todaysSession } from "@/lib/study";
import { isOptional, REHEARSAL_DAYS_BEFORE } from "@/lib/study-plan";
import { RULES as MISSION_RULES } from "@/missions/plan";
import { inside, tickedParts } from "@/exams/test-parts";
import { termOf } from "@/missions/mission";
import { hasPracticeQuestions, topicsWithPracticeQuestions } from "@/practice/session";
import { topicsWithWork } from "@/practice/topics-with-work";
import { checkupRests } from "@/diagnosis/checkup-today";
import { tutorStepInTopic, tutorTopicOrder, type TutorStep } from "../tutor";
import { adviceFromTutor, pausedHolds } from "./brain-v43";
import { helpFacts } from "./difficulty";
import { firstCheckFacts } from "./first-check";
import type { HelpFacts, SequenceFacts, SequenceTopic } from "./plan";
import { withSkillSteps } from "./skill-check";
import { testChecks } from "./test-check";
import type { BrainAdvice, PlannerFacts } from "./types";

export type FactsOpts = {
  allowDraftContent: boolean;
  now?: Date;
  /** The kind of day; not switched on yet (src/lib/day-kind.ts), so "unknown" unless a test says. */
  dayKindOf?: DayKindOf;
  /** Asked for the child's own screens (brain-states.ts FOR_THE_CHILD); never for a parent's. */
  parts?: boolean;
  /**
   * Asked for a phone app that says right or wrong after every practice question (an older build, see
   * `canKeep` in mobile-api.ts): it cannot ask the shared skill step (skill-check.ts), so the child
   * gets there what they got before, and the website goes on with the step.
   */
  noChecks?: boolean;
};

export async function plannerFacts(
  db: Db,
  parentId: string,
  childId: string,
  opts: FactsOpts,
): Promise<PlannerFacts & SequenceFacts & HelpFacts> {
  const child = await getChild(db, parentId, childId);
  const now = opts.now ?? new Date();
  const today = todayInSA(now);
  const options = learnerOptions(child, opts.allowDraftContent);
  const { subjects } = await subjectsForGrade(db, options);

  // Class topics, kept only where the child may see them (grade, HL/FAL, drafts, art forms).
  const marked = await classTopicIds(db, child.id);
  // The tutor's own topic order (the started topic first), so the planner follows the same rule.
  const checkups = await tutorTopicOrder(db, child, opts.allowDraftContent);
  const ids = [...new Set([...checkups.map((c) => c.topicId), ...marked.values()])];
  const visible = await db.topic.findMany({
    where: { id: { in: ids }, ...topicFilter(options) },
    select: { id: true, status: true, subject: { select: { code: true } } },
  });
  const byId = new Map(visible.map((t) => [t.id, t]));
  const classTopics: Record<string, string> = {};
  for (const [code, id] of marked) {
    const t = byId.get(id);
    // A marked topic the child may not see (another grade, a language they do not take, a draft
    // where drafts are off) is left out here and never offered.
    if (t) classTopics[code] = id;
  }

  // The Brain's own order: the tutor's topics (started topic first, then class topics, then what
  // the child says feels hard), then marked class topics the Brain does not lead yet.
  const brain: BrainAdvice[] = [];
  const asked: Parameters<typeof firstCheckFacts>[2][number][] = [];
  for (const id of ids) {
    const t = byId.get(id);
    if (!t) continue;
    const paused: string[] = [];
    const found = await tutorStepInTopic(db, child, id, { ...opts, now, pausedOut: paused });
    // #95: a check-up asks nothing that rests; when nothing else is left, none is offered today.
    const step: TutorStep =
      found.kind === "checkup" && !(await checkupRests(db, child, id, { ...opts, now })).left
        ? { kind: "rest", topicId: id, on: null, why: "today" }
        : found;
    const hasPractice =
      step.kind === "none"
        ? await hasPracticeQuestions(db, child, id, opts.allowDraftContent)
        : false;
    const topic = { topicId: id, subjectCode: t.subject.code, approved: t.status === "approved" };
    asked.push({ ...topic, step });
    // Skills resting after grown-up help stay held even when the tutor offers another skill here.
    brain.push(...pausedHolds(topic, paused), adviceFromTutor({ ...topic, hasPractice }, step));
  }

  // A paper of today that is over, or without an end time in the afternoon, asks for no more
  // preparation (#176). Whether it was written is never claimed.
  const past = (o: { day: string; endTime: string | null }) =>
    o.day === today && timeInSA(now) >= (o.endTime ?? PREPARE_UNTIL);
  // Recorded tests and exams with recorded topics, in the existing "test soon" window.
  const soon = await childCalendar(db, child.id, today, addDays(today, MISSION_RULES.testSoonDays));
  const tested = soon.filter(
    (o) => TOPIC_KINDS.includes(o.kind) && o.subject && !o.done && !past(o),
  );
  const testTopicIds = [...new Set(tested.flatMap((o) => o.topics.map((t) => t.id)))];
  const testTopics = new Map(
    (
      await db.topic.findMany({
        where: { id: { in: testTopicIds }, ...topicFilter(options) },
        select: { id: true, status: true, subject: { select: { code: true } } },
      })
    ).map((t) => [t.id, t]),
  );
  // A test may cover work the app has no question for: that topic is never an invitation, because
  // its button would open a page with nothing to do. Its holds are still asked for below.
  const startable = await topicsWithWork(db, child, [...testTopics.keys()], opts.allowDraftContent);
  // Only some parts of it in the test (#176): then there must be work on those.
  const partsOpen = async (o: (typeof tested)[number]) => {
    const some = o.topics.filter((t) => t.parts.length > 0 && startable.has(t.id));
    const only = await inside(db, new Map(some.map((t) => [t.id, t.parts])));
    const ids = some.map((t) => t.id);
    const open = await topicsWithPracticeQuestions(only, child, ids, opts.allowDraftContent);
    return ids.filter((id) => !open.has(id));
  };
  const nothingIn = new Map(
    await Promise.all(tested.map(async (o) => [o.id, await partsOpen(o)] as const)),
  );
  const assessments = tested
    .sort((a, b) => a.day.localeCompare(b.day))
    .flatMap((o) =>
      o.topics.flatMap((tp) => {
        const t = testTopics.get(tp.id);
        return t && startable.has(t.id) && !nothingIn.get(o.id)!.includes(t.id)
          ? [
              {
                topicId: t.id,
                subjectCode: t.subject.code,
                day: o.day,
                eventId: o.id,
                approved: t.status === "approved",
              },
            ]
          : [];
      }),
    );

  // A recorded test on a topic not asked about above: ask the Brain too, so a hold there is never
  // missed ("no advice" is not permission). Only its holds are kept: the planner adds no new
  // learning topics from the calendar beyond the test practice itself.
  for (const t of testTopics.values()) {
    if (byId.has(t.id)) continue;
    const paused: string[] = [];
    const step = await tutorStepInTopic(db, child, t.id, { ...opts, now, pausedOut: paused });
    const topic = { topicId: t.id, subjectCode: t.subject.code, approved: t.status === "approved" };
    const advice = adviceFromTutor({ ...topic, hasPractice: false }, step);
    brain.push(...pausedHolds(topic, paused), ...(advice.advice === "hold" ? [advice] : []));
  }

  // FD-0064 behaviour 4: the recommended sequence, read only for subjects where the Brain says a
  // topic is done. The same filter and order as the subject's own topic list (topicsForSubject).
  const doneIn = new Set(brain.flatMap((a) => (a.advice === "done" ? [a.subjectCode] : [])));
  const sequences: Record<string, SequenceTopic[]> = {};
  if (doneIn.size > 0) {
    const rows = await db.topic.findMany({
      where: { AND: [topicFilter(options), { subject: { code: { in: [...doneIn] } } }] },
      select: {
        id: true,
        status: true,
        subject: { select: { code: true } },
        term: { select: { number: true } },
      },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    });
    const practisable = await topicsWithPracticeQuestions(
      db,
      child,
      rows.map((t) => t.id),
      opts.allowDraftContent,
    );
    for (const t of rows)
      (sequences[t.subject.code] ??= []).push({
        topicId: t.id,
        approved: t.status === "approved",
        hasPractice: practisable.has(t.id),
        term: t.term.number,
      });
  }

  // The study plan's own last days before a paper. What the plan has for today comes first, so the
  // home and My Calendar name the same topic; on a paper's own day only that counts (#176).
  const near = assessments.filter((a) => a.day < addDays(today, REHEARSAL_DAYS_BEFORE));
  const session =
    near.length > 0 && getConfig().intelligentHome
      ? (await todaysSession(db, child, { ...opts, now })).session
      : null;
  const planned = session?.done
    ? []
    : [...(session?.topics ?? []), ...(session?.also?.topics ?? [])].map((t) => t.id);
  const paperDay = session && isOptional(session);
  const testedSoon = [
    ...planned.filter((id) => assessments.some((a) => a.topicId === id)),
    ...(paperDay ? [] : near.map((a) => a.topicId)),
  ];

  const answered = await db.attempt.count({ where: { learnerProfileId: child.id }, take: 1 });
  const help = async () => {
    const own = { allowDraftContent: opts.allowDraftContent, now, parts: opts.parts };
    const facts = await helpFacts(db, child, own);
    // Only on the child's own screens: what a parent reads is as it was.
    return opts.parts
      ? withSkillSteps(db, child, facts, { ...own, noChecks: opts.noChecks })
      : facts;
  };
  const helpNow = answered > 0 ? await help() : {};
  // Only some parts of a topic in a test, and all of those wait: nothing left for that invitation.
  for (const q of helpNow.quietParts ?? [])
    for (const a of assessments) {
      if (a.topicId !== q.topicId || !a.eventId) continue;
      const parts = (await tickedParts(db, child.id, a.eventId)).get(a.topicId);
      if (parts?.every((id) => q.objectives.includes(id))) (q.noneFor ??= []).push(a.eventId);
    }
  return {
    today,
    dayKind: (opts.dayKindOf ?? activeDayKind)(today),
    allowDraftContent: opts.allowDraftContent,
    subjects: subjects.map((s) => s.code),
    classTopics,
    brain,
    assessments,
    ...helpNow,
    ...(answered > 0 && (await firstCheckFacts(db, child, asked, { ...opts, now }))),
    testChecks: await testChecks(db, child, { ...opts, now }),
    testedSoon: [...new Set(testedSoon)],
    sequences,
    termNow: termOf(today),
    noEvidenceYet: answered === 0,
  };
}
