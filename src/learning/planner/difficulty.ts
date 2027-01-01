/**
 * What the planner needs to know about topics a child finds hard, and about older work (FD-0098;
 * #146). READ-ONLY, for one child whose parent facts.ts has already checked. It adds no rule and no
 * number: every one is an existing constant.
 *  - Every answer is read through the one evidence reader (src/evidence/child.ts): a mark that was
 *    corrected later says nothing here either, and what is the child's own work is decided there.
 *  - Persistent: that reader's "established" (difficultyIn: never one bad round, and right answers
 *    with help, or on easier work, do not end it), on an objective, or on the topic's answers
 *    together, because eight wrong answers spread over two objectives are still eight wrong
 *    answers. Where the Brain follows the skills itself (Grade 6 fractions), its own flag decides,
 *    as on the parent's page, once it has a view: "not enough evidence yet" ends nothing. The stored "needs practice" flag alone is not persistent.
 *  - Only the last round was hard (went.ts, underHalf), or the same mix-up came back (MIX_UP_MIN in
 *    at least WEAK.minSessions sessions): not persistent, so nothing is said about the child.
 *  - A way of helping is judged on the child's OWN answers in that round (EARLY_HELP, the two lines
 *    of a sitting). Under half right: it did not help. Too few own answers: not shown alone yet, so
 *    another way comes next, but nobody is told that it failed. Went well: on ANOTHER day comes an
 *    ordinary round without the lesson first, and only that decides whether it is over (DRAFT, a
 *    teacher still reviews this: open question 533); if it goes badly, another way comes next. After every way was used the topic waits RULES.rounds.pauseDays, the pause that already follows asking a
 *    grown-up, and then the ways begin again.
 *  - A check-up in a hard topic leads as help once: when it goes badly since the last help, another
 *    one stays a choice and adults are told (open question 568: how many is a teacher's call).
 *  - A topic with a memory check coming within a week gets no general round (quietBeforeCheck).
 *  - Older work: the memory challenge's own rule (activities.ts, RULES.memory).
 */
import type { Db } from "@/db/client";
import { learnerOptions, topicFilter } from "@/curriculum/browse";
import { asWorded } from "@/evidence/as-worded";
import {
  difficultyIn,
  evidenceOf,
  howsOf,
  progressFromOwnWork,
  unusableIn,
  type EvidenceAnswer,
} from "@/evidence/child";
import { isOwn } from "@/evidence/classes";
import { RULES as EVIDENCE } from "@/diagnosis/evidence";
import { MIX_UP_MIN } from "@/exams/help-tonight";
import { addDays, dayToDate, daysBetween, todayInSA } from "@/lib/calendar";
import type { getChild } from "@/lib/learners";
import { RULES as ACTIVITY, subjectOffers } from "@/practice/activities";
import { brainsOf, needsTeaching, skillState } from "@/practice/brain-states";
import { aloneByTeaching, taughtSkills, waitingByTeaching } from "@/practice/taught-skills";
import { helpWaysHere, topicRounds } from "@/practice/help-round";
import { RECENT_WINDOW, WEAK } from "@/practice/mastery";
import { startOfSaDay } from "@/practice/xp";
import { EARLY_HELP } from "../early-help";
import { ENGINE_RULES } from "../engine/rules";
import { underHalf } from "../went";
import { heldObjectives } from "./held-objectives";
import type { Difficulty, HelpFacts, HelpWay } from "./plan";
import { helpWayOf } from "./own-work";
import { challengeRests } from "./practice-rests";

type Child = Awaited<ReturnType<typeof getChild>>;
/** `parts`: asked for the child (brain-states.ts FOR_THE_CHILD). */
type Opts = { allowDraftContent: boolean; now: Date; parts?: boolean };
type Round = Awaited<ReturnType<typeof topicRounds>>[number];
type HardTopic = {
  persistent: boolean;
  /** Lasting only because a Brain that covers part of the topic says so: no parent is told that. */
  onlyInPart?: boolean;
  objectives: Set<string>;
  last: number;
};

/** The topics this child finds hard, each with the objectives it is about. */
async function hardTopics(
  db: Db,
  child: Child,
  { now, allowDraftContent, parts }: Opts,
  evidence: readonly EvidenceAnswer[],
  helped: readonly Round[],
) {
  const mine = { learnerProfileId: child.id };
  const recent = new Date(now.getTime() - ACTIVITY.memory.daysAgo * 86_400_000);
  // Oldest first, as the reader gives them; only answers whose mark can be used.
  const practised = evidence.filter((a) => a.kind === "practice" && a.correct !== null);
  const [flags, named, rounds] = await Promise.all([
    db.mastery.findMany({
      where: { ...mine, needsPractice: true },
      select: { objective: { select: { topicId: true } } },
    }),
    db.attempt.findMany({
      where: {
        ...mine,
        isCorrect: false,
        misconceptionCode: { not: null },
        practiceSession: { kind: "practice" },
      },
      select: { id: true, misconceptionCode: true },
    }),
    db.practiceSession.findMany({
      where: {
        ...mine,
        kind: "practice",
        activity: "round",
        completedAt: { not: null },
        startedAt: { gte: recent },
      },
      orderBy: { startedAt: "desc" },
      select: { id: true, topicId: true, startedAt: true, plan: true },
    }),
  ]);
  const topicIds = [
    ...new Set([...flags.map((f) => f.objective.topicId), ...practised.map((a) => a.topicId)]),
  ];
  const progress = await progressFromOwnWork(db, child.id, topicIds, evidence);

  const out = new Map<string, HardTopic>();
  const add = (topicId: string, persistent: boolean, objectives: string[], at: Date | null) => {
    const t = out.get(topicId) ?? { persistent: false, objectives: new Set(), last: 0 };
    t.persistent ||= persistent;
    objectives.forEach((o) => t.objectives.add(o));
    t.last = Math.max(t.last, at?.getTime() ?? 0);
    out.set(topicId, t);
  };
  for (const o of progress)
    if (o.difficulty === "established" || o.needsPractice)
      add(o.topicId, o.difficulty === "established", [o.objectiveId], o.lastPractisedAt);

  const partsOf = (xs: readonly EvidenceAnswer[]) =>
    xs.flatMap((a) => (a.objectiveId ? [a.objectiveId] : []));
  // Over a whole topic two kinds of right answers never end a difficulty (they still count for their
  // own part): in a round that opened with a lesson on one part, for they show the lesson was
  // followed; and on a part where nothing went wrong, for that says nothing about what did.
  const lessonRounds = new Set(helped.flatMap((x) => (x.way ? [x.id] : [])));
  const wentWrong = new Set(partsOf(practised.filter((a) => !a.correct)));
  const endsNothing = (a: EvidenceAnswer) =>
    lessonRounds.has(a.session) || (!!a.objectiveId && !wentWrong.has(a.objectiveId));
  const overTopic = (a: EvidenceAnswer): EvidenceAnswer =>
    a.correct && isOwn(a.how) && endsNothing(a) ? { ...a, how: "after_teaching" } : a;
  const mixUp = new Map(named.map((a) => [a.id, a.misconceptionCode]));
  for (const [topicId, all] of Map.groupBy(practised.map(overTopic), (a) => a.topicId)) {
    const at = all.at(-1)!.at;
    const lately = (xs: readonly EvidenceAnswer[]) =>
      xs.slice(-RECENT_WINDOW).filter((a) => !a.correct);
    if (difficultyIn(all, false) === "established") add(topicId, true, partsOf(lately(all)), at);
    // The child's own work only: the same mix-up again without help or a lesson just before.
    const wrong = lately(all.filter((a) => isOwn(a.how))).filter((a) => !a.mixUpOut);
    for (const [code, same] of Map.groupBy(wrong, (a) => mixUp.get(a.id)))
      if (
        code &&
        same.length >= MIX_UP_MIN &&
        new Set(same.map((a) => a.session)).size >= WEAK.minSessions
      )
        add(topicId, false, partsOf(same), at);
  }

  // Newest first, so the first round met on a topic is the last one the child chose.
  const inRound = Map.groupBy(practised, (a) => a.session);
  const seen = new Set<string>();
  for (const r of rounds) {
    if (seen.has(r.topicId) || (r.plan as { helpWay?: string } | null)?.helpWay) continue;
    const answers = inRound.get(r.id) ?? [];
    const right = answers.filter((a) => a.correct).length;
    const bad = answers.length >= EARLY_HELP.meaningfulAnswers && underHalf(right, answers.length);
    // "Show me first" that went well is not the child alone yet: the round before it still counts.
    if (!bad && helpWayOf(r.plan)) continue;
    seen.add(r.topicId);
    if (bad) add(r.topicId, false, partsOf(answers.filter((a) => !a.correct)), r.startedAt);
  }

  // Where the Brain follows the skills itself, its own flag decides, read as on the pages
  // (child-progress.ts): without marks that were corrected, and never "alone" after teaching.
  const hows = howsOf(evidence);
  const unusable = unusableIn(evidence);
  if (out.size > 0) {
    const taught = await taughtSkills(db, child.id, [...out.keys()], allowDraftContent, now);
    const brains = await brainsOf(db, child, { allowDraftContent, now, parts }, [...out.keys()]);
    for (const [topicId, brain] of brains) {
      // Where the Brain covers only some objectives it can add a difficulty on those, and nothing it
      // says ends what practice showed on the topic.
      const inPart = brain.scope.coverage !== "whole_topic";
      const known = brain.skills.map((k) => {
        const s = asWorded(k, hows, unusable);
        return { s, state: skillState(s) };
      });
      if (known.every((x) => x.state === null)) continue;
      // A flag older than teaching that has since shown the skill alone is no new difficulty, as on
      // the pages (#167); what practice itself showed is left as it is.
      const flagged = known.filter((x) => needsTeaching(x.s, x.state));
      const hard = flagged.filter(
        ({ s }) => !aloneByTeaching(s, taught) && !waitingByTeaching(s, taught),
      );
      if (hard.length > 0) {
        const about = ({ s }: (typeof hard)[number]) => brain.scope.objectives.get(s.code) ?? [];
        const before = out.get(topicId)?.persistent;
        add(topicId, true, inPart ? hard.flatMap(about) : [], null);
        if (inPart && !before) out.get(topicId)!.onlyInPart = true;
      } else if (inPart || flagged.length > 0) continue;
      // "Not enough to say yet" is no recovery: only a view on every skill tried ends what practice
      // showed. So one bad check-up never makes a difficulty disappear.
      else if (!known.some((x) => x.state === "unknown")) out.delete(topicId);
    }
  }
  return out;
}

/** What the rounds on a topic since the last long pause say about each way of helping there. */
export function pastHelp(rounds: readonly Round[], now: Date) {
  const today = todayInSA(now);
  const failed = new Set<HelpWay>();
  /** Really seen, and the child's own answers after it were mostly not right. */
  const shown = new Set<HelpWay>();
  /** What a round tried: the way it set out with, and the way that was really on its screen. */
  const tried = (r: Round, seen: boolean) => {
    failed.add(r.way!);
    if (r.used) failed.add(r.used);
    if (seen && r.opened) shown.add(r.used ?? r.way!);
  };
  /** The last help round, if that went well alone and nothing since says otherwise. */
  let well: Round | null = null;
  let aloneToday = false;
  /** That way went well and no ordinary round has followed yet. */
  let unseen = false;
  let before: string | null = null;
  const forget = () => {
    failed.clear();
    shown.clear();
    well = null;
  };
  for (const r of rounds) {
    const day = todayInSA(r.startedAt);
    if (r.way) {
      if (before && daysBetween(before, day) >= EVIDENCE.rounds.pauseDays) forget();
      before = day;
    }
    const open = !r.finished && day === today;
    if (open || r.answered < EARLY_HELP.meaningfulAnswers) continue;
    const enough = r.unaided >= EARLY_HELP.meaningfulAnswers;
    const good = enough && r.unaidedRight / r.unaided >= EARLY_HELP.rightShareBelow;
    if (r.way) {
      well = good ? r : null;
      unseen = good;
      if (!good) tried(r, enough);
    } else if (well) {
      if (day === today) aloneToday = true;
      // Right again on the day of the help itself says nothing yet about another day.
      if (day === before && good) continue;
      unseen = false;
      if (good) continue;
      // It did not last: the next round teaches again, in another way.
      tried(well, enough);
      well = null;
    }
  }
  if (before && daysBetween(before, today) >= EVIDENCE.rounds.pauseDays) forget();
  const helps = rounds.filter((r) => r.way);
  return {
    failed: [...failed],
    shown: [...shown],
    alone: well !== null,
    aloneToday,
    unseen: well !== null && unseen,
    open: helps.some((r) => !r.finished && todayInSA(r.startedAt) === today),
    last: helps.at(-1)?.startedAt.getTime() ?? 0,
  };
}

/** Hard topics' check-ups that went badly, newest first: only since the pause that ends a series. */
async function badCheckups(
  db: Db,
  learnerId: string,
  topicIds: string[],
  now: Date,
  evidence: readonly EvidenceAnswer[],
) {
  const since = new Date(now.getTime() - EVIDENCE.rounds.pauseDays * 86_400_000);
  const rows = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      topicId: { in: topicIds },
      kind: "checkup",
      completedAt: { gte: since },
    },
    orderBy: { startedAt: "desc" },
    select: { id: true, topicId: true, startedAt: true },
  });
  const asked = Map.groupBy(
    evidence.filter((a) => a.correct !== null),
    (a) => a.session,
  );
  return rows.filter(({ id }) => {
    const all = asked.get(id) ?? [];
    const right = all.filter((a) => a.correct).length;
    return all.length >= EARLY_HELP.meaningfulAnswers && underHalf(right, all.length);
  });
}

/** What the start of a help round needs, asked again at the tap: the objectives it is about. */
export async function hardObjectives(db: Db, child: Child, topicId: string, opts: Opts) {
  return (await hardParts(db, child, topicId, opts)).objectives;
}

/**
 * The same, with the questions that went wrong there lately (newest first), so that the lesson can
 * be about that kind of question and not another one of the same part. Only answers whose mark can
 * be used, among the last ones on the topic (RECENT_WINDOW).
 */
export async function hardParts(db: Db, child: Child, topicId: string, opts: Opts) {
  const evidence = await evidenceOf(db, child.id);
  const rounds = await topicRounds(db, child.id, evidence);
  const hard = await hardTopics(db, child, opts, evidence, rounds);
  const objectives = hard.get(topicId)?.objectives ?? new Set<string>();
  const wrong = evidence
    .filter((a) => a.kind === "practice" && a.topicId === topicId && a.correct !== null)
    .slice(-RECENT_WINDOW)
    .filter((a) => !a.correct && !!a.objectiveId && objectives.has(a.objectiveId))
    .map((a) => a.id)
    .reverse();
  const rows = await db.attempt.findMany({
    where: { id: { in: wrong }, learnerProfileId: child.id },
    select: { id: true, questionId: true },
  });
  const asked = new Map(rows.map((r) => [r.id, r.questionId]));
  return { objectives, missed: wrong.flatMap((id) => asked.get(id) ?? []) };
}

/** Subjects with enough older work, oldest first: none on a day with a memory challenge already. */
async function olderWork(db: Db, child: Child, { now, allowDraftContent }: Opts) {
  const cutoff = new Date(now.getTime() - ACTIVITY.memory.daysAgo * 86_400_000);
  const [old, today, open] = await Promise.all([
    db.mastery.findMany({
      where: {
        learnerProfileId: child.id,
        attemptsCount: { gt: 0 },
        lastPractisedAt: { lte: cutoff },
        objective: {
          topic: topicFilter(learnerOptions(child, allowDraftContent)),
        },
      },
      orderBy: [{ lastPractisedAt: "asc" }, { objectiveId: "asc" }],
      select: {
        objective: {
          select: {
            topic: { select: { id: true, status: true, subject: { select: { code: true } } } },
          },
        },
      },
    }),
    db.practiceSession.count({
      where: {
        learnerProfileId: child.id,
        kind: "practice",
        activity: "memory",
        startedAt: { gte: startOfSaDay(now) },
      },
    }),
    // A teaching journey still going on has its own memory checks after 7 and 21 days, with no
    // practice in between (#106): looking back at the same subject could spoil them.
    db.skillJourney.findMany({
      where: { learnerProfileId: child.id, open: true },
      select: { skill: { select: { topic: { select: { subject: { select: { code: true } } } } } } },
    }),
  ]);
  if (today > 0) return [];
  const busy = new Set(open.map((j) => j.skill.topic.subject.code));
  const out: NonNullable<HelpFacts["lookBack"]> = [];
  for (const code of new Set(old.map((o) => o.objective.topic.subject.code))) {
    const rows = old.filter((o) => o.objective.topic.subject.code === code);
    if (busy.has(code) || rows.length < ACTIVITY.memory.minObjectives) continue;
    const rests = await challengeRests(
      db,
      child,
      { subjectCode: code },
      { allowDraftContent, now },
    );
    const awake = rows.find((o) => !rests.resting.has(o.objective.topic.id));
    if (!awake) continue;
    const { memory } = await subjectOffers(db, child, code, { allowDraftContent, now, ...rests });
    const { id, status } = awake.objective.topic;
    if (memory) out.push({ subjectCode: code, topicId: id, approved: status === "approved" });
  }
  return out;
}

/**
 * Topics with a memory check coming within the days it must be without practice (#106, as in
 * `olderWork`): a general round there would spoil the check, and the parent would read "after a
 * break with no practice" when there was none.
 */
async function quietBeforeCheck(db: Db, learnerId: string, now: Date) {
  const today = todayInSA(now);
  const until = addDays(today, ENGINE_RULES.retention.withoutPracticeDays);
  const rows = await db.skillJourney.findMany({
    where: {
      ...{ learnerProfileId: learnerId, open: true },
      nextDueOn: { gt: dayToDate(today), lte: dayToDate(until) },
    },
    select: { skill: { select: { topicId: true } } },
  });
  return new Set(rows.map((r) => r.skill.topicId));
}

export async function helpFacts(db: Db, child: Child, opts: Opts): Promise<HelpFacts> {
  const { now, allowDraftContent } = opts;
  const evidence = await evidenceOf(db, child.id);
  const rounds = await topicRounds(db, child.id, evidence);
  const [hard, today, lookBack, quiet] = await Promise.all([
    hardTopics(db, child, opts, evidence, rounds),
    db.practiceSession.findMany({
      where: { learnerProfileId: child.id, startedAt: { gte: startOfSaDay(now) } },
      select: {
        id: true,
        topicId: true,
        kind: true,
        completedAt: true,
        _count: { select: { attempts: true } },
      },
    }),
    olderWork(db, child, opts),
    quietBeforeCheck(db, child.id, now),
  ]);
  // The planner's help that went well is followed by one ordinary round, also when nothing is hard any
  // more. "Show me first" on a topic that was never hard brings no such offer.
  for (const topicId of new Set(rounds.flatMap((r) => (r.offered ? [r.topicId] : [])))) {
    const past = pastHelp(
      rounds.filter((r) => r.topicId === topicId),
      now,
    );
    if (past.unseen && !hard.has(topicId))
      hard.set(topicId, { persistent: false, objectives: new Set(), last: past.last });
  }
  const topics = await db.topic.findMany({
    where: {
      AND: [
        topicFilter(learnerOptions(child, allowDraftContent)),
        { id: { in: [...hard.keys()] } },
      ],
    },
    select: { id: true, status: true, subject: { select: { code: true } } },
  });
  const held = topics.length
    ? await heldObjectives(
        db,
        child,
        topics.map((t) => t.id),
        now,
      )
    : new Set<string>();

  const checkups = await badCheckups(
    db,
    child.id,
    topics.map((t) => t.id),
    now,
    evidence,
  );

  const found: (Difficulty & { helpedLast: number; last: number; aloneToday: boolean })[] = [];
  for (const t of topics) {
    const h = hard.get(t.id)!;
    const ways = await helpWaysHere(db, child, t.id, h.objectives, {
      allowDraftContent,
      heldObjectives: held,
    });
    if (!ways) continue;
    const past = pastHelp(
      rounds.filter((r) => r.topicId === t.id),
      now,
    );
    // With every way used, a lasting difficulty is for a grown-up. Where only the Brain's part says it
    // lasts, no parent hears of it, so the child is not sent to one: the ordinary next step instead.
    const quietly = !!h.onlyInPart && !past.alone && ways.every((w) => past.failed.includes(w));
    found.push({
      topicId: t.id,
      subjectCode: t.subject.code,
      approved: t.status === "approved",
      persistent: h.persistent && !quietly,
      ways,
      failed: past.failed,
      shown: past.shown,
      ...(past.alone && { alone: true }),
      aloneToday: past.aloneToday,
      ...(past.open && { open: true }),
      ...(quiet.has(t.id) && { quiet: true }),
      ...(checkups.some((c) => c.topicId === t.id && c.startedAt.getTime() > past.last) && {
        checked: true,
      }),
      helpedLast: past.last,
      last: h.last,
    });
  }
  // Several hard topics take turns: the one helped longest ago (or never) first, then the one the
  // child worked on last.
  found.sort(
    (a, b) => a.helpedLast - b.helpedLast || b.last - a.last || a.topicId.localeCompare(b.topicId),
  );

  const helping = new Set(rounds.filter((r) => r.way).map((r) => r.id));
  const done = today.filter((s) => s.completedAt);
  // A check-up in a topic that stays hard is that day's step there: its teaching comes another day.
  const stuck = new Set(found.filter((d) => d.persistent).map((d) => d.topicId));
  // So is the round without its lesson that follows help that went well.
  const alone = found.filter((d) => d.aloneToday).map((d) => d.topicId);
  const teaching = today.filter(
    (s) =>
      (helping.has(s.id) ||
        !["practice", "checkup"].includes(s.kind) ||
        (s.kind === "checkup" && stuck.has(s.topicId))) &&
      (s.completedAt || s._count.attempts >= EARLY_HELP.meaningfulAnswers),
  );
  return {
    difficulties: found.map(
      ({
        topicId,
        subjectCode,
        approved,
        persistent,
        ways,
        failed,
        shown,
        alone,
        open,
        checked,
        quiet,
      }) => ({
        topicId,
        subjectCode,
        approved,
        persistent,
        ways,
        failed,
        shown,
        ...(alone && { alone }),
        ...(open && { open }),
        ...(checked && { checked }),
        ...(quiet && { quiet }),
      }),
    ),
    helpedToday: [...new Set([...teaching.map((s) => s.topicId), ...alone])],
    workedToday: [...new Set(done.map((s) => s.topicId))],
    checkedToday: done.some((s) => s.kind === "checkup"),
    lookBack,
  };
}
