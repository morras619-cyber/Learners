/**
 * Check-ups and skill practice: the sessions behind the diagnosis.
 *
 *  - CHECK-UP: 2 questions per skill of the topic, kinds of question chosen so that, over
 *    several check-ups, every skill is seen from every side. No right/wrong is shown, and
 *    "I'm not sure yet" is always allowed (an honest "not sure" beats a guess).
 *    FOLLOW-UPS (at most 4): after a wrong answer that MAY show a known misunderstanding, the
 *    check-up adds a different kind of question that could show the same one; after any
 *    other wrong or "not sure" answer, it adds a question on the earlier-grade skill, to see
 *    where the gap starts. One check-up a day per topic, so evidence comes from several days.
 *  - LESSON: reading a short picture lesson to the end (no answers).
 *  - GUIDED: practise one skill with hints and feedback (does not count as evidence).
 *  - INDEPENDENT: practise one skill without hints, with feedback (counts as evidence).
 *  - RETEST: fresh check-up questions on one skill, no feedback (counts as evidence).
 *
 * The questions and their answers are made when the session starts and kept on the server;
 * the child's screen never receives an answer before the child has answered. Every function
 * checks that the session belongs to the signed-in child.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { topicFilter } from "@/curriculum/browse";
import { visibleStatuses } from "@/curriculum/status";
import { Prisma } from "@/generated/prisma/client";
import { messagesFor, type Messages } from "@/i18n";
import { toLanguage, type Language } from "@/i18n/languages";
import { pick, shuffle, type Rng } from "@/practice/numbers";
import { awardXp, XP_SESSION_COMPLETED } from "@/practice/xp";
import type { Visual } from "@/practice/visuals";
import { saDay, type Category } from "./evidence";
import {
  GENERATORS,
  generateDx,
  isGeneratorKey,
  markDx,
  type DxQuestion,
  type Misconception,
} from "./generators";
import { lessonScreen, type LessonStep } from "./import";

export const QUESTIONS_PER_SKILL = 2;
export const MAX_FOLLOW_UPS = 4;
export const SKILL_PRACTICE_LENGTH = 6;
export const RETEST_LENGTH = 5;
/** Answers from these sessions count as evidence (see evidence.ts). */
export const EVIDENCE_KINDS = ["checkup", "independent", "retest"] as const;
export const DX_KINDS = ["checkup", "guided", "independent", "retest"] as const;
export type DxKind = (typeof DX_KINDS)[number];

export type Learner = {
  id: string;
  gradeNumber: number;
  language?: string;
  homeLanguage?: string;
  artForms?: string[];
};
type Opts = { allowDraftContent: boolean; rng?: Rng; now?: Date };

type PlanItem = {
  itemId: string;
  skillId: string;
  skillCode: string;
  objectiveId: string;
  category: Category;
  generatorKey: string;
  q: DxQuestion;
  followUp?: true;
};

type DxPlan = {
  items: PlanItem[];
  language: Language;
  showsDraft: boolean;
  /** Misunderstandings already followed up in this check-up. */
  askedCodes: string[];
  /** Earlier-grade skills already asked about in this check-up. */
  askedEarlier: string[];
  followUps: number;
};

const readPlan = (json: Prisma.JsonValue) => json as unknown as DxPlan;
const asJson = (plan: DxPlan) => plan as unknown as Prisma.InputJsonValue;

/** The check-up content of a topic this child may see; null if there is none. */
export async function topicContent(db: Db, learner: Learner, topicId: string, allowDraft: boolean) {
  if (!z.uuid().safeParse(topicId).success) return null;
  const statuses = visibleStatuses(allowDraft);
  const topic = await db.topic.findFirst({
    where: {
      id: topicId,
      ...topicFilter({
        gradeNumber: learner.gradeNumber,
        allowDraftContent: allowDraft,
        homeLanguage: learner.homeLanguage ? toLanguage(learner.homeLanguage) : undefined,
        artForms: learner.artForms,
      }),
    },
    select: { id: true, status: true },
  });
  if (!topic) return null;
  const skills = await db.diagnosticSkill.findMany({
    where: { topicId, status: { in: statuses } },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      code: true,
      kind: true,
      status: true,
      name: true,
      childName: true,
      childNameAf: true,
      earlier: { select: { earlierSkillId: true } },
      items: {
        where: { status: { in: statuses }, objective: { status: { in: statuses } } },
        select: {
          id: true,
          category: true,
          generatorKey: true,
          params: true,
          objectiveId: true,
          status: true,
          objective: { select: { status: true } },
        },
      },
    },
  });
  const usable = skills
    .map((s) => ({ ...s, items: s.items.filter((i) => isGeneratorKey(i.generatorKey)) }))
    .filter((s) => s.items.length > 0);
  if (!usable.some((s) => s.kind === "target")) return null;
  const showsDraft =
    topic.status !== "approved" ||
    usable.some(
      (s) =>
        s.status !== "approved" ||
        s.items.some((i) => i.status !== "approved" || i.objective.status !== "approved"),
    );
  return { topicId: topic.id, skills: usable, showsDraft };
}
type Content = NonNullable<Awaited<ReturnType<typeof topicContent>>>;
type SkillRow = Content["skills"][number];
type ItemRow = SkillRow["items"][number];

function makeItem(
  skill: SkillRow,
  item: ItemRow,
  rng: Rng,
  m: Messages,
  followUp = false,
): PlanItem {
  return {
    itemId: item.id,
    skillId: skill.id,
    skillCode: skill.code,
    objectiveId: item.objectiveId,
    category: item.category,
    generatorKey: item.generatorKey,
    q: generateDx(item.generatorKey, item.params, rng, m),
    ...(followUp && { followUp: true as const }),
  };
}

/** How often this child has answered each kind of question per skill (evidence only). */
async function answeredCounts(db: Db, learnerId: string, skillIds: string[]) {
  const rows = await db.attempt.groupBy({
    by: ["skillId", "category"],
    where: {
      learnerProfileId: learnerId,
      skillId: { in: skillIds },
      practiceSession: { kind: { in: [...EVIDENCE_KINDS] } },
    },
    _count: { _all: true },
  });
  const map = new Map<string, number>();
  for (const r of rows) map.set(`${r.skillId}:${r.category}`, r._count._all);
  return (skillId: string, category: string) => map.get(`${skillId}:${category}`) ?? 0;
}

/** Items of one skill, least-answered kinds first (random among equals). */
function rankItems(skill: SkillRow, count: (s: string, c: string) => number, rng: Rng) {
  return shuffle(rng, skill.items).sort(
    (a, b) => count(skill.id, a.category) - count(skill.id, b.category),
  );
}

export type StartResult =
  | { ok: true; sessionId: string }
  | { ok: false; reason: "not_available" | "done_today" | "not_unlocked" };

/** Today's check-up for a topic (an unfinished one is carried on). */
export async function startCheckup(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: Opts,
): Promise<StartResult> {
  const now = opts.now ?? new Date();
  const rng = opts.rng ?? Math.random;
  const content = await topicContent(db, learner, topicId, opts.allowDraftContent);
  if (!content) return { ok: false, reason: "not_available" };
  const status = await checkupStatus(db, learner.id, topicId, now);
  if (status.unfinishedId) return { ok: true, sessionId: status.unfinishedId };
  if (status.doneToday) return { ok: false, reason: "done_today" };

  const language = toLanguage(learner.language);
  const m = messagesFor(language);
  const targets = content.skills.filter((s) => s.kind === "target");
  const count = await answeredCounts(
    db,
    learner.id,
    targets.map((s) => s.id),
  );
  const rounds: PlanItem[][] = Array.from({ length: QUESTIONS_PER_SKILL }, () => []);
  for (const skill of targets) {
    const ranked = rankItems(skill, count, rng);
    // Different kinds of question for the same skill where possible.
    const chosen: ItemRow[] = [];
    for (const item of ranked) {
      if (chosen.length === QUESTIONS_PER_SKILL) break;
      if (!chosen.some((c) => c.category === item.category)) chosen.push(item);
    }
    for (const item of ranked) {
      if (chosen.length === QUESTIONS_PER_SKILL) break;
      if (!chosen.includes(item)) chosen.push(item);
    }
    chosen.forEach((item, i) => rounds[i].push(makeItem(skill, item, rng, m)));
  }
  const plan: DxPlan = {
    items: rounds.flatMap((r) => shuffle(rng, r)),
    language,
    showsDraft: content.showsDraft,
    askedCodes: [],
    askedEarlier: [],
    followUps: 0,
  };
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learner.id,
      topicId,
      kind: "checkup",
      startedAt: now,
      plan: asJson(plan),
    },
  });
  return { ok: true, sessionId: session.id };
}

/** Is there a check-up to carry on, or was one finished today (South African time)? */
export async function checkupStatus(db: Db, learnerId: string, topicId: string, now = new Date()) {
  const sessions = await db.practiceSession.findMany({
    where: { learnerProfileId: learnerId, topicId, kind: "checkup" },
    orderBy: { startedAt: "desc" },
    select: { id: true, completedAt: true },
  });
  const unfinished = sessions.find((s) => !s.completedAt);
  const finished = sessions.filter((s) => s.completedAt);
  return {
    unfinishedId: unfinished?.id ?? null,
    doneToday: finished.some((s) => saDay(s.completedAt!) === saDay(now)),
    finishedCount: finished.length,
  };
}

/** Practice or a retest for one skill of a topic (an unfinished one is carried on). */
export async function startSkillSession(
  db: Db,
  learner: Learner,
  skillId: string,
  kind: "guided" | "independent" | "retest",
  opts: Opts & { earlierSkillIds?: string[] },
): Promise<StartResult> {
  if (!z.uuid().safeParse(skillId).success) return { ok: false, reason: "not_available" };
  const now = opts.now ?? new Date();
  const rng = opts.rng ?? Math.random;
  const row = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: { topicId: true, kind: true },
  });
  if (!row || row.kind !== "target") return { ok: false, reason: "not_available" };
  const content = await topicContent(db, learner, row.topicId, opts.allowDraftContent);
  const skill = content?.skills.find((s) => s.id === skillId);
  if (!content || !skill) return { ok: false, reason: "not_available" };

  const open = await db.practiceSession.findFirst({
    where: { learnerProfileId: learner.id, skillId, kind, completedAt: null },
    select: { id: true },
  });
  if (open) return { ok: true, sessionId: open.id };

  const language = toLanguage(learner.language);
  const m = messagesFor(language);
  const items: PlanItem[] = [];
  if (kind === "guided") {
    // When the gap seems to start earlier, begin with a little of the earlier skill.
    for (const id of opts.earlierSkillIds ?? []) {
      const earlier = content.skills.find((s) => s.id === id);
      if (earlier) items.push(makeItem(earlier, pick(rng, earlier.items), rng, m));
    }
  }
  const length = kind === "retest" ? RETEST_LENGTH : SKILL_PRACTICE_LENGTH;
  const count = await answeredCounts(db, learner.id, [skill.id]);
  let ranked = rankItems(skill, count, rng);
  // A spread of kinds of question, in turn.
  while (items.length < length + (kind === "guided" ? (opts.earlierSkillIds?.length ?? 0) : 0)) {
    if (ranked.length === 0) ranked = shuffle(rng, skill.items);
    items.push(makeItem(skill, ranked.shift()!, rng, m));
  }
  const plan: DxPlan = {
    items,
    language,
    showsDraft: content.showsDraft,
    askedCodes: [],
    askedEarlier: [],
    followUps: 0,
  };
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learner.id,
      topicId: row.topicId,
      skillId,
      kind,
      startedAt: now,
      plan: asJson(plan),
    },
  });
  return { ok: true, sessionId: session.id };
}

/** The child read a lesson to the end. */
export async function completeLesson(db: Db, learner: Learner, skillId: string, opts: Opts) {
  const lesson = await lessonFor(db, learner, skillId, opts.allowDraftContent);
  if (!lesson) return false;
  const now = opts.now ?? new Date();
  await db.practiceSession.create({
    data: {
      learnerProfileId: learner.id,
      topicId: lesson.topicId,
      skillId,
      kind: "lesson",
      startedAt: now,
      completedAt: now,
      plan: {},
    },
  });
  return true;
}

/**
 * A skill's lesson in the child's language (English if there is none yet). `explanation` 2 is
 * "Learn it another way" (Stage 24): a different method. If a skill has no second explanation,
 * the first is shown.
 */
export async function lessonFor(
  db: Db,
  learner: Learner,
  skillId: string,
  allowDraft: boolean,
  explanation: 1 | 2 = 1,
) {
  if (!z.uuid().safeParse(skillId).success) return null;
  const statuses = visibleStatuses(allowDraft);
  const row = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: {
      id: true,
      topicId: true,
      childName: true,
      childNameAf: true,
      lessons: {
        where: { status: { in: statuses } },
        select: { language: true, explanation: true, steps: true, status: true },
      },
    },
  });
  if (!row) return null;
  const content = await topicContent(db, learner, row.topicId, allowDraft);
  if (!content?.skills.some((s) => s.id === skillId)) return null;
  const language = toLanguage(learner.language);
  const find = (lang: string, e: number) =>
    row.lessons.find((l) => l.language === lang && l.explanation === e);
  const lesson =
    find(language, explanation) ?? find("en", explanation) ?? find(language, 1) ?? find("en", 1);
  if (!lesson) return null;
  return {
    skillId: row.id,
    topicId: row.topicId,
    title: language === "af" ? row.childNameAf : row.childName,
    explanation: lesson.explanation,
    /** There is a second explanation ("Learn it another way"). */
    hasOtherWay: row.lessons.some((l) => l.explanation === 2),
    steps: (lesson.steps as unknown as LessonStep[]).map(lessonScreen),
    /** Shown in English because there is no lesson in the child's language yet. */
    english: lesson.language !== language,
    showsDraft: content.showsDraft || lesson.status !== "approved",
  };
}

async function ownSession(db: Db, learnerId: string, sessionId: string) {
  if (!z.uuid().safeParse(sessionId).success) return null;
  return db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: { in: [...DX_KINDS] } },
    include: {
      topic: { select: { id: true, title: true, subject: { select: { code: true } } } },
      skill: { select: { id: true, childName: true, childNameAf: true } },
      _count: { select: { attempts: true } },
      xpEntries: { select: { amount: true } },
    },
  });
}

export type DxScreenQuestion = {
  type: DxQuestion["type"];
  prompt: string;
  choices: { key: string; label: string }[] | null;
  visual: Visual | null;
  allowWhole: boolean;
  /** Only in "practise with hints". */
  hint: string | null;
};

/** What the check-up/practice screen shows. Never includes the answer to the current question. */
export async function dxView(db: Db, learnerId: string, sessionId: string) {
  const s = await ownSession(db, learnerId, sessionId);
  if (!s) return null;
  const plan = readPlan(s.plan);
  const index = s._count.attempts;
  const item = s.completedAt ? undefined : plan.items[index];
  const q = item?.q;
  return {
    sessionId: s.id,
    kind: s.kind as DxKind,
    topic: s.topic,
    skillId: s.skill?.id ?? null,
    skillName: s.skill ? (plan.language === "af" ? s.skill.childNameAf : s.skill.childName) : null,
    showsDraft: plan.showsDraft,
    total: plan.items.length,
    index,
    completed: !!s.completedAt,
    xpEarned: s.xpEntries.reduce((n, x) => n + x.amount, 0),
    current: q
      ? ({
          type: q.type,
          prompt: q.prompt,
          choices: q.type === "multiple_choice" ? q.choices : null,
          visual: q.visual ?? null,
          allowWhole: q.type === "fraction" ? q.allowWhole : false,
          hint: s.kind === "guided" && q.hint ? q.hint : null,
        } satisfies DxScreenQuestion)
      : null,
  };
}

export type DxAnswerResult =
  | {
      ok: true;
      finished: boolean;
      /** Right/wrong and the worked step: only in practice, never in check-ups and retests. */
      feedback: {
        correct: boolean;
        correctAnswer: string;
        workedStep: string;
        /** "Practise with hints" only: why a wrong answer that matches a common mix-up is wrong. */
        mixUp: string | null;
      } | null;
      xp?: { earned: number; reachedDailyCap: boolean };
    }
  | {
      ok: false;
      reason: "not_found" | "already_answered" | "not_a_number" | "not_a_fraction" | "bad_choice";
    };

export async function submitDx(
  db: Db,
  learnerId: string,
  input: { sessionId: string; index: number; answer: string; notSure?: boolean },
  opts: { allowDraftContent: boolean; now?: Date; rng?: Rng },
): Promise<DxAnswerResult> {
  const now = opts.now ?? new Date();
  const rng = opts.rng ?? Math.random;
  const s = await ownSession(db, learnerId, input.sessionId);
  if (!s || s.completedAt) return { ok: false, reason: "not_found" };
  const plan = readPlan(s.plan);
  if (input.index !== s._count.attempts || input.index >= plan.items.length) {
    return { ok: false, reason: "already_answered" };
  }
  const item = plan.items[input.index];
  const q = item.q;
  const kind = s.kind as DxKind;

  let answerGiven = "?";
  let correct = false;
  let misconception: string | null = null;
  if (!input.notSure) {
    const marked = markDx(q, input.answer);
    if (!marked.ok) return { ok: false, reason: marked.reason };
    answerGiven = marked.answerGiven;
    correct = marked.correct;
    misconception = marked.misconception;
  }

  // Check-ups dig deeper after a wrong or "not sure" answer.
  if (kind === "checkup" && !correct && !item.followUp && plan.followUps < MAX_FOLLOW_UPS) {
    const learner = await db.learnerProfile.findUnique({
      where: { id: learnerId },
      select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
    });
    const content = learner && (await topicContent(db, learner, s.topicId, opts.allowDraftContent));
    const next =
      content && followUpFor(content, plan, item, misconception, rng, messagesFor(plan.language));
    if (next) {
      plan.items.push(next);
      plan.followUps++;
    }
  }
  const finished = input.index === plan.items.length - 1;

  try {
    const xp = await db.$transaction(async (tx) => {
      await tx.attempt.create({
        data: {
          practiceSessionId: s.id,
          questionIndex: input.index,
          learnerProfileId: learnerId,
          objectiveId: item.objectiveId,
          diagnosticItemId: item.itemId,
          skillId: item.skillId,
          category: item.category,
          shown: {
            prompt: q.prompt,
            choices: q.type === "multiple_choice" ? q.choices : null,
            correctAnswer: q.answer,
            workedStep: q.workedStep,
            generatorKey: item.generatorKey,
            followUp: !!item.followUp,
          },
          answerGiven,
          isCorrect: correct,
          misconceptionCode: misconception,
          notSure: !!input.notSure,
          answeredAt: now,
        },
      });
      await tx.practiceSession.update({
        where: { id: s.id },
        data: {
          questionCount: { increment: 1 },
          correctCount: { increment: correct ? 1 : 0 },
          completedAt: finished ? now : undefined,
          plan: asJson(plan),
        },
      });
      if (!finished) return undefined;
      return awardXp(
        tx,
        learnerId,
        s.id,
        [{ reason: "session_completed", amount: XP_SESSION_COMPLETED }],
        now,
      );
    });
    const showFeedback = kind === "guided" || kind === "independent";
    return {
      ok: true,
      finished,
      feedback: showFeedback
        ? {
            correct,
            correctAnswer:
              q.type === "multiple_choice"
                ? (q.choices.find((c) => c.key === q.answer)?.label ?? q.answer)
                : q.answer,
            workedStep: q.workedStep,
            mixUp:
              kind === "guided" && !correct && misconception
                ? (messagesFor(plan.language).dx.mixUp[misconception as Misconception] ?? null)
                : null,
          }
        : null,
      xp,
    };
  } catch (e) {
    // Two taps at once: the database allows only one answer per question.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false, reason: "already_answered" };
    }
    throw e;
  }
}

/** The next question to dig deeper after a wrong answer, or null. */
function followUpFor(
  content: Content,
  plan: DxPlan,
  item: PlanItem,
  misconception: string | null,
  rng: Rng,
  m: Messages,
): PlanItem | null {
  const skill = content.skills.find((s) => s.id === item.skillId);
  if (!skill || skill.kind !== "target") return null;

  // 1. A possible misunderstanding: ask a DIFFERENT kind of question that could show it.
  if (misconception && !plan.askedCodes.includes(misconception)) {
    const candidates = content.skills.flatMap((s) =>
      s.items
        .filter(
          (i) =>
            i.id !== item.itemId &&
            isGeneratorKey(i.generatorKey) &&
            (GENERATORS[i.generatorKey].reveals as readonly string[]).includes(misconception),
        )
        .map((i) => ({ s, i })),
    );
    const score = (c: { s: SkillRow; i: ItemRow }) =>
      (c.s.id === skill.id ? 2 : 0) + (c.i.category === "misconception_check" ? 1 : 0);
    const best = Math.max(...candidates.map(score));
    const top = candidates.filter((c) => score(c) === best);
    if (top.length > 0) {
      plan.askedCodes.push(misconception);
      // Make sure THIS question can show it (e.g. a claim that happens to be true cannot).
      for (let tries = 0; tries < 30; tries++) {
        const c = pick(rng, top);
        const made = makeItem(c.s, c.i, rng, m, true);
        if (Object.values(made.q.wrong).includes(misconception as never)) return made;
      }
    }
  }

  // 2. Otherwise: is the gap in an earlier grade's skill?
  for (const { earlierSkillId } of skill.earlier) {
    if (plan.askedEarlier.includes(earlierSkillId)) continue;
    const earlier = content.skills.find((s) => s.id === earlierSkillId);
    if (!earlier) continue;
    plan.askedEarlier.push(earlierSkillId);
    return makeItem(earlier, pick(rng, earlier.items), rng, m, true);
  }
  return null;
}

/**
 * The answer a child would give, right or wrong (and, if asked, the misunderstanding). Only
 * for the made-up demo history and for tests: it reads the answer key, so never send it to a
 * screen.
 */
export async function scriptedDxAnswer(
  db: Db,
  sessionId: string,
  index: number,
  how: "right" | "wrong" | { misconception: string },
): Promise<string> {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  const q = readPlan(s.plan).items[index].q;
  if (how === "right") return q.answer;
  if (typeof how === "object") {
    const hit = Object.entries(q.wrong).find(([, code]) => code === how.misconception);
    if (hit) return hit[0];
  }
  // A wrong answer that points to no particular misunderstanding, where there is one.
  if (q.type === "multiple_choice") {
    const plain = q.choices.find((c) => c.key !== q.answer && !q.wrong[c.key]);
    return (plain ?? q.choices.find((c) => c.key !== q.answer)!).key;
  }
  if (q.type === "numeric") {
    let n = Number(q.answer) + 1;
    while (q.wrong[String(n)]) n++;
    return String(n);
  }
  for (const t of ["1/7", "2/7", "3/7", "1/11", "2/11"]) {
    const r = markDx(q, t);
    if (r.ok && !r.correct && !r.misconception) return t;
  }
  return "1/13";
}
