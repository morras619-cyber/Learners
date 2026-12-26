/**
 * THE TUTOR'S NEXT STEP (founder direction, 18 December 2026): "Wraggies should know what to teach
 * a child next." One function decides the ONE activity the child's single "Start learning" button
 * opens, from what the existing Educational Brain already knows. It adds no evidence, no rule and
 * no store of its own: it reads
 *
 *   - the check-ups (src/diagnosis/report.ts): has the child been seen yet, how sure we are, the
 *     planned steps per skill (lesson, guided practice, independent practice, re-check);
 *   - the teaching journeys (src/learning/engine/sitting.ts): a mix-up seen several times, on more
 *     than one day, gets its own journey (explanation, another way, guided, independent check,
 *     memory checks after 7 and 21 days, a grown-up when it cannot help enough).
 *
 * It never reads the `mastery` table, so values worked out under an older rule cannot steer it
 * (founder, 18 December 2026). Deterministic rules, not machine learning.
 *
 * The order is the loop: carry on what is under way; LOOK BACK (P0.1: a skill needs help and an
 * earlier skill it builds on has not been checked enough: today's short check-up asks about that
 * one); a memory check that is due; teach a difficulty the evidence supports; the next planned
 * step; a short first check-up for a child we have not seen ("discover", never a long test);
 * practice (never counted as evidence) of a skill taught and due again later; more evidence when
 * we are not sure yet; a check-up a week after the last one when nothing else is due; otherwise
 * "done for today".
 *
 * P0.1/P0.2 (founder, 19 December 2026), found by the made-up children walk-through
 * (guided-journey.db.test.ts):
 *   - EARLIER SKILL FIRST: the skill data says what a skill builds on (`learnAfter`, and the
 *     earlier-grade skills). When one of those needs help too and has teaching ready, it comes
 *     first (equivalent fractions before adding unlike fractions). Memory checks are never moved.
 *   - PRACTICE: at most one practice sitting a day; not again on a skill whose last practice had
 *     nothing right (more of the same does not help; the next teaching sitting does); and never
 *     while a memory check waits (the engine's "remembered" needs a week without practice).
 *   - A GROWN-UP: after a journey ends "a grown-up can help", the same mix-up is not taught again
 *     for RULES.rounds.pauseDays (the existing "rest a skill" time), and the child hears why.
 */
import type { Db } from "@/db/client";
import type { Learner } from "@/diagnosis/checkup";
import { RULES, saDay } from "@/diagnosis/evidence";
import { topicDiagnosis, type TopicDiagnosis } from "@/diagnosis/report";
import { journeyCards } from "@/learning/engine/sitting";
import { QUESTIONS_CHANGED, historyOf } from "@/learning/engine/store";
import { guarded, lessonWay } from "@/learning/engine/b51/guard";
import { checkupTopicsToLookAt } from "@/learning/welcome";

export type TutorStep =
  /** Grade 6 fractions is the only topic the tutor leads so far: no button for this child. */
  | { kind: "none" }
  /** Carry on with today's unfinished check-up. */
  | { kind: "checkup"; topicId: string; resume: true; why: "carry_on" }
  /** A short first check-up: we do not know this child yet. */
  | {
      kind: "checkup";
      topicId: string;
      resume: false;
      why: "discover" | "more_evidence" | "memory_check";
    }
  /** P0.1: a short check-up on the earlier skills a struggling skill builds on. */
  | { kind: "checkup"; topicId: string; resume: false; why: "look_back"; skillIds: string[] }
  /** A teaching journey: carry on, a memory check that is due, or start teaching a difficulty. */
  | {
      kind: "journey";
      topicId: string;
      skillId: string;
      why: "carry_on" | "memory_check" | "next_sitting" | "teach";
    }
  /** The next planned step for a skill (the lesson opens the explanation the plan chose). */
  | {
      kind: "step";
      topicId: string;
      skillId: string;
      step: "lesson" | "guided" | "independent" | "retest";
      explanation: 1 | 2;
      why: "first" | "once_more" | "another_way" | "fell_back" | "go_back";
    }
  /** Practice while a journey waits for its next day. Never evidence: the journey does not move. */
  | { kind: "practice"; topicId: string; skillId: string; why: "until"; on: string | null }
  /**
   * Nothing is due today. "well_done": every skill is going well; "grown_up": the app has asked
   * a grown-up to help with a mix-up and gives it a rest; "today": done for today.
   */
  | { kind: "rest"; topicId: string; on: string | null; why: "today" | "well_done" | "grown_up" };

const DAY_MS = 86_400_000;

/**
 * P0.1 "look back": the earlier skills (at most 2) to ask about today, because a skill they lead
 * to needs help and we do not know enough about them yet. Pure: the check-up routes and the tutor
 * use the same answer. A skill already answered on RULES.strong.days days, or RULES.some.answers
 * times, is not looked back at again (a few questions, never a long test): the ordinary check-ups
 * add the rest.
 */
export function lookBackSkills(d: Pick<TopicDiagnosis, "skills">): string[] {
  const byCode = new Map(d.skills.map((s) => [s.code, s]));
  const byId = new Map(d.skills.map((s) => [s.id, s]));
  const out: string[] = [];
  for (const s of d.skills) {
    if (s.kind !== "target" || s.evidence.state !== "needs_help") continue;
    for (const p of buildsOn(s, byCode, byId)) {
      if (p.evidence.state !== "not_enough_evidence") continue;
      if (p.evidence.answers >= RULES.some.answers || p.evidence.days >= RULES.strong.days)
        continue;
      if (!out.includes(p.id)) out.push(p.id);
    }
  }
  return out.slice(0, 2);
}

type DSkill = TopicDiagnosis["skills"][number];
function buildsOn(s: DSkill, byCode: Map<string, DSkill>, byId: Map<string, DSkill>) {
  return [
    ...s.learnAfter.map((c) => byCode.get(c)),
    ...s.earlierSkillIds.map((id) => byId.get(id)),
  ].filter((x): x is DSkill => !!x);
}

/** The check-up routes' focus: the look-back skills when today's check-up should look back. */
export async function checkupFocus(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<string[]> {
  const d = await topicDiagnosis(db, learner, topicId, opts);
  return d ? lookBackSkills(d) : [];
}

export async function tutorNextStep(
  db: Db,
  learner: Learner,
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<TutorStep> {
  const now = opts.now ?? new Date();
  const order = await tutorTopicOrder(db, learner, opts.allowDraftContent);
  if (!order.length) return { kind: "none" };
  return tutorStepInTopic(db, learner, order[0].topicId, { ...opts, now });
}

/**
 * The tutor's topics in the order it takes them. The started topic comes first, then the rest in
 * the look-at order. tutorNextStep takes the first one. The recommendation planner reads the
 * whole list, so both follow one order with no copy of the rule.
 */
export async function tutorTopicOrder(db: Db, learner: Learner, allowDraftContent: boolean) {
  // Where to look first: a subject the child says feels hard (src/learning/welcome.ts). What the
  // child says only orders the topics; the answers decide everything below.
  const says = await db.learnerProfile.findUnique({
    where: { id: learner.id },
    select: { saysHard: true },
  });
  const topics = await checkupTopicsToLookAt(db, learner, allowDraftContent, says?.saysHard ?? []);
  if (!topics.length) return [];
  // Stay with a topic the child has already started (a check-up answered or begun): an observed
  // difficulty is followed up and taught there, never left for a first check-up in another topic
  // (founder, day-one intervention; 22 December 2026). A child who has started none begins with
  // the first topic in the order above.
  const started = await db.practiceSession.findFirst({
    where: {
      learnerProfileId: learner.id,
      kind: "checkup",
      topicId: { in: topics.map((t) => t.topicId) },
    },
    orderBy: { startedAt: "desc" },
    select: { topicId: true },
  });
  const first = started?.topicId ?? topics[0].topicId;
  return [
    ...topics.filter((t) => t.topicId === first),
    ...topics.filter((t) => t.topicId !== first),
  ];
}

/**
 * The tutor's next step inside one topic: the same loop as tutorNextStep, for a topic chosen
 * elsewhere (the recommendation planner, src/learning/planner, asks the existing Brain this way
 * rather than repeating its rules). The caller must only pass a topic the child may see.
 */
export async function tutorStepInTopic(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: {
    allowDraftContent: boolean;
    now?: Date;
    /** Read-only extra for the planner: filled with the skills resting after grown-up help. */
    pausedOut?: string[];
  },
): Promise<TutorStep> {
  const now = opts.now ?? new Date();
  const d = await topicDiagnosis(db, learner, topicId, {
    allowDraftContent: opts.allowDraftContent,
    now,
  });
  if (!d) return { kind: "none" };
  // For the planner only: the skills resting after grown-up help, read before any early return so
  // the record is complete. Filling it never changes the step returned below.
  if (opts.pausedOut) opts.pausedOut.push(...(await grownUpPause(db, learner.id, d, now)));
  if (d.checkups.unfinished) return { kind: "checkup", topicId, resume: true, why: "carry_on" };

  const cards = await journeyCards(db, learner, topicId, now);
  const card = (state: string) => cards.find((c) => c.state === state);
  const resume = card("resume");
  if (resume) return { kind: "journey", topicId, skillId: resume.skillId, why: "carry_on" };

  // A memory check is never moved: its days are fixed by the "can do it alone" milestone, so it
  // comes before any look-back, weekly check-up, other teaching or practice.
  const memory = cards.find((c) => c.state === "ready" && c.memoryCheck);
  if (memory) return { kind: "journey", topicId, skillId: memory.skillId, why: "memory_check" };

  const checkupOpen = !d.checkups.doneToday;
  // Look back: find out where the trouble starts before teaching more of the same.
  const back = checkupOpen ? lookBackSkills(d) : [];
  if (back.length)
    return { kind: "checkup", topicId, resume: false, why: "look_back", skillIds: back };

  const paused = await grownUpPause(db, learner.id, d, now);
  // A-B51-3 (D3 A; off unless B51_SLICE1): no whole-skill rest on the slice's skills. The
  // protection is per strategy instead: a failed explanation is never offered (journeyStartCheck
  // for journeys, b51/guard.ts for lessons), and B2's stop (practiceToday) is unchanged.
  for (const s of d.skills) if (guarded(s.code)) paused.delete(s.id);
  const candidates: TutorStep[] = [];
  for (const c of cards) {
    if (c.state === "ready" && !paused.has(c.skillId))
      candidates.push({ kind: "journey", topicId, skillId: c.skillId, why: "next_sitting" });
  }
  for (const c of cards) {
    if (c.state === "start" && !paused.has(c.skillId))
      candidates.push({ kind: "journey", topicId, skillId: c.skillId, why: "teach" });
  }
  // The planned steps of skills no journey teaches, in the plan's own order.
  const inJourney = new Set(cards.map((c) => c.skillId));
  for (const p of d.plans) {
    if (inJourney.has(p.skillId) || paused.has(p.skillId)) continue;
    const next = p.steps.find((s) => s.status === "next");
    if (next) {
      // A-B51-3 (G6): a lesson step offers only an explanation that has not failed (the other
      // one, or none). Not guarded: exactly the plan's explanation, as before.
      const code = d.skills.find((s) => s.id === p.skillId)?.code;
      const explanation =
        next.kind === "lesson" && code && guarded(code)
          ? await lessonWay(db, learner.id, p.skillId, p.explanation)
          : p.explanation;
      if (explanation === null) continue;
      candidates.push({
        kind: "step",
        topicId,
        skillId: p.skillId,
        step: next.kind,
        explanation,
        why: p.why,
      });
    }
  }
  const chosen = earlierFirst(d, candidates);
  if (chosen) return chosen;

  if (d.checkups.finished === 0 && checkupOpen) {
    return { kind: "checkup", topicId, resume: false, why: "discover" };
  }
  // A skill taught and due again later: practise it now with right-or-wrong and help after a
  // wrong answer (never counted as evidence). Once a day at most, and not again on a skill whose
  // last practice had nothing right.
  const practice = await practiceToday(db, learner.id, now);
  // Never while a memory check waits: "remembered" needs a week without practice
  // (RULES of the teaching engine, retention.withoutPracticeDays).
  const waiting = cards
    .filter(
      (c) =>
        c.state === "wait" &&
        !c.memoryCheck &&
        // G7: the child stopped on this skill today: not recommended again today.
        !c.stopped &&
        // B2, B3 (B51_SLICE1): only this skill right alone lifts the stop below.
        !c.practiceStopped &&
        // FD-0067 3a: an earlier idea first (B51_SLICE1): its planned step is offered instead.
        c.pause !== "earlier-first" &&
        !practice.doneToday &&
        !practice.noneRight.has(c.skillId),
    )
    .sort((a, b) => (a.on?.getTime() ?? Infinity) - (b.on?.getTime() ?? Infinity))[0];
  if (waiting) {
    return {
      kind: "practice",
      topicId,
      skillId: waiting.skillId,
      why: "until",
      on: waiting.on ? waiting.on.toISOString().slice(0, 10) : null,
    };
  }
  // "We don't know yet": gather more evidence before claiming anything, for the topic or for a
  // skill we have hardly seen.
  const targets = d.skills.filter((s) => s.kind === "target");
  const unseen = targets.some((s) => s.evidence.state === "not_enough_evidence");
  if (checkupOpen && (d.sure.word === "not_sure_yet" || unseen)) {
    return { kind: "checkup", topicId, resume: false, why: "more_evidence" };
  }
  // Nothing else due: a check-up a week after the last one shows what stuck and keeps the
  // Brain's evidence fresh (it mixes in the week-later re-checks the Brain already schedules).
  // Teaching sittings are not check-up evidence, so without this a skill taught well in a
  // journey would keep its old check-up answers for weeks (found by the walk-through, P0.1).
  const last = await lastCheckup(db, learner.id, topicId);
  const due = last ? new Date(last.getTime() + RULES.retention.afterDays * DAY_MS) : null;
  if (checkupOpen && due && due <= now) {
    return { kind: "checkup", topicId, resume: false, why: "memory_check" };
  }
  if (paused.size) return { kind: "rest", topicId, on: null, why: "grown_up" };
  const allWell = targets.length > 0 && targets.every((s) => s.evidence.state === "strong");
  const busy = cards.some((c) => c.state === "wait" && !c.memoryCheck);
  return {
    kind: "rest",
    topicId,
    on: due ? saDay(due) : null,
    why: allWell && !busy ? "well_done" : "today",
  };
}

/**
 * Earlier skill first: the first candidate whose skill does not build on another candidate's
 * skill that needs help. If every candidate waits for another (a loop in the data), the first.
 */
function earlierFirst(d: TopicDiagnosis, candidates: TutorStep[]): TutorStep | null {
  const byCode = new Map(d.skills.map((s) => [s.code, s]));
  const byId = new Map(d.skills.map((s) => [s.id, s]));
  const offered = new Set(candidates.map((c) => ("skillId" in c ? c.skillId : "")));
  const waitsFor = (skillId: string) => {
    const s = byId.get(skillId);
    if (!s) return false;
    return buildsOn(s, byCode, byId).some(
      (p) => p.id !== skillId && offered.has(p.id) && p.evidence.state === "needs_help",
    );
  };
  return candidates.find((c) => "skillId" in c && !waitsFor(c.skillId)) ?? candidates[0] ?? null;
}

/**
 * Skills to give a rest because a journey for one of their mix-ups ended "a grown-up can help"
 * in the last RULES.rounds.pauseDays days: that skill, and any skill whose likely mix-ups are all
 * ones a grown-up was asked to help with.
 */
async function grownUpPause(db: Db, learnerId: string, d: TopicDiagnosis, now: Date) {
  const since = new Date(now.getTime() - RULES.rounds.pauseDays * DAY_MS);
  const rows = await db.skillJourney.findMany({
    where: {
      learnerProfileId: learnerId,
      skillId: { in: d.skills.map((s) => s.id) },
      finishedAt: { gt: since },
      // F4: compared explicitly (only "questions changed" was ever a reason before A-B51-3).
      OR: [{ closedReason: null }, { closedReason: { not: QUESTIONS_CHANGED } }],
    },
  });
  const referred = rows.filter((r) => historyOf(r)?.outcome?.referred);
  const codes = new Set(referred.map((r) => r.mixUp));
  const out = new Set(referred.map((r) => r.skillId));
  if (!codes.size) return out;
  const likely = d.findings.filter((f) => f.status === "likely");
  for (const s of d.skills) {
    const mine = likely.filter((f) => f.skills.includes(s.code));
    if (mine.length && mine.every((f) => codes.has(f.code))) out.add(s.id);
  }
  return out;
}

/**
 * Practice so far: whether there was a practice sitting today, and the skills whose last practice
 * had nothing right with no teaching sitting since that got something right: more of the same
 * does not help, so they wait until teaching shows progress.
 */
async function practiceToday(db: Db, learnerId: string, now: Date) {
  const rows = await db.practiceSession.findMany({
    where: { learnerProfileId: learnerId, kind: "journey", startedAt: { lte: now } },
    orderBy: { startedAt: "desc" },
    take: 40,
    select: { skillId: true, startedAt: true, completedAt: true, correctCount: true, plan: true },
  });
  const extra = (r: (typeof rows)[number]) =>
    (r.plan as { extra?: boolean } | null)?.extra === true;
  const today = saDay(now);
  const doneToday = rows.some((r) => extra(r) && saDay(r.startedAt) === today);
  const noneRight = new Set<string>();
  const decided = new Set<string>();
  for (const r of rows) {
    if (!r.skillId || decided.has(r.skillId) || !r.completedAt) continue;
    if (r.correctCount > 0) decided.add(r.skillId);
    else if (extra(r)) {
      decided.add(r.skillId);
      noneRight.add(r.skillId);
    }
  }
  return { doneToday, noneRight };
}

async function lastCheckup(db: Db, learnerId: string, topicId: string) {
  const r = await db.practiceSession.findFirst({
    where: { learnerProfileId: learnerId, topicId, kind: "checkup", completedAt: { not: null } },
    orderBy: { completedAt: "desc" },
    select: { completedAt: true },
  });
  return r?.completedAt ?? null;
}
