/**
 * An earlier gap before a request for a grown-up (spec B1; FD-0067 3a; founder, 25 December 2026),
 * for the skills guarded by B51_SLICE1 only. The approved order: the earlier idea is taught, then
 * checked alone, then the ORIGINAL skill is checked alone again; only then may help be asked for.
 *
 * What counts, all from existing rules:
 *   - a gap: an earlier skill (skill data: `earlier`, `learnAfter`) that earlierVerdict
 *     (evidence.ts) reads as "starts earlier" from the child's own check-up answers;
 *   - taught: a finished lesson or practice with hints, or a teaching sitting with an explanation,
 *     on the gap's skill, or on a skill between it and the original (it builds on the gap and the
 *     original builds on it), after the gap first showed (its first wrong check-up answer);
 *   - checked alone: a finished "practise on my own" or "show what you learnt" on that same skill
 *     after its teaching, or RULES.earlier.answers own answers on it;
 *   - the original checked again: RULES.some answers and days, own work only.
 * Nothing here says the child understands: being checked is not passing. No new number.
 * Reads only, always scoped by the child's own id.
 */
import type { Db } from "@/db/client";
import { lessonFor } from "@/diagnosis/checkup";
import { RULES, earlierVerdict, saDay, type EvidenceAttempt } from "@/diagnosis/evidence";
import { usable } from "@/evidence/corrections";
import { getConfig } from "@/lib/config";
import { closedByApp, ownWork, teachingShownIn, type SittingPlan } from "../own-work";
import type { EarlierState } from "../types";
import { packFor } from "@/learning/packs";
import { lessonWay } from "./guard";
import { B51_VERSIONS } from "./rules";

type ReadDb = Pick<Db, "practiceSession" | "learnerProfile" | "diagnosticSkill" | "skillLesson">;
type Session = {
  kind: string;
  skillId: string | null;
  completedAt: Date | null;
  plan: SittingPlan;
  attempts: {
    skillId: string | null;
    isCorrect: boolean;
    questionIndex: number;
    hintShown: boolean;
    shown: unknown;
    answeredAt: Date;
    questionId: string | null;
    diagnosticItemId: string | null;
    diagnosticItem: { generatorKey: string } | null;
    skill: { code: string } | null;
  }[];
};
type Own = { at: number; right: boolean };

/** The child's own, unaided answers on a skill, oldest first (helped or guided ones left out). */
function ownAnswers(sessions: Session[], skillId: string, kinds?: string[]): Own[] {
  const out: Own[] = [];
  for (const s of sessions) {
    if (kinds && !kinds.includes(s.kind)) continue;
    for (const a of s.attempts) {
      // Never an answer to a question that had a mistake (#117, corrections.ts).
      if (a.skillId !== skillId || !usable(a, null, a.skill?.code).mark) continue;
      const helped = a.hintShown || !!(a.shown as { exampleShown?: boolean } | null)?.exampleShown;
      const own =
        s.kind === "journey"
          ? !s.plan.extra && ownWork(s.plan, a)
          : ["checkup", "independent", "retest"].includes(s.kind) && !helped;
      if (own) out.push({ at: a.answeredAt.getTime(), right: a.isCorrect });
    }
  }
  return out.sort((x, y) => x.at - y.at);
}

/** When this skill was taught and then checked alone, after `from`; null if not yet. */
function taughtAndChecked(sessions: Session[], skillId: string, from: number): number | null {
  // Not a sitting the app closed at a request: the child did not finish it (question 351).
  const done = sessions.filter(
    (s) => s.skillId === skillId && !!s.completedAt && !closedByApp(s.plan),
  );
  const taught = done
    .filter(
      (s) =>
        s.kind === "lesson" ||
        s.kind === "guided" ||
        (s.kind === "journey" && !s.plan.extra && teachingShownIn(s.plan)),
    )
    .map((s) => s.completedAt!.getTime())
    .filter((t) => t > from);
  if (!taught.length) return null;
  const since = Math.min(...taught);
  const step = done
    .filter((s) => s.kind === "independent" || s.kind === "retest")
    .map((s) => s.completedAt!.getTime())
    .filter((t) => t > since);
  const own = ownAnswers(sessions, skillId).filter((a) => a.at > since);
  const enough = own[RULES.earlier.answers - 1]?.at;
  const at = Math.min(...step, enough ?? Infinity);
  return at === Infinity ? null : at;
}

/** Is there a lesson on this skill the routes may still show this child (guard.ts)? */
async function teachable(
  db: Db,
  learner: Parameters<typeof lessonFor>[1] & { id: string },
  skillId: string,
  allow: boolean,
): Promise<boolean> {
  for (const way of [1, 2] as const) {
    if ((await lessonWay(db, learner.id, skillId, way)) !== way) continue;
    const lesson = await lessonFor(db, learner, skillId, allow, way);
    if (lesson && (lesson.explanation === 2 ? 2 : 1) === way) return true;
  }
  return false;
}

export type EarlierGap = {
  state: EarlierState;
  /** Open gaps with teaching for this child that has not already failed for them (the route guard:
   * an idea nothing may teach is "unavailable", never a wait): the skills to teach first, by id,
   * and since when the check-ups show the gap (steps finished after it count as done). */
  teach: { id: string; since: Date }[];
};

/** Where the child is with the earlier gaps behind one skill; null: the check-ups show none. */
export async function earlierGapOf(
  db: ReadDb,
  learnerId: string,
  skillId: string,
  now: Date,
): Promise<EarlierGap | null> {
  const skill = await db.diagnosticSkill.findUniqueOrThrow({
    where: { id: skillId },
    select: {
      earlier: { select: { earlierSkillId: true } },
      learnAfter: { select: { firstSkill: { select: { id: true } } } },
    },
  });
  const before = [
    ...new Set([
      ...skill.earlier.map((e) => e.earlierSkillId),
      ...skill.learnAfter.map((l) => l.firstSkill.id),
    ]),
  ];
  if (!before.length) return null;
  const links = await db.diagnosticSkill.findMany({
    where: { id: { in: before } },
    select: {
      id: true,
      earlier: { select: { earlierSkillId: true } },
      learnAfter: { select: { firstSkill: { select: { id: true } } } },
    },
  });
  const buildsOn = (id: string, gap: string) =>
    links.some(
      (l) =>
        l.id === id &&
        (l.earlier.some((e) => e.earlierSkillId === gap) ||
          l.learnAfter.some((x) => x.firstSkill.id === gap)),
    );
  const rows = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      startedAt: { lte: now },
      OR: [
        { skillId: { in: [skillId, ...before] } },
        { kind: "checkup", attempts: { some: { skillId: { in: [skillId, ...before] } } } },
      ],
    },
    orderBy: { startedAt: "asc" },
    select: {
      kind: true,
      skillId: true,
      completedAt: true,
      plan: true,
      attempts: {
        where: { answeredAt: { lte: now } },
        select: {
          skillId: true,
          isCorrect: true,
          questionIndex: true,
          hintShown: true,
          shown: true,
          answeredAt: true,
          questionId: true,
          diagnosticItemId: true,
          diagnosticItem: { select: { generatorKey: true } },
          skill: { select: { code: true } },
        },
      },
    },
  });
  const sessions: Session[] = rows.map((s) => ({ ...s, plan: (s.plan ?? {}) as SittingPlan }));

  const gaps = before.flatMap((id) => {
    const seen = ownAnswers(sessions, id, ["checkup"]);
    const verdict = earlierVerdict(seen.map((a) => ({ correct: a.right }) as EvidenceAttempt));
    if (verdict !== "starts_earlier") return [];
    return [{ id, from: seen.find((a) => !a.right)!.at }];
  });
  if (!gaps.length) return null;

  const allow = getConfig().allowDraftContent;
  const learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: learnerId },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  let addressedAt = 0;
  let open = false;
  const teach: EarlierGap["teach"] = [];
  for (const g of gaps) {
    const covers = [g.id, ...before.filter((id) => id !== g.id && buildsOn(id, g.id))];
    const at = covers.flatMap((id) => taughtAndChecked(sessions, id, g.from) ?? []);
    if (at.length) {
      addressedAt = Math.max(addressedAt, Math.min(...at));
      continue;
    }
    open = true;
    for (const id of covers) {
      if (!(await teachable(db as Db, learner, id, allow))) continue;
      if (!teach.some((t) => t.id === id)) teach.push({ id, since: new Date(g.from) });
      break;
    }
  }
  if (open) return { state: teach.length ? "open" : "unavailable", teach };
  const again = ownAnswers(sessions, skillId).filter((a) => a.at > addressedAt);
  const enough =
    again.length >= RULES.some.answers &&
    new Set(again.map((a) => saDay(new Date(a.at)))).size >= RULES.some.days;
  return { state: enough ? "reassessed" : "reassess", teach: [] };
}

/** What the store writes with a visit of a "v4.3-b51" journey (nothing when there is no gap). */
export async function earlierOnVisit(
  db: ReadDb,
  learnerId: string,
  skillId: string,
  now: Date,
): Promise<{ earlier?: EarlierState }> {
  const g = await earlierGapOf(db, learnerId, skillId, now);
  return g ? { earlier: g.state } : {};
}

/**
 * Skills whose open journey waits for an earlier idea that is still not taught and checked: that
 * earlier skill is taught instead (the existing "go back a step" plan, on the web, the phone and
 * the tutor alike), then the journey goes on.
 */
export async function waitingForEarlier(
  db: ReadDb & Pick<Db, "skillJourney">,
  learnerId: string,
  skills: readonly { id: string; code: string }[],
  now: Date,
): Promise<Map<string, EarlierGap["teach"]>> {
  const out = new Map<string, EarlierGap["teach"]>();
  // The journey's own rules decide, not the switch: a journey started with the slice keeps them
  // when the switch goes off again (question 352), and its earlier idea must still be offered.
  // Journeys with other rules never wait here.
  const mine = skills.filter((s) => !!packFor(s.code)?.b51Rules);
  if (!mine.length) return out;
  const rows = await db.skillJourney.findMany({
    where: {
      learnerProfileId: learnerId,
      skillId: { in: mine.map((s) => s.id) },
      open: true,
      rulesVersion: { in: [...B51_VERSIONS] },
    },
  });
  if (!rows.length) return out;
  const { historyOf } = await import("../store");
  for (const r of rows) {
    const next = historyOf(r)?.next;
    if (next?.type !== "visit" || next.reason !== "earlier-first" || out.has(r.skillId)) continue;
    const g = await earlierGapOf(db, learnerId, r.skillId, now);
    if (g?.state === "open") out.set(r.skillId, g.teach);
  }
  return out;
}
