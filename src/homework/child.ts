/**
 * Homework Helper (LE6) for one signed-in child: what the server checks before it helps.
 *
 * Nothing here is stored and nothing is evidence: homework help never changes progress, mastery,
 * the Learning Brain or XP (LE6.16). Two protections keep the app's own checks honest: no homework
 * help while something the child must do alone is open today, and no help with a sum that is
 * waiting in the child's open practice round (that round has its own help, which is recorded).
 */
import type { Db } from "@/db/client";
import {
  classTopicsForLearner,
  learnerOptions,
  topicFilter,
  topicForLearner,
  topicsForSubject,
} from "@/curriculum/browse";
import { topicDiagnosis } from "@/diagnosis/report";
import { messagesFor } from "@/i18n";
import { topicsOfPlan } from "@/exams/practice-test";
import { restingTopics } from "@/exams/resting";
import { homeMessagesFor } from "@/i18n/home";
import { homeworkMessagesFor } from "@/i18n/homework";
import { homeworkKindsFor } from "@/i18n/homework-kinds";
import { guardPlans } from "@/learning/engine/b51/guard";
import { journeyCards } from "@/learning/engine/sitting";
import { heldObjectives, stillAsksHeld } from "@/learning/planner/held-objectives";
import { subjectInvitation } from "@/learning/planner/home";
import { challengeRests } from "@/learning/planner/practice-rests";
import { getConfig } from "@/lib/config";
import type { Rng } from "@/practice/numbers";
import { practiceQuestionWhere } from "@/practice/session";
import type { TemplateKey } from "@/practice/templates";
import { startOfSaDay } from "@/practice/xp";
import type { Step } from "@/practice/tutor";
import { FAMILIES, lessonSkills, support, type Family } from "./families";
import {
  answerKind,
  freshSum,
  markOwn,
  showSum,
  startHint,
  workedExample,
  writeSum,
  type AnswerKind,
} from "./help";
import { isMore } from "./kinds";
import { readHomework, type Problem, type Sum } from "./read";

export type HomeworkChild = {
  id: string;
  gradeNumber: number;
  language: string;
  homeLanguage: string;
  artForms: string[];
};
type Opts = { allowDraftContent: boolean; now?: Date };

/** Tries on one sum before we stop and point to a teacher or grown-up (nothing is recorded). */
export const TRIES = 3;

export type Refusal = Problem | "later_grade" | "check_open" | "in_practice";

const plain = (t: string) => t.replace(/[=?□\s\u00a0\u202f]/g, "");

/**
 * Is something open today that the child must do without help? A challenge, the shop's check or a
 * practice test the Brain holds for now is not shown to the child, so "finish it first" would ask
 * the impossible: it does not count here, and its own sums stay refused (inOpenPractice).
 */
async function checkOpen(db: Db, child: HomeworkChild, opts: Opts, now: Date): Promise<boolean> {
  const childId = child.id;
  const open = {
    learnerProfileId: childId,
    completedAt: null,
    startedAt: { gte: startOfSaDay(now) },
  };
  const [sessions, tests] = await Promise.all([
    db.practiceSession.findMany({
      where: {
        ...open,
        OR: [
          { kind: { in: ["checkup", "independent", "retest", "journey"] } },
          { kind: "practice", activity: { in: ["memory", "mastery", "game_check"] } },
        ],
      },
      select: {
        kind: true,
        topicId: true,
        plan: true,
        _count: { select: { attempts: true } },
      },
    }),
    db.practiceTest.findMany({
      where: open,
      select: { plan: true, _count: { select: { answers: true } } },
    }),
  ]);
  // Check-ups and teaching sittings are always shown to the child: they always count.
  if (sessions.some((s) => s.kind !== "practice")) return true;
  const rounds = [
    ...sessions.map((s) => ({ topics: [s.topicId], plan: s.plan, answered: s._count.attempts })),
    ...tests.map((t) => ({
      topics: topicsOfPlan(t.plan),
      plan: t.plan,
      answered: t._count.answers,
    })),
  ];
  if (rounds.length === 0) return false;
  const { allowDraftContent } = opts;
  const topicIds = [...new Set(rounds.flatMap((r) => r.topics))];
  const [resting, held] = await Promise.all([
    restingTopics(db, child, topicIds, { allowDraftContent, now }),
    heldObjectives(db, child, topicIds, now),
  ]);
  return rounds.some(
    (r) => !r.topics.some((id) => resting.has(id)) && !stillAsksHeld(r.plan, r.answered, held),
  );
}

const signsOnly = (t: string) =>
  t.replace(/[^\d+−×÷/(),%²³√∛<>^□]/g, "").replace(/^[,()]+|[,()=□]+$/g, "");
/** The different numbers, in order: a square's drawing says its side four times. */
const numberSet = (ns: readonly number[]) => [...new Set(ns)].sort((a, b) => a - b).join(" ");
const numbersIn = (t: string) =>
  numberSet((t.replace(/[\u00a0\u202f]/g, "").match(/\d+/g) ?? []).map(Number));
/** Kinds whose words differ from the practice question's: there the numbers are compared. */
const BY_NUMBERS = new Set(["story", "perimeter", "area", "volume"]);

/** Is this very sum in a practice round the child has open? */
async function inOpenPractice(
  db: Db,
  childId: string,
  sum: Sum,
  family: Family,
  now: Date,
): Promise<boolean> {
  const open = {
    learnerProfileId: childId,
    completedAt: null,
    startedAt: { gte: startOfSaDay(now) },
  };
  const rounds = [
    ...(await db.practiceSession.findMany({
      where: { ...open, kind: { in: ["practice", "guided"] } },
      select: { plan: true },
    })),
    ...(await db.practiceTest.findMany({ where: open, select: { plan: true } })),
  ];
  const own = new Set(["of", "van"].map((of) => plain(showSum(sum, of))));
  // A question the app words in its own way: the same kind of question with the same numbers.
  const shown = showSum(sum, "of");
  const taught = new Set<unknown>(FAMILIES[family].taughtBy.map((t) => t.key));
  const alike = (prompt: string, visual: unknown) => {
    if (!isMore(sum)) return false;
    if (!BY_NUMBERS.has(sum.kind)) return signsOnly(prompt) === signsOnly(shown);
    const v = (visual ?? {}) as { sideLabels?: unknown[]; l?: number; w?: number; h?: number };
    const drawn = [...(v.sideLabels ?? []), v.l ?? "", v.w ?? "", v.h ?? ""].join(" ; ");
    const ours = numberSet("sides" in sum ? sum.sides : sum.kind === "story" ? [sum.a, sum.b] : []);
    return [prompt, drawn, `${prompt} ${drawn}`].some((t) => numbersIn(t) === ours);
  };
  let found = false;
  const walk = (x: unknown, key: unknown) => {
    if (found || x === null || typeof x !== "object") return;
    if (Array.isArray(x)) return x.forEach((y) => walk(y, key));
    const o = x as Record<string, unknown>;
    const template = o.templateKey ?? key;
    if (typeof o.prompt === "string")
      found = own.has(plain(o.prompt)) || (taught.has(template) && alike(o.prompt, o.visual));
    Object.values(o).forEach((y) => walk(y, template));
  };
  rounds.forEach((r) => walk(r.plan, null));
  return found;
}

type Allowed = { ok: true; sum: Sum; family: Family } | { ok: false; why: Refusal };

/** Read the sum and check everything again; every step of the helper starts here. */
export async function allowed(
  db: Db,
  child: HomeworkChild,
  input: string,
  opts: Opts,
): Promise<Allowed> {
  const now = opts.now ?? new Date();
  const read = readHomework(input, child.gradeNumber);
  if (!read.ok) return { ok: false, why: read.problem };
  const s = support(read.sum, child.gradeNumber);
  if (!s.ok) return { ok: false, why: s.why };
  if (await checkOpen(db, child, opts, now)) return { ok: false, why: "check_open" };
  if (await inOpenPractice(db, child.id, read.sum, s.family, now))
    return { ok: false, why: "in_practice" };
  return { ok: true, sum: read.sum, family: s.family };
}

/** `kind`: which kind of sum, so the open screen can notice a repeat (visit.ts); never stored. */
export type ReadResult =
  { ok: true; shown: string; answer: AnswerKind; kind: Family } | { ok: false; why: Refusal };
export async function readSum(db: Db, child: HomeworkChild, input: string, opts: Opts) {
  const a = await allowed(db, child, input, opts);
  if (!a.ok) return a satisfies ReadResult;
  return {
    ok: true,
    shown: showSum(a.sum, homeworkMessagesFor(child.language).of),
    answer: answerKind(a.sum, child.gradeNumber),
    kind: a.family,
  } satisfies ReadResult;
}

export type ExampleResult =
  { ok: true; prompt: string; steps: Step[] } | { ok: false; why: Refusal };
export async function exampleFor(
  db: Db,
  child: HomeworkChild,
  input: string,
  opts: Opts & { rng: Rng },
): Promise<ExampleResult> {
  const a = await allowed(db, child, input, opts);
  if (!a.ok) return a;
  const m = messagesFor(child.language);
  const { prompt, steps } = workedExample(a.sum, a.family, child.gradeNumber, opts.rng, m);
  return { ok: true, prompt, steps };
}

/**
 * LE6.17: after help, a fresh sum of the same kind that the child does alone. `sum` is what the
 * marker reads (markFor); nothing is stored, so it can never be evidence about the child. Null
 * when there is no fitting new sum. `seen`: the examples already shown on this screen.
 */
export type FreshResult =
  { ok: true; sum: string; shown: string; answer: AnswerKind } | { ok: false; why: Refusal } | null;
export async function freshFor(
  db: Db,
  child: HomeworkChild,
  input: { sum: string; seen?: readonly string[] },
  opts: Opts & { rng: Rng },
): Promise<FreshResult> {
  const a = await allowed(db, child, input.sum, opts);
  if (!a.ok) return a;
  const m = messagesFor(child.language);
  const of = homeworkMessagesFor(child.language).of;
  const seen = [...(input.seen ?? [])];
  for (let i = 0; i < 5; i++) {
    const fresh = freshSum(a.sum, a.family, child.gradeNumber, opts.rng, m, seen);
    if (!fresh) return null;
    const shown = showSum(fresh, of);
    // Never a sum that waits in the child's own open practice round.
    if (!(await inOpenPractice(db, child.id, fresh, a.family, opts.now ?? new Date())))
      return {
        ok: true,
        sum: writeSum(fresh, of),
        shown,
        answer: answerKind(fresh, child.gradeNumber),
      };
    seen.push(shown);
  }
  return null;
}

export type MarkResult =
  | { ok: false; why: Refusal }
  | { ok: true; status: "unreadable" | "right"; say: string }
  | { ok: true; status: "wrong"; say: string; show?: string; last: boolean };
/** `tries`: how many tries came before this one, as the screen counts them (never stored). */
export async function markFor(
  db: Db,
  child: HomeworkChild,
  input: { sum: string; answer: string; tries: number },
  opts: Opts,
): Promise<MarkResult> {
  const a = await allowed(db, child, input.sum, opts);
  if (!a.ok) return a;
  const m = messagesFor(child.language);
  const h = homeworkMessagesFor(child.language);
  const r = markOwn(a.sum, child.gradeNumber, input.answer, m);
  if (r.status === "unreadable") return { ok: true, status: "unreadable", say: h.unreadable };
  if (r.status === "right")
    return { ok: true, status: "right", say: r.note === "simplify" ? h.simplify : h.right };
  if (input.tries >= TRIES - 1) return { ok: true, status: "wrong", say: h.stop, last: true };
  // The wrong sum for the story: more to think about, never which sum it is.
  if (input.tries === 1 && (r.hint.kind === "story" || r.hint.kind === "story_sign"))
    return {
      ok: true,
      status: "wrong",
      say: homeworkKindsFor(child.language).storyThink,
      last: false,
    };
  if (input.tries === 1) {
    const s = startHint(a.sum, a.family, m);
    return {
      ok: true,
      status: "wrong",
      say: `${h.start} ${s.say}`,
      ...(s.show ? { show: s.show } : {}),
      last: false,
    };
  }
  const say = r.hint.kind === "place" ? h.hint.place(r.hint.place) : h.hint[r.hint.kind];
  return { ok: true, status: "wrong", say, last: false };
}

/**
 * The topic page in the child's own grade that practises this kind of sum (LE6.11): the one the
 * planner invites to, if it does; else the class topic, else the first such topic of the year.
 * A topic the Brain rests today, or whose fitting skills all wait, is never named. Only a link:
 * the topic page keeps all its own rules. `deviceId` lets the planner check whose child this is.
 */
export async function practiceTopic(
  db: Db,
  child: HomeworkChild,
  input: string,
  opts: Opts & { deviceId?: string },
): Promise<{ id: string; title: string } | null> {
  const a = await allowed(db, child, input, opts);
  if (!a.ok) return null;
  const lo = learnerOptions(child, opts.allowDraftContent);
  const taught = FAMILIES[a.family].taughtBy;
  const maths = await topicsForSubject(db, "MATH", lo);
  const order = maths ? maths.terms.flatMap((t) => t.topics.map((x) => x.id)) : [];
  if (order.length === 0) return null;
  const rows = await db.question.findMany({
    where: {
      AND: [
        practiceQuestionWhere(child, order, opts.allowDraftContent),
        { templateKey: { in: taught.map((t) => t.key as string) } },
      ],
    },
    select: { templateKey: true, params: true, objective: { select: { id: true, topicId: true } } },
  });
  const { intelligentHome } = getConfig();
  const rests = intelligentHome
    ? await challengeRests(db, child, { subjectCode: "MATH" }, opts)
    : { resting: new Set<string>(), heldObjectives: new Set<string>() };
  const fits = new Set(
    rows
      .filter(
        (r) => !rests.resting.has(r.objective.topicId) && !rests.heldObjectives.has(r.objective.id),
      )
      .filter((r) =>
        taught.some(
          (t) =>
            t.key === (r.templateKey as TemplateKey) &&
            t.when((r.params ?? {}) as Record<string, unknown>),
        ),
      )
      .map((r) => r.objective.topicId),
  );
  if (fits.size === 0) return null;
  const invited =
    intelligentHome && opts.deviceId
      ? await subjectInvitation(db, opts.deviceId, child, "MATH", homeMessagesFor(child.language), {
          allowDraftContent: opts.allowDraftContent,
          now: opts.now,
          topicIds: [...fits],
        })
      : null;
  const first = order.filter((t) => invited?.target === `/kids/topics/${t}`);
  const inClass = (await classTopicsForLearner(db, child.id, lo)).map((t) => t.topicId);
  const id = [...first, ...inClass, ...order].find((t) => fits.has(t));
  if (!id) return null;
  const topic = await topicForLearner(db, id, lo);
  return topic && { id, title: topic.title };
}

/**
 * The app's own lesson for this kind of sum (LE6.12), when the child's plan has it as the next step
 * now: the same plan the topic page shows, after the Brain's rests. Never a lesson for a skill a
 * teaching journey is teaching (the journey gives its own). Opened with startStepAction, which
 * checks the plan again. Null for most sums: then the worked example and the topic are the teaching.
 */
export type LessonOffer = { topicId: string; skillId: string; title: string; explanation: 1 | 2 };
export async function lessonFor(
  db: Db,
  child: HomeworkChild,
  input: string,
  opts: Opts,
): Promise<LessonOffer | null> {
  const a = await allowed(db, child, input, opts);
  if (!a.ok) return null;
  const codes = lessonSkills(a.sum, a.family, child.gradeNumber);
  if (codes.length === 0) return null;
  const skills = await db.diagnosticSkill.findMany({
    where: {
      code: { in: codes },
      topic: { AND: [topicFilter(learnerOptions(child, opts.allowDraftContent))] },
    },
    select: {
      id: true,
      code: true,
      topicId: true,
      childName: true,
      childNameAf: true,
      objectives: { select: { objectiveId: true } },
    },
  });
  if (skills.length === 0) return null;
  const rests = await challengeRests(db, child, { subjectCode: "MATH" }, opts);
  for (const skill of codes.flatMap((c) => skills.filter((s) => s.code === c))) {
    if (rests.resting.has(skill.topicId)) continue;
    if (skill.objectives.some((o) => rests.heldObjectives.has(o.objectiveId))) continue;
    if (
      (await journeyCards(db, child, skill.topicId, opts.now)).some((c) => c.skillId === skill.id)
    )
      continue;
    const d = await topicDiagnosis(db, child, skill.topicId, opts);
    const plans = d?.plans.filter((p) => p.skillId === skill.id) ?? [];
    const [plan] = await guardPlans(db, child.id, plans);
    if (!plan?.steps.some((s) => s.kind === "lesson" && s.status === "next")) continue;
    return {
      topicId: skill.topicId,
      skillId: skill.id,
      title: child.language === "af" ? skill.childNameAf : skill.childName,
      explanation: plan.explanation,
    };
  }
  return null;
}
