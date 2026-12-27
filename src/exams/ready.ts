/**
 * "Ready for Friday?" (Stage 47): the parent's card for each upcoming test or exam, worked out
 * from records we already keep (mastery, the study plan, practice tests). Nothing new is stored.
 *
 * Every function takes the signed-in parent's ID and reaches only that parent's own children
 * (getChild throws ChildNotFoundError otherwise; an event of another family is "not found").
 */
import { z } from "zod";
import { withoutHeld } from "@/curriculum/held-content";
import type { Db } from "@/db/client";
import { addDays, dateToDay } from "@/lib/calendar";
import { getChild, listChildren } from "@/lib/learners";
import type { Language } from "@/i18n/languages";
import { planFor } from "@/lib/study";
import type { PlanTopic } from "@/lib/study-plan";
import { helpTonight, helpTopic } from "./help-tonight";
import { notCountedInTests, progressForReady } from "./ready-evidence";
import {
  planSentence,
  readiness,
  READINESS_ORDER,
  shortOfDays,
  type Readiness,
  type ReadyTopic,
  type TopicEvidence,
} from "./readiness";

/** Tests and exams this many days ahead get a card on the parent's home page. */
export const CARD_DAYS = 14;

type Child = Awaited<ReturnType<typeof getChild>>;
type PlanData = Awaited<ReturnType<typeof planFor>>;
type Marks = {
  got: number;
  of: number;
  /** Answers (not marks) that still wait for the parent. */
  waiting: number;
  /** Marks on questions the child had met before: in the score, never towards "Ready". */
  metBefore: number;
  finishedAt: Date;
};

export class ReadyNotFoundError extends Error {
  constructor() {
    super("Test not found");
    this.name = "ReadyNotFoundError";
  }
}

/** Mastery evidence per topic, as ready-evidence.ts gives it: sessions, levels, the cautious "needs practice" flag. */
async function masteryByTopic(db: Db, learnerId: string, topicIds: string[]) {
  const rows = await progressForReady(db, learnerId, topicIds);
  const out = new Map<string, Omit<TopicEvidence, "test">>();
  for (const id of topicIds) {
    const mine = rows.filter((r) => r.topicId === id);
    out.set(id, {
      sessions: Math.max(0, ...mine.map((r) => r.sessions)),
      levels: mine
        .map((r) => r.level)
        .filter((l): l is TopicEvidence["levels"][number] => l !== "not_started"),
      needsPractice: mine.some((r) => r.needsPractice),
    });
  }
  return out;
}

/**
 * Topics the child answered in a check-up or a lesson. Everyday practice is counted above; without
 * this a parent read "Not started yet" of a topic taught for weeks (LE9.19).
 */
async function workedOn(db: Db, learnerId: string, topicIds: string[]) {
  const skills = await db.diagnosticSkill.findMany({
    where: {
      topicId: { in: topicIds },
      attempts: {
        some: { learnerProfileId: learnerId, practiceSession: { kind: { not: "practice" } } },
      },
    },
    select: { topicId: true },
  });
  return new Set(skills.map((s) => s.topicId));
}

/**
 * The latest finished practice test of each kind for these events. The score is the test's own;
 * the marks per topic, which can make a topic "Ready", leave out what ready-evidence.ts leaves out.
 */
async function testsFor(db: Db, learnerId: string, eventIds: string[]) {
  const tests = await db.practiceTest.findMany({
    where: {
      learnerProfileId: learnerId,
      calendarEventId: { in: eventIds },
      completedAt: { not: null },
    },
    orderBy: { completedAt: "desc" },
    select: {
      id: true,
      calendarEventId: true,
      kind: true,
      completedAt: true,
      answers: {
        select: {
          questionIndex: true,
          topicId: true,
          marks: true,
          marksAwarded: true,
          markedBy: true,
        },
      },
    },
  });
  const repeated = await notCountedInTests(
    db,
    learnerId,
    tests.map((t) => t.id),
  );
  const out = new Map<
    string,
    {
      check?: Marks;
      full?: Marks;
      fullByTopic?: Map<string, { got: number; of: number }>;
      /** Topics whose only checked answers were questions met before: tried, but nothing to say. */
      triedOnly?: Set<string>;
    }
  >();
  for (const t of tests) {
    if (!t.calendarEventId) continue;
    const entry = out.get(t.calendarEventId) ?? {};
    if (entry[t.kind]) continue; // the latest of each kind only
    const marks: Marks = { got: 0, of: 0, waiting: 0, metBefore: 0, finishedAt: t.completedAt! };
    const byTopic = new Map<string, { got: number; of: number }>();
    const metBefore = new Set<string>();
    for (const a of t.answers) {
      if (a.markedBy === "waiting") {
        marks.waiting++;
        continue;
      }
      marks.got += a.marksAwarded ?? 0;
      marks.of += a.marks;
      if (repeated.get(t.id)!.has(a.questionIndex)) {
        marks.metBefore += a.marks;
        metBefore.add(a.topicId);
        continue;
      }
      const m = byTopic.get(a.topicId) ?? { got: 0, of: 0 };
      m.got += a.marksAwarded ?? 0;
      m.of += a.marks;
      byTopic.set(a.topicId, m);
    }
    entry[t.kind] = marks;
    if (t.kind === "full") {
      entry.fullByTopic = byTopic;
      entry.triedOnly = new Set([...metBefore].filter((id) => !byTopic.has(id)));
    }
    out.set(t.calendarEventId, entry);
  }
  return out;
}

/**
 * The Educational Brain's own evidence comes first (Q6-c). Where it knows the topic, the card says
 * the same as the study plan and "How it is going": still hard is "needs more work", and only a
 * topic whose every skill the child can do alone may be "Ready". It never makes a topic "Ready"
 * that the other evidence does not. A topic it rests is never "Ready" either.
 */
export function withBrain(
  r: Readiness,
  x: Pick<PlanTopic, "brain" | "evidence" | "held">,
): Readiness {
  if (x.brain && x.evidence === "difficult") return "needs_work";
  // One ordinary practice adds nothing the Brain did not know: it never lowers "Nearly there".
  if (x.brain && (r === "not_started" || r === "too_early"))
    return x.evidence === "strong" ? "nearly" : "too_early";
  return r === "ready" && (x.held || (x.brain && x.evidence !== "strong")) ? "nearly" : r;
}

export type ReadyCard = Awaited<ReturnType<typeof cardsFromPlan>>[number];

/** The cards for some of a child's tests, from the child's study plan. */
async function cardsFromPlan(
  db: Db,
  child: Child,
  data: PlanData,
  eventIds: string[],
  language?: Language,
) {
  const tests = data.tests.filter((t) => eventIds.includes(t.eventId));
  const topicIds = [...new Set(tests.flatMap((t) => t.topics.map((x) => x.id)))];
  const [mastery, worked, practice] = await Promise.all([
    masteryByTopic(db, child.id, topicIds),
    workedOn(db, child.id, topicIds),
    testsFor(
      db,
      child.id,
      tests.map((t) => t.eventId),
    ),
  ]);
  return tests.map((t) => {
    const ours = data.plan.filter((d) => d.test.eventId === t.eventId && d.day >= data.today);
    const sessions = new Map<string, number>();
    for (const d of ours.filter((x) => x.kind === "study")) {
      for (const x of d.topics) sessions.set(x.id, (sessions.get(x.id) ?? 0) + 1);
    }
    const marks = practice.get(t.eventId);
    // Tried, but nothing to say yet. What the Brain knows of a topic is read by withBrain instead.
    const triedOnly = (x: PlanTopic) =>
      !!marks?.triedOnly?.has(x.id) || (!x.brain && worked.has(x.id));
    const topics: ReadyTopic[] = t.topics
      .map((x) => ({
        id: x.id,
        title: x.title,
        practise: x.practise,
        ...(x.held && { resting: true }),
        ...((x.brain || triedOnly(x)) && { tried: true }),
        readiness: withBrain(
          readiness({
            ...mastery.get(x.id)!,
            test: marks?.fullByTopic?.get(x.id) ?? null,
            triedOnly: triedOnly(x),
          }),
          x,
        ),
      }))
      .sort(
        (a, b) =>
          READINESS_ORDER[a.readiness] - READINESS_ORDER[b.readiness] ||
          a.title.localeCompare(b.title),
      );
    const rehearsal = ours.find((d) => d.kind === "review")?.day ?? null;
    return {
      eventId: t.eventId,
      title: t.title,
      kind: t.kind,
      day: t.day,
      subjectName: t.subject.name,
      child: { id: child.id, nickname: child.nickname },
      topics,
      sentence: planSentence({
        today: data.today,
        testDay: t.day,
        topics,
        sessions,
        rehearsal,
        language,
      }),
      shortOfDays: t.day > data.today && shortOfDays(topics, sessions),
      rehearsal,
      check: marks?.check ?? null,
      dressRehearsal: marks?.full ?? null,
      ready: topics.filter((x) => x.readiness === "ready").length,
    };
  });
}

/** The card for one test or exam of the parent's own child. */
export async function readyForTest(
  db: Db,
  parentId: string,
  eventId: string,
  opts: { allowDraftContent: boolean; now?: Date; language?: Language },
) {
  if (!z.uuid().safeParse(eventId).success) throw new ReadyNotFoundError();
  const event = await db.calendarEvent.findFirst({
    where: {
      id: eventId,
      kind: { in: ["test", "exam"] },
      learnerProfile: { guardianLinks: { some: { userId: parentId } } },
    },
    select: { id: true, title: true, date: true, learnerProfileId: true },
  });
  if (!event) throw new ReadyNotFoundError();
  const child = await getChild(db, parentId, event.learnerProfileId);
  const data = await planFor(db, child, { ...opts, forParent: true });
  const [card] = await cardsFromPlan(db, child, data, [event.id], opts.language);
  // "Help tonight" (Stage 47c): for the topic needing most work, or the next one planned.
  const nextPlanned =
    data.plan.find((d) => d.test.eventId === event.id && d.day >= data.today && d.kind === "study")
      ?.topics[0]?.id ?? null;
  const topic = card && card.day >= data.today ? helpTopic(card, nextPlanned) : null;
  const subjectCode = data.tests.find((t) => t.eventId === event.id)?.subject.code ?? "";
  // #114: no held question, also not one for a parent to ask at supper.
  const help = topic
    ? await helpTonight(
        withoutHeld(db),
        child,
        { id: topic.id, title: topic.title },
        subjectCode,
        opts,
      )
    : null;
  return {
    help,
    child,
    event: { id: event.id, title: event.title, day: dateToDay(event.date) },
    today: data.today,
    showsDraft: data.showsDraft,
    // Null for a test in the past or with no topics ticked.
    card: card ?? null,
  };
}

/** Cards for every child's (or one child's) tests and exams in the next CARD_DAYS days, nearest first. */
export async function upcomingReady(
  db: Db,
  parentId: string,
  opts: { allowDraftContent: boolean; now?: Date; language?: Language; childId?: string },
) {
  const children = await listChildren(db, parentId);
  const cards: ReadyCard[] = [];
  let showsDraft = false;
  for (const child of children) {
    if (opts.childId && child.id !== opts.childId) continue;
    const data = await planFor(db, child, { ...opts, forParent: true });
    const until = addDays(data.today, CARD_DAYS);
    const ids = data.tests.filter((t) => t.day <= until).map((t) => t.eventId);
    if (ids.length === 0) continue;
    showsDraft ||= data.showsDraft;
    cards.push(...(await cardsFromPlan(db, child, data, ids, opts.language)));
  }
  cards.sort((a, b) => a.day.localeCompare(b.day) || a.title.localeCompare(b.title));
  return { cards, showsDraft };
}
