/**
 * A-B51-3, gap G6: the server reader of one child's history on one skill, for failed-strategy
 * protection (b51/delivery.ts) and the strategy register's availability (b51/strategies.ts).
 * Reads only; writes nothing.
 *
 * Scoping (CLAUDE.md): every learner-data query is scoped by the child's own id. Child screens
 * pass the signed-in child's id; parent screens use familyTargetHistory, which first checks the
 * child belongs to the signed-in parent's family (getChild). Another family's data reads as
 * "not found", never as an empty history.
 *
 * What is read, per journey on the skill (every episode and focus, open or finished, any rules
 * version the pack still knows): its events, replayed with the engine's own generator (lessons
 * read, decisions), and its sittings (scenes, answers on the objective). A journey that cannot be
 * replayed, or has events after it ended, is reported as NOT OBSERVABLE, never silently dropped
 * and never a pass.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { getConfig } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { lessonFor } from "@/diagnosis/checkup";
import { packByKey } from "@/learning/packs";
import {
  SKILL_GAP,
  SITTING_CLOSED_AT_REQUEST,
  StoreOnlyEvent,
  StoredEvent,
  dayOf,
  engineEventsOf,
  optionsOf,
  rulesOf,
} from "../store";
import { anotherWayReleased } from "../sitting";
import {
  failedStrategies,
  journeyWalk,
  lessonLevel,
  sceneLevel,
  type EpisodeDelivery,
  type FailedStrategy,
  type FailurePoint,
  type SittingFacts,
  type TargetEpisode,
} from "./delivery";
import { servesTeaching } from "./purpose";
import { ANOTHER_WAY, type ContentFacts } from "./strategies";

export type TargetHistory = {
  learnerId: string;
  skillId: string;
  skillCode: string;
  episodes: TargetEpisode[];
  /** Journeys whose deliveries cannot be read (never a pass, never dropped silently). */
  notObservable: string[];
};

/**
 * A slice review recorded by the store (A-B51-3 step 6, not yet written by anything). Read
 * tolerantly so that a journey that has one is still read here; an engine replay never sees it.
 */
const ReviewEvent = z.object({
  type: z.literal("review"),
  outcome: z.enum(["a", "b", "c", "d"]).optional(),
  improving: z.boolean().optional(),
});

type Plan = {
  journeyId?: string;
  end?: string;
  extra?: boolean;
  lesson?: unknown;
  scene?: { why?: string; done?: boolean; steps?: { choiceId: string | null }[] };
};

/** One child's history on one skill. `learnerId` must be the signed-in child's own id. */
export async function targetHistory(
  db: Db,
  learnerId: string,
  skillId: string,
): Promise<TargetHistory> {
  const skill = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: { code: true },
  });
  const journeys = await db.skillJourney.findMany({
    where: { learnerProfileId: learnerId, skillId },
    orderBy: [{ episode: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      learnerProfileId: true,
      skillId: true,
      packKey: true,
      rulesVersion: true,
      poolVersion: true,
      mixUp: true,
      focus: true,
      observed: true,
      stepBackSkill: true,
      startMethod: true,
      startedOn: true,
      events: true,
      eventCount: true,
      episode: true,
    },
  });
  const sessions = await db.practiceSession.findMany({
    where: { learnerProfileId: learnerId, kind: "journey", skillId },
    orderBy: { startedAt: "asc" },
    select: {
      id: true,
      startedAt: true,
      completedAt: true,
      plan: true,
      attempts: {
        select: {
          id: true,
          skillId: true,
          diagnosticItem: { select: { generatorKey: true } },
        },
      },
    },
  });
  const attemptSkillIds = [
    ...new Set(sessions.flatMap((s) => s.attempts.flatMap((a) => (a.skillId ? [a.skillId] : [])))),
  ];
  const codes = new Map(
    (
      await db.diagnosticSkill.findMany({
        where: { id: { in: attemptSkillIds } },
        select: { id: true, code: true },
      })
    ).map((k) => [k.id, k.code]),
  );
  const skillCode = skill?.code ?? "?";
  const notObservable: string[] = [];
  const episodes: TargetEpisode[] = [];

  for (const row of journeys) {
    const label = `${skillCode} (${row.focus}) episode ${row.episode}`;
    const pack = packByKey(row.packKey);
    const rules = pack && rulesOf(pack, row.rulesVersion);
    const raw = Array.isArray(row.events) ? (row.events as unknown[]) : [];
    if (!rules) {
      notObservable.push(`${label}: rules ${row.rulesVersion} are not known: NOT OBSERVABLE`);
      continue;
    }
    // Engine events (with their index in the stored record), and slice reviews apart.
    const engine: { ev: StoredEvent; at: number }[] = [];
    const reviews: { at: number; outcome?: string; improving?: boolean }[] = [];
    let bad = false;
    for (const [at, e] of raw.entries()) {
      const r = ReviewEvent.safeParse(e);
      if (r.success) {
        reviews.push({ at, ...r.data });
        continue;
      }
      if (StoreOnlyEvent.safeParse(e).success) continue; // a D3 "closing" or "closed" event
      const s = StoredEvent.safeParse(e);
      if (!s.success) bad = true;
      else engine.push({ ev: s.data, at });
    }
    if (bad) {
      notObservable.push(`${label}: a stored event does not parse: NOT OBSERVABLE`);
      continue;
    }
    let walk: ReturnType<typeof journeyWalk>;
    try {
      walk = journeyWalk(
        row.mixUp,
        rules,
        optionsOf(row, rules),
        engineEventsOf(engine.map((x) => x.ev)),
        row.stepBackSkill,
      );
    } catch (e) {
      notObservable.push(`${label}: replay failed (${(e as Error).message}): NOT OBSERVABLE`);
      continue;
    }
    if (walk.unreplayed > 0)
      notObservable.push(
        `${label}: ${walk.unreplayed} stored event(s) after the journey ended: NOT OBSERVABLE`,
      );
    const rawAt = (k: number) => (k < 0 ? -1 : engine[k].at);
    // Journey day of each stored event (the latest visit at or before it).
    const dayAt: number[] = [];
    let d = 0;
    for (const e of raw) {
      const s = StoredEvent.safeParse(e);
      if (s.success && s.data.type === "visit") d = s.data.day;
      dayAt.push(d);
    }

    // The journey's sittings and what each shows of the child's taking part.
    const mine = sessions.filter((s) => (s.plan as Plan | null)?.journeyId === row.id);
    const teaching = {
      skill: skillCode,
      stepBackSkill: row.stepBackSkill,
      mixUp: row.mixUp,
    };
    const factsOf = (s: (typeof mine)[number]): SittingFacts => {
      const plan = s.plan as Plan;
      return {
        // Review F4: a sitting D3 closed unfinished (endOpenSittings) was not finished by the
        // child, whatever its completedAt says.
        completed: s.completedAt !== null && plan.end !== SITTING_CLOSED_AT_REQUEST,
        objectiveAnswers: s.attempts.filter(
          (a) =>
            a.skillId &&
            servesTeaching(teaching, {
              skill: codes.get(a.skillId) ?? "?",
              form: a.diagnosticItem?.generatorKey ?? null,
            }),
        ).length,
        sceneChoices: (plan.scene?.steps ?? []).filter((x) => x.choiceId !== null).length,
      };
    };
    const sittingOfAttempt = new Map(mine.flatMap((s) => s.attempts.map((a) => [a.id, s])));
    /** The sitting a stored event belongs to: the first answer after it, before the next visit. */
    const sittingAfter = (from: number) => {
      for (let i = from + 1; i < raw.length; i++) {
        const s = StoredEvent.safeParse(raw[i]);
        if (!s.success) continue;
        if (s.data.type === "visit") return null;
        if (s.data.type === "ask" && s.data.attemptId)
          return sittingOfAttempt.get(s.data.attemptId) ?? null;
      }
      return null;
    };
    /** Where a sitting sits in the record: its first answer, else the end of its day. */
    const orderOfSitting = (s: (typeof mine)[number], day: number) => {
      const ids = new Set(s.attempts.map((a) => a.id));
      const first = raw.findIndex((e) => {
        const p = StoredEvent.safeParse(e);
        return (
          p.success && p.data.type === "ask" && !!p.data.attemptId && ids.has(p.data.attemptId)
        );
      });
      if (first >= 0) return first;
      return dayAt.findLastIndex((x) => x <= day);
    };

    const deliveries: EpisodeDelivery[] = [];
    for (const l of walk.lessons) {
      const at = rawAt(l.order);
      const sitting = sittingAfter(at);
      deliveries.push({
        strategy: l.strategy,
        day: l.day,
        order: at,
        level: lessonLevel(sitting ? factsOf(sitting) : null),
        sessionId: sitting?.id ?? null,
      });
    }
    if (walk.offered)
      deliveries.push({
        strategy: walk.offered.strategy,
        day: walk.offered.day,
        order: raw.length,
        level: "offered",
        sessionId: null,
      });
    for (const s of mine) {
      const plan = s.plan as Plan;
      if (plan.extra || plan.scene?.why !== "another-way") continue;
      const day = dayOf(row.startedOn, s.startedAt);
      deliveries.push({
        strategy: ANOTHER_WAY,
        day,
        order: orderOfSitting(s, day),
        level: sceneLevel({ done: !!plan.scene.done, choices: factsOf(s).sceneChoices }),
        sessionId: s.id,
      });
    }

    const failurePoints: FailurePoint[] = [
      ...walk.decisions
        .filter((x) => x.kind === "parent-suggested")
        .map((x) => ({ kind: "request" as const, day: x.day, order: rawAt(x.order) })),
      // The engine's own checkpoint review: (c) is "not improving on sufficient evidence, nothing
      // appropriate left" (its request is the decision above). Set aside: the checks alone asked
      // after it did not lead to a request, so it is not a failure (review N1, N2).
      ...walk.reviews
        .filter((r) => r.outcome === "c" && !r.setAside)
        .map((r) => ({ kind: "not-improving-review" as const, day: r.day, order: rawAt(r.order) })),
      // A review recorded "not improving" on sufficient evidence (never outcome b).
      ...reviews
        .filter((r) => r.improving === false && r.outcome !== "b")
        .map((r) => ({ kind: "not-improving-review" as const, day: dayAt[r.at], order: r.at })),
    ];
    const confirmed = walk.decisions
      .filter((x) => x.kind === "independent-confirmed")
      .map((x) => ({ day: x.day, order: rawAt(x.order) }));
    episodes.push({
      journeyId: row.id,
      skill: skillCode,
      focus: row.focus,
      episode: row.episode,
      deliveries: deliveries.sort((a, b) => a.order - b.order),
      failurePoints,
      confirmed,
      learningDays: walk.learningDays,
    });
  }
  return { learnerId, skillId, skillCode, episodes, notObservable };
}

/** The same history for a parent screen: only for a child of the signed-in parent's family.
 * Another family's child throws ChildNotFoundError (getChild). */
export async function familyTargetHistory(
  db: Db,
  parentId: string,
  childId: string,
  skillId: string,
): Promise<TargetHistory> {
  const child = await getChild(db, parentId, childId);
  return targetHistory(db, child.id, skillId);
}

/** The strategies that failed for this child on this skill, still in force (G6). */
export async function failedOnSkill(
  db: Db,
  learnerId: string,
  skillId: string,
): Promise<{ failed: FailedStrategy[]; history: TargetHistory }> {
  const history = await targetHistory(db, learnerId, skillId);
  return { failed: failedStrategies(learnerId, history.episodes), history };
}

/**
 * What approved content this child may be taught for a target (G1a availability), with the
 * same filters the sittings use: lessonFor's approval filter for explanations 1 and 2, and the
 * scene module's release rule for "another way". With drafts off only approved content counts.
 */
export async function contentFor(
  db: Db,
  learnerId: string,
  skillId: string,
  focus: string,
): Promise<ContentFacts | null> {
  const learner = await db.learnerProfile.findUnique({
    where: { id: learnerId },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  const skill = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: { code: true },
  });
  if (!learner || !skill) return null;
  const allow = getConfig().allowDraftContent;
  return {
    lesson1: (await lessonFor(db, learner, skillId, allow, 1))?.explanation === 1,
    lesson2: (await lessonFor(db, learner, skillId, allow, 2))?.explanation === 2,
    anotherScene: anotherWayReleased(skill.code, focus === SKILL_GAP ? null : focus),
  };
}
