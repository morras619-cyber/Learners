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
 * The order is the loop: carry on what is under way; a memory check that is due; teach a
 * difficulty the evidence supports; the next planned step; a short first check-up for a child we
 * have not seen ("discover", never a long test); practice (never counted as evidence) of a skill
 * taught today and due again later; more evidence when we are not sure yet; otherwise "done for
 * today".
 */
import type { Db } from "@/db/client";
import type { Learner } from "@/diagnosis/checkup";
import { topicDiagnosis } from "@/diagnosis/report";
import { journeyCards } from "@/learning/engine/sitting";
import { checkupTopicsToLookAt } from "@/learning/welcome";

export type TutorStep =
  /** Grade 6 fractions is the only topic the tutor leads so far: no button for this child. */
  | { kind: "none" }
  /** Carry on with today's unfinished check-up. */
  | { kind: "checkup"; topicId: string; resume: true; why: "carry_on" }
  /** A short first check-up: we do not know this child yet. */
  | { kind: "checkup"; topicId: string; resume: false; why: "discover" | "more_evidence" }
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
  /** Nothing is due today. */
  | { kind: "rest"; topicId: string; on: string | null };

export async function tutorNextStep(
  db: Db,
  learner: Learner,
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<TutorStep> {
  const now = opts.now ?? new Date();
  // Where to look first: a subject the child says feels hard (src/learning/welcome.ts). What the
  // child says only orders the topics; the answers decide everything below.
  const says = await db.learnerProfile.findUnique({
    where: { id: learner.id },
    select: { saysHard: true },
  });
  const [first] = await checkupTopicsToLookAt(
    db,
    learner,
    opts.allowDraftContent,
    says?.saysHard ?? [],
  );
  if (!first) return { kind: "none" };
  const topicId = first.topicId;
  const d = await topicDiagnosis(db, learner, topicId, {
    allowDraftContent: opts.allowDraftContent,
    now,
  });
  if (!d) return { kind: "none" };
  if (d.checkups.unfinished) return { kind: "checkup", topicId, resume: true, why: "carry_on" };

  const cards = await journeyCards(db, learner, topicId, now);
  const card = (state: string) => cards.find((c) => c.state === state);
  const resume = card("resume");
  if (resume) return { kind: "journey", topicId, skillId: resume.skillId, why: "carry_on" };
  const ready = card("ready");
  if (ready) {
    return {
      kind: "journey",
      topicId,
      skillId: ready.skillId,
      why: ready.memoryCheck ? "memory_check" : "next_sitting",
    };
  }
  const start = card("start");
  if (start) return { kind: "journey", topicId, skillId: start.skillId, why: "teach" };

  // The planned steps of skills no journey teaches, in the plan's own order.
  const inJourney = new Set(cards.map((c) => c.skillId));
  for (const p of d.plans) {
    if (inJourney.has(p.skillId)) continue;
    const next = p.steps.find((s) => s.status === "next");
    if (next) {
      return {
        kind: "step",
        topicId,
        skillId: p.skillId,
        step: next.kind,
        explanation: p.explanation,
        why: p.why,
      };
    }
  }

  const checkupOpen = !d.checkups.doneToday;
  if (d.checkups.finished === 0 && checkupOpen) {
    return { kind: "checkup", topicId, resume: false, why: "discover" };
  }
  // A skill taught today and due again later: practise it now with right-or-wrong and help after
  // a wrong answer (never counted as evidence). Practise comes before finding out more.
  const waiting = cards
    .filter((c) => c.state === "wait")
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
  // "We don't know yet": gather more evidence before claiming anything.
  if (checkupOpen && d.sure.word === "not_sure_yet") {
    return { kind: "checkup", topicId, resume: false, why: "more_evidence" };
  }
  return { kind: "rest", topicId, on: null };
}
