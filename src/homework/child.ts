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
  topicForLearner,
  topicsForSubject,
} from "@/curriculum/browse";
import { messagesFor } from "@/i18n";
import { homeMessagesFor } from "@/i18n/home";
import { homeworkMessagesFor } from "@/i18n/homework";
import { subjectInvitation } from "@/learning/planner/home";
import { challengeRests } from "@/learning/planner/practice-rests";
import { getConfig } from "@/lib/config";
import type { Rng } from "@/practice/numbers";
import { practiceQuestionWhere } from "@/practice/session";
import type { TemplateKey } from "@/practice/templates";
import { startOfSaDay } from "@/practice/xp";
import type { Step } from "@/practice/tutor";
import { FAMILIES, support, type Family } from "./families";
import {
  answerKind,
  freshSum,
  markOwn,
  showSum,
  startHint,
  workedExample,
  type AnswerKind,
} from "./help";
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

/** Is something open today that the child must do without help? */
async function checkOpen(db: Db, childId: string, now: Date): Promise<boolean> {
  const open = {
    learnerProfileId: childId,
    completedAt: null,
    startedAt: { gte: startOfSaDay(now) },
  };
  const [session, test] = await Promise.all([
    db.practiceSession.findFirst({
      where: {
        ...open,
        OR: [
          { kind: { in: ["checkup", "independent", "retest", "journey"] } },
          { kind: "practice", activity: { in: ["memory", "mastery", "game_check"] } },
        ],
      },
      select: { id: true },
    }),
    db.practiceTest.findFirst({ where: open, select: { id: true } }),
  ]);
  return session !== null || test !== null;
}

/** Is this very sum in a practice round the child has open? */
async function inOpenPractice(db: Db, childId: string, sum: Sum, now: Date): Promise<boolean> {
  const rounds = await db.practiceSession.findMany({
    where: {
      learnerProfileId: childId,
      completedAt: null,
      startedAt: { gte: startOfSaDay(now) },
      kind: { in: ["practice", "guided"] },
    },
    select: { plan: true },
  });
  const own = new Set(["of", "van"].map((of) => plain(showSum(sum, of))));
  let found = false;
  const walk = (x: unknown) => {
    if (found || x === null || typeof x !== "object") return;
    if (Array.isArray(x)) return x.forEach(walk);
    for (const [key, value] of Object.entries(x)) {
      if (key === "prompt" && typeof value === "string" && own.has(plain(value))) found = true;
      else walk(value);
    }
  };
  rounds.forEach((r) => walk(r.plan));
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
  const read = readHomework(input);
  if (!read.ok) return { ok: false, why: read.problem };
  const s = support(read.sum, child.gradeNumber);
  if (!s.ok) return { ok: false, why: s.why };
  if (await checkOpen(db, child.id, now)) return { ok: false, why: "check_open" };
  if (await inOpenPractice(db, child.id, read.sum, now)) return { ok: false, why: "in_practice" };
  return { ok: true, sum: read.sum, family: s.family };
}

export type ReadResult =
  { ok: true; shown: string; answer: AnswerKind } | { ok: false; why: Refusal };
export async function readSum(db: Db, child: HomeworkChild, input: string, opts: Opts) {
  const a = await allowed(db, child, input, opts);
  if (!a.ok) return a satisfies ReadResult;
  return {
    ok: true,
    shown: showSum(a.sum, homeworkMessagesFor(child.language).of),
    answer: answerKind(a.sum, child.gradeNumber),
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
  return { ok: true, ...workedExample(a.sum, a.family, child.gradeNumber, opts.rng, m) };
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
    if (!(await inOpenPractice(db, child.id, fresh, opts.now ?? new Date())))
      return { ok: true, sum: shown, shown, answer: answerKind(fresh, child.gradeNumber) };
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
