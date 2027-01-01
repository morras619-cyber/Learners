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
 * - Stage 46: Grades 4-7 also get written answers (src/questions/written.ts): typed answers the
 *   code marks only when it is certain, the rest marked by the parent with the memo, and on-paper
 *   answers (nothing typed is stored). Parts of the school test with no written questions in the
 *   app yet are still listed as "on paper".
 * - Every child function checks the test is the child's own; every parent function checks the
 *   child is the parent's own.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { learnerOptions, namesForParent, topicFilter } from "@/curriculum/browse";
import { visibleStatuses } from "@/curriculum/status";
import { mixUpToKeep } from "@/evidence/about-the-person";
import { correctedInTests } from "@/evidence/corrections";
import { Prisma } from "@/generated/prisma/client";
import { messagesFor } from "@/i18n";
import { toLanguage, type Language } from "@/i18n/languages";
import { dateToDay, daysBetween, todayInSA } from "@/lib/calendar";
import { heldObjectives } from "@/learning/planner/held-objectives";
import { getConfig } from "@/lib/config";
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
import { writtenFromStored, type StoredWritten } from "@/questions/import-written";
import {
  markWritten,
  marksForPoints,
  MAX_TYPED,
  rightTyped,
  WRITTEN_DB_TYPES,
  WRITTEN_MIN_GRADE,
  writtenKey,
  writtenMemo,
  type WrittenKey,
  type WrittenMemo,
  type WrittenView,
} from "@/questions/written";
import type { PaperNamed } from "@/i18n/practice-exam";
import { blueprintsFor, isControlledTest, mathsContentArea, type Blueprint } from "./blueprints";
import { inside, partNames, tickedParts } from "./test-parts";
import { CHECK_LENGTH, MAX_PARENT_CHECKS, TEST_LENGTH } from "./limits";
import { repeatedInTests } from "./own-work";
import { shareByWeight } from "./share";

export { CHECK_LENGTH, MAX_PARENT_CHECKS, shareByWeight, TEST_LENGTH };
export const checkLength = (grade: number) =>
  grade <= 3 ? CHECK_LENGTH.foundation : CHECK_LENGTH.other;
/** The check is offered while the test is at least this many days away... */
export const CHECK_OFFER_UNTIL_DAYS = 3;
/** ...and only for tests added at least this many days before the date. */
export const CHECK_MIN_NOTICE_DAYS = 5;
/** At most this many answers in one test are written on paper. */
const MAX_ON_PAPER = 1;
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

/** A written question in a test (Stage 46): what the child sees, the key, and the memo. */
export type WrittenItem = { view: WrittenView; key: WrittenKey; memo: WrittenMemo };

export type Item = {
  questionId: string;
  objectiveId: string;
  topicId: string;
  /** Tap questions and questions made by code (everything before Stage 46). */
  variant?: Variant;
  /** Written answers (Stage 46). */
  written?: WrittenItem;
  /** Plain-English and Afrikaans explanations of the mix-ups a wrong tap can show. */
  mixUps?: Record<string, Text>;
  /** A practice exam only (LE4.02): the section of the paper it stands in. */
  section?: string;
};
/** What makes a stored test a practice exam (LE4.02): which paper, and its sections. */
export type ExamPaper = {
  kind: "exam";
  /** The term the school writes this paper in: with the subject and grade, which paper it is. */
  term: number;
  /** The terms whose topics it covers. */
  covers: number[];
  sections: { key: string; title: Text; schoolMarks: number }[];
  /** The marks of the whole pattern (the practice exam is shorter). */
  schoolMarks: number;
  /** Parts of the pattern the app has no questions for. */
  missingSections: Text[];
  /** Parts of the pattern whose work is not in these terms (June maths without measurement). */
  otherTermSections: Text[];
  /** Topics of these terms that have questions but are not asked in this paper (for the parent). */
  notAskedTopicIds: string[];
  /** The Brain rests something in this paper, so it was left out. Never said why. */
  leftOut: boolean;
};
export type Plan = {
  items: Item[];
  showsDraft: boolean;
  language: Language;
  blueprint: { id: string; title: Text } | null;
  /** Parts of the school test done on paper (not in this test). */
  onPaper: Text[];
  /** Ticked topics with no questions in the app yet. */
  missingTopicIds: string[];
  /** Only these parts (objectives) of its topics are asked, as the parent ticked (#176). */
  parts?: string[];
  /** Only for a practice exam. */
  paper?: ExamPaper;
};
/** Marks of one question as asked. */
export const itemMarks = (i: Item) => i.written?.memo.marks ?? 1;
export const readPlan = (json: Prisma.JsonValue) => json as unknown as Plan;
/** The topics a test is about, those with no questions in the app yet included. */
const topicIdsOf = (plan: Plan) => [
  ...new Set([...plan.items.map((i) => i.topicId), ...plan.missingTopicIds]),
];

/** The same, from a stored plan. */
export const topicsOfPlan = (plan: Prisma.JsonValue) => topicIdsOf(readPlan(plan));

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

/** May a stored question go into a practice test? Not where the plan says "not examinable". */
export function inTests(content: unknown) {
  return !(content as { notInTests?: boolean } | null)?.notInTests;
}

// ─── Written answers (Stage 46) ───

/** Written questions for these topics: Grades 4-7 only, practice tests only. */
export async function writtenForTopics(
  db: Db,
  learner: Learner,
  topicIds: string[],
  allowDraft: boolean,
) {
  if (learner.gradeNumber < WRITTEN_MIN_GRADE || topicIds.length === 0) return [];
  const statuses = visibleStatuses(allowDraft);
  return db.question.findMany({
    where: {
      source: "authored",
      authoredKey: { not: null },
      type: { in: WRITTEN_DB_TYPES },
      status: { in: statuses },
      objective: {
        status: { in: statuses },
        topic: {
          id: { in: topicIds },
          ...topicFilter({ gradeNumber: learner.gradeNumber, allowDraftContent: allowDraft }),
        },
      },
    },
    include: {
      objective: { select: { status: true, topicId: true, topic: { select: { status: true } } } },
    },
    orderBy: [{ objective: { sortOrder: "asc" } }, { authoredKey: "asc" }],
  });
}

/** A written question as asked in a test: the child's view, the key and the memo. */
export function writtenItem(key: string, content: unknown, language: Language): WrittenItem {
  const stored = content as StoredWritten;
  const q = writtenFromStored(key, "", content);
  // A language subject is in its own language; other subjects in the child's language.
  const lang = stored.ownLanguage ?? (language === "af" ? "af" : "en");
  const passage = stored.passageText?.[lang];
  return {
    view: {
      format: q.format,
      ...(passage && { passage }),
      prompt: q[lang].prompt,
      marks: q.marks,
      maxLength: MAX_TYPED[q.format],
      language: lang,
    },
    key: writtenKey(q, lang),
    memo: writtenMemo(q, lang),
  };
}

// ─── Starting a test ───

type StartOpts = {
  allowDraftContent: boolean;
  rng?: Rng;
  now?: Date;
  kind?: "full" | "check";
};
/** What a practice test is about: a recorded test, or (Exam Centre, LE4.12) the child's choice. */
type Scope = {
  eventId: string | null;
  kind: "test" | "exam";
  subject: { id: string; code: string };
  topicIds: string[];
  /** Ticked parts by topic; a topic without any is the whole topic. */
  parts?: ReadonlyMap<string, readonly string[]>;
};

/**
 * Start a practice test for a test or exam on the child's own calendar. Returns its id, or null
 * when there is nothing to ask (no ticked topic has questions in the app yet).
 */
export async function startPracticeTest(
  db: Db,
  learner: Learner,
  eventId: string,
  opts: StartOpts,
) {
  if (!z.uuid().safeParse(eventId).success) return null;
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
  return buildTest(
    db,
    learner,
    {
      eventId: event.id,
      kind: event.kind as "test" | "exam",
      subject: event.subject,
      topicIds: event.topics.map((t) => t.topicId),
      parts: await tickedParts(db, learner.id, event.id),
    },
    opts,
  );
}

const ChosenTest = z.object({
  subjectCode: z.string().min(1).max(20),
  topicIds: z.array(z.uuid()).min(1).max(60),
});

/**
 * Exam Centre (LE4.12, #67 Q6-a): a practice test on a subject and topics the child chose, with
 * no calendar event. The same questions, clock and marking as any practice test. Only topics of
 * that subject this child may see: anything else is refused, never quietly left out. Grades 4 to
 * 7 only (the school-test patterns start there); younger children practise the topic instead.
 */
export async function startChosenTest(
  db: Db,
  learner: Learner,
  input: { subjectCode: string; topicIds: string[] },
  opts: Omit<StartOpts, "kind">,
  /** Another one after a test on ticked parts (testScope): the same parts, never more. */
  parts?: Scope["parts"],
) {
  const v = ChosenTest.safeParse(input);
  if (!v.success || learner.gradeNumber < WRITTEN_MIN_GRADE) return null;
  const topicIds = [...new Set(v.data.topicIds)];
  const subject = await db.subject.findUnique({
    where: { code: v.data.subjectCode },
    select: { id: true, code: true },
  });
  if (!subject) return null;
  const visible = await db.topic.count({
    where: {
      id: { in: topicIds },
      subjectId: subject.id,
      ...topicFilter(learnerOptions(learner, opts.allowDraftContent)),
    },
  });
  if (visible !== topicIds.length) return null;
  return buildTest(db, learner, { eventId: null, kind: "test", subject, topicIds, parts }, opts);
}

/**
 * Question-bank questions this child already met, in a practice test or in practice. With the
 * intelligent homepage switch a new test asks the others first (LE4 retakes), so trying again
 * shows what the child can do and not what they remember. It changes only which questions are
 * picked: never how many, their level or their marking. Sums made by code are new every time.
 */
export async function metQuestions(db: Db, learnerId: string, questionIds: string[]) {
  const where = { questionId: { in: questionIds } };
  const [inTest, inPractice, afterHelp] = await Promise.all([
    db.practiceTestAnswer.findMany({
      where: { ...where, practiceTest: { learnerProfileId: learnerId } },
      select: { questionId: true },
      distinct: ["questionId"],
    }),
    db.attempt.findMany({
      where: { ...where, learnerProfileId: learnerId },
      select: { questionId: true },
      distinct: ["questionId"],
    }),
    // The second question after help (Stage 49a) was shown to the child too.
    db.helpTry.findMany({
      where: { ...where, learnerProfileId: learnerId },
      select: { questionId: true },
      distinct: ["questionId"],
    }),
  ]);
  return new Set([...inTest, ...inPractice, ...afterHelp].map((r) => r.questionId));
}

type StoredQuestion = {
  id: string;
  objectiveId: string;
  source: string;
  templateKey: string | null;
  authoredKey: string | null;
  params: Prisma.JsonValue;
  content: unknown;
};

/** One tap question, or one sum made by code, as asked in a test (at the ATP's own numbers). */
export function tapItem(q: StoredQuestion, topicId: string, language: Language, rng: Rng): Item {
  const content = q.content as { mixUpText?: Record<string, Text> } | null;
  return {
    questionId: q.id,
    objectiveId: q.objectiveId,
    topicId,
    variant:
      q.source === "authored"
        ? tapVariant(q.authoredKey!, q.content, language, rng)
        : templateVariant(q.templateKey!, q.params, TOP_LEVEL, rng, messagesFor(language)),
    ...(content?.mixUpText && { mixUps: content.mixUpText }),
  };
}

/** One written question as asked in a test. */
export const writtenTestItem = (q: StoredQuestion, topicId: string, language: Language): Item => ({
  questionId: q.id,
  objectiveId: q.objectiveId,
  topicId,
  written: writtenItem(q.authoredKey!, q.content, language),
});

/** Choose the questions and store the test. */
async function buildTest(db: Db, learner: Learner, scope: Scope, opts: StartOpts) {
  const rng = opts.rng ?? Math.random;
  const isCheck = opts.kind === "check";
  const ticked = [...(scope.parts ?? new Map<string, string[]>()).values()].flat();
  // Every question below is looked for among the ticked parts only.
  const from = await inside(db, scope.parts ?? new Map());
  const options = learnerOptions(learner, opts.allowDraftContent);
  const topics = await db.topic.findMany({
    where: { id: { in: scope.topicIds }, ...topicFilter(options) },
    select: { id: true, title: true, status: true, term: { select: { number: true } } },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  const tapQuestions = await questionsForTopics(
    from,
    learner,
    topics.map((t) => t.id),
    opts.allowDraftContent,
  );
  // The "Where are we?" check is quick: no written answers.
  const written = isCheck
    ? []
    : await writtenForTopics(
        from,
        learner,
        topics.map((t) => t.id),
        opts.allowDraftContent,
      );
  // Question 363: nothing on a skill that waits for an earlier idea, or was stopped for today. The
  // short "Where are we?" check stays as approved (Stage 47).
  const held = isCheck
    ? new Set<string>()
    : await heldObjectives(
        db,
        learner,
        topics.map((t) => t.id),
        opts.now,
      );
  // Practice-only questions ("not examinable" in the plan) never go into a test.
  const all = [...tapQuestions, ...written].filter((q) => inTests(q.content));
  const questions = all.filter((q) => !held.has(q.objectiveId));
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
  // The check is spread evenly over the topics, not shaped like the school test. The patterns are
  // drafts (blueprints.json), so a test the child chose follows one only where drafts may show.
  const blueprint =
    isCheck || (scope.eventId === null && !opts.allowDraftContent)
      ? null
      : chooseBlueprint(scope.subject.code, learner.gradeNumber, scope.kind, term);
  const isMaths = scope.subject.code === "MATH";
  const met =
    !isCheck && getConfig().intelligentHome
      ? await metQuestions(
          db,
          learner.id,
          questions.filter((q) => q.source === "authored").map((q) => q.id),
        )
      : new Set<string | null>();
  /** Questions this child has not met yet first; otherwise the order stays as shuffled. */
  const newFirst = <T extends { id: string }>(list: T[]) =>
    [...list].sort((a, b) => Number(met.has(a.id)) - Number(met.has(b.id)));
  /**
   * The same, and turn by turn over the topic's parts, so a few questions look at as many different
   * parts as they can (#176). It changes only which question comes: never how many, their form,
   * marks or level. Off, and in the short check: as before.
   */
  const spread = <T extends { id: string; objectiveId: string }>(list: T[], had: T[] = []) => {
    const ordered = newFirst(list);
    if (isCheck || !getConfig().intelligentHome) return ordered;
    const turns = new Map<string, number>();
    const turnOf = (q: T) => {
      const n =
        turns.get(q.objectiveId) ?? had.filter((x) => x.objectiveId === q.objectiveId).length;
      turns.set(q.objectiveId, n + 1);
      return { q, n };
    };
    return [false, true].flatMap((seen) => {
      turns.clear();
      return ordered
        .filter((q) => met.has(q.id) === seen)
        .map(turnOf)
        .sort((a, b) => a.n - b.n)
        .map((x) => x.q);
    });
  };

  // Hand-written questions are asked once each, so a topic with few of them gets fewer.
  const capacity = (id: string) => {
    const qs = byTopic.get(id)!;
    return qs.some((q) => q.source === "template") ? Infinity : qs.length;
  };
  const totalCapacity = withQuestions.reduce((s, t) => s + capacity(t.id), 0);
  const n = isCheck
    ? Math.min(checkLength(learner.gradeNumber), totalCapacity)
    : Math.min(TEST_LENGTH, blueprint?.totalMarks ?? TEST_LENGTH, totalCapacity);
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
  const items: Item[] = [];
  // Written answers the parent must check, and answers on paper, so far (Stage 46).
  let parentChecks = 0;
  let onPaperCount = 0;
  const hasSummarySection = !!blueprint?.sections.some((s) => s.pool === "summary");
  /** May this written question still be added (the limits on checking and on paper)? */
  const fits = (format: string, content: StoredWritten) => {
    const needsParent = format === "written" || format === "on_paper";
    if (needsParent && parentChecks >= MAX_PARENT_CHECKS) return false;
    if (format === "on_paper") {
      if (onPaperCount >= MAX_ON_PAPER) return false;
      // A summary on paper only where the school test has a summary section.
      if (content.summary && !hasSummarySection) return false;
    }
    return true;
  };
  for (const t of withQuestions) {
    const pool = byTopic.get(t.id)!;
    const want = counts.get(t.id)!;
    const isWritten = (q: (typeof pool)[number]) => WRITTEN_DB_TYPES.includes(q.type as never);
    const tapPool = pool.filter((q) => !isWritten(q));
    const writtenPool = spread(
      shuffle(
        rng,
        pool.filter((q) => isWritten(q)),
      ),
    );
    // School tests are mostly written answers: about half of a topic's questions are written
    // where it has both (all of them where it has only written questions).
    const tapCapacity = tapPool.some((q) => q.source === "template") ? Infinity : tapPool.length;
    const writtenWanted = Math.min(
      writtenPool.length,
      tapPool.length ? Math.max(1, Math.ceil(want / 2)) : want,
      want,
    );
    const pickedWritten: typeof pool = [];
    for (const q of writtenPool) {
      if (pickedWritten.length >= writtenWanted) break;
      const content = q.content as unknown as StoredWritten;
      if (!fits(q.type, content)) continue;
      pickedWritten.push(q);
      if (q.type === "written" || q.type === "on_paper") parentChecks++;
      if (q.type === "on_paper") onPaperCount++;
    }
    const tapWanted = Math.min(want - pickedWritten.length, tapCapacity);
    let picked: typeof pool = [];
    while (tapPool.length && picked.length < tapWanted) {
      for (const q of spread(shuffle(rng, tapPool), pickedWritten)) {
        if (picked.length === tapWanted) break;
        if (q.source === "authored" && picked.includes(q)) continue;
        picked.push(q);
      }
      if (tapPool.every((q) => q.source === "authored")) break;
    }
    picked = picked.slice(0, tapWanted);
    for (const q of picked) items.push(tapItem(q, t.id, language, rng));
    // Written answers after the tap questions of the topic, on paper last (as in a school test).
    pickedWritten.sort((a, b) => Number(a.type === "on_paper") - Number(b.type === "on_paper"));
    for (const q of pickedWritten) items.push(writtenTestItem(q, t.id, language));
  }

  const summaryInTest = items.some((i) => i.written?.memo.summary);
  const onPaper: Text[] = [
    ...(blueprint?.sections
      .filter((s) => s.markedBy === "paper" && !(summaryInTest && s.pool === "summary"))
      .map((s) => s.title) ?? []),
    ...(blueprint?.onPaper ?? []),
  ];
  const plan: Plan = {
    items,
    showsDraft:
      (scope.eventId === null && blueprint !== null) ||
      topics.some((t) => t.status !== "approved") ||
      questions.some((q) => q.status !== "approved" || q.objective.status !== "approved"),
    language,
    blueprint: blueprint && { id: blueprint.id, title: blueprint.title },
    onPaper,
    // Only topics the app has no questions for: one left out because it is held is not "missing"
    // (the parent reads "no questions in the app yet", the child "use your school book").
    missingTopicIds: topics
      .filter((t) => !all.some((q) => q.objective.topicId === t.id))
      .map((t) => t.id),
    ...(ticked.length > 0 && { parts: ticked }),
  };
  const test = await db.practiceTest.create({
    data: {
      learnerProfileId: learner.id,
      calendarEventId: scope.eventId,
      subjectId: scope.subject.id,
      blueprintId: blueprint?.id ?? null,
      minutes: suggestedMinutes(items.length, blueprint),
      kind: isCheck ? "check" : "full",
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

const partsByTopic = async (db: Db, plan: Plan) => {
  if (!plan.parts?.length) return undefined;
  const rows = await db.objective.findMany({
    where: { id: { in: plan.parts } },
    select: { id: true, topicId: true },
  });
  return new Map(
    [...Map.groupBy(rows, (r) => r.topicId)].map(([t, xs]) => [t, xs.map((x) => x.id)]),
  );
};

/**
 * The ticked parts this test did not ask, named: its questions ran out, or the app has none on
 * them. A topic with no questions at all is named by itself (missingTopicIds).
 */
async function partsNotAsked(db: Db, plan: Plan, language: string) {
  const asked = new Set(plan.items.map((i) => i.objectiveId));
  const left = (plan.parts ?? []).filter((id) => !asked.has(id));
  return (await partNames(db, left, language))
    .filter((p) => !plan.missingTopicIds.includes(p.topicId))
    .map((p) => p.name);
}

/** The subject and topics of the child's own test, to try another one (null: not their own). */
export async function testScope(db: Db, learnerId: string, testId: string) {
  const t = await ownTest(db, learnerId, testId);
  if (!t) return null;
  const plan = readPlan(t.plan);
  return {
    subjectCode: t.subject.code,
    topicIds: topicIdsOf(plan),
    /** Only these parts of their topics, by topic (#176). */
    parts: await partsByTopic(db, plan),
    /** A practice exam: which paper (the term it is written in). */
    examTerm: plan.paper?.term ?? null,
  };
}

/**
 * A practice paper by the school's own name for it (#102): the pattern it was built from says
 * whether that is a controlled test. Read from the stored paper, so an old one keeps its name.
 */
const paperNamed = (plan: Plan): PaperNamed | null =>
  plan.paper
    ? { term: plan.paper.term, controlled: isControlledTest(plan.blueprint?.title.en) }
    : null;

/** Prisma filter: only practice exams (LE4.02). */
export const ONLY_EXAMS = { plan: { path: ["paper", "kind"], equals: "exam" } } as const;

/**
 * The child's own practice tests for the Exam Centre: those to carry on with (started in the last
 * two weeks) and the latest finished ones. No marks: a list never compares or judges.
 */
export async function childPracticeTests(db: Db, learnerId: string, now = new Date()) {
  const rows = await db.practiceTest.findMany({
    where: { learnerProfileId: learnerId, kind: "full" },
    orderBy: { startedAt: "desc" },
    take: 20,
    select: {
      id: true,
      startedAt: true,
      completedAt: true,
      plan: true,
      subject: { select: { code: true } },
      calendarEvent: { select: { title: true } },
      _count: { select: { answers: true } },
    },
  });
  const twoWeeksAgo = now.getTime() - 14 * 86_400_000;
  const list = rows.map((t) => ({
    id: t.id,
    subjectCode: t.subject.code,
    title: t.calendarEvent?.title ?? null,
    day: todayInSA(t.completedAt ?? t.startedAt),
    answered: t._count.answers,
    total: readPlan(t.plan).items.length,
    topicIds: topicIdsOf(readPlan(t.plan)),
    /** A practice exam: the term of its paper, and which pattern it follows. */
    examTerm: readPlan(t.plan).paper?.term ?? null,
    exam: paperNamed(readPlan(t.plan)),
    blueprintId: readPlan(t.plan).blueprint?.id ?? null,
    /** The skills it would still ask. */
    leftObjectiveIds: readPlan(t.plan)
      .items.slice(t._count.answers)
      .map((i) => i.objectiveId),
    startedAt: t.startedAt,
    completed: t.completedAt !== null,
  }));
  return {
    // Only one that was really started: an opened and left test is not work to finish.
    carryOn: list
      .filter((t) => !t.completed && t.answered > 0 && t.startedAt.getTime() >= twoWeeksAgo)
      .slice(0, 3),
    done: list.filter((t) => t.completed).slice(0, 5),
  };
}

/** What the test screen shows. Never includes an answer. */
export async function testView(db: Db, learnerId: string, testId: string) {
  const t = await ownTest(db, learnerId, testId);
  if (!t) return null;
  const plan = readPlan(t.plan);
  const index = t._count.answers;
  const planItem = t.completedAt ? undefined : plan.items[index];
  const item = planItem?.variant;
  const section = plan.paper?.sections.find((s) => s.key === planItem?.section);
  return {
    id: t.id,
    subjectCode: t.subject.code,
    title: t.calendarEvent?.title ?? null,
    total: plan.items.length,
    index,
    completed: !!t.completedAt,
    kind: t.kind,
    /** False for a test the child chose in the Exam Centre (no calendar event). */
    onCalendar: t.calendarEventId !== null,
    minutes: t.minutes,
    startedAt: t.startedAt,
    showsDraft: plan.showsDraft,
    onPaper: plan.onPaper.map((x) => x[plan.language]),
    /** A practice exam only: which paper, the section and the marks of this question. */
    ...(plan.paper && {
      exam: {
        ...paperNamed(plan)!,
        section: section?.title[plan.language] ?? null,
        marks: planItem ? itemMarks(planItem) : null,
      },
    }),
    current: item
      ? {
          type: item.type,
          prompt: item.prompt,
          choices: item.choices,
          visual: item.visual ?? null,
          tap: item.tap ? { ...item.tap, hint: "" } : null, // no hints in a test
          written: null,
        }
      : planItem?.written
        ? {
            type: "written" as const,
            prompt: planItem.written.view.prompt,
            choices: undefined,
            visual: null,
            tap: null,
            written: planItem.written.view,
          }
        : null,
  };
}

export type TestAnswerResult =
  | { ok: true; finished: boolean }
  | {
      ok: false;
      reason:
        | "not_found"
        | "already_answered"
        | "not_a_number"
        | "bad_choice"
        | "cannot_mark"
        // A typed answer that cannot be stored (Stage 46): nothing typed, too long, a character
        // that is not allowed, or a long number (like a phone number).
        | "empty"
        | "too_long"
        | "not_allowed"
        | "long_number";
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
  const finished = input.index === plan.items.length - 1;
  let row: {
    shown: Prisma.InputJsonValue;
    answerGiven: string;
    isCorrect: boolean;
    misconceptionCode: string | null;
    marks: number;
    marksAwarded: number | null;
    markedBy: "app" | "waiting";
  };
  if (item.written) {
    const w = item.written;
    const marked = markWritten(w.key, input.answer);
    if (marked.status === "refused") return { ok: false, reason: marked.reason };
    row = {
      shown: {
        prompt: w.view.prompt,
        choices: null,
        correctAnswer: w.memo.model,
        workedStep: "",
        format: w.view.format,
        written: w.memo,
        ...(marked.nearMiss && { nearMiss: marked.nearMiss }),
      },
      answerGiven: marked.given,
      isCorrect: marked.status === "right",
      misconceptionCode: null,
      marks: w.memo.marks,
      marksAwarded: marked.awarded,
      markedBy: marked.status === "check" ? "waiting" : "app",
    };
  } else {
    const v = item.variant!;
    const marked = markVariant(v, input.answer);
    if (!marked.ok) return marked;
    const mixUp =
      marked.correct || !marked.mixUp
        ? null
        : mixUpToKeep(
            marked.mixUp,
            (
              await db.question.findUnique({
                where: { id: item.questionId },
                select: { authoredKey: true },
              })
            )?.authoredKey,
          );
    row = {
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
      misconceptionCode: mixUp,
      marks: 1,
      marksAwarded: marked.correct ? 1 : 0,
      markedBy: "app",
    };
  }
  try {
    await db.$transaction(async (tx) => {
      await tx.practiceTestAnswer.create({
        data: {
          practiceTestId: t.id,
          questionIndex: input.index,
          topicId: item.topicId,
          questionId: item.questionId,
          ...row,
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
          correctCount: { increment: row.isCorrect ? 1 : 0 },
          marksTotal: { increment: row.marks },
          marksAwarded: { increment: row.marksAwarded ?? 0 },
          waitingCount: { increment: row.markedBy === "waiting" ? 1 : 0 },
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

/**
 * The phone's lost-reply check: was exactly this answer already stored for this question of the
 * child's own test? The answer is tidied by the same marking as submitTestAnswer (nothing is
 * marked or stored again). Returns whether that answer finished the test, or null when the
 * stored answer is different or there is none.
 */
export async function sameStoredTestAnswer(
  db: Db,
  learnerId: string,
  input: { testId: string; index: number; answer: string },
): Promise<{ finished: boolean } | null> {
  if (!z.uuid().safeParse(input.testId).success) return null;
  const t = await db.practiceTest.findFirst({
    where: { id: input.testId, learnerProfileId: learnerId },
    select: { id: true, plan: true },
  });
  if (!t) return null;
  const plan = readPlan(t.plan);
  const item = plan.items[input.index];
  if (!item) return null;
  const row = await db.practiceTestAnswer.findUnique({
    where: { practiceTestId_questionIndex: { practiceTestId: t.id, questionIndex: input.index } },
    select: { answerGiven: true },
  });
  if (!row) return null;
  let given: string;
  if (item.written) {
    const marked = markWritten(item.written.key, input.answer);
    if (marked.status === "refused") return null;
    given = marked.given;
  } else {
    const marked = markVariant(item.variant!, input.answer);
    if (!marked.ok) return null;
    given = marked.answerGiven;
  }
  return given === row.answerGiven ? { finished: input.index === plan.items.length - 1 } : null;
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
      written?: WrittenMemo;
      nearMiss?: string;
    };
    const numeric = /^-?\d+$/.test(shown.correctAnswer) && !shown.format;
    return {
      index: r.questionIndex,
      topicId: r.topicId,
      prompt: shown.prompt,
      given: shown.written
        ? r.answerGiven
        : numeric && /^-?\d+$/.test(r.answerGiven)
          ? shownAnswer({ type: "numeric", answer: r.answerGiven } as Variant)
          : givenInWords(r.shown, r.answerGiven),
      right: numeric
        ? shownAnswer({ type: "numeric", answer: shown.correctAnswer } as Variant)
        : shown.correctAnswer,
      correct: r.isCorrect,
      workedStep: shown.workedStep,
      misconceptionCode: r.misconceptionCode,
      timeTakenMs: r.timeTakenMs,
      // Stage 46: marks, and who gave them.
      marks: r.marks,
      marksAwarded: r.marksAwarded,
      markedBy: r.markedBy,
      /** Written answers only: the memo (model answer and marking points). */
      written: shown.written ?? null,
      nearMiss: shown.nearMiss ?? null,
      pointsTicked: (r.pointsTicked as number[] | null) ?? null,
      checkedAt: r.checkedAt,
    };
  });
}

/** The child's result: the mark, last time's mark for the same subject, every answer. */
export async function testResult(db: Db, learnerId: string, testId: string) {
  const t = await ownTest(db, learnerId, testId);
  if (!t?.completedAt) return null;
  const plan = readPlan(t.plan);
  // LE4.09: a practice exam's mark is never set beside another paper's (open question 370).
  const exams = plan.paper
    ? []
    : await db.practiceTest.findMany({
        where: { learnerProfileId: learnerId, subjectId: t.subjectId, ...ONLY_EXAMS },
        select: { id: true },
      });
  const previous = plan.paper
    ? null
    : await db.practiceTest.findFirst({
        where: {
          learnerProfileId: learnerId,
          subjectId: t.subjectId,
          id: { notIn: exams.map((x) => x.id) },
          // Last time's mark: the same kind of test (a check is never compared with a full test).
          kind: t.kind,
          completedAt: { not: null, lt: t.completedAt },
        },
        orderBy: { completedAt: "desc" },
        select: { correctCount: true, questionCount: true, marksAwarded: true, marksTotal: true },
      });
  return {
    id: t.id,
    subjectCode: t.subject.code,
    title: t.calendarEvent?.title ?? null,
    kind: t.kind,
    correct: t.correctCount,
    total: t.questionCount,
    // Stage 46: marks so far (the parent may still add marks), and answers waiting.
    marksAwarded: t.marksAwarded,
    marksTotal: t.marksTotal,
    waitingCount: t.waitingCount,
    previous,
    eventId: t.calendarEventId,
    ...(plan.paper && { exam: paperNamed(plan)! }),
    topicIds: topicIdsOf(readPlan(t.plan)),
    /** Chosen topics the app had no questions on (LE4.23). */
    missingTopicIds: readPlan(t.plan).missingTopicIds,
    /** Ticked parts it did not ask (#176). */
    partsNotAsked: await partsNotAsked(db, plan, plan.language),
    xpEarned: t.xpEntries.reduce((s, x) => s + x.amount, 0),
    showsDraft: readPlan(t.plan).showsDraft,
    onPaper: readPlan(t.plan).onPaper.map((x) => x[readPlan(t.plan).language]),
    answers: await answersOf(db, t.id),
  };
}

// ─── For the parent ───

/** A child's practice tests, newest first. */
export async function practiceTestsForParent(
  db: Db,
  parentId: string,
  childId: string,
  language: Language = "en",
) {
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
      marksAwarded: true,
      marksTotal: true,
      waitingCount: true,
      minutes: true,
      kind: true,
      plan: true,
      subject: { select: { code: true, name: true } },
      calendarEvent: { select: { title: true } },
    },
  });
  const names = await namesForParent(db, [], { language, allowDraftContent: false });
  return {
    child,
    tests: tests.map(({ plan, ...t }) => ({
      ...t,
      subject: {
        code: t.subject.code,
        name: names.subjects.get(t.subject.code) ?? t.subject.name,
      },
      total: readPlan(plan).items.length,
      /** A practice exam (LE4.02): the term of its paper. */
      examTerm: readPlan(plan).paper?.term ?? null,
      exam: paperNamed(readPlan(plan)),
    })),
  };
}

/** Topics where fewer than this share of answers were right are suggested to work on next. */
const WORK_ON_BELOW = 0.6;

/** A mistake whose question has no explanation in this language: never its code. */
const OTHER_MISTAKE = { en: "Another kind of mistake", af: "'n Ander soort fout" };

/** One practice test in detail: marks per topic, mix-ups, time, what to work on next. */
export async function practiceTestReport(
  db: Db,
  parentId: string,
  childId: string,
  testId: string,
  /** The parent's language, not the child's. */
  opts: { language?: Language; allowDraftContent: boolean } = { allowDraftContent: false },
) {
  const language = opts.language ?? "en";
  const child = await getChild(db, parentId, childId);
  if (!z.uuid().safeParse(testId).success) return null;
  const t = await db.practiceTest.findFirst({
    where: { id: testId, learnerProfileId: child.id },
    include: {
      subject: { select: { code: true, name: true } },
      calendarEvent: { select: { id: true, title: true, date: true } },
    },
  });
  if (!t) return null;
  const plan = readPlan(t.plan);
  const answers = await answersOf(db, t.id);
  // Questions with a mistake found later: every mark and total stays, nothing is concluded from them.
  const corrected = (await correctedInTests(db, child.id, [t.id])).get(t.id)!;
  const topicIds = [
    ...new Set([
      ...plan.items.map((i) => i.topicId),
      ...plan.missingTopicIds,
      ...(plan.paper?.notAskedTopicIds ?? []),
    ]),
  ];
  const names = await namesForParent(db, topicIds, opts);
  const titles = new Map(
    (
      await db.topic.findMany({
        where: { id: { in: topicIds } },
        select: { id: true, title: true },
      })
    ).map((x) => [x.id, names.topics.get(x.id) ?? x.title]),
  );
  const perTopic = [...new Set(plan.items.map((i) => i.topicId))].map((id) => {
    const mine = answers.filter((a) => a.topicId === id);
    return {
      id,
      title: titles.get(id) ?? "",
      questions: plan.items.filter((i) => i.topicId === id).length,
      answered: mine.length,
      right: mine.filter((a) => a.correct).length,
      // Marks given so far (answers still waiting for the parent are left out of both).
      marksAwarded: mine.reduce((s, a) => s + (a.marksAwarded ?? 0), 0),
      marksChecked: mine.reduce((s, a) => s + (a.marksAwarded === null ? 0 : a.marks), 0),
    };
  });
  // Mix-ups: the explanation written with the question (in the parent's language).
  const mixUps = new Map<string, number>();
  for (const a of answers) {
    if (!a.misconceptionCode || corrected.mixUp.has(a.index)) continue;
    const text =
      plan.items[a.index].mixUps?.[a.misconceptionCode]?.[language] ?? OTHER_MISTAKE[language];
    mixUps.set(text, (mixUps.get(text) ?? 0) + 1);
  }
  const minutesTaken = t.completedAt
    ? Math.max(1, Math.round((t.completedAt.getTime() - t.startedAt.getTime()) / 60_000))
    : null;
  return {
    child,
    test: {
      id: t.id,
      subjectName: names.subjects.get(t.subject.code) ?? t.subject.name,
      eventTitle: t.calendarEvent?.title ?? null,
      startedAt: t.startedAt,
      completed: !!t.completedAt,
      correct: t.correctCount,
      total: plan.items.length,
      marksAwarded: t.marksAwarded,
      marksTotal: t.marksTotal,
      waitingCount: t.waitingCount,
      minutes: t.minutes,
      minutesTaken,
      blueprintTitle: plan.blueprint?.title[language] ?? null,
      showsDraft: plan.showsDraft,
    },
    /** A practice exam (LE4.02): the paper it followed, its sections with their marks. */
    exam: plan.paper
      ? {
          ...paperNamed(plan)!,
          covers: plan.paper.covers,
          schoolMarks: plan.paper.schoolMarks,
          leftOut: plan.paper.leftOut,
          notAsked: (plan.paper.notAskedTopicIds ?? []).map((id) => titles.get(id) ?? ""),
          missingSections: plan.paper.missingSections.map((x) => x[language]),
          otherTermSections: plan.paper.otherTermSections.map((x) => x[language]),
          sections: plan.paper.sections.map((s) => {
            const mine = answers.filter((a) => plan.items[a.index].section === s.key);
            return {
              title: s.title[language],
              schoolMarks: s.schoolMarks,
              marks: plan.items
                .filter((i) => i.section === s.key)
                .reduce((sum, i) => sum + itemMarks(i), 0),
              marksAwarded: mine.reduce((sum, a) => sum + (a.marksAwarded ?? 0), 0),
              marksChecked: mine.reduce(
                (sum, a) => sum + (a.marksAwarded === null ? 0 : a.marks),
                0,
              ),
            };
          }),
        }
      : null,
    /** The questions, for the draft thinking levels (thinking-levels.ts). */
    asked: plan.items.map((i) => ({ questionId: i.questionId, marks: itemMarks(i) })),
    blueprintId: plan.blueprint?.id ?? null,
    perTopic,
    // A practice exam concludes nothing: its marks stand, with no "work on next" from them.
    workOnNext: (plan.paper ? [] : perTopic).filter((p) => {
      const mine = answers.filter((a) => a.topicId === p.id && !corrected.mark.has(a.index));
      const checked = mine.filter((a) => a.marksAwarded !== null);
      const of = checked.reduce((s, a) => s + a.marks, 0);
      const got = checked.reduce((s, a) => s + a.marksAwarded!, 0);
      return mine.length >= 2 && of > 0 && got / of < WORK_ON_BELOW;
    }),
    /** Positions of answers to a question with a mistake: shown and totalled, never concluded from. */
    corrected: [...corrected.mark],
    // Nor "kinds of mistakes": one wrong tap in a practice exam says nothing about the child.
    mixUps: plan.paper ? [] : [...mixUps.entries()].map(([text, count]) => ({ text, count })),
    onPaper: plan.onPaper.map((x) => x[language]),
    missingTopics: plan.missingTopicIds.map((id) => titles.get(id) ?? ""),
    /** Only some parts of the topics were ticked: those this test did not ask. */
    partsNotAsked: await partsNotAsked(db, plan, language),
    /** Answers to questions the child had met before (own-work.ts): the marks stay as they are. */
    metBefore: (await repeatedInTests(db, child.id, [t.id])).get(t.id)!.size,
    answers,
  };
}

// ─── The parent checks written answers (Stage 46) ───

const Ticks = z.array(z.number().int().min(0).max(9)).max(10);

export type CheckResult =
  | { ok: true; marksAwarded: number }
  | { ok: false; reason: "not_found" | "not_written" | "not_finished" | "bad_points" };

/**
 * The parent marks one written answer by ticking the memo's points (one mark each). Only their
 * own child's finished test; only written answers (tap answers are always marked by the code).
 * A parent may change a mark, including one the app gave (to accept a spelling slip). The test's
 * totals are worked out again from all its answers.
 */
export async function checkTestAnswer(
  db: Db,
  parentId: string,
  input: { childId: string; testId: string; index: number; ticked: unknown },
  now = new Date(),
): Promise<CheckResult> {
  const child = await getChild(db, parentId, input.childId); // throws for another family's child
  if (!z.uuid().safeParse(input.testId).success) return { ok: false, reason: "not_found" };
  if (!Number.isInteger(input.index) || input.index < 0 || input.index > 99) {
    return { ok: false, reason: "not_found" };
  }
  const ticked = Ticks.safeParse(input.ticked);
  if (!ticked.success || new Set(ticked.data).size !== ticked.data.length) {
    return { ok: false, reason: "bad_points" };
  }
  return db.$transaction(async (tx) => {
    const test = await tx.practiceTest.findFirst({
      where: { id: input.testId, learnerProfileId: child.id },
      select: { id: true, completedAt: true },
    });
    if (!test) return { ok: false, reason: "not_found" } as const;
    if (!test.completedAt) return { ok: false, reason: "not_finished" } as const;
    const answer = await tx.practiceTestAnswer.findUnique({
      where: {
        practiceTestId_questionIndex: { practiceTestId: test.id, questionIndex: input.index },
      },
    });
    if (!answer) return { ok: false, reason: "not_found" } as const;
    const memo = (answer.shown as { written?: WrittenMemo }).written;
    if (!memo) return { ok: false, reason: "not_written" } as const;
    if (ticked.data.some((i) => i >= answer.marks))
      return { ok: false, reason: "bad_points" } as const;
    const awarded = marksForPoints(ticked.data, answer.marks, memo.reasonNeedsFirst);
    await tx.practiceTestAnswer.update({
      where: {
        practiceTestId_questionIndex: { practiceTestId: test.id, questionIndex: input.index },
      },
      data: {
        marksAwarded: awarded,
        isCorrect: awarded === answer.marks,
        markedBy: "parent",
        pointsTicked: [...ticked.data].sort((a, b) => a - b),
        checkedAt: now,
      },
    });
    const all = await tx.practiceTestAnswer.findMany({
      where: { practiceTestId: test.id },
      select: { marks: true, marksAwarded: true, isCorrect: true, markedBy: true },
    });
    await tx.practiceTest.update({
      where: { id: test.id },
      data: {
        correctCount: all.filter((a) => a.isCorrect).length,
        marksTotal: all.reduce((s, a) => s + a.marks, 0),
        marksAwarded: all.reduce((s, a) => s + (a.marksAwarded ?? 0), 0),
        waitingCount: all.filter((a) => a.markedBy === "waiting").length,
      },
    });
    return { ok: true, marksAwarded: awarded } as const;
  });
}

/** How many written answers are waiting for this parent to check, per child (for the lists). */
export async function answersToCheck(db: Db, parentId: string, childId: string) {
  const child = await getChild(db, parentId, childId);
  const r = await db.practiceTest.aggregate({
    where: { learnerProfileId: child.id, completedAt: { not: null } },
    _sum: { waitingCount: true },
  });
  return r._sum.waitingCount ?? 0;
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

/**
 * Can this test or exam get a practice test (any ticked topic with questions)? The "Where are we?"
 * check keeps its own approved rules (Stage 47): it leaves nothing out.
 */
export async function canPracticeTest(
  db: Db,
  learner: Learner,
  eventId: string,
  allowDraftContent: boolean,
  now?: Date,
  kind: "full" | "check" = "full",
) {
  const event = await db.calendarEvent.findFirst({
    where: { id: eventId, learnerProfileId: learner.id, kind: { in: ["test", "exam"] } },
    select: { topics: { select: { topicId: true } } },
  });
  if (!event || event.topics.length === 0) return false;
  const topicIds = event.topics.map((t) => t.topicId);
  const held =
    kind === "check" ? new Set<string>() : await heldObjectives(db, learner, topicIds, now);
  const from = await inside(db, await tickedParts(db, learner.id, eventId));
  const qs = await questionsForTopics(from, learner, topicIds, allowDraftContent);
  return qs.some((q) => !held.has(q.objectiveId));
}

/** A right or wrong answer to one question, as the child would send it (demo data and tests). */
export async function scriptedTestAnswer(db: Db, testId: string, index: number, right: boolean) {
  const t = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
  const item = readPlan(t.plan).items[index];
  if (item.written) {
    if (item.written.key.format === "on_paper") return "";
    if (item.written.key.format === "written") return "My answer in my own words.";
    return right ? rightTyped(item.written.key) : "qqq zzz";
  }
  const v = item.variant!;
  if (v.type === "tap") return right ? rightAnswer(v.mark!) : wrongAnswer(v.mark!);
  if (v.type === "numeric") return right ? v.answer : String(Number(v.answer) + 1);
  const k = v.choices!.indexOf(v.answer);
  return String(right ? k : (k + 1) % v.choices!.length);
}

/**
 * Stage 47: should the child see "Quick check: where are we?" for this test? Only for a test or
 * exam added at least CHECK_MIN_NOTICE_DAYS before its date, while it is at least
 * CHECK_OFFER_UNTIL_DAYS away, when a check can be made and none was finished. Returns the
 * unfinished check to carry on with, if there is one.
 */
export async function checkOffer(
  db: Db,
  learner: Learner,
  eventId: string,
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<{ continueId: string | null } | null> {
  if (!z.uuid().safeParse(eventId).success) return null;
  const event = await db.calendarEvent.findFirst({
    where: { id: eventId, learnerProfileId: learner.id, kind: { in: ["test", "exam"] } },
    select: {
      date: true,
      createdAt: true,
      practiceTests: {
        where: { kind: "check" },
        select: { id: true, completedAt: true },
        orderBy: { startedAt: "desc" },
      },
    },
  });
  if (!event) return null;
  if (event.practiceTests.some((t) => t.completedAt)) return null;
  const day = dateToDay(event.date);
  const today = todayInSA(opts.now);
  if (daysBetween(today, day) < CHECK_OFFER_UNTIL_DAYS) return null;
  if (daysBetween(todayInSA(event.createdAt), day) < CHECK_MIN_NOTICE_DAYS) return null;
  const open = event.practiceTests.find((t) => !t.completedAt);
  if (open) return { continueId: open.id };
  return (await canPracticeTest(db, learner, eventId, opts.allowDraftContent, opts.now, "check"))
    ? { continueId: null }
    : null;
}
