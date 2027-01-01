/**
 * What the teaching sittings themselves showed about a skill, for every page that says how a child
 * is doing and for the study plan (question 580, FD-0110). Read-only, and only this child's records.
 */
import { visibleStatuses } from "@/curriculum/status";
import type { Db } from "@/db/client";
import { finishedWord } from "@/learning/engine/sitting";
import { dateOfDay, historyOf, QUESTIONS_CHANGED } from "@/learning/engine/store";
import type { FractionsSkillBrain } from "@/learning/fractions-brain";
import { getConfig } from "@/lib/config";

export type TaughtSkill = {
  skill: { id: string; code: string; name: string; childName: string; childNameAf: string };
  topicId: string;
  state: "alone" | "learning";
  needsTeaching: boolean;
  /**
   * Shown without help, and waiting for the later check: nothing left to teach now, and not yet
   * "alone" (#167). One reading of the journeys' own position, never a new rule.
   */
  waiting: boolean;
  /** The mix-ups its teaching was about. */
  mixUps: string[];
  draft: boolean;
};

/**
 * True when the teaching sittings, which the Brain does not see, showed this skill alone and that
 * still stands. Not while the Brain likely sees a mix-up that no teaching was about: that one was
 * never settled, so the Brain's own flag stays.
 */
export function aloneByTeaching(
  s: Pick<FractionsSkillBrain, "skillId" | "evidence">,
  taught: readonly TaughtSkill[],
): boolean {
  const t = taught.find((x) => x.skill.id === s.skillId);
  return t?.state === "alone" && mixUpsTaught(s, t);
}

/** The same for a skill shown without help that now waits for its later check (#167). */
export function waitingByTeaching(
  s: Pick<FractionsSkillBrain, "skillId" | "evidence">,
  taught: readonly TaughtSkill[],
): boolean {
  const t = taught.find((x) => x.skill.id === s.skillId);
  return !!t?.waiting && mixUpsTaught(s, t);
}

const mixUpsTaught = (s: Pick<FractionsSkillBrain, "evidence">, t: TaughtSkill) =>
  s.evidence.mixUps.every((m) => m.status !== "likely" || t.mixUps.includes(m.code));

/**
 * The skills in these topics that Wraggies has taught this child step by step, each with what its
 * journeys themselves say (nothing is worked out again): "alone" only when every one ended with the
 * child still knowing it at the later check, and no check-up answer on it was wrong since (OQ447).
 * A grown-up is asked for until newer teaching began, or ended with a result of its own. Lessons
 * whose questions were changed afterwards still happened: that skill is being learned.
 */
export async function taughtSkills(
  db: Db,
  childId: string,
  topicIds: string[],
  allowDraftContent: boolean,
): Promise<TaughtSkill[]> {
  if (!getConfig().teachingEngine) return [];
  const rows = await db.skillJourney.findMany({
    where: {
      learnerProfileId: childId,
      skill: { topicId: { in: topicIds }, status: { in: visibleStatuses(allowDraftContent) } },
    },
    orderBy: [{ skill: { sortOrder: "asc" } }, { episode: "desc" }],
    include: {
      skill: {
        select: {
          id: true,
          code: true,
          name: true,
          childName: true,
          childNameAf: true,
          topicId: true,
          status: true,
        },
      },
    },
  });
  const missed = await db.attempt.findMany({
    where: {
      learnerProfileId: childId,
      skillId: { in: [...new Set(rows.map((r) => r.skillId))] },
      isCorrect: false,
      practiceSession: { kind: { not: "journey" } },
    },
    select: { skillId: true, answeredAt: true },
  });
  const out: TaughtSkill[] = [];
  for (const id of new Set(rows.map((r) => r.skillId))) {
    const all = rows.filter((r) => r.skillId === id);
    // The newest journey of each kind (its focus); the rows are newest first. One closed because its
    // questions changed ended with nothing said.
    const ends = all
      .filter((r, i) => all.findIndex((x) => x.focus === r.focus) === i)
      .map((r) => {
        const at = r.closedReason === QUESTIONS_CHANGED ? null : historyOf(r);
        const outcome = at?.outcome;
        const word = !outcome ? null : !r.open || outcome.referred ? finishedWord(outcome) : null;
        // Waiting for the later check: shown without help on the day of its last answer.
        const shown =
          r.open && !outcome && at?.trace.phase === "waiting-for-later-check"
            ? at.trace.answers.at(-1)?.day
            : undefined;
        return {
          open: !!r.open,
          started: +r.startedOn,
          ended: +(r.finishedAt ?? 0),
          word,
          shownOn:
            shown === undefined
              ? null
              : Date.parse(`${dateOfDay(r.startedOn, shown)}T00:00:00+02:00`),
        };
      });
    const last = Math.max(...ends.map((e) => e.ended));
    const askedAt = ends.flatMap((e) =>
      e.word === "grown-up" ? [e.open ? Infinity : e.ended] : [],
    );
    const asked = askedAt.length > 0 ? Math.max(...askedAt) : null;
    // Newer teaching than the request, begun or ended with a result of its own.
    const since = ends.some((e) =>
      e.open ? e.started > asked! : e.word && e.word !== "grown-up" && e.ended > asked!,
    );
    const { topicId, status, ...skill } = all[0].skill;
    const alone =
      ends.every((e) => e.word === "alone") &&
      !missed.some((m) => m.skillId === id && +m.answeredAt > last);
    // Since the last of them was shown or ended; the same day counts as since (the careful way).
    const settled = Math.max(...ends.map((e) => e.shownOn ?? e.ended));
    const waiting =
      ends.some((e) => e.shownOn !== null) &&
      ends.every((e) => e.shownOn !== null || e.word === "alone") &&
      !missed.some((m) => m.skillId === id && +m.answeredAt >= settled);
    out.push({
      skill,
      topicId,
      state: alone ? "alone" : "learning",
      needsTeaching: asked !== null && !since,
      waiting,
      mixUps: all.flatMap((r) => (r.mixUp ? [r.mixUp] : [])),
      draft: status !== "approved",
    });
  }
  return out;
}
