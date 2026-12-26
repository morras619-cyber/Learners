/**
 * What the planner needs to know about topics a child finds hard, and about older work (FD-0098;
 * #146). READ-ONLY, for one child whose parent facts.ts has already checked. It adds no rule and no
 * number: every one is an existing constant.
 *  - Persistent: the stored "needs practice" flag of an objective, or the same rule
 *    (practice/mastery.ts: WEAK, RECENT_WINDOW) on the topic's own answers together, because eight
 *    wrong answers spread over two objectives are still eight wrong answers. Never one session.
 *    Where the Brain follows the skills itself (Grade 6 fractions), its own flag decides, as on
 *    the parent's page.
 *  - Only the last round was hard (went.ts, underHalf), or the same mix-up came back (MIX_UP_MIN in
 *    at least WEAK.minSessions sessions): not persistent, so nothing is said about the child.
 *  - A way of helping did not help when the sitting was "unsuccessful" (EARLY_HELP). After every way
 *    was tried the topic waits RULES.rounds.pauseDays, the pause that already follows asking a
 *    grown-up, and then the ways begin again.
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
import { helpRounds, helpWaysHere } from "@/practice/help-round";
import { computeMastery, RECENT_WINDOW, WEAK } from "@/practice/mastery";
import { startOfSaDay } from "@/practice/xp";
import { EARLY_HELP } from "../early-help";
import { independentAnswer } from "../independent-answer";
import { underHalf } from "../went";
import { heldObjectives } from "./held-objectives";
import type { Difficulty, HelpFacts, HelpWay } from "./plan";
import { challengeRests } from "./practice-rests";

type Child = Awaited<ReturnType<typeof getChild>>;
type Opts = { allowDraftContent: boolean; now: Date };
type HardTopic = { persistent: boolean; objectives: Set<string>; last: number };

/** How far back answers are read, newest first: far more than any rule here looks at. */
const READ = 400;

/** The topics this child finds hard, each with the objectives it is about. */
async function hardTopics(db: Db, child: Child, { now, allowDraftContent }: Opts) {
  const mine = { learnerProfileId: child.id };
  const recent = new Date(now.getTime() - ACTIVITY.memory.daysAgo * 86_400_000);
  const [flagged, answers, rounds] = await Promise.all([
    db.mastery.findMany({
      where: { ...mine, needsPractice: true },
      select: {
        objectiveId: true,
        lastPractisedAt: true,
        objective: { select: { topicId: true } },
      },
    }),
    // The answers mastery itself counts: everyday practice, no hint and no example.
    db.attempt.findMany({
      where: { ...mine, practiceSession: { kind: "practice" }, ...independentAnswer },
      orderBy: [{ answeredAt: "desc" }, { questionIndex: "desc" }],
      take: READ,
      select: {
        objectiveId: true,
        practiceSessionId: true,
        isCorrect: true,
        misconceptionCode: true,
        answeredAt: true,
        objective: { select: { topicId: true } },
      },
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
      select: {
        topicId: true,
        startedAt: true,
        attempts: { select: { isCorrect: true, objectiveId: true } },
      },
    }),
  ]);

  const out = new Map<string, HardTopic>();
  const add = (topicId: string, persistent: boolean, objectives: string[], at: Date | null) => {
    const t = out.get(topicId) ?? { persistent: false, objectives: new Set(), last: 0 };
    t.persistent ||= persistent;
    objectives.forEach((o) => t.objectives.add(o));
    t.last = Math.max(t.last, at?.getTime() ?? 0);
    out.set(topicId, t);
  };
  for (const f of flagged) add(f.objective.topicId, true, [f.objectiveId], f.lastPractisedAt);

  for (const topicId of new Set(answers.map((a) => a.objective.topicId))) {
    const all = answers.filter((a) => a.objective.topicId === topicId);
    const latest = all.slice(0, RECENT_WINDOW);
    const wrong = latest.filter((a) => !a.isCorrect);
    const { needsPractice } = computeMastery({
      attempts: all.length,
      sessions: new Set(all.map((a) => a.practiceSessionId)).size,
      recent: latest.map((a) => a.isCorrect).reverse(),
    });
    if (needsPractice)
      add(
        topicId,
        true,
        wrong.map((a) => a.objectiveId),
        all[0].answeredAt,
      );
    for (const code of new Set(wrong.map((a) => a.misconceptionCode))) {
      const same = wrong.filter((a) => code && a.misconceptionCode === code);
      if (
        same.length >= MIX_UP_MIN &&
        new Set(same.map((a) => a.practiceSessionId)).size >= WEAK.minSessions
      )
        add(
          topicId,
          false,
          same.map((a) => a.objectiveId),
          all[0].answeredAt,
        );
    }
  }

  // Newest first, so the first round met on a topic is its last one.
  const seen = new Set<string>();
  for (const r of rounds) {
    if (seen.has(r.topicId)) continue;
    seen.add(r.topicId);
    const right = r.attempts.filter((a) => a.isCorrect).length;
    if (r.attempts.length >= EARLY_HELP.meaningfulAnswers && underHalf(right, r.attempts.length))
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

/** Which ways did not help since the last long pause, and whether the topic was helped today. */
function pastHelp(rounds: Awaited<ReturnType<typeof helpRounds>>, now: Date) {
  const today = todayInSA(now);
  const failed = new Set<HelpWay>();
  let before: string | null = null;
  for (const r of rounds) {
    const day = todayInSA(r.startedAt);
    if (before && daysBetween(before, day) >= EVIDENCE.rounds.pauseDays) failed.clear();
    before = day;
    const open = !r.finished && day === today;
    if (open || r.answered < EARLY_HELP.meaningfulAnswers) continue;
    if (r.right / r.answered < EARLY_HELP.rightShareBelow) failed.add(r.way);
  }
  if (before && daysBetween(before, today) >= EVIDENCE.rounds.pauseDays) failed.clear();
  const now_ = rounds.filter((r) => todayInSA(r.startedAt) === today);
  return {
    failed: [...failed],
    open: now_.some((r) => !r.finished),
    last: rounds.at(-1)?.startedAt.getTime() ?? 0,
  };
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
    helpRounds(db, child.id),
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

  const found: (Difficulty & { helpedLast: number; last: number })[] = [];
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
      ...(past.open && { open: true }),
      helpedLast: past.last,
      last: h.last,
    });
  }
  // Several hard topics take turns: the one helped longest ago (or never) first, then the one the
  // child worked on last.
  found.sort(
    (a, b) => a.helpedLast - b.helpedLast || b.last - a.last || a.topicId.localeCompare(b.topicId),
  );

  const helping = new Set(rounds.map((r) => r.id));
  const done = today.filter((s) => s.completedAt);
  // A check-up in a topic that stays hard is that day's step there: its teaching comes another day.
  const stuck = new Set(found.filter((d) => d.persistent).map((d) => d.topicId));
  const teaching = today.filter(
    (s) =>
      (helping.has(s.id) ||
        !["practice", "checkup"].includes(s.kind) ||
        (s.kind === "checkup" && stuck.has(s.topicId))) &&
      (s.completedAt || s._count.attempts >= EARLY_HELP.meaningfulAnswers),
  );
  return {
    difficulties: found.map(
      ({ topicId, subjectCode, approved, persistent, ways, failed, open }) => ({
        topicId,
        subjectCode,
        approved,
        persistent,
        ways,
        failed,
        ...(open && { open }),
      }),
    ),
    helpedToday: [...new Set(teaching.map((s) => s.topicId))],
    workedToday: [...new Set(done.map((s) => s.topicId))],
    checkedToday: done.some((s) => s.kind === "checkup"),
    lookBack,
  };
}
