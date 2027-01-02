/**
 * MIF2 r2: PREREQUISITE INTELLIGENCE. Does a difficulty seen in the current topic come from an
 * earlier idea that is not in place, or from the current concept itself? Inactive.
 *
 * The earlier ideas come from the taxonomy's prerequisite links, and every link must follow a
 * path in the MIF1 skill and prerequisite map (data/curriculum/skill-map/maths-skill-map.json;
 * tested). Four answers are possible, and none of them is a cause:
 *  - "current concept": the earlier idea is shown to be in place on its OWN questions, so the
 *    difficulty is not explained by it;
 *  - "prerequisite gap": the earlier idea is likely missing on its own questions, and everything
 *    seen in the current topic is also what that gap would produce. It MAY explain the current
 *    difficulty; that is tested only by teaching the earlier idea and re-checking the current one;
 *  - "both present": the earlier idea is likely missing AND the current topic shows answers the
 *    gap does not predict. Two difficulties coexist; neither is claimed to cause the other;
 *  - "undetermined": the earlier idea has not been checked enough. The reader names the most
 *    informative question about it (never one above the child's grade).
 * Coexistence alone is never attributed as causation (founder, MIF2 r2): `causeEstablished` is
 * always false, and the only route to a causal claim is an intervention test (MIF3).
 *
 * "In place" (policy r2, for teacher review): on the earlier idea's own questions, 2 right
 * answers on 2 different probes, one constructed, all after the last answer there that fits
 * its gap. A "prerequisite gap" or "both present" is named only once the later topic has at least
 * 2 answers (one answer is never enough to say where a difficulty comes from).
 */
import { mostInformative, type Hypothesis } from "./select";
import {
  usableAnswers,
  outcomesOf,
  predictionOf,
  type Observation,
  type ReadingR2,
} from "./reader";
import { eligible, fittingCodes, type Mode, type ProbeR2 } from "./taxonomy";

export type Origin =
  "not applicable" | "current concept" | "prerequisite gap" | "both present" | "undetermined";

export type OriginReading = {
  manifestationId: string;
  prerequisite: string;
  origin: Origin;
  causeEstablished: false;
  prerequisiteInPlace: boolean;
  prerequisiteStage: ReadingR2["stage"];
  /** The question that best tells "earlier idea missing" from "in place". */
  nextProbe: string | null;
  /** What would test a causal link (never claimed from the answers alone). */
  test: string | null;
  why: string[];
};

export const IN_PLACE = { answers: 2, probes: 2 } as const;
/** Answers seen in the later topic before an origin other than "undetermined" is named. */
export const MIN_ANSWERS = 2;

/** Is the earlier idea shown to be in place on its own questions? */
export function inPlace(
  prerequisite: string,
  probes: readonly ProbeR2[],
  observations: readonly Observation[],
  context: { grade?: number; mode?: Mode },
): boolean {
  const { used } = usableAnswers(probes, observations, context, (p) => p.for === prerequisite);
  const gap = used.filter((u) =>
    fittingCodes(predictionOf(u.p, prerequisite)).includes(u.o.response),
  );
  // Only right answers after the last gap answer show it in place now (review of r2, finding 6:
  // otherwise one old gap answer would block it for ever). Right after teaching never counts
  // (usableAnswers admits only wrong answers there).
  const last = gap.length ? gap[gap.length - 1].o.at : null;
  const right = used.filter((u) => u.o.response === "correct" && (!last || u.o.at > last));
  return (
    right.length >= IN_PLACE.answers &&
    new Set(right.map((u) => u.p.id)).size >= IN_PLACE.probes &&
    right.some((u) => u.p.form === "constructed")
  );
}

const STRONG: readonly ReadingR2["stage"][] = ["likely", "persistent"];

export function readOrigin(
  current: ReadingR2,
  prerequisite: ReadingR2,
  probes: readonly ProbeR2[],
  observations: readonly Observation[],
  context: { grade?: number; mode?: Mode },
  /** Whether the prerequisite counts as in place (readAcrossR2 passes its own decision). */
  placedOverride?: boolean,
): OriginReading {
  const id = current.manifestationId;
  const pre = prerequisite.manifestationId;
  // "In place" never holds while the prerequisite itself reads likely or persistent (second
  // review of r2: otherwise it could be "in place" and "likely missing" at once).
  const placed =
    (placedOverride ?? inPlace(pre, probes, observations, context)) &&
    !STRONG.includes(prerequisite.stage);
  const seenHere = current.counted.support.times + current.counted.shared.times;
  const own = current.counted.support.times;
  const why: string[] = [];
  let origin: Origin;
  if (seenHere === 0) origin = "not applicable";
  else if (seenHere < MIN_ANSWERS) {
    // One answer is never enough to say where a difficulty comes from (findings 7 and O1).
    origin = "undetermined";
    why.push(
      `${id} has only one answer so far: one answer never says where a difficulty comes from`,
    );
  } else if (placed) {
    origin = "current concept";
    why.push(`${pre} is in place on its own questions: it does not explain what is seen in ${id}`);
  } else if (STRONG.includes(prerequisite.stage)) {
    origin = own > 0 ? "both present" : "prerequisite gap";
    why.push(
      own > 0
        ? `${pre} is likely missing, and ${id} also shows answers that ${pre} does not predict: both are present; neither is claimed to cause the other`
        : `${pre} is likely missing, and every answer seen in ${id} is also what that gap gives: it may explain ${id}`,
    );
  } else {
    origin = "undetermined";
    why.push(`${pre} has not been checked enough on its own questions`);
  }
  const candidates = probes.filter(
    (p) =>
      p.for === pre &&
      eligible(p, context.mode ?? "simulation") &&
      (context.grade === undefined || p.grade <= context.grade) &&
      fittingCodes(predictionOf(p, pre)).length > 0,
  );
  const hyps: Hypothesis<ProbeR2>[] = [
    { id: "missing", predict: (p) => outcomesOf(predictionOf(p, pre)) },
    { id: "in place", predict: () => ["correct"] },
  ];
  const askedKeys = new Set(observations.map((o) => o.probeId));
  const next =
    origin === "undetermined" && !placed && !STRONG.includes(prerequisite.stage)
      ? (mostInformative(
          candidates.filter((p) => !askedKeys.has(p.id)),
          hyps,
          askedKeys,
        )?.id ??
        mostInformative(candidates, hyps, askedKeys)?.id ??
        null)
      : null;
  if (origin === "undetermined" && !next && !placed && !STRONG.includes(prerequisite.stage))
    why.push(`no eligible question on ${pre} at this grade: cannot be checked yet`);
  return {
    manifestationId: id,
    prerequisite: pre,
    origin,
    causeEstablished: false,
    prerequisiteInPlace: placed,
    prerequisiteStage: prerequisite.stage,
    nextProbe: next,
    test:
      origin === "prerequisite gap" || origin === "both present"
        ? `teach ${pre} first, then re-check ${id} with the child's own answers`
        : null,
    why,
  };
}
