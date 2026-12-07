/**
 * Practice tests (Stage 31d): a test shaped like the school test, from a blueprint
 * (data/exams/blueprints.json, Stage 31a), with questions the app can mark for certain.
 *
 * - Built for a test or exam on the child's calendar, from the topics the parent ticked.
 * - Mathematics follows the blueprint's content-area shares (e.g. about half on numbers), only
 *   for the areas the ticked topics belong to. Other subjects share the questions equally among
 *   the topics. At most 20 questions (fewer when the school test has fewer marks).
 * - Questions made by code are asked at the ATP's own numbers (level 3), like the school test.
 * - The suggested time comes from the blueprint, scaled to the number of questions. The clock is
 *   gentle: the child may finish after it.
 * - No hints and no right/wrong during the test; afterwards every answer with its explanation.
 * - Kept apart from everyday practice: answers go to practice_test_answers, never to mastery.
 * - Parts of the school test that need written answers are listed as "on paper".
 * - Every child function checks the test is the child's own; every parent function checks the
 *   child is the parent's own.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { learnerOptions, topicFilter } from "@/curriculum/browse";
import { Prisma } from "@/generated/prisma/client";
import { messagesFor } from "@/i18n";
import { toLanguage, type Language } from "@/i18n/languages";
import { getChild } from "@/lib/learners";
import { shuffle, type Rng } from "@/practice/numbers";
import { TOP_LEVEL } from "@/practice/levels";
import {
  markVariant,
  questionsForTopics,
  shownAnswer,
  tapVariant,
  templateVariant,
  type Variant,
} from "@/practice/session";
import { awardXp, XP_SESSION_COMPLETED } from "@/practice/xp";
import { rightAnswer, wrongAnswer } from "@/questions/formats";
import { blueprintsFor, mathsContentArea, type Blueprint } from "./blueprints";

export const TEST_LENGTH = 20;
/** Minutes per question when the blueprint gives no time. */
const MINUTES_PER_QUESTION = 1.5;

type Learner = {
  id: string;
  gradeNumber: number;
  language: string;
  homeLanguage: string;
  artForms: string[];
};
type Text = { en: string; af: string };

type Item = {
  questionId: string;
  objectiveId: string;
  topicId: string;
  variant: Variant;
  /** Plain-English and Afrikaans explanations of the mix-ups a wrong tap can show. */
  mixUps?: Record<string, Text>;
};
type Plan = {
  items: Item[];
  showsDraft: boolean;
  language: Language;
  blueprint: { id: string; title: Text } | null;
  /** Parts of the school test done on paper (not in this test). */
  onPaper: Text[];
  /** Ticked topics with no questions in the app yet. */
  missingTopicIds: string[];
};
const readPlan = (json: Prisma.JsonValue) => json as unknown as Plan;

// ─── Choosing the blueprint and sharing the questions ───

/** The blueprint for this subject, grade, kind of test and term, if there is one. */
export function chooseBlueprint(
  subject: string,
  grade: number,
  kind: "test" | "exam",
  term: number | undefined,
): Blueprint | null {
  const kinds = kind === "exam" ? ["exam"] : ["test", "controlled_test"];
  const all = blueprintsFor(subject, grade);
  const ofKind = all.filter((b) => kinds.includes(b.kind));
  return (
    ofKind.find((b) => term !== undefined && b.writtenInTerms.includes(term)) ??
    ofKind[0] ??
    all[0] ??
    null
  );
}

/** Share `n` over weights by largest remainder; every group gets at least 1 when n allows. */
export function shareByWeight(n: number, weights: number[]): number[] {
  if (weights.length === 0) return [];
  const total = weights.reduce((s, w) => s + w, 0);
  const counts: number[] = weights.map(() => (n >= weights.length ? 1 : 0));
  let left = n - counts.reduce((s, c) => s + c, 0);
  const target = weights.map((w) => (w / total) * n);
  for (; left > 0; left--) {
    let best = 0;
    for (let i = 1; i < weights.length; i++) {
      if (target[i] - counts[i] > target[best] - counts[best]) best = i;
    }
    counts[best]++;
  }
  return counts;
}

/**
 * How many questions each topic gets. Mathematics: by the blueprint's content-area marks for
 * the areas the topics belong to, then equally among the topics of an area. Otherwise equally.
 */
export function questionsPerTopic(
  topics: { id: string; title: string }[],
  n: number,
  blueprint: Blueprint | null,
  isMaths: boolean,
): Map<string, number> {
  const out = new Map<string, number>();
  if (topics.length === 0) return out;
  const groups = new Map<string, { weight: number; ids: string[] }>();
  for (const t of topics) {
    const area = isMaths ? mathsContentArea(t.title) : null;
    const section = area ? blueprint?.sections.find((s) => s.pool === area) : undefined;
    const key = section ? section.key : `topic:${t.id}`;
    const g = groups.get(key) ?? { weight: section?.marks ?? 0, ids: [] };
    g.ids.push(t.id);
    groups.set(key, g);
  }
  // A topic outside the blueprint's areas weighs as much as an average area.
  const known = [...groups.values()].filter((g) => g.weight > 0);
  const average = known.length ? known.reduce((s, g) => s + g.weight, 0) / known.length : 1;
  const list = [...groups.values()].map((g) => ({ ...g, weight: g.weight || average }));
  const perGroup = shareByWeight(
    n,
    list.map((g) => g.weight),
  );
  list.forEach((g, i) => {
    shareByWeight(
      perGroup[i],
      g.ids.map(() => 1),
    ).forEach((c, j) => out.set(g.ids[j], c));
  });
  return out;
}

/** Suggested minutes: the school test's time for this share of its marks. */
export function suggestedMinutes(n: number, blueprint: Blueprint | null) {
  const raw = blueprint?.minutes
    ? (blueprint.minutes.value * n) / blueprint.totalMarks
    : n * MINUTES_PER_QUESTION;
  return Math.max(5, Math.min(90, Math.round(raw)));
}

// ─── Starting a test ───

/**
 * Start a practice test for a test or exam on the child's own calendar. Returns its id, or null
 * when there is nothing to ask (no ticked topic has questions in the app yet).
 */
export async function startPracticeTest(
  db: Db,
  learner: Learner,
  eventId: string,
  opts: { allowDraftContent: boolean; rng?: Rng; now?: Date },
) {
  if (!z.uuid().safeParse(eventId).success) return null;
  const rng = opts.rng ?? Math.random;
  const event = await db.calendarEvent.findFirst({
    // Only the child's own tests and exams.
    where: { id: eventId, learnerProfileId: learner.id, kind: { in: ["test", "exam"] } },
    select: {
      id: true,
      kind: true,
      subject: { select: { id: true, code: true } },
      topics: { select: { topicId: true } },
    },
  });
  if (!event?.subject) return null;
  const options = learnerOptions(learner, opts.allowDraftContent);
  const topics = await db.topic.findMany({
    where: { id: { in: event.topics.map((t) => t.topicId) }, ...topicFilter(options) },
    select: { id: true, title: true, status: true, term: { select: { number: true } } },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  const questions = await questionsForTopics(
    db,
    learner,
    topics.map((t) => t.id),
    opts.allowDraftContent,
  );
  if (questions.length === 0) return null;

  const byTopic = new Map<string, typeof questions>();
  for (const q of questions) {
    byTopic.set(q.objective.topicId, [...(byTopic.get(q.objective.topicId) ?? []), q]);
  }
  const withQuestions = topics.filter((t) => byTopic.has(t.id));
  const terms = withQuestions.map((t) => t.term.number);
  const term = terms.sort(
    (a, b) => terms.filter((x) => x === b).length - terms.filter((x) => x === a).length,
  )[0];
  const kind = event.kind as "test" | "exam";
  const blueprint = chooseBlueprint(event.subject.code, learner.gradeNumber, kind, term);
  const isMaths = event.subject.code === "MATH";

  // Hand-written questions are asked once each, so a topic with few of them gets fewer.
  const capacity = (id: string) => {
    const qs = byTopic.get(id)!;
    return qs.some((q) => q.source === "template") ? Infinity : qs.length;
  };
  const totalCapacity = withQuestions.reduce((s, t) => s + capacity(t.id), 0);
  const n = Math.min(TEST_LENGTH, blueprint?.totalMarks ?? TEST_LENGTH, totalCapacity);
  const counts = questionsPerTopic(withQuestions, n, blueprint, isMaths);
  // Move what a topic cannot hold to topics that can.
  let spare = 0;
  for (const t of withQuestions) {
    const over = counts.get(t.id)! - capacity(t.id);
    if (over > 0) {
      counts.set(t.id, capacity(t.id));
      spare += over;
    }
  }
  for (const t of withQuestions) {
    while (spare > 0 && counts.get(t.id)! < capacity(t.id)) {
      counts.set(t.id, counts.get(t.id)! + 1);
      spare--;
    }
  }

  const language = toLanguage(learner.language);
  const m = messagesFor(language);
  const items: Item[] = [];
  for (const t of withQuestions) {
    const pool = byTopic.get(t.id)!;
    let picked: typeof pool = [];
    while (picked.length < counts.get(t.id)!) {
      for (const q of shuffle(rng, pool)) {
        if (picked.length === counts.get(t.id)!) break;
        if (q.source === "authored" && picked.includes(q)) continue;
        picked.push(q);
      }
      if (pool.every((q) => q.source === "authored")) break;
    }
    picked = picked.slice(0, counts.get(t.id)!);
    for (const q of picked) {
      const content = q.content as { mixUpText?: Record<string, Text> } | null;
      items.push({
        questionId: q.id,
        objectiveId: q.objectiveId,
        topicId: t.id,
        variant:
          q.source === "authored"
            ? tapVariant(q.authoredKey!, q.content, language, rng)
            : templateVariant(q.templateKey!, q.params, TOP_LEVEL, rng, m),
        ...(content?.mixUpText && { mixUps: content.mixUpText }),
      });
    }
  }

  const onPaper: Text[] = [
    ...(blueprint?.sections.filter((s) => s.markedBy === "paper").map((s) => s.title) ?? []),
    ...(blueprint?.onPaper ?? []),
  ];
  const plan: Plan = {
    items,
    showsDraft:
      topics.some((t) => t.status !== "approved") ||
      questions.some((q) => q.status !== "approved" || q.objective.status !== "approved"),
    language,
    blueprint: blueprint && { id: blueprint.id, title: blueprint.title },
    onPaper,
    missingTopicIds: topics.filter((t) => !byTopic.has(t.id)).map((t) => t.id),
  };
  const test = await db.practiceTest.create({
    data: {
      learnerProfileId: learner.id,
      calendarEventId: event.id,
      subjectId: event.subject.id,
      blueprintId: blueprint?.id ?? null,
      minutes: suggestedMinutes(items.length, blueprint),
      plan: plan as unknown as Prisma.InputJsonValue,
      ...(opts.now && { startedAt: opts.now }),
    },
    select: { id: true },
  });
  return test.id;
}

// ─── Taking the test (the child) ───

async function ownTest(db: Db, learnerId: string, testId: string) {
  if (!z.uuid().safeParse(testId).success) return null;
  return db.practiceTest.findFirst({
    where: { id: testId, learnerProfileId: learnerId },
    include: {
      _count: { select: { answers: true } },
      subject: { select: { code: true } },
      calendarEvent: { select: { title: true, date: true } },
      xpEntries: { select: { amount: true } },
    },
  });
}

/** What the test screen shows. Never includes an answer. */
export async function testView(db: Db, learnerId: string, testId: string) {
  const t = await ownTest(db, learnerId, testId);
  if (!t) return null;
  const plan = readPlan(t.plan);
  const index = t._count.answers;
  const item = t.completedAt ? undefined : plan.items[index]?.variant;
  return {
    id: t.id,
    subjectCode: t.subject.code,
    title: t.calendarEvent?.title ?? null,
    total: plan.items.length,
    index,
    completed: !!t.completedAt,
    minutes: t.minutes,
    startedAt: t.startedAt,
    showsDraft: plan.showsDraft,
    onPaper: plan.onPaper.map((x) => x[plan.language]),
    current: item
      ? {
          type: item.type,
          prompt: item.prompt,
          choices: item.choices,
          visual: item.visual ?? null,
          tap: item.tap ? { ...item.tap, hint: "" } : null, // no hints in a test
        }
      : null,
  };
}

export type TestAnswerResult =
  | { ok: true; finished: boolean }
  | {
      ok: false;
      reason: "not_found" | "already_answered" | "not_a_number" | "bad_choice" | "cannot_mark";
    };

/** Store an answer. Says nothing about right or wrong until the test is finished. */
export async function submitTestAnswer(
  db: Db,
  learnerId: string,
  input: { testId: string; index: number; answer: string; timeTakenMs?: number },
  now = new Date(),
): Promise<TestAnswerResult> {
  const t = await ownTest(db, learnerId, input.testId);
  if (!t || t.completedAt) return { ok: false, reason: "not_found" };
  const plan = readPlan(t.plan);
  if (input.index !== t._count.answers || input.index >= plan.items.length) {
    return { ok: false, reason: "already_answered" };
  }
  const item = plan.items[input.index];
  const marked = markVariant(item.variant, input.answer);
  if (!marked.ok) return marked;
  const finished = input.index === plan.items.length - 1;
  const v = item.variant;
  try {
    await db.$transaction(async (tx) => {
      await tx.practiceTestAnswer.create({
        data: {
          practiceTestId: t.id,
          questionIndex: input.index,
          topicId: item.topicId,
          questionId: item.questionId,
          shown: {
            prompt: v.prompt,
            choices: v.choices ?? null,
            correctAnswer: v.answer,
            workedStep: v.workedStep,
            ...(v.tap && {
              format: v.tap.format,
              options: v.tap.options,
              targets: v.tap.targets ?? null,
            }),
          },
          answerGiven: marked.answerGiven,
          isCorrect: marked.correct,
          misconceptionCode: marked.correct ? null : marked.mixUp,
          timeTakenMs:
            input.timeTakenMs === undefined
              ? null
              : Math.max(0, Math.min(Math.round(input.timeTakenMs), 30 * 60_000)),
          answeredAt: now,
        },
      });
      await tx.practiceTest.update({
        where: { id: t.id },
        data: {
          questionCount: { increment: 1 },
          correctCount: { increment: marked.correct ? 1 : 0 },
          completedAt: finished ? now : undefined,
        },
      });
      // The same small XP as a practice round, whatever the mark.
      if (finished) {
        await awardXp(
          tx,
          learnerId,
          { practiceTestId: t.id },
          [{ reason: "session_completed", amount: XP_SESSION_COMPLETED }],
          now,
        );
      }
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false, reason: "already_answered" };
    }
    throw e;
  }
  return { ok: true, finished };
}

/** A tapped answer ("b", "a,c", "a:1,b:2") in words, using the options as shown. */
export function givenInWords(shown: Prisma.JsonValue, given: string) {
  const s = shown as {
    format?: string;
    options?: { key: string; text: string }[];
    targets?: { key: string; text: string }[] | null;
  };
  if (!s.format || s.format === "spell") return given;
  // Make the word: the letters the tapped tiles make ("c,a,b" -> "cat").
  if (s.format === "build_word") {
    return given
      .split(",")
      .map((k) => s.options?.find((o) => o.key === k)?.text ?? "")
      .join("");
  }
  const option = (k: string) => s.options?.find((o) => o.key === k)?.text ?? k;
  const target = (k: string) => s.targets?.find((o) => o.key === k)?.text ?? k;
  return given
    .split(",")
    .map((part) => {
      const [a, b] = part.split(":");
      return b === undefined ? option(a) : `${option(a)} → ${target(b)}`;
    })
    .join(s.format === "order" ? " → " : "; ");
}

async function answersOf(db: Db, testId: string) {
  const rows = await db.practiceTestAnswer.findMany({
    where: { practiceTestId: testId },
    orderBy: { questionIndex: "asc" },
  });
  return rows.map((r) => {
    const shown = r.shown as {
      prompt: string;
      correctAnswer: string;
      workedStep: string;
      format?: string;
    };
    const numeric = /^-?\d+$/.test(shown.correctAnswer) && !shown.format;
    return {
      index: r.questionIndex,
      topicId: r.topicId,
      prompt: shown.prompt,
      given:
        numeric && /^-?\d+$/.test(r.answerGiven)
          ? shownAnswer({ type: "numeric", answer: r.answerGiven } as Variant)
          : givenInWords(r.shown, r.answerGiven),
      right: numeric
        ? shownAnswer({ type: "numeric", answer: shown.correctAnswer } as Variant)
        : shown.correctAnswer,
      correct: r.isCorrect,
      workedStep: shown.workedStep,
      misconceptionCode: r.misconceptionCode,
      timeTakenMs: r.timeTakenMs,
    };
  });
}

/** The child's result: the mark, last time's mark for the same subject, every answer. */
export async function testResult(db: Db, learnerId: string, testId: string) {
  const t = await ownTest(db, learnerId, testId);
  if (!t?.completedAt) return null;
  const previous = await db.practiceTest.findFirst({
    where: {
      learnerProfileId: learnerId,
      subjectId: t.subjectId,
      completedAt: { not: null, lt: t.completedAt },
    },
    orderBy: { completedAt: "desc" },
    select: { correctCount: true, questionCount: true },
  });
  return {
    id: t.id,
    subjectCode: t.subject.code,
    title: t.calendarEvent?.title ?? null,
    correct: t.correctCount,
    total: t.questionCount,
    previous,
    eventId: t.calendarEventId,
    xpEarned: t.xpEntries.reduce((s, x) => s + x.amount, 0),
    showsDraft: readPlan(t.plan).showsDraft,
    onPaper: readPlan(t.plan).onPaper.map((x) => x[readPlan(t.plan).language]),
    answers: await answersOf(db, t.id),
  };
}

// ─── For the parent ───

/** A child's practice tests, newest first. */
export async function practiceTestsForParent(db: Db, parentId: string, childId: string) {
  const child = await getChild(db, parentId, childId);
  const tests = await db.practiceTest.findMany({
    where: { learnerProfileId: child.id },
    orderBy: { startedAt: "desc" },
    select: {
      id: true,
      startedAt: true,
      completedAt: true,
      correctCount: true,
      questionCount: true,
      minutes: true,
      plan: true,
      subject: { select: { name: true } },
      calendarEvent: { select: { title: true } },
    },
  });
  return {
    child,
    tests: tests.map(({ plan, ...t }) => ({ ...t, total: readPlan(plan).items.length })),
  };
}

/** Topics where fewer than this share of answers were right are suggested to work on next. */
const WORK_ON_BELOW = 0.6;

/** One practice test in detail: marks per topic, mix-ups, time, what to work on next. */
export async function practiceTestReport(
  db: Db,
  parentId: string,
  childId: string,
  testId: string,
) {
  const child = await getChild(db, parentId, childId);
  if (!z.uuid().safeParse(testId).success) return null;
  const t = await db.practiceTest.findFirst({
    where: { id: testId, learnerProfileId: child.id },
    include: {
      subject: { select: { name: true } },
      calendarEvent: { select: { id: true, title: true, date: true } },
    },
  });
  if (!t) return null;
  const plan = readPlan(t.plan);
  const answers = await answersOf(db, t.id);
  const topicIds = [...new Set([...plan.items.map((i) => i.topicId), ...plan.missingTopicIds])];
  const titles = new Map(
    (
      await db.topic.findMany({
        where: { id: { in: topicIds } },
        select: { id: true, title: true },
      })
    ).map((x) => [x.id, x.title]),
  );
  const perTopic = [...new Set(plan.items.map((i) => i.topicId))].map((id) => {
    const mine = answers.filter((a) => a.topicId === id);
    return {
      id,
      title: titles.get(id) ?? "",
      questions: plan.items.filter((i) => i.topicId === id).length,
      answered: mine.length,
      right: mine.filter((a) => a.correct).length,
    };
  });
  // Mix-ups: the explanation written with the question (English for the parent).
  const mixUps = new Map<string, number>();
  for (const a of answers) {
    if (!a.misconceptionCode) continue;
    const text = plan.items[a.index].mixUps?.[a.misconceptionCode]?.en ?? a.misconceptionCode;
    mixUps.set(text, (mixUps.get(text) ?? 0) + 1);
  }
  const minutesTaken = t.completedAt
    ? Math.max(1, Math.round((t.completedAt.getTime() - t.startedAt.getTime()) / 60_000))
    : null;
  return {
    child,
    test: {
      id: t.id,
      subjectName: t.subject.name,
      eventTitle: t.calendarEvent?.title ?? null,
      startedAt: t.startedAt,
      completed: !!t.completedAt,
      correct: t.correctCount,
      total: plan.items.length,
      minutes: t.minutes,
      minutesTaken,
      blueprintTitle: plan.blueprint?.title.en ?? null,
      showsDraft: plan.showsDraft,
    },
    perTopic,
    workOnNext: perTopic.filter((p) => p.answered >= 2 && p.right / p.answered < WORK_ON_BELOW),
    mixUps: [...mixUps.entries()].map(([text, count]) => ({ text, count })),
    onPaper: plan.onPaper.map((x) => x.en),
    missingTopics: plan.missingTopicIds.map((id) => titles.get(id) ?? ""),
    answers,
  };
}

export async function deletePracticeTest(
  db: Db,
  parentId: string,
  childId: string,
  testId: string,
) {
  const child = await getChild(db, parentId, childId);
  if (!z.uuid().safeParse(testId).success) return false;
  const { count } = await db.practiceTest.deleteMany({
    where: { id: testId, learnerProfileId: child.id },
  });
  return count === 1;
}

/** Can this test or exam get a practice test (any ticked topic with questions)? */
export async function canPracticeTest(
  db: Db,
  learner: Learner,
  eventId: string,
  allowDraftContent: boolean,
) {
  const event = await db.calendarEvent.findFirst({
    where: { id: eventId, learnerProfileId: learner.id, kind: { in: ["test", "exam"] } },
    select: { topics: { select: { topicId: true } } },
  });
  if (!event || event.topics.length === 0) return false;
  const qs = await questionsForTopics(
    db,
    learner,
    event.topics.map((t) => t.topicId),
    allowDraftContent,
  );
  return qs.length > 0;
}

/** A right or wrong answer to one question, as the child would send it (demo data and tests). */
export async function scriptedTestAnswer(db: Db, testId: string, index: number, right: boolean) {
  const t = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
  const v = readPlan(t.plan).items[index].variant;
  if (v.type === "tap") return right ? rightAnswer(v.mark!) : wrongAnswer(v.mark!);
  if (v.type === "numeric") return right ? v.answer : String(Number(v.answer) + 1);
  const k = v.choices!.indexOf(v.answer);
  return String(right ? k : (k + 1) % v.choices!.length);
}
