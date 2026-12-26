/**
 * MIF2 revision r2 (founder, 20 December 2026): the DIFFICULTY READER for one manifestation.
 * Inactive: nothing in the app calls it, and nothing it says is shown to a child or a parent.
 * Freeze r1 (../hypotheses.ts) is kept unchanged beside it, with its held-out results.
 *
 * It answers one question for one child and one manifestation in the r2 taxonomy: do this
 * child's own answers point to it, rather than to the other explanations a teacher would weigh?
 * Every rule below is general (docs/standards/wraggies-pedagogical-framework.md section 10.13,
 * policy r2, for teacher review); none was written for a test case.
 *
 * What counts
 *  - Each question (questionKey) counts once, at the child's FIRST sight of it. It is marked as
 *    seen before anything else is decided, so a helped first try followed by an unhelped retry
 *    leaves the retry uncounted (r1 defect R11).
 *  - Only independent answers count (src/learning/independence.ts). MIF1.2: a WRONG answer whose
 *    only support is "straight after teaching" still counts towards the difficulty; a right one
 *    never counts against it and never resolves it.
 *  - Quarantined questions, questions not eligible in this mode, and questions above the child's
 *    grade are never read (validation standard; held-out set 2 investigation).
 *  - Only a named error code fits, and only for the manifestation that owns it in the taxonomy.
 *    "other-wrong" is never evidence for a difficulty (it is too unspecific to point anywhere).
 *  - An answer the manifestation shares with a PREREQUISITE (the prerequisite predicts the same
 *    wrong answer) counts for this manifestation only once the prerequisite is shown to be in
 *    place. Until then it is kept, counted as "shared", and the origin question decides what to
 *    ask next (./origin.ts). Prerequisites are never rivals.
 *  - Taps weigh 2/3 of a constructed answer (RULES.misconception's own ratio).
 *
 * Stages: no conclusion, possible, likely, persistent, resolved, not supported.
 *  - possible: two fitting answers on different questions (possibly one sitting).
 *  - likely: the working rule (fitting weight >= 2, on 2 different probes), every rival
 *    separated, not outweighed by right answers on sensitive questions, not contradicted, on 2
 *    different days. persistent: likely on 3 different days.
 *  - contradicted: wrong answers on the manifestation's own questions where it predicts a right
 *    answer weigh at least half the fitting answers: capped at possible, nothing deleted.
 *  - resolved: the pattern had REACHED likely (judged on the evidence up to its last fitting
 *    answer: r1 defect R3), and since then 3 right answers on targeted questions, one
 *    constructed, on 2 different probes and 2 different days, with no wrong answer at all on its
 *    own questions since (r1 defects R3, R15).
 *  - not supported: never likely, and right answers on targeted questions since the last fitting
 *    answer (or at all, if nothing fitted) meet the set-aside bar: 2 answers on 2 different
 *    probes, 2 different days, one constructed, weighing more than what fitted (r1 defect R7: the
 *    route with nothing fitting no longer has a lower bar).
 * `confirmed` is always false: a hypothesis is never a proven cause. It names mathematical and
 * language explanations only, never a medical or psychological condition, effort or ability.
 */
import { independence, type AnswerFacts } from "@/learning/independence";
import { RULES, saDay } from "@/diagnosis/evidence";
import { mostInformative, type Hypothesis, type Outcomes } from "./select";
import { eligible, fittingCodes, type Mode, type ProbeR2 } from "./taxonomy";

export const POLICY_R2 = {
  possibleAnswers: 2,
  likelyDays: 2,
  persistentDays: 3,
  /** Right answers needed to resolve (count), one constructed, on this many probes and days. */
  resolveAnswers: RULES.misconception.grownOutAfterRight,
  resolveProbes: 2,
  resolveDays: 2,
  /** Right answers to set a never-likely hypothesis aside. */
  setAsideAnswers: 2,
  setAsideProbes: 2,
  setAsideDays: 2,
} as const;

export const TAP_WEIGHT = RULES.misconception.times / RULES.misconception.timesIfOnlyTapped;

/** Explanations always considered (framework 10.2). The language of the question is LANG-001. */
export const GENERIC = {
  slip: "isolated-error",
  guess: "guessing-on-choices",
  language: "LANG-001",
} as const;

export type Observation = {
  at: Date;
  probeId: string;
  questionKey: string;
  response: string;
  facts: AnswerFacts;
};

export type Stage =
  "no conclusion" | "possible" | "likely" | "persistent" | "resolved" | "not supported";

export type TeachingResponse =
  | { action: "probe"; probe: string }
  | { action: "teach-general"; provisional: true }
  | { action: "teach-targeted"; provisional: boolean }
  | { action: "check-earlier-first"; prerequisite: string }
  | { action: "check-later" }
  | { action: "none" };

export type ReadContextR2 = {
  grade?: number;
  mode?: Mode;
  stillDevelopingUntilGrade?: number | null;
  /** Declared rivals (the taxonomy's), before the generic explanations are added. */
  rivals?: readonly string[];
  /** Prerequisites of this manifestation, and which of them the child has shown are in place. */
  prerequisites?: readonly string[];
  prerequisitesInPlace?: readonly string[];
  /** code -> the manifestation or rival that owns it (taxonomy errorPatterns). */
  owners?: ReadonlyMap<string, string>;
};

export type ReadingR2 = {
  manifestationId: string;
  stage: Stage;
  /** The pattern reached likely at some point (needed before "resolved"). */
  wasLikely: boolean;
  stillDeveloping: boolean;
  conflicting: boolean;
  contradicted: boolean;
  confirmed: false;
  counted: {
    relevant: number;
    support: { times: number; weight: number; days: number; kinds: number; constructed: number };
    against: { times: number; weight: number; sinceLastSupport: number; daysSince: number };
    contradicting: { times: number; weight: number };
    /** Answers this manifestation shares with a prerequisite not yet shown to be in place. */
    shared: { times: number; with: string[] };
    /** Wrong answers on its own questions since the last answer showing its code. */
    ownWrongSinceLastSupport: number;
    notCounted: {
      seenBefore: number;
      assisted: number;
      notEligible: number;
      aboveGrade: number;
      notDiscriminating: number;
    };
  };
  notRuledOut: string[];
  separated: string[];
  nextProbe: string | null;
  teaching: TeachingResponse;
  why: string[];
};

/** `afterTeaching`: admitted only as a wrong answer straight after teaching (kept only if it fits). */
type Used = { o: Observation; p: ProbeR2; afterTeaching?: boolean };

const weightOf = (p: ProbeR2) => (p.form === "tap" ? TAP_WEIGHT : 1);
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const days = (xs: readonly Used[]) => new Set(xs.map((u) => saDay(u.o.at))).size;
const probesIn = (xs: readonly Used[]) => new Set(xs.map((u) => u.p.id)).size;

/** What an explanation predicts on a probe, generic explanations included. */
export function predictionOf(p: ProbeR2, who: string): string | string[] | undefined {
  if (p.predicts[who] !== undefined) return p.predicts[who];
  if (who === GENERIC.guess) return p.form === "tap" ? "any" : "other-wrong";
  if (who === GENERIC.language) return p.languageLoad === "low" ? "correct" : "any";
  return undefined;
}

/** Does this answer fit this prediction (as an outcome, not as evidence)? */
export function fits(pred: string | string[] | undefined, response: string): boolean {
  if (pred === undefined) return false;
  if (pred === "any") return true;
  return Array.isArray(pred) ? pred.includes(response) : pred === response;
}

export function outcomesOf(pred: string | string[] | undefined): Outcomes {
  if (pred === undefined || pred === "any") return "any";
  return Array.isArray(pred) ? pred : [pred];
}

/** The answers the reader may count, in time order, with the reasons others were left out. */
export function usableAnswers(
  probes: readonly ProbeR2[],
  observations: readonly Observation[],
  context: { grade?: number; mode?: Mode },
  relevant: (p: ProbeR2) => boolean,
) {
  const byId = new Map(probes.map((p) => [p.id, p]));
  const notCounted = { seenBefore: 0, assisted: 0, notEligible: 0, aboveGrade: 0 };
  const seen = new Set<string>();
  const used: Used[] = [];
  for (const o of [...observations].sort((a, b) => a.at.getTime() - b.at.getTime())) {
    const p = byId.get(o.probeId);
    // Seen before anything else: the first sight is the only one that can count (R11).
    const first = !seen.has(o.questionKey);
    seen.add(o.questionKey);
    if (!p || !relevant(p)) continue;
    if (!eligible(p, context.mode ?? "simulation")) {
      notCounted.notEligible++;
      continue;
    }
    if (!first) {
      notCounted.seenBefore++;
      continue;
    }
    if (context.grade !== undefined && p.grade > context.grade) {
      notCounted.aboveGrade++;
      continue;
    }
    const ind = independence(o.facts);
    const onlyAfterTeaching = !ind.independent && ind.support.every((s) => s === "after_teaching");
    if (!ind.independent && !(onlyAfterTeaching && o.response !== "correct")) {
      notCounted.assisted++;
      continue;
    }
    used.push(ind.independent ? { o, p } : { o, p, afterTeaching: true });
  }
  return { used, notCounted };
}

export function readManifestation(
  id: string,
  probes: readonly ProbeR2[],
  observations: readonly Observation[],
  context: ReadContextR2 = {},
): ReadingR2 {
  const prereqs = new Set(context.prerequisites ?? []);
  const inPlace = new Set(context.prerequisitesInPlace ?? []);
  const owns = (code: string) => (context.owners ? context.owners.get(code) === id : true);
  const { used, notCounted: nc } = usableAnswers(
    probes,
    observations,
    context,
    (p) => p.predicts[id] !== undefined,
  );
  const rivals = [...new Set([...(context.rivals ?? []), GENERIC.guess, GENERIC.language])].filter(
    (k) => k !== id && !prereqs.has(k),
  );

  const support: Used[] = [];
  const against: Used[] = [];
  const contradicting: Used[] = [];
  const ownWrong: Used[] = [];
  const sharedWith = new Set<string>();
  let shared = 0;
  let notDiscriminating = 0;
  const separatedAt = new Map<string, Date>();
  const separate = (k: string, at: Date) => {
    if (!separatedAt.has(k)) separatedAt.set(k, at);
  };
  // The last answer showing a code this manifestation predicts, counted or not (shared, not
  // discriminating, or owned by another manifestation): resolution and setting aside are judged
  // only on what came after it (review of r2, finding 3).
  let lastFit: Date | null = null;
  for (const u of used) {
    const mine = predictionOf(u.p, id);
    const r = u.o.response;
    const myCodes = fittingCodes(mine);
    const fitsMine = myCodes.includes(r) && owns(r);
    const own = u.p.for === id;
    // Straight after teaching, only a wrong answer that fits counts (MIF1.2; finding 4).
    if (u.afterTeaching && !fitsMine) {
      nc.assisted++;
      continue;
    }
    if (myCodes.includes(r)) lastFit = u.o.at;
    // Every wrong answer on its own questions blocks "resolved" (finding 5).
    if (own && r !== "correct") ownWrong.push(u);
    if (fitsMine) {
      // Shared only where the prerequisite predicts this very code ("any" predicts nothing).
      const sharers = [...prereqs].filter((k) => fittingCodes(predictionOf(u.p, k)).includes(r));
      const blocking = sharers.filter((k) => !inPlace.has(k));
      if (blocking.length) {
        shared++;
        blocking.forEach((k) => sharedWith.add(k));
        continue;
      }
      const others = rivals.filter((k) => !fits(predictionOf(u.p, k), r));
      if (others.length === 0) {
        notDiscriminating++;
        continue;
      }
      others.forEach((k) => separate(k, u.o.at));
      support.push(u);
      continue;
    }
    if (r === "correct") {
      // A right answer never separates a rival: only a fitting answer the rival does not predict
      // can (review of r2, finding 8: otherwise a right answer could raise the stage).
      if (myCodes.length) against.push(u);
      continue;
    }
    // A wrong answer this manifestation does not predict, on its own question.
    if (own && mine === "correct") contradicting.push(u);
  }

  const lastSupport = support.length ? support[support.length - 1].o.at : null;
  const clock = lastFit && (!lastSupport || lastFit > lastSupport) ? lastFit : lastSupport;
  const after = (xs: Used[]) => (clock ? xs.filter((u) => u.o.at > clock) : xs);
  const upTo = (xs: Used[], t: Date) => xs.filter((u) => u.o.at <= t);

  /** The working rule, judged on the evidence available up to time t. */
  const workingAt = (t: Date) => {
    const s = upTo(support, t);
    const sW = sum(s.map((u) => weightOf(u.p)));
    const enough = sW >= RULES.misconception.times && probesIn(s) >= RULES.misconception.kinds;
    const open = rivals.filter((k) => !(separatedAt.has(k) && separatedAt.get(k)! <= t));
    // Right answers up to the last fitting one weigh against it; later ones are the resolution
    // question, never a conflict.
    const lastS = s.length ? s[s.length - 1].o.at : t;
    const conflict = s.length > 0 && sum(upTo(against, lastS).map((u) => weightOf(u.p))) >= sW;
    const contra = s.length > 0 && 2 * sum(upTo(contradicting, t).map((u) => weightOf(u.p))) >= sW;
    return {
      enough,
      open,
      conflict,
      contra,
      days: days(s),
      working:
        enough && open.length === 0 && !conflict && !contra && days(s) >= POLICY_R2.likelyDays,
    };
  };

  const sW = sum(support.map((u) => weightOf(u.p)));
  const now = workingAt(new Date(8.64e15));
  const wasLikely = lastSupport ? workingAt(lastSupport).working : false;
  const since = after(against);
  const sinceW = sum(since.map((u) => weightOf(u.p)));
  const ownWrongSince = after(ownWrong).length;
  const bar = (xs: Used[], n: number, probesNeeded: number, daysNeeded: number) =>
    xs.length >= n &&
    probesIn(xs) >= probesNeeded &&
    days(xs) >= daysNeeded &&
    xs.some((u) => u.p.form === "constructed");
  const setAside =
    !wasLikely &&
    bar(since, POLICY_R2.setAsideAnswers, POLICY_R2.setAsideProbes, POLICY_R2.setAsideDays) &&
    sinceW > sW;
  const resolved =
    wasLikely &&
    ownWrongSince === 0 &&
    bar(since, POLICY_R2.resolveAnswers, POLICY_R2.resolveProbes, POLICY_R2.resolveDays);

  const why: string[] = [];
  let stage: Stage;
  if (resolved) stage = "resolved";
  else if (setAside) {
    stage = "not supported";
    why.push(
      support.length
        ? "what fitted never became a pattern, and the answers since do not fit"
        : "right on targeted questions on different days, and nothing fitted",
    );
  } else if (support.length < POLICY_R2.possibleAnswers) {
    stage = "no conclusion";
    if (support.length === 1) why.push("one answer fits: not yet a working hypothesis");
  } else if (now.working && now.days >= POLICY_R2.persistentDays) stage = "persistent";
  else if (now.working) {
    stage = "likely";
    why.push(`on ${now.days} day(s): persistent needs ${POLICY_R2.persistentDays} different days`);
  } else {
    stage = "possible";
    if (!now.enough)
      why.push(
        `below the working rule (weight ${RULES.misconception.times}, taps counting ${TAP_WEIGHT.toFixed(2)}, on ${RULES.misconception.kinds} different questions)`,
      );
    if (now.open.length) why.push(`not yet separated from: ${now.open.join(", ")}`);
    if (now.conflict) why.push("as many right answers on sensitive questions as answers that fit");
    if (now.contra)
      why.push(
        "wrong where this manifestation predicts a right answer: something else may explain it",
      );
    if (now.enough && now.days < POLICY_R2.likelyDays)
      why.push("all on one day: one sitting never makes a pattern");
  }
  if (wasLikely && stage !== "resolved" && since.length)
    why.push(
      ownWrongSince
        ? "wrong again on its own questions since the last fitting answer: not resolved"
        : "right since, but not yet enough to resolve (3 answers, 2 questions, 2 days, one constructed)",
    );
  if (shared)
    why.push(
      `${shared} answer(s) shared with ${[...sharedWith].join(", ")}: they count once that earlier idea is shown to be in place`,
    );

  const notRuledOut = [...now.open];
  if (!now.enough && support.length) notRuledOut.push(GENERIC.slip);
  const separated = rivals.filter((k) => separatedAt.has(k)).sort();

  const suitable = probes.filter(
    (p) =>
      eligible(p, context.mode ?? "simulation") &&
      (context.grade === undefined || p.grade <= context.grade),
  );
  const hyps: Hypothesis<ProbeR2>[] = [
    { id, predict: (p) => outcomesOf(predictionOf(p, id)) },
    ...notRuledOut.map((k) => ({
      id: k,
      predict: (p: ProbeR2): Outcomes =>
        k === GENERIC.slip
          ? fittingCodes(predictionOf(p, id)).length
            ? ["correct"]
            : "any"
          : outcomesOf(predictionOf(p, k)),
    })),
  ];
  const open = stage === "possible" || (stage === "no conclusion" && support.length > 0);
  const asked = new Set(observations.map((o) => o.probeId));
  const next = open
    ? mostInformative(
        suitable.filter((p) => fittingCodes(predictionOf(p, id)).length > 0 || p.for === id),
        hyps,
        asked,
      )
    : null;

  const stillDeveloping =
    context.grade !== undefined &&
    context.stillDevelopingUntilGrade != null &&
    context.grade <= context.stillDevelopingUntilGrade;
  if (stillDeveloping && (stage === "likely" || stage === "persistent"))
    why.push(
      `at Grade ${context.grade} this is still part of normal development: teach it, never present it as a lasting difficulty`,
    );
  const blockingPrereq = [...sharedWith][0];
  const teaching: TeachingResponse =
    stage === "persistent"
      ? { action: "teach-targeted", provisional: stillDeveloping }
      : stage === "likely"
        ? { action: "teach-targeted", provisional: true }
        : blockingPrereq && support.length < POLICY_R2.possibleAnswers
          ? { action: "check-earlier-first", prerequisite: blockingPrereq }
          : stage === "possible" || (stage === "no conclusion" && support.length)
            ? next
              ? { action: "probe", probe: next.id }
              : { action: "teach-general", provisional: true }
            : stage === "resolved"
              ? { action: "check-later" }
              : { action: "none" };

  return {
    manifestationId: id,
    stage,
    wasLikely,
    stillDeveloping,
    conflicting: now.conflict,
    contradicted: now.contra,
    confirmed: false,
    counted: {
      relevant: used.length,
      support: {
        times: support.length,
        weight: sW,
        days: days(support),
        kinds: probesIn(support),
        constructed: support.filter((u) => u.p.form === "constructed").length,
      },
      against: {
        times: against.length,
        weight: sum(against.map((u) => weightOf(u.p))),
        sinceLastSupport: since.length,
        daysSince: days(since),
      },
      contradicting: {
        times: contradicting.length,
        weight: sum(contradicting.map((u) => weightOf(u.p))),
      },
      shared: { times: shared, with: [...sharedWith].sort() },
      ownWrongSinceLastSupport: ownWrongSince,
      notCounted: { ...nc, notDiscriminating },
    },
    notRuledOut,
    separated,
    nextProbe: next?.id ?? null,
    teaching,
    why,
  };
}
