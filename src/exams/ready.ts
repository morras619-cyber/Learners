/**
 * "Ready for Friday?" (Stage 47): the parent's card for each upcoming test or exam, worked out
 * from records we already keep (mastery, the study plan, practice tests). Nothing new is stored.
 *
 * Every function takes the signed-in parent's ID and reaches only that parent's own children
 * (getChild throws ChildNotFoundError otherwise; an event of another family is "not found").
 */
import { z } from "zod";
import { eventTitle } from "@/i18n/event-title";
import { withoutHeld } from "@/curriculum/held-content";
import type { Db } from "@/db/client";
import { addDays, dateToDay } from "@/lib/calendar";
import { getChild, listChildren } from "@/lib/learners";
import type { Language } from "@/i18n/languages";
import { planFor } from "@/lib/study";
import type { PlanTopic } from "@/lib/study-plan";
import { readyBrief } from "./ready-brief";
import { helpTonight, helpTopic } from "./help-tonight";
import {
  evidenceOf,
  notOwnInTests,
  progressFromOwnWork,
  type EvidenceReader,
} from "@/evidence/child";
import { getConfig } from "@/lib/config";
import { notCountedInTests, progressForReady } from "./ready-evidence";
import { parentWords } from "@/i18n/parent";
import { workName } from "@/i18n/works";
import { inside } from "./test-parts";
import {
  dayName,
  planSentence,
  readiness,
  READINESS_ORDER,
  shortOfDays,
  type Readiness,
  type ReadyTopic,
  type TopicEvidence,
  readyByTest,
} from "./readiness";

/** Tests and exams this many days ahead get a card on the parent's home page. */
export const CARD_DAYS = 14;

type Child = Awaited<ReturnType<typeof getChild>>;
type PlanData = Awaited<ReturnType<typeof planFor>>;
/** Marks on one topic in a dress rehearsal; `byParent`: on answers a parent marked. */
type TopicMarks = { got: number; of: number; byParent: number };
type Marks = {
  got: number;
  of: number;
  /** Answers (not marks) that still wait for the parent. */
  waiting: number;
  /** Marks on questions the child had met before: in the score, never towards "Ready". */
  metBefore: number;
  /** Marks on work taught just before, or where the records cannot tell: as metBefore. */
  notAlone: number;
  /** Marks on answers a parent marked (FD-0124): they count as before, and the card says so. */
  byParent: number;
  finishedAt: Date;
};

export class ReadyNotFoundError extends Error {
  constructor() {
    super("Test not found");
    this.name = "ReadyNotFoundError";
  }
}

/**
 * What the card reads of the child's answers. With INTELLIGENT_HOME only the child's own work, not
 * straight after teaching (src/evidence, FD-0096 #94); without it what Stage 47 always read
 * (question 361).
 */
async function readFor(db: Db, learnerId: string, reader?: EvidenceReader) {
  if (!getConfig().intelligentHome)
    return {
      progress: (topicIds: string[]) => progressForReady(db, learnerId, topicIds),
      notCounted: async (testIds: string[]) =>
        new Map(
          [...(await notCountedInTests(db, learnerId, testIds))].map(([id, at]) => [
            id,
            new Map([...at].map((i) => [i, "supported" as const])),
          ]),
        ),
    };
  const evidence = await (reader?.(learnerId) ?? evidenceOf(db, learnerId));
  return {
    progress: (topicIds: string[]) => progressFromOwnWork(db, learnerId, topicIds, evidence),
    notCounted: (testIds: string[]) => notOwnInTests(db, learnerId, testIds, evidence),
  };
}
type Reader = Awaited<ReturnType<typeof readFor>>;

/** Mastery evidence per topic: sessions, levels, the cautious "needs practice" flag. */
async function masteryOf(read: Reader, topicIds: string[]) {
  const rows = await read.progress(topicIds);
  return ({ id, parts }: Pick<PlanTopic, "id" | "parts">): Omit<TopicEvidence, "test"> => {
    const mine = rows.filter((r) => r.topicId === id && (!parts || parts.includes(r.objectiveId)));
    const levels = mine
      .map((r) => r.level)
      .filter((l): l is TopicEvidence["levels"][number] => l !== "not_started");
    return {
      sessions: Math.max(0, ...mine.map((r) => r.sessions)),
      levels,
      needsPractice: mine.some((r) => r.needsPractice),
      difficulty: (["established", "cannot_tell", "not_established"] as const).find((d) =>
        mine.some((r) => "difficulty" in r && r.difficulty === d),
      ),
    };
  };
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
 * the marks per topic, which can make a topic "Ready", leave out what is not the child's own work.
 */
async function testsFor(
  db: Db,
  read: Reader,
  learnerId: string,
  eventIds: string[],
  /** By test and topic: the ticked parts, where only some are asked (#176). */
  ticked: ReadonlyMap<string, ReadonlyMap<string, readonly string[]>>,
) {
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
      ...(ticked.size > 0 && { plan: true }),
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
  const notCounted = await read.notCounted(tests.map((t) => t.id));
  const out = new Map<
    string,
    {
      check?: Marks;
      full?: Marks;
      fullByTopic?: Map<string, TopicMarks>;
      /** Topics whose only checked answers do not count (met before, just taught): nothing to say. */
      triedOnly?: Set<string>;
    }
  >();
  for (const t of tests) {
    if (!t.calendarEventId) continue;
    const entry = out.get(t.calendarEventId) ?? {};
    if (entry[t.kind]) continue; // the latest of each kind only
    const marks: Marks = {
      got: 0,
      of: 0,
      waiting: 0,
      metBefore: 0,
      notAlone: 0,
      byParent: 0,
      finishedAt: t.completedAt!,
    };
    const byTopic = new Map<string, TopicMarks>();
    const leftOut = new Set<string>();
    // Taken before only some parts were ticked: an answer on another part says nothing of this test.
    const parts = ticked.get(t.calendarEventId);
    const items = parts ? (t.plan as { items: { objectiveId: string }[] }).items : [];
    for (const a of t.answers) {
      const mine = parts?.get(a.topicId);
      const outside = mine && !mine.includes(items[a.questionIndex]?.objectiveId ?? "");
      if (a.markedBy === "waiting") {
        marks.waiting++;
        continue;
      }
      marks.got += a.marksAwarded ?? 0;
      marks.of += a.marks;
      if (a.markedBy === "parent") marks.byParent += a.marks;
      const why = notCounted.get(t.id)!.get(a.questionIndex);
      if (why) {
        // In a test nothing is explained or hinted, so "supported" is a question met before.
        if (why === "supported") marks.metBefore += a.marks;
        else marks.notAlone += a.marks;
        leftOut.add(a.topicId);
        continue;
      }
      if (outside) continue;
      const m = byTopic.get(a.topicId) ?? { got: 0, of: 0, byParent: 0 };
      m.got += a.marksAwarded ?? 0;
      m.of += a.marks;
      if (a.markedBy === "parent") m.byParent += a.marks;
      byTopic.set(a.topicId, m);
    }
    entry[t.kind] = marks;
    if (t.kind === "full") {
      entry.fullByTopic = byTopic;
      entry.triedOnly = new Set([...leftOut].filter((id) => !byTopic.has(id)));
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
  reader?: EvidenceReader,
) {
  const tests = data.tests.filter((t) => eventIds.includes(t.eventId));
  // Only the parent's own ticks: general revision says nothing about this test (#176).
  const ticked = (t: (typeof tests)[number]) => t.topics.filter((x) => !x.general);
  const topicIds = [...new Set(tests.flatMap((t) => ticked(t).map((x) => x.id)))];
  const read = await readFor(db, child.id, reader);
  const [mastery, worked, practice] = await Promise.all([
    masteryOf(read, topicIds),
    workedOn(db, child.id, topicIds),
    testsFor(
      db,
      read,
      child.id,
      tests.map((t) => t.eventId),
      new Map(
        tests.flatMap((t) => {
          const some = ticked(t).filter((x) => x.parts);
          return some.length > 0 ? [[t.eventId, new Map(some.map((x) => [x.id, x.parts!]))]] : [];
        }),
      ),
    ),
  ]);
  const w = parentWords(language ?? "en").ready;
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
    const topics: ReadyTopic[] = ticked(t)
      .map((x) => ({
        id: x.id,
        title: x.title,
        practise: x.practise,
        ...(x.parts && { parts: x.parts }),
        ...(x.held && { resting: true }),
        ...((x.brain || triedOnly(x)) && { tried: true }),
        readiness: withBrain(
          readiness({
            ...mastery(x),
            test: marks?.fullByTopic?.get(x.id) ?? null,
            triedOnly: triedOnly(x),
          }),
          x,
        ),
      }))
      // "Ready" that rests partly on a parent's own marking says so (FD-0124).
      .map((x) => {
        const test = marks?.fullByTopic?.get(x.id);
        return x.readiness === "ready" && test?.byParent && readyByTest(test)
          ? { ...x, markedByParent: true }
          : x;
      })
      .sort(
        (a, b) =>
          READINESS_ORDER[a.readiness] - READINESS_ORDER[b.readiness] ||
          a.title.localeCompare(b.title),
      );
    const rehearsal = ours.find((d) => d.kind === "review")?.day ?? null;
    const works = (t.works ?? []).flatMap((x) =>
      x.work ? [workName(x.work, language ?? "en")] : [],
    );
    const coming = ours.filter((d) => d.kind === "study").length;
    return {
      eventId: t.eventId,
      title: eventTitle(t.title, language ?? "en"),
      kind: t.kind,
      day: t.day,
      subjectName: t.subject.name,
      child: { id: child.id, nickname: child.nickname },
      topics,
      /** Nothing is known to be missing from `topics`: not partly known, and no book beside them. */
      allCounted: t.scope !== "partly" && t.scope !== "unknown" && works.length === 0,
      /** What the parent said of what the test covers, and its books (#176). */
      about: [
        ...(t.scope ? [w.scopes[t.scope]] : []),
        ...(works.length > 0 ? [w.works(works.join("; "))] : []),
      ],
      sentence:
        topics.length === 0 && t.day > data.today
          ? w.planned(coming, dayName(t.day, data.today, language))
          : planSentence({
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
        // Only parts that are in the test, where the parent ticked some.
        await inside(withoutHeld(db), new Map(topic.parts ? [[topic.id, topic.parts]] : [])),
        child,
        { id: topic.id, title: topic.title },
        subjectCode,
        opts,
      )
    : null;
  // The parts, as "How it is going" tells them. A card without them still stands (#176). Loaded
  // here only: this file also serves the reminder script, which runs outside the website.
  const brief =
    card && getConfig().intelligentHome
      ? await (
          await import("@/dashboard/parent-progress")
        )
          .parentProgress(db, parentId, child.id, {
            language: opts.language ?? "en",
            allowDraftContent: opts.allowDraftContent,
            teachingEngine: getConfig().teachingEngine,
            now: opts.now,
          })
          .then((p) =>
            readyBrief(
              card.topics,
              p.subjects.flatMap((s) => s.items),
              opts.language ?? "en",
            ),
          )
      : null;
  return {
    help,
    brief,
    child,
    event: {
      id: event.id,
      title: eventTitle(event.title, opts.language ?? "en"),
      day: dateToDay(event.date),
    },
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
  opts: {
    allowDraftContent: boolean;
    now?: Date;
    language?: Language;
    childId?: string;
    /** Where the same page also reads "How it is going": read once. */
    evidence?: EvidenceReader;
  },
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
    cards.push(...(await cardsFromPlan(db, child, data, ids, opts.language, opts.evidence)));
  }
  cards.sort((a, b) => a.day.localeCompare(b.day) || a.title.localeCompare(b.title));
  return { cards, showsDraft };
}
