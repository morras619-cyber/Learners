/**
 * How a finished activity went, for the TONE of its last screen only: "Good try!" and no
 * celebration when fewer than half of the answers were right. Read from answers already marked; it
 * records nothing, and no evidence, mastery or teaching rule reads it. One rule for the website and
 * the phone, and the same half as the engine's own `howItWent` (engine/sitting.ts).
 */
import type { Db } from "@/db/client";
import { sittingView, type SittingView } from "@/learning/engine/sitting";

export const underHalf = (right: number, answered: number) => answered > 0 && right * 2 < answered;

/** The same for one session of this child, counted from its marked answers. */
export async function sessionUnderHalf(db: Db, learnerProfileId: string, sessionId: string) {
  const mine = { practiceSessionId: sessionId, learnerProfileId };
  const [answered, right] = await Promise.all([
    db.attempt.count({ where: mine }),
    db.attempt.count({ where: { ...mine, isCorrect: true } }),
  ]);
  return underHalf(right, answered);
}

/** A teaching sitting; the engine says nothing about extra practice, so its end is filled in here. */
export async function sittingWithEnd(db: Db, learnerId: string, sessionId: string) {
  const view = await sittingView(db, learnerId, sessionId);
  if (!view?.extra || !view.end || view.end.howItWent) return view;
  if (!(await sessionUnderHalf(db, learnerId, sessionId))) return view;
  return { ...view, end: { ...view.end, howItWent: "not-yet" as const } };
}

/**
 * A day that did not go well yet: "Good try!", no confetti (review B6). A journey that ended in any
 * other way than "on your own" (a grown-up is asked, or it waits) is such a day too.
 */
export const sittingNotYet = (end: SittingView["end"]) =>
  !!end &&
  (end.finished
    ? end.finished !== "alone"
    : end.howItWent === "another-way" || end.howItWent === "not-yet");
