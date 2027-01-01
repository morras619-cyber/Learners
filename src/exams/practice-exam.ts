/**
 * The practice exam a child may choose in the Exam Centre (LE4.02, 4.07, 4.09, 4.22, LE9.25): a
 * paper built from the subject's own exam pattern (data/exams/blueprints.json), Grades 4 to 7.
 *
 * - The child's own choice, never given, planned or asked for by the app.
 * - The patterns, lengths and thinking levels are drafts, so it exists only where the intelligent
 *   homepage switch is on AND drafts may be shown (both refused in production by default).
 * - Before starting, the child sees exactly how long this paper is and how many marks. The start
 *   page works the paper out without storing anything (the same repeatable shuffle), so the paper
 *   that opens is the paper that was described.
 * - Topics the Brain rests, and skills it waits with, are left out. Without a word why.
 * - It is a practice test in every other way: the same questions, marking, saving, parent checks
 *   and result page (practice-test.ts). Its answers are practice-test answers: they never reach
 *   mastery or the Brain (question 361), and its mark is never set beside another paper's (370).
 */
import "@/practice/fair-draw";
import { z } from "zod";
import type { Db } from "@/db/client";
import { learnerOptions, topicFilter, topicTitles } from "@/curriculum/browse";
import type { Prisma } from "@/generated/prisma/client";
import { toLanguage } from "@/i18n/languages";
import { heldObjectives, stillAsksHeld } from "@/learning/planner/held-objectives";
import { getConfig } from "@/lib/config";
import { seededRng } from "@/practice/numbers";
import { freshItems } from "@/practice/no-repeats";
import { questionsForTopics } from "@/practice/session";
import { blueprintsFor, isControlledTest, type Blueprint } from "./blueprints";
import { examFormat } from "./exam-format";
import { assemblePaper, isWritten, questionFits, termsCovered, topicFits } from "./exam-paper";
import {
  inTests,
  itemMarks,
  metQuestions,
  ONLY_EXAMS,
  readPlan,
  suggestedMinutes,
  tapItem,
  topicsOfPlan,
  writtenForTopics,
  writtenTestItem,
  type Item,
  type Plan,
} from "./practice-test";
import { restingTopics } from "./resting";

type Learner = Parameters<typeof questionsForTopics>[1] & {
  id: string;
  language: string;
  homeLanguage: string;
  artForms: string[];
};
type Opts = { allowDraftContent: boolean; now?: Date };

/** An opened paper with no answer yet is the one that opens again, for this long. */
const REUSE_MS = 24 * 3_600_000;
/** A paper the child began can be carried on with for this long (as every practice test). */
const CARRY_ON_MS = 14 * 86_400_000;

const Term = z.number().int().min(1).max(4);

/** Do practice exams exist here at all? */
const allowed = (learner: { gradeNumber: number }, opts: Opts) =>
  getConfig().intelligentHome && opts.allowDraftContent && examFormat(learner.gradeNumber) !== null;

/** The exam pattern a school writes in this term, if this subject and grade has one. */
export function examBlueprint(subject: string, grade: number, term: number): Blueprint | null {
  const all = blueprintsFor(subject, grade, term);
  return (
    all.find((b) => b.kind === "exam") ?? all.find((b) => b.kind === "controlled_test") ?? null
  );
}

/** The practice exams of one subject for this child: one per term with an exam pattern. */
export function examChoices(learner: { gradeNumber: number }, subject: string, opts: Opts) {
  if (!allowed(learner, opts)) return [];
  return [1, 2, 3, 4].flatMap((term) => {
    const b = examBlueprint(subject, learner.gradeNumber, term);
    const covers = b && termsCovered(b, term);
    return covers ? [{ term, covers, controlled: isControlledTest(b.title.en) }] : [];
  });
}

/** A repeatable number from words (FNV-1a): the start page and the paper use the same shuffle. */
function seedFrom(text: string) {
  let h = 0x811c9dc5;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  return h >>> 0;
}

const fitsSection = (
  section: Blueprint["sections"][number],
  q: Awaited<ReturnType<typeof writtenForTopics>>[number] | PaperTap,
) => questionFits(section, { ...q, topicId: q.objective.topicId });
type PaperTap = Awaited<ReturnType<typeof questionsForTopics>>[number];

/** Work one paper out. Reads only. Null: this subject has no such exam, or nothing to ask. */
async function buildPaper(
  db: Db,
  learner: Learner,
  subjectCode: string,
  term: number,
  attempt: number,
  opts: Opts,
) {
  const format = examFormat(learner.gradeNumber);
  const blueprint = examBlueprint(subjectCode, learner.gradeNumber, term);
  const covers = blueprint && termsCovered(blueprint, term);
  if (!format || !blueprint || !covers) return null;
  const topics = (
    await db.topic.findMany({
      where: {
        // Both the child's own subjects and this one: a subject they do not take gives nothing.
        AND: [
          topicFilter(learnerOptions(learner, opts.allowDraftContent)),
          { subject: { code: subjectCode }, term: { number: { in: covers } } },
        ],
      },
      select: {
        id: true,
        title: true,
        subjectId: true,
        term: { select: { number: true } },
      },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    })
  )
    .map((t) => ({ ...t, term: t.term.number }))
    .filter((t) => blueprint.sections.some((s) => topicFits(s.pool, t, subjectCode, term)));
  if (topics.length === 0) return null;
  const ids = topics.map((t) => t.id);
  const [tap, written, resting, waiting] = await Promise.all([
    questionsForTopics(db, learner, ids, opts.allowDraftContent),
    writtenForTopics(db, learner, ids, opts.allowDraftContent),
    restingTopics(db, learner, ids, opts),
    heldObjectives(db, learner, ids, opts.now),
  ]);
  const all = [...tap, ...written].filter((q) => inTests(q.content));
  const questions = all
    .filter((q) => !waiting.has(q.objectiveId) && !resting.has(q.objective.topicId))
    .map((q) => ({ ...q, topicId: q.objective.topicId }));
  const met = await metQuestions(
    db,
    learner.id,
    questions.filter((q) => q.source === "authored").map((q) => q.id),
  );
  const rng = seededRng(
    seedFrom([learner.id, subjectCode, learner.gradeNumber, term, attempt].join(":")),
  );
  const paper = assemblePaper({
    blueprint,
    subject: subjectCode,
    term,
    topics,
    questions,
    met: met as ReadonlySet<string>,
    format,
    rng,
  });
  if (paper.picked.length === 0) return null;
  const language = toLanguage(learner.language);
  const seen = new Set<string>();
  const drawn = paper.picked.map(({ question: q, section }): Item => {
    if (isWritten(q)) return { ...writtenTestItem(q, q.topicId, language), section };
    // The same kind of sum may come twice, but never the very same question.
    let item = tapItem(q, q.topicId, language, rng);
    for (let i = 0; q.source === "template" && seen.has(item.variant!.prompt) && i < 20; i++)
      item = tapItem(q, q.topicId, language, rng);
    seen.add(item.variant!.prompt);
    return { ...item, section };
  });
  // Here already, so that the start page promises the true number of questions, marks and minutes.
  const items = freshItems(drawn, new Map(questions.map((q) => [q.id, q])), { language, rng });
  const asked = new Set(items.map((i) => i.section));
  // Why a part is empty: its work is not in these terms, we have no questions, or it rests (then
  // only "some work is left out" is said).
  const topicsOf = (s: Blueprint["sections"][number]) =>
    topics.filter((t) => topicFits(s.pool, t, subjectCode, term)).map((t) => t.id);
  const otherTerms = paper.missing.filter((s) => topicsOf(s).length === 0);
  const noQuestions = paper.missing.filter((s) => {
    const mine = topicsOf(s);
    return (
      mine.length > 0 &&
      !mine.some((id) => resting.has(id)) &&
      !all.some((q) => mine.includes(q.objective.topicId) && fitsSection(s, q))
    );
  });
  // Topics this paper could ask. A language's speaking and essay topics are other papers, and only
  // a summary could come from them, so they are not named as topics without questions.
  const own = topics
    .filter((t) =>
      blueprint.sections.some(
        (s) => s.pool !== "summary" && topicFits(s.pool, t, subjectCode, term),
      ),
    )
    .map((t) => t.id);
  const hasNone = (id: string) => !resting.has(id) && !all.some((q) => q.objective.topicId === id);
  const plan: Plan = {
    items,
    // The pattern, the length and the thinking levels are drafts, whatever the questions are.
    showsDraft: true,
    language,
    blueprint: { id: blueprint.id, title: blueprint.title },
    onPaper: [...paper.onPaper.map((s) => s.title), ...(blueprint.onPaper ?? [])],
    missingTopicIds: own.filter(hasNone),
    paper: {
      kind: "exam",
      term,
      covers,
      sections: blueprint.sections
        .filter((s) => asked.has(s.key))
        .map((s) => ({ key: s.key, title: s.title, schoolMarks: s.marks })),
      schoolMarks: blueprint.totalMarks,
      missingSections: noQuestions.map((s) => s.title),
      otherTermSections: otherTerms.map((s) => s.title),
      notAskedTopicIds: own.filter((id) => !hasNone(id) && !items.some((i) => i.topicId === id)),
      leftOut: resting.size > 0 || waiting.size > 0,
    },
  };
  return { plan, minutes: minutesFor(plan, blueprint), blueprint, subjectId: topics[0].subjectId };
}

const marksIn = (plan: Plan) => plan.items.reduce((s, i) => s + itemMarks(i), 0);
/** The pattern's time for this paper's share of its marks. */
const minutesFor = (plan: Plan, blueprint: Blueprint) => suggestedMinutes(marksIn(plan), blueprint);

/** This child's unfinished papers of this kind that may still be asked today, newest first. */
async function openPapers(db: Db, learner: Learner, subjectCode: string, term: number, opts: Opts) {
  const now = (opts.now ?? new Date()).getTime();
  const pattern = examBlueprint(subjectCode, learner.gradeNumber, term)?.id;
  const rows = await db.practiceTest.findMany({
    where: {
      learnerProfileId: learner.id,
      subject: { code: subjectCode },
      completedAt: null,
      startedAt: { gte: new Date(now - CARRY_ON_MS) },
      ...ONLY_EXAMS,
    },
    orderBy: { startedAt: "desc" },
    take: 10,
    select: {
      id: true,
      startedAt: true,
      minutes: true,
      plan: true,
      _count: { select: { answers: true } },
    },
  });
  const mine = rows
    .map((r) => ({ ...r, stored: readPlan(r.plan), answered: r._count.answers }))
    .filter((r) => r.stored.paper?.term === term)
    // The pattern of the child's grade NOW: last year's paper never comes back.
    .filter((r) => r.stored.blueprint?.id === pattern)
    // An untouched paper opens again only soon, and in the language the child uses now.
    .filter(
      (r) =>
        r.answered > 0 ||
        (now - r.startedAt.getTime() < REUSE_MS &&
          r.stored.language === toLanguage(learner.language)),
    );
  const topicIds = [...new Set(mine.flatMap((r) => topicsOfPlan(r.plan)))];
  if (topicIds.length === 0) return [];
  const [resting, waiting] = await Promise.all([
    restingTopics(db, learner, topicIds, opts),
    heldObjectives(db, learner, topicIds, opts.now),
  ]);
  return mine.filter(
    (r) =>
      !topicsOfPlan(r.plan).some((id) => resting.has(id)) &&
      !stillAsksHeld(r.plan, r.answered, waiting),
  );
}

/** How many papers of this kind the child has opened: the next one is shuffled differently. */
async function attempts(db: Db, learnerId: string, subjectCode: string, term: number) {
  return db.practiceTest.count({
    where: {
      AND: [
        { learnerProfileId: learnerId, subject: { code: subjectCode }, ...ONLY_EXAMS },
        { plan: { path: ["paper", "term"], equals: term } },
      ],
    },
  });
}

/** The untouched paper that would open again, or a newly worked out one. */
async function nextPaper(db: Db, learner: Learner, subjectCode: string, term: number, opts: Opts) {
  const open = await openPapers(db, learner, subjectCode, term, opts);
  const carryOn = open.find((r) => r.answered > 0) ?? null;
  const untouched = open.find((r) => r.answered === 0);
  const fresh = untouched
    ? null
    : await buildPaper(
        db,
        learner,
        subjectCode,
        term,
        await attempts(db, learner.id, subjectCode, term),
        opts,
      );
  return { carryOn, untouched, fresh };
}

const valid = (learner: Learner, term: number, opts: Opts) =>
  allowed(learner, opts) && Term.safeParse(term).success;

/**
 * The calm start page: what this paper is, before anything starts. Stores nothing. Null when this
 * child has no such practice exam now.
 */
export async function examStart(
  db: Db,
  learner: Learner,
  subjectCode: string,
  term: number,
  opts: Opts,
) {
  if (!valid(learner, term, opts)) return null;
  const { carryOn, untouched, fresh } = await nextPaper(db, learner, subjectCode, term, opts);
  const plan = untouched?.stored ?? fresh?.plan;
  const controlled = isControlledTest(
    examBlueprint(subjectCode, learner.gradeNumber, term)?.title.en,
  );
  if (!plan?.paper) {
    return carryOn
      ? {
          term,
          controlled,
          covers: carryOn.stored.paper!.covers,
          paper: null,
          carryOn: carryOnView(carryOn),
        }
      : null;
  }
  const { paper, language } = plan;
  // Questions of this paper the child has met: said before the start, never hidden (LE4.09).
  const met = await metQuestions(
    db,
    learner.id,
    plan.items.filter((i) => i.written || i.variant?.type === "tap").map((i) => i.questionId),
  );
  const titles = await topicTitles(
    db,
    plan.missingTopicIds,
    learnerOptions(learner, opts.allowDraftContent),
  );
  return {
    term,
    controlled,
    covers: paper.covers,
    carryOn: carryOn && carryOnView(carryOn),
    paper: {
      questions: plan.items.length,
      marks: marksIn(plan),
      minutes: untouched?.minutes ?? fresh!.minutes,
      schoolMarks: paper.schoolMarks,
      sections: paper.sections.map((s) => {
        const mine = plan.items.filter((i) => i.section === s.key);
        return {
          title: s.title[language],
          questions: mine.length,
          marks: mine.reduce((sum, i) => sum + itemMarks(i), 0),
        };
      }),
      metBefore: plan.items.filter((i) => met.has(i.questionId)).length,
      onPaper: plan.onPaper.map((x) => x[language]),
      missingSections: paper.missingSections.map((x) => x[language]),
      otherTermSections: paper.otherTermSections.map((x) => x[language]),
      missingTopics: plan.missingTopicIds.flatMap((id) => titles.get(id) ?? []),
      /** Some topic of these terms is not asked (no reason and no name: it may be resting). */
      notEveryTopic: plan.missingTopicIds.length + (paper.notAskedTopicIds?.length ?? 0) > 0,
      leftOut: paper.leftOut,
    },
  };
}
const carryOnView = (r: { id: string; answered: number; stored: Plan }) => ({
  testId: r.id,
  answered: r.answered,
  total: r.stored.items.length,
});

/** Open the paper the start page described. Returns the test id, or null when there is none now. */
export async function startExam(
  db: Db,
  learner: Learner,
  subjectCode: string,
  term: number,
  opts: Opts,
): Promise<string | null> {
  if (!valid(learner, term, opts)) return null;
  const { untouched, fresh } = await nextPaper(db, learner, subjectCode, term, opts);
  const startedAt = opts.now ?? new Date();
  if (untouched) {
    // Its clock starts now, not when the child first looked.
    await db.practiceTest.update({ where: { id: untouched.id }, data: { startedAt } });
    return untouched.id;
  }
  if (!fresh) return null;
  const test = await db.practiceTest.create({
    data: {
      learnerProfileId: learner.id,
      calendarEventId: null,
      subjectId: fresh.subjectId,
      blueprintId: fresh.blueprint.id,
      minutes: fresh.minutes,
      kind: "full",
      plan: fresh.plan as unknown as Prisma.InputJsonValue,
      startedAt,
    },
    select: { id: true },
  });
  return test.id;
}
