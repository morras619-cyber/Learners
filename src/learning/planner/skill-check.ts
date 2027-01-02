/**
 * The shared skill step, on the database (UEI4 to UEI10, issue #6, FD-0127; switch SKILL_STEP): what
 * a lesson was about is asked again alone on another day, and once more after a real break. Where a
 * kind stands is worked out by the pure skill-loop.ts from answers that are already stored; this file
 * reads them, looks whether there is something new to ask, and starts the round. The one planner
 * (plan.ts) decides whether it is offered. It concludes nothing, stores no state, and with the
 * switch off nothing here is read.
 *
 * Maths topics without a check-up for now. A topic with a check-up has the Brain's own later check,
 * and is left as it is. What may be checked is a list (practice/skill-kinds.ts): nothing else ever is.
 */
import "@/practice/fair-draw";
import { z } from "zod";
import { learnerOptions, topicFilter } from "@/curriculum/browse";
import type { Db } from "@/db/client";
import type { Learner } from "@/diagnosis/checkup";
import { RULES } from "@/diagnosis/evidence";
import { evidenceOf, type EvidenceAnswer } from "@/evidence/child";
import { markCounts } from "@/evidence/corrections";
import { doubted } from "@/evidence/doubted-questions";
import { asNothingExplained } from "@/evidence/nothing-explained";
import {
  CHECK_SIZE,
  lessonsOn,
  readCheck,
  skillPlaces,
  type CheckStep,
  type LoopAnswer,
  type LoopRound,
  type SkillPlace,
} from "@/evidence/skill-loop";
import type { Prisma } from "@/generated/prisma/client";
import { getConfig } from "@/lib/config";
import { daysBetween, todayInSA } from "@/lib/calendar";
import { RULES as ACTIVITY } from "@/practice/activities";
import { AT_END, explainsAtEnd } from "@/practice/explained-at-end";
import { helpWaysHere, topicRounds } from "@/practice/help-round";
import { toLanguage } from "@/i18n/languages";
import { canAsk, checkedSkill, kindOf, madeFor } from "@/practice/lesson-first";
import { LEVELS, toLevel, type Level } from "@/practice/levels";
import type { Rng } from "@/practice/numbers";
import { shownOfTwo } from "@/practice/one-of-two";
import {
  createSession,
  isPuzzle,
  questionsForTopics,
  type PracticeQuestion,
} from "@/practice/session";
import { skillOfSum, type Sum } from "@/practice/skill-asked";
import { hasMethods, skillSubjects } from "@/practice/skill-kinds";
import { metBefore, unseenQuestions, type Unseen } from "@/practice/unseen";
import { startOfSaDay } from "@/practice/xp";
import { heldObjectives } from "./held-objectives";
import { wentWellAlone } from "./own-work";
import { HELP_WAYS, type Difficulty, type HelpFacts, type HelpWay, type SkillCheck } from "./plan";
import { startTestCheck } from "./test-check";

type Child = Learner & Parameters<typeof learnerOptions>[0] & Parameters<typeof heldObjectives>[1];
type Opts = { allowDraftContent: boolean; now?: Date; rng?: Rng };
/** `noChecks`: asked for an older phone app (planner/facts.ts). */
type PlannerOpts = Opts & { noChecks?: boolean };

/**
 * What the round's plan says about it: which kind was asked, which of the two steps it is, and that
 * nothing is said about its answers before the last one (practice/explained-at-end.ts).
 */
export type SkillCheckPlan = {
  skillCheck: { kind: string; step: CheckStep; explained: typeof AT_END };
};
const SkillCheckIn = z.object({
  skillCheck: z.object({ kind: z.string().min(1), step: z.enum(["alone", "later"]) }),
});

export const isSkillCheck = (plan: unknown) => SkillCheckIn.safeParse(plan).success;

/** Only with the switch, the intelligent homepage and draft content (the lessons are drafts). */
export const skillStepOn = (opts: { allowDraftContent: boolean }) => {
  const { skillStep, intelligentHome, allowDraftContent } = getConfig();
  return skillStep && intelligentHome && allowDraftContent && opts.allowDraftContent;
};

/**
 * Is a check of today still going on here? Its answers are on record already, so a page that reads
 * them would say half-way how it goes. By the round's own mark, whatever the switch says by now.
 */
export async function checkRunning(db: Db, learnerId: string, topicId: string, now = new Date()) {
  const rounds = await db.practiceSession.findMany({
    where: {
      ...{ learnerProfileId: learnerId, topicId, kind: "practice", completedAt: null },
      startedAt: { gte: startOfSaDay(now) },
    },
    select: { plan: true },
  });
  return rounds.some((r) => isSkillCheck(r.plan));
}

/**
 * Which skill an answer was about. The ONE place that says when two questions are about the same: the
 * lesson, the questions alone and the later ones are all matched by this value and nothing else
 * (practice/skill-kinds.ts). Of a kind that is named sum by sum, from the sum the child really had
 * (`had`, below); of any other, from the question's own setting. Null: no step for it.
 */
function skillAsked(
  q: PracticeQuestion | undefined,
  subject: string,
  child: Child,
  had: SumHad | undefined,
): string | null {
  if (!q) return null;
  if (!q.templateKey || !hasMethods(subject, q.templateKey)) return checkedSkill(q, subject, child);
  return had?.sum
    ? skillOfSum({ ...madeFor(q, subject, child), language: toLanguage(had.language) }, had.sum)
    : null;
}

/** The same for any answer of this child to these questions, by its question and its own id. */
async function skillsHad(
  db: Db,
  child: Child,
  questions: readonly PracticeQuestion[],
  subject: (q: PracticeQuestion) => string,
) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const sumBySum = questions.filter((q) => q.templateKey && hasMethods(subject(q), q.templateKey));
  const had = await sumsHad(
    db,
    child.id,
    sumBySum.map((q) => q.id),
  );
  return (questionId: string, attemptId = "") => {
    const q = byId.get(questionId);
    return q ? skillAsked(q, subject(q), child, had.get(attemptId)) : null;
  };
}

type SumHad = { language: string | null; sum: Sum | null };
/** The sums as they stood on the child's screen: in the round's own plan, with the picture. */
async function sumsHad(db: Db, learnerId: string, questionIds: string[]) {
  if (questionIds.length === 0) return new Map<string, SumHad>();
  const rows = await db.$queryRaw<(SumHad & { id: string })[]>`
    SELECT x.id, x.language,
           CASE WHEN x.sum->>'prompt' = x.prompt THEN x.sum - 'board' END AS sum
    FROM (
      SELECT a.id::text AS id, s.plan->>'language' AS language, a.shown->>'prompt' AS prompt,
             COALESCE(
               s.plan->'items'->a."questionIndex"->'variants'
                 ->(COALESCE((a.shown->>'level')::int, 1) - 1),
               s.plan->'items'->a."questionIndex") AS sum
      FROM app.attempts a JOIN app.practice_sessions s ON s.id = a."practiceSessionId"
      WHERE a."learnerProfileId" = ${learnerId}::uuid AND a."questionId" = ANY(${questionIds}::uuid[])
    ) x`;
  return new Map(rows.map((r) => [r.id, r]));
}

/**
 * What the lesson of this help round was about: only what its own screen really showed, kept when it
 * was opened (show-me-how.ts, words/open.ts). Without that, no check follows: some sums have no
 * written lesson, the phone has no maps, and a clue teaches nothing about another question.
 */
const taughtIn = (r: Lesson, asked: string | null | undefined) =>
  asked && r.taught === asked ? asked : null;

/** No puzzle, no question that somebody doubts, and none that was corrected and is not right yet. */
export const mayBeAsked = (q: Pick<PracticeQuestion, "templateKey" | "authoredKey">, now: Date) =>
  !isPuzzle(q) && !doubted(q.authoredKey) && markCounts(q.authoredKey, now);

/** The answers as the loop reads them; `marked`: rounds that explained nothing before their end. */
const forLoop = (
  evidence: readonly EvidenceAnswer[],
  marked: ReadonlySet<string>,
  about: (a: EvidenceAnswer) => Pick<LoopAnswer, "about" | "ofTwo" | "lesson">,
  helped: ReadonlyMap<string, Date[]>,
): LoopAnswer[] =>
  asNothingExplained(evidence, marked).map((a) => ({
    ...a,
    ...about(a),
    doubted: doubted(a.question),
    helped: helped.get(a.id),
  }));

/**
 * Per answer: when there was help after it, also where the child only asked for the answer, and when
 * "Show me how" was opened after a mistake (`lesson`, as in practice/what-i-did.ts).
 */
async function helpTimes(db: Db, learnerId: string, topicIds: string[]) {
  const rows = await db.helpTry.findMany({
    where: {
      learnerProfileId: learnerId,
      attempt: { objective: { topicId: { in: topicIds } } },
    },
    select: { attemptId: true, answeredAt: true, help: true },
  });
  // Opened, and not tried again yet: it is only in the round's plan (session.ts, tutorExample).
  const waiting = await db.$queryRaw<{ attemptId: string; answeredAt: Date }[]>`
    SELECT a.id::text AS "attemptId", a."answeredAt"
    FROM app.practice_sessions s JOIN app.attempts a ON a."practiceSessionId" = s.id
    WHERE s."learnerProfileId" = ${learnerId}::uuid AND s."topicId" = ANY(${topicIds}::uuid[])
      AND s.plan->'pending'->>'exampleShown' = 'true'
      AND a."questionIndex" = (s.plan->'pending'->>'index')::int`;
  const after = new Map<string, Date[]>();
  const lesson = new Map<string, Date[]>();
  const add = (to: typeof after, r: (typeof waiting)[number]) =>
    to.set(r.attemptId, [...(to.get(r.attemptId) ?? []), r.answeredAt]);
  for (const r of rows) add(after, r);
  for (const r of [...rows.filter((x) => x.help === "example"), ...waiting]) add(lesson, r);
  return { after, lesson };
}

/** Every round on these topics that gave a lesson. */
const lessonsOf = async (db: Db, learnerId: string, evidence: readonly EvidenceAnswer[]) =>
  (await topicRounds(db, learnerId, evidence)).filter((r) => r.way);
type Lesson = Awaited<ReturnType<typeof lessonsOf>>[number];
const asHelp = (r: Lesson, kind: string | null, about?: string | null): LoopRound => ({
  id: r.id,
  topicId: r.topicId,
  at: r.startedAt,
  finished: r.finished,
  kind,
  about,
  step: "help",
  level: r.level ?? LEVELS[0],
  opened: r.opened,
  way: r.used ?? r.way,
  wentWell: wentWellAlone(r),
  offered: r.offered,
});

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
        { id: { in: ids }, subject: { code: { in: skillSubjects() } } },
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
  const [evidence, attempts, questions, held, reached, checks] = await Promise.all([
    evidenceOf(db, child.id, ids),
    db.attempt.findMany({
      where: { ...mine, objective: { topicId: { in: ids } } },
      select: {
        ...{ id: true, questionId: true, shown: true, exampleShown: true },
        ...{ practiceSessionId: true, questionIndex: true },
      },
    }),
    questionsForTopics(db, child, ids, opts.allowDraftContent),
    heldObjectives(db, child, ids, now),
    db.mastery.findMany({
      where: { ...mine, objective: { topicId: { in: ids } } },
      select: { objectiveId: true, difficultyLevel: true },
    }),
    db.$queryRaw<
      { id: string; topicId: string; startedAt: Date; completedAt: Date | null; plan: unknown }[]
    >`
      SELECT id::text AS id, "topicId"::text AS "topicId", "startedAt", "completedAt",
             jsonb_build_object('skillCheck', plan->'skillCheck') AS plan
      FROM app.practice_sessions
      WHERE "learnerProfileId" = ${child.id}::uuid AND kind = 'practice' AND plan ? 'skillCheck'`,
  ]);
  const subjectOf = new Map(topics.map((t) => [t.id, t.subject.code]));
  const subject = (q: PracticeQuestion) => subjectOf.get(q.objective.topicId)!;
  const byId = new Map(questions.map((q) => [q.id, q]));
  const asked = new Map(attempts.map((a) => [a.id, a]));
  const skillIn = await skillsHad(db, child, questions, subject);
  const firsts = new Map(
    attempts.flatMap((a) => (a.questionIndex === 0 ? [[a.practiceSessionId, a.id]] : [])),
  );
  // The kind without its task: also of a setting that is never asked alone.
  const kinds = new Map(questions.map((q) => [q.id, kindOf(q, subject(q), child)]));
  const marked = new Set(checks.flatMap((c) => (explainsAtEnd(c.plan) ? [c.id] : [])));
  const help = await helpTimes(db, child.id, ids);
  const answers = forLoop(
    evidence,
    marked,
    (a) => {
      const row = asked.get(a.id);
      const id = row?.questionId ?? "";
      const lessonKind = kinds.get(id);
      const opened = [...(row?.exampleShown ? [a.at] : []), ...(help.lesson.get(a.id) ?? [])];
      return {
        about: skillIn(id, a.id),
        ofTwo: shownOfTwo(row?.shown),
        ...(lessonKind && opened.length > 0 && { lesson: { kind: lessonKind, at: opened } }),
      };
    },
    help.after,
  );
  const helps = await lessonsOf(db, child.id, evidence);
  const rounds: LoopRound[] = [
    ...helps.map((r) =>
      asHelp(r, taughtIn(r, skillIn(r.first ?? "", firsts.get(r.id))), kinds.get(r.first ?? "")),
    ),
    ...checks.flatMap((c) => {
      const p = SkillCheckIn.safeParse(c.plan);
      if (!p.success || !ids.includes(c.topicId)) return [];
      const { kind, step } = p.data.skillCheck;
      const { id, topicId: on, startedAt, completedAt } = c;
      return [{ id, topicId: on, at: startedAt, finished: completedAt !== null, kind, step }];
    }),
  ];
  const askable = questions.filter((q) => mayBeAsked(q, now) && !held.has(q.objectiveId));
  /** What an ordinary round on these topics can ask now. */
  const ordinary = questions.filter((q) => !isPuzzle(q) && !held.has(q.objectiveId));
  /** Can this question ask the skill of this place? */
  const fits = (q: PracticeQuestion, p: { topicId: string; kind: string }, levels?: Level[]) =>
    q.objective.topicId === p.topicId && canAsk(q, p.kind, subject(q), child, levels);
  const own = new Map(reached.map((m) => [m.objectiveId, toLevel(m.difficultyLevel)]));
  /** The level the child works at there; nothing done yet: the first. */
  const worksAt = (q: PracticeQuestion) => own.get(q.objectiveId) ?? 1;
  /** The levels at which this question may be in a check: what was helped with, or harder, and no
   * harder than the child works there already. */
  const levelsFor = (q: PracticeQuestion, p: SkillPlace) =>
    LEVELS.filter((l) => l >= p.level && l <= worksAt(q) && fits(q, p, [l]));
  return { now, topics, fits, subject, answers, rounds, askable, ordinary, levelsFor, worksAt };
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

/** One little rule never gets enough of a check right to pass it (practice/easy-answers.ts). */
const MOST_EASY: Record<CheckStep, number> = {
  alone: RULES.recheck.passRight - 1,
  later: RULES.retention.passRight - 1,
};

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
      found.levelsFor(q, place).length > 0 &&
      // The later questions are about what was seen alone: only there is the break known.
      (step === "alone" || place.objectives.includes(q.objectiveId)),
  );
  if (ofTheKind.length === 0) return null;
  const met = await metBefore(
    db,
    child.id,
    ofTheKind.map((q) => q.id),
  );
  // The level a round on these parts starts at, or an easier one, but never easier than the question
  // the child was helped with; or else a harder one of a part where the child works at it already.
  const from = Math.min(...ofTheKind.map(found.worksAt));
  const easier = LEVELS.filter((l) => l <= from).reverse();
  for (const level of [...easier, ...LEVELS.filter((l) => l > from)]) {
    const questions = unseenQuestions(
      ofTheKind.filter((q) => found.levelsFor(q, place).includes(level)),
      met,
      CHECK_SIZE[step],
      {
        ...{ language: child.language, level, rng },
        most: MOST_EASY[step],
        fits: (q, sum) =>
          !hasMethods(found.subject(q), q.templateKey!) ||
          skillOfSum(madeFor(q, found.subject(q), child), sum) === place.kind,
      },
    );
    if (questions) return questions;
  }
  return null;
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

/**
 * The parts that were just seen alone and wait for their later questions, per topic (plan.ts,
 * `quietParts`): only for a check that can really come, so never where too few new questions are left.
 * Over when those questions are offered, and when a lesson on the kind was opened since. `due`: what
 * can be started now.
 */
async function quietParts(
  db: Db,
  child: Child,
  found: Found,
  due: Awaited<ReturnType<typeof ready>>,
  rng?: Rng,
): Promise<NonNullable<HelpFacts["quietParts"]>> {
  const out = new Map<string, Set<string>>();
  for (const p of skillPlaces(found)) {
    if (p.state !== "alone_seen" && p.state !== "later_due") continue;
    // Due, and not offered: there was a look back today already, so it waits one day more.
    if (due.some((d) => d.step === "later" && same(d.place, p))) continue;
    const lesson = lessonsOn(p, found).some((x) => x.at > p.since);
    if (lesson || !(await toAsk(db, child, found, p, "later", rng))) continue;
    out.set(p.topicId, new Set([...(out.get(p.topicId) ?? []), ...p.objectives]));
  }
  return [...out].map(([topicId, parts]) => ({
    topicId,
    objectives: [...parts],
    left: found.ordinary.some((q) => q.objective.topicId === topicId && !parts.has(q.objectiveId)),
  }));
}
const same = (
  a: { topicId: string; kind: string | null },
  b: { topicId: string; kind: string | null },
) => a.topicId === b.topicId && a.kind === b.kind;

/**
 * Where a check asked for another way: what the planner may still offer there. A way whose check
 * ended like that is not offered again before the long pause (RULES.rounds, as in pastHelp). Every
 * way used: the topic rests for that pause, and the planner's own "a grown-up can help" says so.
 */
async function otherWays(db: Db, child: Child, found: Found, opts: Opts) {
  const out: { place: SkillPlace; ways: HelpWay[]; failed: HelpWay[]; rests: boolean }[] = [];
  const today = todayInSA(found.now);
  for (const place of skillPlaces(found)) {
    const age = daysBetween(todayInSA(place.since), today);
    if (!place.otherWay || age >= RULES.rounds.pauseDays) continue;
    const ways = await helpWaysHere(db, child, place.topicId, new Set(partsOf(found, place)), {
      allowDraftContent: opts.allowDraftContent,
      now: found.now,
      skill: place.kind,
    });
    if (!ways) continue;
    const failed = HELP_WAYS.filter((w) => place.tried?.includes(w));
    const rests = ways.every((w) => failed.includes(w));
    // Another way comes on another day, and only for as long as the memory challenge looks back.
    if (!rests && (age < 1 || age >= ACTIVITY.memory.daysAgo)) continue;
    out.push({ place, ways, failed, rests });
  }
  // One for each topic: a kind that can still be helped goes before one that rests.
  out.sort((a, b) => +a.rests - +b.rests || longestWaiting(a.place, b.place));
  return out.filter((x, i) => out.findIndex((y) => y.place.topicId === x.place.topicId) === i);
}

/**
 * For the planner: the help facts with this step added. With the switch off, or where no topic has
 * it, the same facts come back.
 */
export async function withSkillSteps(
  db: Db,
  child: Child,
  help: HelpFacts,
  opts: PlannerOpts,
): Promise<HelpFacts> {
  const found = skillStepOn(opts) ? await read(db, child, opts) : null;
  if (!found) return help;
  const due = await ready(db, child, found, opts.rng);
  const quiet = await quietParts(db, child, found, due, opts.rng);
  const checks = opts.noChecks ? [] : due;
  const other = await otherWays(db, child, found, opts);
  const topicOf = new Map(found.topics.map((t) => [t.id, t]));
  // While a check is going on, its answers move nothing the child is offered: that topic has the
  // check and no other step, for they could make it look hard (or not any more) half-way.
  const going = new Set(due.flatMap(({ place }) => (place.open ? [place.topicId] : [])));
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
  const hard = (help.difficulties ?? []).filter((d) => !going.has(d.topicId));
  const difficulties = hard.map((given): Difficulty => {
    const o = !given.open && other.find((x) => x.place.topicId === given.topicId);
    // What the planner knows of its own rounds, with what the checks showed: a way that did not last
    // is used, and its round alone is over.
    const { alone, ...lasting } = given;
    const d: Difficulty = o
      ? {
          ...lasting,
          failed: HELP_WAYS.filter((w) => given.failed.includes(w) || o.failed.includes(w)),
          ...(o.rests && { persistent: true, shown: o.failed }),
        }
      : { ...lasting, ...(alone && { alone }) };
    const c = d.alone && !d.open && checks.find((x) => x.place.topicId === d.topicId);
    if (!c) return d;
    const { kind, step, open } = asCheck(c);
    return { ...d, skill: { kind, step, ...(open && { open }) } };
  });
  // While the topic is still hard the planner itself leads to the first time (above). One ordinary
  // round that went well ends that, so after a lesson the planner gave it is offered from here.
  const own = checks.filter(
    (c) =>
      c.step === "later" ||
      c.place.more ||
      c.place.left ||
      c.place.open ||
      (c.place.offered && !difficulties.some((d) => d.topicId === c.place.topicId)),
  );
  const again: Difficulty[] = [];
  for (const { place, ways, failed, rests } of other) {
    if (going.has(place.topicId) || difficulties.some((d) => d.topicId === place.topicId)) continue;
    // Another kind on the topic can still be asked: that is not put aside for this rest.
    if (rests && own.some((c) => c.place.topicId === place.topicId)) continue;
    const t = topicOf.get(place.topicId)!;
    again.push({
      topicId: t.id,
      subjectCode: t.subject.code,
      approved: t.status === "approved",
      persistent: rests,
      ways,
      failed,
      ...(rests && { shown: failed }),
    });
  }
  return {
    ...help,
    ...(help.difficulties && { difficulties: [...difficulties, ...again] }),
    ...(own.length > 0 && { skillChecks: own.map(asCheck) }),
    ...(quiet.length > 0 && { quietParts: quiet }),
  };
}

/** The parts of the topic this kind of question is about. */
const partsOf = (found: Found, p: SkillPlace) => [
  ...new Set(aboutPlace(found, p).map((q) => q.objectiveId)),
];
/** The questions a check on it may ask; none any more: the ones that ask its skill at all. */
const aboutPlace = (found: Found, p: SkillPlace) => {
  const inCheck = found.askable.filter((q) => found.levelsFor(q, p).length > 0);
  return inCheck.length > 0 ? inCheck : found.askable.filter((q) => found.fits(q, p));
};

/**
 * The other way after a check that did not go well enough: what the help round is about then, for
 * start-help.ts. Null: there is no such check on this topic.
 */
export async function otherWayAbout(db: Db, child: Child, topicId: string, opts: Opts) {
  const found = skillStepOn(opts) && isId(topicId) ? await read(db, child, opts, topicId) : null;
  const p = found && (await otherWays(db, child, found, opts)).find((x) => !x.rests)?.place;
  if (!found || !p) return null;
  const question = aboutPlace(found, p)[0];
  return question
    ? { objectives: new Set(partsOf(found, p)), missed: [question.id], skill: p.kind }
    : null;
}

/** One start at a time for this child: a double tap, or two screens, never make two rounds. */
const oneAtATime = <T>(db: Db, childId: string, start: (tx: Db) => Promise<T>) =>
  db.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${"skill-check:" + childId}))`;
      return start(tx as Db);
    },
    { maxWait: 20_000, timeout: 60_000 },
  );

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
  if (!skillStepOn(opts) || !isId(topicId)) return null;
  // Looked at first without the lock: on most days there is nothing to start.
  if (!(await dueNow(db, child, topicId, opts))) return null;
  return oneAtATime(db, child.id, async (tx) => {
    const due = await dueNow(tx, child, topicId, opts);
    return due && (due.place.open ?? makeCheck(tx, child, topicId, due, opts));
  });
}

/** Everything about this topic, read now. */
async function dueNow(db: Db, child: Child, topicId: string, opts: Opts) {
  const found = await read(db, child, opts, topicId);
  return (found && (await ready(db, child, found, opts.rng))[0]) ?? null;
}

async function makeCheck(
  db: Db,
  child: Child,
  topicId: string,
  { place, step, questions }: NonNullable<Awaited<ReturnType<typeof dueNow>>>,
  opts: Opts,
): Promise<string | null> {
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
  const { items, ...rest } = plan as Prisma.JsonObject & {
    items: Prisma.JsonObject[];
    level: { level: number };
  };
  const extra: SkillCheckPlan = {
    skillCheck: { kind: place.kind, step, explained: AT_END },
  };
  // All at the level it starts at: a harder or an easier next question would say how it went.
  const { level } = questions![0];
  const fresh = items.map((item, i) => ({
    ...item,
    ...(questions![i].variants && { variants: questions![i].variants, level }),
  }));
  await db.practiceSession.updateMany({
    where,
    data: {
      plan: {
        ...rest,
        level: { ...rest.level, level },
        fixedLevel: level,
        items: fresh,
        ...extra,
      } as unknown as Prisma.InputJsonValue,
    },
  });
  return id;
}

/**
 * A few new questions, by the website's one door: the skill step first, then what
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
 * reads, so only the child's own answers, and nothing with help, met before or corrected, are in it.
 * What the round is comes from its own mark, whatever the switch says by now. Null: another round.
 */
export async function skillCheckEnd(
  db: Db,
  child: Child,
  sessionId: string,
): Promise<{ step: CheckStep; right: number | null } | null> {
  if (!isId(sessionId)) return null;
  const s = await db.practiceSession.findFirst({
    where: {
      id: sessionId,
      learnerProfileId: child.id,
      kind: "practice",
      completedAt: { not: null },
    },
    select: { topicId: true, startedAt: true, plan: true },
  });
  const p = s && SkillCheckIn.safeParse(s.plan);
  if (!s || !p?.success) return null;
  const { kind, step } = p.data.skillCheck;
  const rows = await db.attempt.findMany({
    where: { practiceSessionId: sessionId, learnerProfileId: child.id },
    select: { id: true, questionId: true, shown: true },
  });
  const here = new Map(rows.map((r) => [r.id, r]));
  const evidence = await evidenceOf(db, child.id, [s.topicId]);
  const marked = new Set(explainsAtEnd(s.plan) ? [sessionId] : []);
  // What each sum asked is worked out as the step itself does it, so both count the same.
  const topic = await db.topic.findUniqueOrThrow({
    where: { id: s.topicId },
    select: { subject: { select: { code: true } } },
  });
  const questions = await questionsForTopics(db, child, [s.topicId], getConfig().allowDraftContent);
  const skillIn = await skillsHad(db, child, questions, () => topic.subject.code);
  const answers = forLoop(
    evidence,
    marked,
    (a) => {
      const row = here.get(a.id);
      return {
        about: row ? skillIn(row.questionId ?? "", a.id) : null,
        ofTwo: shownOfTwo(row?.shown),
      };
    },
    (await helpTimes(db, child.id, [s.topicId])).after,
  );
  const rounds = (await lessonsOf(db, child.id, evidence)).map((r) => asHelp(r, null));
  const check = { id: sessionId, kind, topicId: s.topicId, at: s.startedAt };
  return { step, right: readCheck(check, { answers, rounds }, CHECK_SIZE[step])?.right ?? null };
}
