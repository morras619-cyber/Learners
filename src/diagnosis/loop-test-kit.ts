/**
 * For tests only: a made-up child going through check-ups and the learning loop with a
 * controlled clock, through the real code. Used by the acceptance tests (Stage 24f) and the
 * browser tests' history seeding. Nothing here runs in the app.
 */
import type { Db } from "@/db/client";
import { seededRng } from "@/practice/numbers";
import {
  completeLesson,
  scriptedDxAnswer,
  startCheckup,
  startSkillSession,
  submitDx,
  type Learner,
} from "./checkup";
import { topicDiagnosis } from "./report";

export type KitItem = {
  itemId: string;
  skillId: string;
  skillCode: string;
  category: string;
  followUp?: boolean;
  laterRecheck?: boolean;
  q: { wrong: Record<string, string> };
};
export type How = "right" | "wrong" | "notSure" | { misconception: string };
export type Answer = (it: KitItem, i: number) => How;

const DAY = 24 * 3600_000;
/** Day 0 is a Monday afternoon in South Africa; `minutes` after 15:00. */
export const T0 = new Date("2026-11-02T13:00:00Z").getTime();
export const day = (n: number, minutes = 0) => new Date(T0 + n * DAY + minutes * 60_000);

export function loopKit(db: Db, opts: { allowDraftContent: boolean }) {
  const at = (d: Date) => ({ ...opts, now: d, rng: seededRng(d.getTime() % 997) });

  async function items(sessionId: string): Promise<KitItem[]> {
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    return (s.plan as { items: KitItem[] }).items;
  }

  /** Answer the rest of a session; `hint` says the hint was opened (guided only counts it). */
  async function play(childId: string, sessionId: string, how: Answer, when: Date, hint = false) {
    let i = await db.attempt.count({ where: { practiceSessionId: sessionId } });
    for (;;) {
      const list = await items(sessionId);
      if (i >= list.length) return;
      const h = how(list[i], i);
      const answer =
        h === "notSure"
          ? ""
          : await scriptedDxAnswer(db, sessionId, i, h === "wrong" ? "wrong" : h);
      const r = await submitDx(
        db,
        childId,
        { sessionId, index: i, answer, notSure: h === "notSure", hintShown: hint },
        { ...opts, now: new Date(when.getTime() + i * 30_000), rng: seededRng(i + 1) },
      );
      if (!r.ok) throw new Error(`answer ${i}: ${r.reason}`);
      i++;
    }
  }

  async function checkup(learner: Learner, topicId: string, when: Date, how: Answer) {
    const r = await startCheckup(db, learner, topicId, at(when));
    if (!r.ok) throw new Error(r.reason);
    await play(learner.id, r.sessionId, how, when);
    return r.sessionId;
  }

  /**
   * Do every step the plan offers for its first skill on day n (practice answered `practice`),
   * then "show what you learnt" on day n+1 with `right` of 5 right.
   */
  async function round(
    learner: Learner,
    topicId: string,
    n: number,
    right: number,
    practice: "right" | "wrong" = "wrong",
  ) {
    const plan = (await topicDiagnosis(db, learner, topicId, at(day(n))))!.plans[0];
    if (!plan) throw new Error("no plan");
    let minute = 0;
    for (const step of plan.steps) {
      const when = day(n, (minute += 10));
      if (step.kind === "lesson") {
        await completeLesson(db, learner, plan.skillId, {
          ...at(when),
          explanation: plan.explanation,
        });
      } else if (step.kind !== "retest") {
        const r = await startSkillSession(db, learner, plan.skillId, step.kind, at(when));
        if (!r.ok) throw new Error(r.reason);
        await play(learner.id, r.sessionId, () => practice, when);
      }
    }
    const re = await startSkillSession(db, learner, plan.skillId, "retest", at(day(n + 1)));
    if (!re.ok) throw new Error(re.reason);
    await play(learner.id, re.sessionId, (_, i) => (i < right ? "right" : "wrong"), day(n + 1));
    return { plan, retestId: re.sessionId };
  }

  return { at, items, play, checkup, round };
}
