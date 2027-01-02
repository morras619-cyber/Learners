/**
 * The last screen of a check-up or a planned step ("practise with hints", "on my own", "show what
 * you learnt"), for the website and the phone alike: its heading, its lines, and whether to
 * celebrate. Words only: nothing is marked, recorded or decided here.
 */
import type { Db } from "@/db/client";
import { messagesFor } from "@/i18n";
import { journeyMessagesFor } from "@/i18n/journey";
import { heldLessonMessagesFor } from "@/i18n/held-lesson";
import { kindEndMessagesFor } from "@/i18n/kind-end";
import { sessionUnderHalf } from "@/learning/went";
import { canPractiseNow } from "@/practice/after-checkup";
import type { dxView } from "./checkup";
import { childSteps, type StepNow } from "./child-steps";
import { otherWayHeld } from "./held-steps";
import { topicDiagnosis } from "./report";

type View = NonNullable<Awaited<ReturnType<typeof dxView>>>;
export type StepEnd = { title: string; lines: string[]; celebrate: boolean };
/**
 * Where the last screen leads: a step that opens now, practice in the topic of a check-up, the list
 * of steps, or back to the topic.
 */
export type AfterEnd =
  { kind: "start"; now: StepNow } | { kind: "practise" } | { kind: "list" } | { kind: "topic" };

export async function stepEnd(
  db: Db,
  learner: Parameters<typeof topicDiagnosis>[1] & { language: string },
  view: View,
  opts: { allowDraftContent: boolean },
  /** What afterEnd found: without a step that opens now, none is promised. */
  after?: AfterEnd,
): Promise<StepEnd> {
  const m = messagesFor(learner.language);
  const dx = m.dx.ui;
  const j = journeyMessagesFor(learner.language);
  // A check-up never says how it went: the same calm words for every child.
  if (view.kind === "checkup") {
    const w = kindEndMessagesFor(learner.language);
    return {
      title: w.checkupDone,
      lines: [
        w.checkupThanks,
        ...(after?.kind === "start"
          ? [dx.checkupThanks]
          : after?.kind === "topic"
            ? [w.another]
            : []),
      ],
      celebrate: false,
    };
  }
  const helped = view.rightWithHelp > 0 ? [m.help.rightWithHelp(view.rightWithHelp)] : [];
  // After "show what you learnt": what happens next for this skill (Stage 24d). Kind words only.
  if (view.kind === "retest" && view.skillId) {
    const d = await topicDiagnosis(db, learner, view.topic.id, opts);
    const skill = d?.skills.find((s) => s.id === view.skillId);
    const loop = skill?.loop;
    if (loop) {
      const learnt = loop.phase === "learnt";
      const line = learnt
        ? dx.retestLearnt
        : loop.phase === "paused"
          ? dx.retestBreak
          : loop.phase === "go_back"
            ? dx.retestGoBack
            : loop.why === "once_more"
              ? dx.retestNearly
              : otherWayHeld(skill.code)
                ? heldLessonMessagesFor(learner.language).end
                : dx.retestAnotherWay;
      return {
        title: learnt ? m.kids.greatWork : dx.retestTitleNotYet,
        lines: [line, ...helped],
        celebrate: learnt,
      };
    }
  }
  const notYet = await sessionUnderHalf(db, learner.id, view.sessionId);
  return {
    title: notYet ? j.goodTry : m.kids.greatWork,
    lines: [notYet ? j.notYetDone : j.sittingDone, ...helped],
    celebrate: !notYet,
  };
}

/** Read from the same list as the topic page, so "My next steps" is never said without a step. */
export async function afterEnd(
  db: Db,
  learner: Parameters<typeof canPractiseNow>[1],
  view: Pick<View, "kind" | "topic">,
  opts: { allowDraftContent: boolean },
): Promise<AfterEnd> {
  const s = await childSteps(db, learner, view.topic.id, opts);
  if (view.kind === "checkup") {
    if (s?.now) return { kind: "start", now: s.now };
    // Nothing to teach yet: practise the same topic, where "Show me how" teaches.
    const practise = await canPractiseNow(db, learner, view.topic.id, opts);
    return { kind: practise ? "practise" : "topic" };
  }
  return s && s.plans.length + s.cards.length > 0 ? { kind: "list" } : { kind: "topic" };
}
