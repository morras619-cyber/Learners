/**
 * What the planner needs to know about topics a child finds hard, and about older work (FD-0098;
 * #146). READ-ONLY, for one child whose parent facts.ts has already checked. It adds no rule and no
 * number: every one is an existing constant.
 *  - Persistent: the stored "needs practice" flag of an objective, or the same rule
 *    (practice/mastery.ts: WEAK, RECENT_WINDOW) on the topic's own answers together, because eight
 *    wrong answers spread over two objectives are still eight wrong answers. Never one session.
 *    Where the Brain follows the skills itself (Grade 6 fractions), its own flag decides, as on
 *    the parent's page. It must also really be WEAK.minSessions sessions that went badly
 *    (`moreThanOneBadSession`): ten answers can be one bad round after many good ones.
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
 *  - Older work: the memory challenge's own rule (activities.ts, RULES.memory).
 */
import type { Db } from "@/db/client";
import { learnerOptions, topicFilter } from "@/curriculum/browse";
import { RULES as EVIDENCE } from "@/diagnosis/evidence";
import { MIX_UP_MIN } from "@/exams/help-tonight";
import { todayInSA, daysBetween } from "@/lib/calendar";
import type { getChild } from "@/lib/learners";
import { RULES as ACTIVITY, subjectOffers } from "@/practice/activities";
import { brainsOf, needsTeaching, skillState } from "@/practice/brain-states";
import { helpWaysHere, topicRounds } from "@/practice/help-round";
import { computeMastery, RECENT_WINDOW, WEAK } from "@/practice/mastery";
import { startOfSaDay } from "@/practice/xp";
import { EARLY_HELP } from "../early-help";
import { underHalf } from "../went";
import { heldObjectives } from "./held-objectives";
import type { Difficulty, HelpFacts, HelpWay } from "./plan";
import { helpWayOf, practiceAnswers } from "./own-work";
import { challengeRests } from "./practice-rests";

type Child = Awaited<ReturnType<typeof getChild>>;
type Opts = { allowDraftContent: boolean; now: Date };
type HardTopic = { persistent: boolean; objectives: Set<string>; last: number };

/** How far back answers are read, newest first: far more than any rule here looks at. */
const READ = 400;

type Answered = { practiceSessionId: string; isCorrect: boolean };
const sessionsOf = (xs: Answered[]) => new Set(xs.map((a) => a.practiceSessionId)).size;

/**
 * Did more than one session go badly? Counted are the sessions of the window, and at least the last
 * WEAK.minSessions, because one round can fill the whole window. Each is judged whole, by the two
 * lines of a sitting (EARLY_HELP): a slip in a good session, or one wrong answer before stopping, is
 * not a bad session. `all`: newest first, only what mastery counts.
 */
export function moreThanOneBadSession(all: Answered[]) {
  const sessions = [...new Set(all.map((a) => a.practiceSessionId))];
  const inWindow = Math.max(sessionsOf(all.slice(0, RECENT_WINDOW)), WEAK.minSessions);
  const bad = sessions.slice(0, inWindow).filter((id) => {
    const own = all.filter((a) => a.practiceSessionId === id);
    return (
      own.length >= EARLY_HELP.meaningfulAnswers &&
      underHalf(own.filter((a) => a.isCorrect).length, own.length)
    );
  });
  return bad.length >= WEAK.minSessions;
}

/** The topics this child finds hard, each with the objectives it is about. */
async function hardTopics(db: Db, child: Child, { now, allowDraftContent }: Opts) {
  const mine = { learnerProfileId: child.id };
  const recent = new Date(now.getTime() - ACTIVITY.memory.daysAgo * 86_400_000);
  const [flagged, practised, rounds] = await Promise.all([
    db.mastery.findMany({
      where: { ...mine, needsPractice: true },
      select: {
        objectiveId: true,
        lastPractisedAt: true,
        objective: { select: { topicId: true } },
      },
    }),
    // The child's own work only (own-work.ts): a help round never ends or makes a difficulty.
    practiceAnswers(db, child.id, READ),
    db.practiceSession.findMany({
      where: {
        ...mine,
        kind: "practice",
        activity: "round",
        completedAt: { not: null },
        startedAt: { gte: recent },
      },
      orderBy: { startedAt: "desc" },
      select: {
        topicId: true,
        startedAt: true,
        plan: true,
        attempts: { select: { isCorrect: true, objectiveId: true } },
      },
    }),
  ]);

  const answers = practised.filter((a) => a.own);
  const out = new Map<string, HardTopic>();
  const add = (topicId: string, persistent: boolean, objectives: string[], at: Date | null) => {
    const t = out.get(topicId) ?? { persistent: false, objectives: new Set(), last: 0 };
    t.persistent ||= persistent;
    objectives.forEach((o) => t.objectives.add(o));
    t.last = Math.max(t.last, at?.getTime() ?? 0);
    out.set(topicId, t);
  };
  for (const f of flagged) {
    const here = practised.filter((a) => a.objectiveId === f.objectiveId);
    const own = here.filter((a) => a.own);
    // The stored flag counts sessions over all answers (open question 549): one bad round is not it.
    // A child who only ever worked with help here is judged on those rounds.
    const oneBadRound = here.length > 0 && !moreThanOneBadSession(own.length > 0 ? own : here);
    add(f.objective.topicId, !oneBadRound, [f.objectiveId], f.lastPractisedAt);
  }

  for (const topicId of new Set(answers.map((a) => a.objective.topicId))) {
    const all = answers.filter((a) => a.objective.topicId === topicId);
    const latest = all.slice(0, RECENT_WINDOW);
    const wrong = latest.filter((a) => !a.isCorrect);
    const { needsPractice } = computeMastery({
      attempts: all.length,
      sessions: new Set(all.map((a) => a.practiceSessionId)).size,
      recent: latest.map((a) => a.isCorrect).reverse(),
    });
    if (needsPractice && moreThanOneBadSession(all))
      add(
        topicId,
        true,
        wrong.map((a) => a.objectiveId),
        all[0].answeredAt,
      );
    for (const code of new Set(wrong.map((a) => a.misconceptionCode))) {
      const same = wrong.filter((a) => code && a.misconceptionCode === code);
      if (same.length >= MIX_UP_MIN && sessionsOf(same) >= WEAK.minSessions)
        add(
          topicId,
          false,
          same.map((a) => a.objectiveId),
          all[0].answeredAt,
        );
    }
  }

  // Newest first, so the first round met on a topic is the last one the child chose.
  const seen = new Set<string>();
  for (const r of rounds) {
    if (seen.has(r.topicId) || (r.plan as { helpWay?: string } | null)?.helpWay) continue;
    const right = r.attempts.filter((a) => a.isCorrect).length;
    const bad =
      r.attempts.length >= EARLY_HELP.meaningfulAnswers && underHalf(right, r.attempts.length);
    // "Show me first" that went well is not the child alone yet: the round before it still counts.
    if (!bad && helpWayOf(r.plan)) continue;
    seen.add(r.topicId);
    if (bad)
      add(
        r.topicId,
        false,
        r.attempts.filter((a) => !a.isCorrect).map((a) => a.objectiveId),
        r.startedAt,
      );
  }

  // Where the Brain follows the skills itself, its own flag decides (child-progress.ts).
  if (out.size > 0)
    for (const [topicId, brain] of await brainsOf(db, child, { allowDraftContent, now }, [
      ...out.keys(),
    ])) {
      const known = brain.skills.map((s) => ({ s, state: skillState(s) }));
      if (known.every((x) => x.state === null)) continue;
      if (known.some((x) => needsTeaching(x.s, x.state))) add(topicId, true, [], null);
      else out.delete(topicId);
    }
  return out;
}

/** What the rounds on a topic since the last long pause say about each way of helping there. */
export function pastHelp(rounds: Awaited<ReturnType<typeof topicRounds>>, now: Date) {
  const today = todayInSA(now);
  const failed = new Set<HelpWay>();
  /** Really seen, and the child's own answers after it were mostly not right. */
  const shown = new Set<HelpWay>();
  /** The way of the last help round, if that went well alone and nothing since says otherwise. */
  let well: HelpWay | null = null;
  let wellOpened = false;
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
      well = good ? r.way : null;
      unseen = good;
      wellOpened = good && r.opened;
      if (good) continue;
      failed.add(r.way);
      if (enough && r.opened) shown.add(r.way);
    } else if (well) {
      if (day === today) aloneToday = true;
      // Right again on the day of the help itself says nothing yet about another day.
      if (day === before && good) continue;
      unseen = false;
      if (good) continue;
      // It did not last: the next round teaches again, in another way.
      failed.add(well);
      if (enough && wellOpened) shown.add(well);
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
async function badCheckups(db: Db, learnerId: string, topicIds: string[], now: Date) {
  const since = new Date(now.getTime() - EVIDENCE.rounds.pauseDays * 86_400_000);
  const rows = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      topicId: { in: topicIds },
      kind: "checkup",
      completedAt: { gte: since },
    },
    orderBy: { startedAt: "desc" },
    select: { topicId: true, startedAt: true, attempts: { select: { isCorrect: true } } },
  });
  return rows.filter(({ attempts: all }) => {
    const right = all.filter((a) => a.isCorrect).length;
    return all.length >= EARLY_HELP.meaningfulAnswers && underHalf(right, all.length);
  });
}

/** What the start of a help round needs, asked again at the tap: the objectives it is about. */
export async function hardObjectives(db: Db, child: Child, topicId: string, opts: Opts) {
  return (await hardTopics(db, child, opts)).get(topicId)?.objectives ?? new Set<string>();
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

export async function helpFacts(db: Db, child: Child, opts: Opts): Promise<HelpFacts> {
  const { now, allowDraftContent } = opts;
  const [hard, rounds, today, lookBack] = await Promise.all([
    hardTopics(db, child, opts),
    topicRounds(db, child.id),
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
    found.push({
      topicId: t.id,
      subjectCode: t.subject.code,
      approved: t.status === "approved",
      persistent: h.persistent,
      ways,
      failed: past.failed,
      shown: past.shown,
      ...(past.alone && { alone: true }),
      aloneToday: past.aloneToday,
      ...(past.open && { open: true }),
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
      }),
    ),
    helpedToday: [...new Set([...teaching.map((s) => s.topicId), ...alone])],
    workedToday: [...new Set(done.map((s) => s.topicId))],
    checkedToday: done.some((s) => s.kind === "checkup"),
    lookBack,
  };
}
