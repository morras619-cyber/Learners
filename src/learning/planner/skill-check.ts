/**
 * The shared skill step, on the database (UEI4 to UEI10, issue #6, FD-0127; switch SKILL_STEP): what
 * a lesson was about is asked again alone on another day, and once more after a real break. Where a
 * kind stands is worked out by the pure skill-loop.ts from answers that are already stored; this file
 * reads them, looks whether there is something new to ask, and starts the round. The one planner
 * (plan.ts) decides whether it is offered. It concludes nothing, stores no state, and with the
 * switch off nothing here is read.
 *
 * Maths topics without a check-up for now. A topic with a check-up has the Brain's own later check,
 * and is left as it is. Another subject is switched on by its code in SKILL_SUBJECTS.
 */
import "@/practice/fair-draw";
import { z } from "zod";
import { learnerOptions, topicFilter } from "@/curriculum/browse";
import type { Db } from "@/db/client";
import type { Learner } from "@/diagnosis/checkup";
import { evidenceOf } from "@/evidence/child";
import { markCounts } from "@/evidence/corrections";
import { doubted } from "@/evidence/doubted-questions";
import {
  CHECK_SIZE,
  readCheck,
  skillPlaces,
  type CheckStep,
  type LoopAnswer,
  type LoopRound,
  type SkillPlace,
} from "@/evidence/skill-loop";
import type { Prisma } from "@/generated/prisma/client";
import { getConfig } from "@/lib/config";
import { RULES as ACTIVITY } from "@/practice/activities";
import { helpWaysHere, topicRounds } from "@/practice/help-round";
import { kindOf } from "@/practice/lesson-first";
import type { Rng } from "@/practice/numbers";
import {
  createSession,
  isPuzzle,
  questionsForTopics,
  type PracticeQuestion,
} from "@/practice/session";
import { metBefore, unseenQuestions, type Unseen } from "@/practice/unseen";
import { startOfSaDay } from "@/practice/xp";
import { heldObjectives } from "./held-objectives";
import { wentWellAlone } from "./own-work";
import type { Difficulty, HelpFacts, HelpWay, SkillCheck } from "./plan";
import { startTestCheck } from "./test-check";

/** The subjects whose topics have this step. */
export const SKILL_SUBJECTS: readonly string[] = ["MATH"];

type Child = Learner & Parameters<typeof learnerOptions>[0] & Parameters<typeof heldObjectives>[1];
type Opts = { allowDraftContent: boolean; now?: Date; rng?: Rng };

/** What the round's plan says about it: which kind was asked, and which of the two steps it is. */
export type SkillCheckPlan = { skillCheck: { kind: string; step: CheckStep } };
const SkillCheckIn = z.object({
  skillCheck: z.object({ kind: z.string().min(1), step: z.enum(["alone", "later"]) }),
});

/** Only with the switch, the intelligent homepage and draft content (the lessons are drafts). */
export const skillStepOn = (opts: { allowDraftContent: boolean }) => {
  const { skillStep, intelligentHome, allowDraftContent } = getConfig();
  return skillStep && intelligentHome && allowDraftContent && opts.allowDraftContent;
};

/**
 * Which skill this question asks. The ONE place that says when two questions are about the same: the
 * lesson, the questions alone and the later ones are all matched by this value and nothing else. Now
 * it is the kind of question. A kind that holds several sides (letters together at the start, in the
 * middle or at the end of a word) can be made narrower here, and only here.
 */
const skillAsked = (q: PracticeQuestion, subjectCode: string, child: Child): string | null =>
  kindOf(q, subjectCode, child);

const isId = (id: string) => z.uuid().safeParse(id).success;

/** The topics that have this step, of those where this child had a lesson. */
async function topicsWithStep(db: Db, child: Child, opts: Opts, topicId?: string) {
  const helped = await db.$queryRaw<{ topicId: string }[]>`
    SELECT DISTINCT "topicId" FROM app.practice_sessions
    WHERE "learnerProfileId" = ${child.id}::uuid AND kind = 'practice'
      AND (plan ? 'helpWay' OR plan ? 'lessonFirst')`;
  const ids = helped.map((h) => h.topicId).filter((id) => !topicId || id === topicId);
  if (ids.length === 0) return [];
  return db.topic.findMany({
    where: {
      AND: [
        topicFilter(learnerOptions(child, opts.allowDraftContent)),
        { id: { in: ids }, subject: { code: { in: [...SKILL_SUBJECTS] } } },
        { diagnosticSkills: { none: {} } },
      ],
    },
    select: { id: true, status: true, subject: { select: { code: true } } },
  });
}

/** Where every taught kind of these topics stands today, with what may be asked about it. */
async function read(db: Db, child: Child, opts: Opts, topicId?: string) {
  const now = opts.now ?? new Date();
  const topics = await topicsWithStep(db, child, opts, topicId);
  if (topics.length === 0) return null;
  const ids = topics.map((t) => t.id);
  const mine = { learnerProfileId: child.id };
  const [evidence, attempts, questions, held, checks] = await Promise.all([
    evidenceOf(db, child.id, ids),
    db.attempt.findMany({
      where: { ...mine, objective: { topicId: { in: ids } } },
      select: { id: true, questionId: true },
    }),
    questionsForTopics(db, child, ids, opts.allowDraftContent),
    heldObjectives(db, child, ids, now),
    db.$queryRaw<
      { id: string; topicId: string; startedAt: Date; completedAt: Date | null; plan: unknown }[]
    >`
      SELECT id::text AS id, "topicId"::text AS "topicId", "startedAt", "completedAt",
             jsonb_build_object('skillCheck', plan->'skillCheck') AS plan
      FROM app.practice_sessions
      WHERE "learnerProfileId" = ${child.id}::uuid AND kind = 'practice' AND plan ? 'skillCheck'`,
  ]);
  const subjectOf = new Map(topics.map((t) => [t.id, t.subject.code]));
  const about = new Map(
    questions.map((q) => [q.id, skillAsked(q, subjectOf.get(q.objective.topicId)!, child)]),
  );
  const asked = new Map(attempts.map((a) => [a.id, a.questionId]));
  const answers = evidence.map((a): LoopAnswer => ({
    ...a,
    about: about.get(asked.get(a.id) ?? "") ?? null,
    doubted: doubted(a.question),
  }));
  const helps = (await topicRounds(db, child.id, evidence)).filter((r) => r.way);
  const rounds: LoopRound[] = [
    ...helps.map((r) => ({
      id: r.id,
      topicId: r.topicId,
      at: r.startedAt,
      finished: r.finished,
      kind: about.get(r.first ?? "") ?? null,
      step: "help" as const,
      opened: r.opened,
      wentWell: wentWellAlone(r),
      offered: r.offered,
    })),
    ...checks.flatMap((c) => {
      const p = SkillCheckIn.safeParse(c.plan);
      if (!p.success || !ids.includes(c.topicId)) return [];
      const { kind, step } = p.data.skillCheck;
      const { id, topicId: on, startedAt, completedAt } = c;
      return [{ id, topicId: on, at: startedAt, finished: completedAt !== null, kind, step }];
    }),
  ];
  // What may be asked today: no puzzle, nothing held, and no question somebody doubts or corrected.
  const askable = questions.filter(
    (q) =>
      !isPuzzle(q) &&
      !held.has(q.objectiveId) &&
      !doubted(q.authoredKey) &&
      markCounts(q.authoredKey, now),
  );
  return { now, topics, about, answers, helps, rounds, askable, checks };
}
type Found = NonNullable<Awaited<ReturnType<typeof read>>>;

/** A later check, or a memory challenge, was already begun today: no second look back. */
async function lookedBackToday(db: Db, learnerId: string, now: Date, but?: string) {
  const row = await db.practiceSession.findFirst({
    where: {
      ...{ learnerProfileId: learnerId, kind: "practice", activity: "memory" },
      startedAt: { gte: startOfSaDay(now) },
      ...(but && { id: { not: but } }),
    },
    select: { id: true },
  });
  return row !== null;
}

/** New questions for this check; null: too few are left, or its parts may not be asked today. */
async function toAsk(
  db: Db,
  child: Child,
  found: Found,
  place: SkillPlace,
  step: CheckStep,
  rng?: Rng,
): Promise<Unseen[] | null> {
  const ofTheKind = found.askable.filter(
    (q: PracticeQuestion) =>
      q.objective.topicId === place.topicId &&
      found.about.get(q.id) === place.kind &&
      // The later questions are about what was seen alone: only there is the break known.
      (step === "alone" || place.objectives.includes(q.objectiveId)),
  );
  if (ofTheKind.length === 0) return null;
  const met = await metBefore(
    db,
    child.id,
    ofTheKind.map((q) => q.id),
  );
  return unseenQuestions(ofTheKind, met, CHECK_SIZE[step], { language: child.language, rng });
}

const longestWaiting = (a: SkillPlace, b: SkillPlace) =>
  +a.since - +b.since || `${a.topicId}${a.kind}`.localeCompare(`${b.topicId}${b.kind}`);

const stepOf = (p: SkillPlace): CheckStep | null =>
  p.state === "alone_due" ? "alone" : p.state === "later_due" ? "later" : null;

/** The checks that can really be started now: one later check in all, and one check a topic. */
async function ready(db: Db, child: Child, found: Found, rng?: Rng) {
  const out: { place: SkillPlace; step: CheckStep; questions: Unseen[] | null }[] = [];
  const due = skillPlaces(found).filter(stepOf).sort(longestWaiting);
  const going = due.find((p) => stepOf(p) === "later" && p.open);
  let later = await lookedBackToday(db, child.id, found.now, going?.open);
  // Alone first: that question is the older one.
  for (const place of [
    ...due.filter((p) => stepOf(p) === "alone"),
    ...(going ? [going] : []),
    ...due.filter((p) => stepOf(p) === "later" && p !== going),
  ]) {
    const step = stepOf(place)!;
    if (out.some((x) => x.place.topicId === place.topicId) || (step === "later" && later)) continue;
    const questions = place.open ? null : await toAsk(db, child, found, place, step, rng);
    if (!place.open && !questions) continue;
    later ||= step === "later";
    out.push({ place, step, questions });
  }
  return out;
}

/** Checks that asked for another way lately (the memory challenge's own number of days). */
const wantsOtherWay = (found: Found) =>
  skillPlaces(found).filter(
    (p) =>
      p.otherWay &&
      p.since < startOfSaDay(found.now) &&
      +found.now - +p.since < ACTIVITY.memory.daysAgo * 86_400_000,
  );

/** The way the last lesson on this kind was given: the other one comes next. */
const lastWay = (found: Found, p: SkillPlace): HelpWay | undefined => {
  const r = found.helps.findLast(
    (h) => h.topicId === p.topicId && h.opened && found.about.get(h.first ?? "") === p.kind,
  );
  return r && (r.used ?? r.way ?? undefined);
};

/**
 * For the planner: the help facts with this step added. With the switch off, or where no topic has
 * it, the same facts come back.
 */
export async function withSkillSteps(
  db: Db,
  child: Child,
  help: HelpFacts,
  opts: Opts,
): Promise<HelpFacts> {
  const found = skillStepOn(opts) ? await read(db, child, opts) : null;
  if (!found) return help;
  const checks = await ready(db, child, found, opts.rng);
  const topicOf = new Map(found.topics.map((t) => [t.id, t]));
  const asCheck = ({ place, step }: (typeof checks)[number]): SkillCheck => {
    const t = topicOf.get(place.topicId)!;
    return {
      topicId: t.id,
      subjectCode: t.subject.code,
      approved: t.status === "approved",
      kind: place.kind,
      step,
      ...(place.open && { open: true }),
    };
  };
  // Where the planner already offers the round alone, that round asks this kind.
  const difficulties = (help.difficulties ?? []).map((d): Difficulty => {
    const c = d.alone && !d.open && checks.find((x) => x.place.topicId === d.topicId);
    if (!c) return d;
    const { kind, step, open } = asCheck(c);
    return { ...d, skill: { kind, step, ...(open && { open }) } };
  });
  // Nearly alone after help: the planner itself leads to the first time; only "once more", and the
  // later questions, are offered from here.
  const own = checks.filter(
    (c) => c.step === "later" || c.place.more || c.place.left || c.place.open,
  );
  const again: Difficulty[] = [];
  for (const p of wantsOtherWay(found)) {
    if ([...difficulties, ...again].some((d) => d.topicId === p.topicId)) continue;
    const t = topicOf.get(p.topicId)!;
    const way = lastWay(found, p);
    const ways = await helpWaysHere(db, child, p.topicId, new Set(partsOf(found, p)), {
      allowDraftContent: opts.allowDraftContent,
      now: found.now,
    });
    if (!ways) continue;
    again.push({
      topicId: t.id,
      subjectCode: t.subject.code,
      approved: t.status === "approved",
      persistent: false,
      ways,
      failed: way ? [way] : [],
    });
  }
  return {
    ...help,
    ...(help.difficulties && { difficulties: [...difficulties, ...again] }),
    ...(own.length > 0 && { skillChecks: own.map(asCheck) }),
  };
}

/** The parts of the topic this kind of question is about. */
const partsOf = (found: Found, p: SkillPlace) => [
  ...new Set(
    found.askable.flatMap((q) =>
      q.objective.topicId === p.topicId && found.about.get(q.id) === p.kind ? [q.objectiveId] : [],
    ),
  ),
];

/**
 * The other way after a check that did not go well enough: what the help round is about then, for
 * start-help.ts. Null: there is no such check on this topic.
 */
export async function otherWayAbout(db: Db, child: Child, topicId: string, opts: Opts) {
  const found = skillStepOn(opts) && isId(topicId) ? await read(db, child, opts, topicId) : null;
  const p = found && wantsOtherWay(found)[0];
  if (!found || !p) return null;
  const question = found.askable.find(
    (q) => q.objective.topicId === topicId && found.about.get(q.id) === p.kind,
  );
  return question ? { objectives: new Set(partsOf(found, p)), missed: [question.id] } : null;
}

/**
 * Starts the check that is due on this topic, or goes on with today's. Everything is worked out again
 * now, for this child only. Null: nothing is due (any more), or there is too little that is new.
 */
export async function startSkillCheck(
  db: Db,
  child: Child,
  topicId: string,
  opts: Opts,
): Promise<string | null> {
  const found = skillStepOn(opts) && isId(topicId) ? await read(db, child, opts, topicId) : null;
  if (!found) return null;
  const [check] = await ready(db, child, found, opts.rng);
  if (!check) return null;
  const { place, step, questions } = check;
  if (place.open) return place.open;
  const id = await createSession(
    db,
    child,
    topicId,
    questions!.map((x) => x.question),
    {
      allowDraftContent: opts.allowDraftContent,
      now: opts.now,
      rng: opts.rng,
      size: CHECK_SIZE[step],
      // The later one is a look back like any other, so there is no second one that day.
      activity: step === "later" ? "memory" : "round",
      inOrder: true,
      noHints: true,
    },
  );
  if (!id) return null;
  const where = { id, learnerProfileId: child.id };
  const { plan } = await db.practiceSession.findFirstOrThrow({ where, select: { plan: true } });
  const { items, ...rest } = plan as Prisma.JsonObject & { items: Prisma.JsonObject[] };
  const extra: SkillCheckPlan = { skillCheck: { kind: place.kind, step } };
  const fresh = items.map((item, i) => ({
    ...item,
    ...(questions![i].variants && { variants: questions![i].variants }),
  }));
  await db.practiceSession.updateMany({
    where,
    data: { plan: { ...rest, items: fresh, ...extra } as unknown as Prisma.InputJsonValue },
  });
  return id;
}

/**
 * A few new questions, by the one door of the website and the phone: the skill step first, then what
 * was not right in a practice test (test-check.ts). Null: neither is asked for now.
 */
export const startFreshQuestions = async (
  db: Db,
  child: Child & Parameters<typeof startTestCheck>[1],
  topicId: string,
  opts: Opts,
) =>
  (await startSkillCheck(db, child, topicId, opts)) ??
  (await startTestCheck(db, child, topicId, opts));

/**
 * The end of such a round: how many of these the child did alone. Only the count the step itself
 * reads, so nothing with help, met before or corrected is in it. Null: another round, or no count.
 */
export async function skillCheckEnd(
  db: Db,
  child: Child,
  sessionId: string,
): Promise<{ step: CheckStep; right: number | null } | null> {
  if (!getConfig().skillStep || !isId(sessionId)) return null;
  const s = await db.practiceSession.findFirst({
    where: {
      id: sessionId,
      learnerProfileId: child.id,
      kind: "practice",
      completedAt: { not: null },
    },
    select: {
      topicId: true,
      plan: true,
      topic: { select: { subject: { select: { code: true } } } },
    },
  });
  const p = s && SkillCheckIn.safeParse(s.plan);
  if (!s || !p?.success) return null;
  const { kind, step } = p.data.skillCheck;
  const rows = await db.attempt.findMany({
    where: { practiceSessionId: sessionId, learnerProfileId: child.id },
    select: { id: true },
  });
  const here = new Set(rows.map((r) => r.id));
  const answers = (await evidenceOf(db, child.id, [s.topicId])).flatMap((a): LoopAnswer[] =>
    // The round asked this one kind only.
    here.has(a.id) ? [{ ...a, about: kind, doubted: doubted(a.question) }] : [],
  );
  return {
    step,
    right: readCheck({ id: sessionId, kind }, answers, CHECK_SIZE[step])?.right ?? null,
  };
}
