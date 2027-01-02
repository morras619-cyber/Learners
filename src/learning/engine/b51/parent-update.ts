/**
 * A-B51-3 (G5; spec 0.5 and 0.9.5; OQ327, OQ328, FD-0078): the parent update of a "v4.3-b51"
 * journey. A PURE projection of facts the system already holds (the journey's record, the
 * slice's delivery reader, RULES.change): no evidence of its own, no database, no clock.
 *
 * Its five parts:
 *   1. what the child is learning;
 *   2. where it is hard: the journey's own finding (the confirmed mix-up, or "the exact cause is
 *      not known yet" for a skill gap; journeyFocusWords), never a hypothesis;
 *   3. what Wraggies did: ONLY strategies delivered at the participation level (an answer on the
 *      objective after a lesson, or a choice in a scene); what comes next is labelled planned;
 *   4. whether the work alone changed since teaching began: RULES.change through
 *      changeForParent (the check-up answers that started the journey, then the journey's
 *      answers without help), or "too early to tell";
 *   5. a request for help only on outcome (c), a parent_suggested decision: what was tried and
 *      one specific, manageable step. Never "Try together", never "teach the lesson".
 *
 * `noActionLine` is always false in slice 1: no review outcome there justifies telling a parent
 * there is nothing to do (OQ327). An early heads-up stays separate awareness (headsUpWords).
 */
import type { EngineRequest } from "../types";
import { changeForParent } from "./review";
import { kindOf, type Strategy } from "./strategies";
import {
  parentUpdateWords,
  type ChangeWord,
  type DeliveredKind,
  type Intended,
  type UpdateLanguage,
} from "./parent-update-words";
import type { B51Review } from "../policy";

export type ParentUpdateFacts = {
  name: string;
  skillName: string;
  /** Part 2: the journey's finding, as the box's heading words it (journeyFocusWords). */
  finding: string;
  /** Delivered strategies of this journey, each at its level (the slice's reader). */
  deliveries: readonly { strategy: Strategy; level: "offered" | "exposure" | "participation" }[];
  /** The engine's checkpoint reviews in this journey, in order. */
  reviews: readonly Pick<B51Review, "outcome" | "chosen">[];
  /** The engine's next request (its position now), or null when the journey has ended. */
  next: EngineRequest | null;
  phase: string;
  finished: boolean;
  /** The request for qualified help (outcome c) is recorded on this journey. */
  requested: boolean;
  /** The child was shown to do it alone earlier in this journey (independent_confirmed). */
  confirmedBefore: boolean;
  /** Question 341, the test-only joined line: how often the mix-up showed again (came-back.ts). */
  cameBack?: number;
  /** "v4.3-b51-kind" only: the request is about one or more kinds of question (question 452). */
  kinds?: "one" | "more" | null;
  /** D3: closed because another journey on the skill asked for help. */
  closedAtRequest: boolean;
  /** The check-up answers that started the journey (before teaching). */
  before: { answers: number; right: number } | null;
  /** The journey's answers, each with its purpose and whether it was helped (the engine's
   * trace). Only checks taken alone count as "without help" (aloneAnswersOf). */
  answers: readonly { day: number; correct: boolean; helped: boolean; purpose?: string }[];
};

export type ParentUpdate = {
  heading: string;
  learning: string;
  hard: { title: string; text: string };
  did: { title: string; items: string[] };
  next: { title: string; planned: true; intended: Intended; text: string };
  change: { title: string; word: ChangeWord; text: string };
  /** Only when the mix-up came back after "can do it alone" (question 341). */
  back?: { title: string; text: string };
  request: { title: string; tried: string; ask: string; noRush: string } | null;
  /** OQ327: never true in slice 1 (no review outcome justifies it). */
  noActionLine: false;
};

/** Part 3: the delivered kinds, in the order first delivered, each once. */
export function deliveredKinds(deliveries: ParentUpdateFacts["deliveries"]): DeliveredKind[] {
  const out: DeliveredKind[] = [];
  for (const d of deliveries) {
    if (d.level !== "participation") continue;
    const k = kindOf(d.strategy);
    if (k && !out.includes(k)) out.push(k);
  }
  return out;
}

/** What Wraggies plans next, from the engine's own position (never a promise of more). */
export function intendedOf(f: ParentUpdateFacts): Intended {
  if (f.closedAtRequest || f.requested) return "paused-for-request";
  if (f.finished || !f.next) return "none";
  if (f.next.type === "visit" && f.next.reason === "earlier-first") return "earlier-idea";
  const last = f.reviews.at(-1);
  if (f.next.type === "session" && f.next.kind === "lesson")
    return f.next.method === "B" ? "lesson-B" : "lesson-A";
  // The last review chose a lesson that has not been given yet. Once read it is no longer a plan.
  const chosen = last?.chosen ? (`lesson-${last.chosen}` as const) : null;
  const given = (k: DeliveredKind) =>
    f.deliveries.some((d) => d.level !== "offered" && kindOf(d.strategy) === k);
  if (chosen && !given(chosen === "lesson-B" ? "explanation-B" : "explanation-A")) return chosen;
  if (last?.outcome === "b") return "more-evidence";
  if (f.next.type === "visit" && f.next.reason === "later-check") return "memory-check";
  if (f.next.type === "ask" && f.next.purpose === "later-check") return "memory-check";
  switch (f.phase) {
    case "starting":
    case "explaining":
      return "lesson-A";
    case "practising":
      return "practice-with-help";
    case "checking":
      return "questions-alone";
    case "waiting_for_later_check":
      return "memory-check";
    case "revising":
      return "going-over-it";
    default:
      return "more-evidence";
  }
}

/**
 * The journey's answers that were the child's own work (independence.ts): checks and later
 * checks taken with no help. An answer after the explanation is "after teaching" and guided
 * practice is a supported activity, so neither counts, however it went.
 */
export const ALONE_PURPOSES: readonly string[] = ["check", "later-check"];
export const aloneAnswersOf = (answers: ParentUpdateFacts["answers"]) =>
  answers.filter((a) => !a.helped && !!a.purpose && ALONE_PURPOSES.includes(a.purpose));

/** Part 4: RULES.change on the answers before teaching and the journey's checks alone. */
export function changeWordOf(f: ParentUpdateFacts): ChangeWord {
  if (!f.before) return "too-early-to-tell";
  const alone = aloneAnswersOf(f.answers);
  const after = {
    answers: alone.length,
    right: alone.filter((a) => a.correct).length,
    days: new Set(alone.map((a) => a.day)).size,
  };
  const c = changeForParent(f.before, after);
  return c === "too-early-to-tell" ? c : c.word;
}

export function parentUpdateOf(
  f: ParentUpdateFacts,
  language: UpdateLanguage = "en",
): ParentUpdate {
  const w = parentUpdateWords(language);
  const kinds = deliveredKinds(f.deliveries);
  const did = kinds.map((k) => w.did[k](f.name));
  const intended = intendedOf(f);
  const word = changeWordOf(f);
  return {
    heading: w.heading,
    learning: w.learning(f.name, f.skillName.toLowerCase()),
    hard: { title: w.hardTitle, text: f.finding },
    did: { title: w.didTitle, items: did.length ? did : [w.didNothingYet(f.name)] },
    next: { title: w.nextTitle, planned: true, intended, text: w.next[intended](f.name) },
    change: { title: w.changeTitle, word, text: w.change[word](f.name) },
    ...(f.cameBack && { back: { title: w.backTitle, text: w.back(f.name, f.cameBack) } }),
    request:
      f.requested && !f.closedAtRequest
        ? {
            title: w.requestTitle,
            tried: w.requestTried(f.name, did, f.confirmedBefore, f.kinds),
            ask: w.requestAsk(f.name, f.skillName.toLowerCase()),
            noRush: w.requestNoRush(f.name),
          }
        : null,
    noActionLine: false,
  };
}
