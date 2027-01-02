/**
 * MIF2 (founder, 20 December 2026): the DIFFICULTY HYPOTHESIS READER. Inactive: nothing in the
 * app calls it, and nothing it says is shown to a child or a parent.
 *
 * It answers one question for one child and one difficulty in the taxonomy
 * (data/curriculum/difficulties/maths-difficulty-taxonomy.json): do this child's own answers
 * point to this difficulty, rather than to the other explanations a teacher would consider?
 *
 * Stages (founder, MIF1.2 message): possible -> likely -> persistent -> resolved.
 *  - POSSIBLE: at least one of the child's own answers is the wrong answer this difficulty
 *    predicts, and some other explanation does not predict it.
 *  - LIKELY, a working hypothesis: enough discriminating answers on different questions, every
 *    rival separated, and the right answers on sensitive questions do not outweigh them. This
 *    may happen within ONE session: strong discriminating evidence is allowed to guide teaching.
 *  - PERSISTENT: likely, and also on different South African days. This is exactly the
 *    existing "likely" mix-up rule, RULES.misconception in src/diagnosis/evidence.ts (times,
 *    days, kinds): a lasting difficulty needs evidence over time.
 *  - RESOLVED: was likely or persistent; since its last fitting answer, enough right answers on
 *    sensitive questions (RULES.misconception.grownOutAfterRight), one of them constructed, on
 *    more than one day.
 * Every number is an existing rule. Taps count for less than constructed answers, in support and
 * against alike, by the existing ratio (times / timesIfOnlyTapped).
 *
 * Other rules:
 *  - Only independent answers count (src/learning/independence.ts), with one MIF1.2 exception:
 *    a WRONG answer whose only support is "straight after teaching" (facts.afterTeaching) still
 *    counts towards the difficulty, as in the Brain's mix-ups. A right answer straight after
 *    teaching never counts against a difficulty and never resolves it (founder point 4).
 *  - The same question counts once: repetition is not evidence.
 *  - A rival is separated by any answer that fits this difficulty but not the rival.
 *  - When a rival is not separated, the reader keeps it in `notRuledOut` and names the next
 *    question that would separate them, instead of choosing.
 *  - It names mathematical explanations only. It never infers a medical or psychological
 *    condition, a feeling, effort or ability (tested).
 *  - `confirmed` is always false: a hypothesis is never a proven cause. `teaching` says what
 *    the Brain may do meanwhile, and whether it must be presented as provisional.
 */
import { independence, type AnswerFacts } from "@/learning/independence";
import { RULES, saDay } from "@/diagnosis/evidence";

/** What a probe predicts a learner holding an explanation would answer. */
export type Prediction =
  /** The right answer. */
  | "correct"
  /** Any answer at all: the explanation makes no prediction here. */
  | "any"
  /** A wrong answer that matches no known mix-up. */
  | "other-wrong"
  /** A specific wrong answer, named by its code (e.g. EQUALS_GIVES_ANSWER). */
  | (string & {});

export type Probe = {
  id: string;
  /** Tapped from choices, or constructed (typed, built, drawn). */
  form: "tap" | "constructed";
  /** How much reading the question needs, separate from the maths (framework 3.5). */
  languageLoad: "low" | "high";
  /** The lowest grade the question suits (developmental suitability). Never asked below it. */
  grade?: number;
  /** For each explanation id: what it predicts. Generic explanations are added by the reader. */
  predicts: Record<string, Prediction>;
  /** The difficulty this probe was written to test (the taxonomy entry it sits under). Only a
   * difficulty's own questions can contradict it: another difficulty's question predicting a
   * right answer is a default, not a designed control (absent: treated as its own). */
  for?: string;
  /** Kept out of every reading and never proposed until its key, picture or numbers are
   * complete (diagnostic question validation standard). */
  quarantined?: string;
};

/** One answer a child gave, as recorded. `response` is "correct", a code, or "other-wrong". */
export type Observation = {
  at: Date;
  probeId: string;
  /** The exact question (numbers included): repeats of it count once. */
  questionKey: string;
  response: string;
  facts: AnswerFacts;
};

export type Stage =
  /** Nothing relevant yet, or too little to say anything. */
  | "no conclusion"
  /** Some answers fit; not enough, or a rival is not yet separated. */
  | "possible"
  /** A working hypothesis (may be within one session). */
  | "likely"
  /** Likely, and on different days (the existing mix-up rule). */
  | "persistent"
  /** Was likely; right since, on more than one day. */
  | "resolved"
  /** Right on sensitive questions and nothing that fits (or one old fitting answer outweighed). */
  | "not supported";

export type TeachingResponse =
  /** Ask the question that would separate the explanations (or find out more). */
  | { action: "probe"; probe: string | null }
  /** Teach the underlying idea in a way that also suits the rivals still open. */
  | { action: "teach-general"; provisional: true }
  /** Teach for this difficulty, presented as "let's try it this way", never as a diagnosis. */
  | { action: "teach-targeted"; provisional: boolean }
  /** Nothing to teach for it now; check again later. */
  | { action: "check-later" }
  | { action: "none" };

/** Who is being read (developmental suitability). Both optional: absent means no limit. */
export type ReadContext = {
  /** The learner's grade: probes above it are never proposed. */
  grade?: number;
  /** Up to and including this grade, answers that fit are part of normal development for this
   * difficulty (the taxonomy's `development`): taught, never presented as a lasting difficulty. */
  stillDevelopingUntilGrade?: number | null;
  /** Difficulties that rest on this one (list it as a prerequisite). An answer one of them
   * predicts just as well is evidence for neither, and they are not rivals: they are
   * consequences (blinded adjudication 1, rule 2). */
  dependents?: readonly string[];
};

/**
 * The reader's own evidence policy (Wraggies policy, for teacher review; blinded adjudication 1):
 * a working hypothesis ("possible") needs two fitting answers on different questions; "likely"
 * needs them on two different days (one sitting never makes a pattern); "persistent" needs three
 * different days.
 */
export const READER_RULES = { possibleAnswers: 2, likelyDays: 2, persistentDays: 3 } as const;

export type Reading = {
  difficultyId: string;
  stage: Stage;
  /** At this grade the pattern is still part of normal development (see ReadContext). */
  stillDeveloping: boolean;
  /** Right answers on sensitive questions (before the last fitting one) weigh as much as the
   * fitting answers: no conclusion is drawn from them. */
  conflicting: boolean;
  confirmed: false;
  counted: {
    /** Independent first answers on distinct questions with a prediction for this difficulty. */
    relevant: number;
    support: { times: number; weight: number; days: number; kinds: number; constructed: number };
    against: {
      times: number;
      weight: number;
      constructed: number;
      sinceLastSupport: number;
      daysSince: number;
    };
    notCounted: {
      assisted: number;
      repeated: number;
      notDiscriminating: number;
      unknownProbe: number;
      aboveGrade: number;
    };
    /** Wrong answers on questions where this difficulty predicts a RIGHT answer: it does not
     * explain them, so they weaken it (kept and counted, never deleted). */
    contradicting: { times: number; weight: number };
  };
  /** Rivals no answer has separated from this difficulty yet. */
  notRuledOut: string[];
  /** Rivals at least one of the child's answers has separated from it. */
  separated: string[];
  /** The question that would best separate the remaining rivals, if the taxonomy has one. */
  nextProbe: string | null;
  teaching: TeachingResponse;
  /** Plain reasons, for a reviewer (never shown to a child or parent). */
  why: string[];
};

/** Explanations the reader always considers, whatever the taxonomy says (framework 10.2). */
export const GENERIC = {
  /** A one-off slip: makes no prediction; ruled out only by repeated, separated evidence. */
  slip: "isolated-error",
  /** Guessing on a tapped question: lands on any choice. */
  guess: "guessing-on-choices",
  /** The wording, not the maths: wrong on wordy questions, right on low-reading ones. */
  language: "reading-the-question",
} as const;

/** A tap counts for this much of a constructed answer (RULES.misconception's own ratio). */
export const TAP_WEIGHT = RULES.misconception.times / RULES.misconception.timesIfOnlyTapped;

function predictionsFor(p: Probe, main: string): Record<string, Prediction> {
  return {
    ...p.predicts,
    [GENERIC.guess]: p.form === "tap" ? "any" : "other-wrong",
    // A learner held back by the wording answers low-reading questions correctly.
    [GENERIC.language]: p.languageLoad === "low" ? "correct" : "any",
    [main]: p.predicts[main],
  };
}

const fits = (pred: Prediction | undefined, response: string) =>
  pred !== undefined && (pred === "any" || pred === response);
const specificWrong = (pred: Prediction | undefined) =>
  pred !== undefined && pred !== "any" && pred !== "correct";
const weightOf = (p: Probe) => (p.form === "tap" ? TAP_WEIGHT : 1);
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

export function readDifficulty(
  difficultyId: string,
  probes: readonly Probe[],
  observations: readonly Observation[],
  context: ReadContext = {},
): Reading {
  const byId = new Map(probes.map((p) => [p.id, p]));
  const notCounted = {
    assisted: 0,
    repeated: 0,
    notDiscriminating: 0,
    unknownProbe: 0,
    aboveGrade: 0,
  };
  const seen = new Set<string>();
  const usable: { o: Observation; p: Probe; pred: Record<string, Prediction> }[] = [];
  for (const o of [...observations].sort((a, b) => a.at.getTime() - b.at.getTime())) {
    const p = byId.get(o.probeId);
    if (!p || p.quarantined || p.predicts[difficultyId] === undefined) {
      notCounted.unknownProbe++;
      continue;
    }
    const ind = independence(o.facts);
    // MIF1.2: an answer whose only support is "straight after teaching" may still show the
    // difficulty when it is WRONG in the predicted way, but a right one is immediate recall and
    // never counts against the difficulty or resolves it.
    const onlyAfterTeaching = !ind.independent && ind.support.every((s) => s === "after_teaching");
    if (!ind.independent && !(onlyAfterTeaching && o.response !== "correct")) {
      notCounted.assisted++;
      continue;
    }
    // A question above the child's grade shows what has not been taught yet, not a difficulty
    // (developmental suitability, held-out set 2 investigation): kept out of the evidence.
    if (context.grade !== undefined && p.grade !== undefined && p.grade > context.grade) {
      notCounted.aboveGrade++;
      continue;
    }
    if (seen.has(o.questionKey)) {
      notCounted.repeated++;
      continue;
    }
    seen.add(o.questionKey);
    usable.push({ o, p, pred: predictionsFor(p, difficultyId) });
  }

  const dependents = new Set(context.dependents ?? []);
  const rivals = new Set<string>();
  for (const u of usable)
    for (const k of Object.keys(u.pred))
      if (k !== difficultyId && !dependents.has(k)) rivals.add(k);

  const support: typeof usable = [];
  const against: typeof usable = [];
  const contradicting: typeof usable = [];
  const separated = new Set<string>();
  for (const u of usable) {
    const mine = u.pred[difficultyId];
    const r = u.o.response;
    // Any answer that fits this difficulty but not a rival separates that rival. A rival that
    // makes no prediction on this question cannot explain the specific wrong answer this
    // difficulty predicts, so that separates it too; a RIGHT answer separates only a rival that
    // predicted something else (a right answer fits almost any explanation).
    if (specificWrong(mine) && r === mine) {
      for (const k of rivals) if (!fits(u.pred[k], r)) separated.add(k);
    } else if (mine === "correct" && r === "correct") {
      for (const k of rivals) if (u.pred[k] !== undefined && !fits(u.pred[k], r)) separated.add(k);
    }
    if (specificWrong(mine) && r === mine && [...dependents].some((k) => u.pred[k] === r)) {
      // A consequence of this difficulty predicts the same answer: it is evidence for neither.
      notCounted.notDiscriminating++;
      continue;
    }
    if (specificWrong(mine) && r === mine) {
      const others = [...rivals].filter((k) => !fits(u.pred[k], r));
      if (others.length === 0) {
        notCounted.notDiscriminating++;
        continue;
      }
      support.push(u);
    } else if (specificWrong(mine) && r === "correct") {
      against.push(u);
    } else if (
      mine === "correct" &&
      r !== "correct" &&
      (u.p.for === undefined || u.p.for === difficultyId)
    ) {
      // This difficulty predicts a right answer here; a wrong one is something it does not
      // explain (for example the wording), so it weakens the hypothesis.
      contradicting.push(u);
    }
  }

  const rule = RULES.misconception;
  const sWeight = sum(support.map((u) => weightOf(u.p)));
  const aWeight = sum(against.map((u) => weightOf(u.p)));
  const days = new Set(support.map((u) => saDay(u.o.at))).size;
  const kinds = new Set(support.map((u) => u.p.id)).size;
  const sConstructed = support.filter((u) => u.p.form === "constructed").length;
  const lastSupport = support.length ? support[support.length - 1].o.at : null;
  const since = lastSupport ? against.filter((u) => u.o.at > lastSupport) : [];
  const daysSince = new Set(since.map((u) => saDay(u.o.at))).size;
  const aConstructed = against.filter((u) => u.p.form === "constructed").length;
  // Right answers up to the last fitting one weigh against it; those after it are the
  // "resolved" question, not a conflict.
  const aBefore = sum(
    against.filter((u) => !lastSupport || u.o.at <= lastSupport).map((u) => weightOf(u.p)),
  );
  const cWeight = sum(contradicting.map((u) => weightOf(u.p)));
  // Contradictions cap the stage at "possible" while they weigh at least half as much as the
  // fitting answers; the fitting answers stay counted (founder, MIF2 review: contradictory
  // evidence weakens a hypothesis without deleting the evidence for it).
  const contradicted = support.length > 0 && 2 * cWeight >= sWeight;
  const conflicting = support.length > 0 && aBefore >= sWeight;

  // The slip explanation makes no prediction: only enough separated answers rule it out.
  const enoughForWorking = sWeight >= rule.times && kinds >= rule.kinds;
  const notRuledOut = [...rivals].filter((k) => !separated.has(k) && k !== GENERIC.slip);
  if (!enoughForWorking) notRuledOut.push(GENERIC.slip);
  const working =
    enoughForWorking &&
    notRuledOut.length === 0 &&
    !conflicting &&
    !contradicted &&
    days >= READER_RULES.likelyDays;
  const lasting = working && days >= READER_RULES.persistentDays;
  // Setting aside an answer that never became a working hypothesis needs the bar a pattern
  // needs: right answers on sensitive questions on READER_RULES.likelyDays different days, one
  // constructed, weighing more than what fitted (blinded adjudication 3, a general rule).
  const sinceWeight = sum(since.map((u) => weightOf(u.p)));
  const setAside =
    since.length >= READER_RULES.possibleAnswers &&
    daysSince >= READER_RULES.likelyDays &&
    since.some((u) => u.p.form === "constructed") &&
    sinceWeight > sWeight;
  // Resolution weighs quality (one constructed), independence (own first answers only, above),
  // persistence (more than one day) and diversity (at least two different probes, not one probe
  // with new numbers). Never lowered to fit an evaluation (founder, MIF2 review point 2).
  const grownOut =
    since.length >= rule.grownOutAfterRight &&
    since.some((u) => u.p.form === "constructed") &&
    new Set(since.map((u) => u.p.id)).size >= 2 &&
    daysSince >= rule.days;

  const why: string[] = [];
  let stage: Stage;
  if (support.length === 0) {
    stage = against.length >= 2 && aConstructed >= 1 ? "not supported" : "no conclusion";
  } else if (support.length < READER_RULES.possibleAnswers) {
    // One fitting answer is never a working hypothesis (blinded adjudication 1, rule 4).
    stage = setAside ? "not supported" : "no conclusion";
    why.push("one answer fits: not yet a working hypothesis");
  } else if (enoughForWorking && notRuledOut.length === 0 && grownOut) {
    stage = "resolved";
  } else if (!enoughForWorking && setAside) {
    stage = "not supported";
    why.push("one early answer fitted; the answers since do not");
  } else if (lasting) {
    stage = "persistent";
  } else if (working) {
    stage = "likely";
    why.push(`on ${days} day(s): persistent needs ${READER_RULES.persistentDays} different days`);
  } else {
    stage = "possible";
    if (!enoughForWorking)
      why.push(
        `below the working rule (${rule.times} answers that fit, taps counting ${TAP_WEIGHT.toFixed(2)}, on ${rule.kinds} different questions)`,
      );
    if (notRuledOut.filter((k) => k !== GENERIC.slip).length)
      why.push(
        `no answer yet separates it from: ${notRuledOut.filter((k) => k !== GENERIC.slip).join(", ")}`,
      );
    if (conflicting) why.push("as many right answers on sensitive questions as answers that fit");
    if (contradicted)
      why.push(
        "wrong where this difficulty predicts a right answer: something else may explain the answers",
      );
    if (enoughForWorking && days < READER_RULES.likelyDays)
      why.push("all on one day: one sitting never makes a pattern");
  }
  if (
    stage !== "resolved" &&
    since.length >= rule.grownOutAfterRight &&
    daysSince < rule.days &&
    enoughForWorking
  )
    why.push("right since, but on one day only: not yet resolved");

  const suitable = probes.filter(
    (p) =>
      !p.quarantined &&
      (context.grade === undefined || p.grade === undefined || p.grade <= context.grade),
  );
  const next = nextProbe(difficultyId, suitable, notRuledOut, observations);
  const stillDeveloping =
    context.grade !== undefined &&
    context.stillDevelopingUntilGrade != null &&
    context.grade <= context.stillDevelopingUntilGrade;
  if (stillDeveloping && (stage === "likely" || stage === "persistent"))
    why.push(
      `at Grade ${context.grade} this is still part of normal development: teach it, never present it as a lasting difficulty`,
    );
  const teaching: TeachingResponse =
    stage === "persistent"
      ? { action: "teach-targeted", provisional: stillDeveloping }
      : stage === "likely"
        ? { action: "teach-targeted", provisional: true }
        : stage === "possible"
          ? next
            ? { action: "probe", probe: next }
            : { action: "teach-general", provisional: true }
          : stage === "resolved"
            ? { action: "check-later" }
            : { action: "none" };

  return {
    difficultyId,
    stage,
    stillDeveloping,
    conflicting,
    confirmed: false,
    counted: {
      relevant: usable.length,
      support: { times: support.length, weight: sWeight, days, kinds, constructed: sConstructed },
      against: {
        times: against.length,
        weight: aWeight,
        constructed: aConstructed,
        sinceLastSupport: since.length,
        daysSince,
      },
      notCounted,
      contradicting: { times: contradicting.length, weight: cWeight },
    },
    notRuledOut,
    separated: [...separated].sort(),
    nextProbe: next,
    teaching,
    why,
  };
}

/**
 * The question that separates this difficulty from the most remaining rivals: constructed
 * before tapped, low reading before high (so the wording cannot explain the answer), a probe
 * not asked yet before one already asked. Ties go to the first probe in the taxonomy. A rival is separated where it predicts something
 * specific (also "correct") that differs from this difficulty's prediction.
 */
export function nextProbe(
  difficultyId: string,
  probes: readonly Probe[],
  rivals: readonly string[],
  observations: readonly Observation[] = [],
): string | null {
  const askedProbes = new Set(observations.map((o) => o.probeId));
  let best: { id: string; score: number } | null = null;
  for (const p of probes) {
    const pred = predictionsFor(p, difficultyId);
    const mine = pred[difficultyId];
    if (mine === undefined || mine === "any") continue;
    // A slip is ruled out only by more fitting answers: a new question on which this
    // difficulty predicts a specific wrong answer counts towards that.
    const separates =
      rivals.filter(
        (k) => k !== GENERIC.slip && pred[k] !== undefined && pred[k] !== "any" && pred[k] !== mine,
      ).length + (rivals.includes(GENERIC.slip) && specificWrong(mine) ? 1 : 0);
    if (separates === 0) continue;
    const score =
      separates * 4 +
      (p.form === "constructed" ? 2 : 0) +
      (p.languageLoad === "low" ? 1 : 0) -
      (askedProbes.has(p.id) ? 3 : 0);
    if (!best || score > best.score) best = { id: p.id, score };
  }
  return best?.id ?? null;
}
