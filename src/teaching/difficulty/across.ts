/**
 * MIF2: reading ACROSS difficulties, to look for the underlying reason rather than the wrong
 * answer (founder, 20 December 2026). Inactive: nothing in the app calls it.
 *
 * Three relationships come from the taxonomy itself:
 *  - BUILDS ON (prerequisites.difficulties): SUB-001 builds on PV-001. When a difficulty is
 *    likely and one it builds on has not been separated by the child's answers (or never asked), the earlier one may be the real reason:
 *    the reader says "check the earlier idea first" instead of teaching the later procedure.
 *  - CAN LOOK LIKE (competingExplanations that are themselves difficulties): the same wrong
 *    answer can come from either. Two that are both likely on the same answers are reported as
 *    "cannot tell apart yet", never as two findings.
 *  - SAME IDEA ELSEWHERE (sameIdeaElsewhere): one way of thinking showing in another topic
 *    (DEC-001 and the fractions registry's FR-003). Reported as a lead to check, never as
 *    evidence: an answer counts only for the probes it was given on.
 * No relationship adds evidence to another difficulty. It only changes what to ask or teach next.
 */
import { independence } from "@/learning/independence";
import { readDifficulty, type Observation, type Probe, type Reading } from "./hypotheses";
import { allProbes, type Taxonomy } from "./taxonomy";

export type Lead =
  | {
      kind: "check-earlier-first";
      difficultyId: string;
      earlier: string;
      earlierStage: Reading["stage"];
    }
  | { kind: "cannot-tell-apart"; a: string; b: string }
  | { kind: "same-idea-elsewhere"; difficultyId: string; elsewhere: string }
  /** LANG-001's own evidence (taxonomy evidenceFor): wrong on wordy questions, right on
   * low-reading ones, across difficulties. A lead to offer Read to me and recheck, never a
   * judgement of the child. */
  | { kind: "reading-load"; wordyWrong: number; plainRight: number };

export type AcrossReading = { readings: Reading[]; leads: Lead[] };

const OPEN: readonly Reading["stage"][] = ["no conclusion", "possible", "likely", "persistent"];
const STRONG: readonly Reading["stage"][] = ["likely", "persistent"];

export function readAcross(
  t: Taxonomy,
  observations: readonly Observation[],
  grade?: number,
): AcrossReading {
  const probes = allProbes(t);
  const readings = t.difficulties.map((d) =>
    readDifficulty(d.id, probes, observations, {
      grade,
      stillDevelopingUntilGrade: d.development?.stillDevelopingUntilGrade ?? null,
      dependents: t.difficulties
        .filter((x) => x.prerequisites.difficulties.includes(d.id))
        .map((x) => x.id),
    }),
  );
  const stage = new Map(readings.map((r) => [r.difficultyId, r.stage]));
  const ids = new Set(t.difficulties.map((d) => d.id));
  const leads: Lead[] = [];
  const pairs = new Set<string>();
  for (const d of t.difficulties) {
    const s = stage.get(d.id)!;
    if (!STRONG.includes(s)) continue;
    const reading = readings.find((r) => r.difficultyId === d.id)!;
    for (const earlier of d.prerequisites.difficulties) {
      const es = stage.get(earlier);
      // An earlier idea the child's own answers already separated is not a lead.
      if (es && OPEN.includes(es) && !reading.separated.includes(earlier))
        leads.push({ kind: "check-earlier-first", difficultyId: d.id, earlier, earlierStage: es });
    }
    for (const c of d.competingExplanations) {
      if (!ids.has(c.id) || !STRONG.includes(stage.get(c.id)!)) continue;
      const [a, b] = [d.id, c.id].sort();
      if (pairs.has(a + b)) continue;
      pairs.add(a + b);
      leads.push({ kind: "cannot-tell-apart", a, b });
    }
    for (const e of d.sameIdeaElsewhere ?? [])
      leads.push({ kind: "same-idea-elsewhere", difficultyId: d.id, elsewhere: e.id });
  }
  const lead = readingLoad(probes, observations);
  if (lead) leads.push(lead);
  return { readings, leads };
}

/**
 * Reading load across all questions: the child's own first answers (independent only), each
 * question once. Wrong on at least 3 high-reading questions of at least 2 kinds, right on at
 * least 2 low-reading ones, and never wrong on a low-reading one. The numbers mirror the
 * existing mix-up rule (times 2, kinds 2) with one more wordy answer, since a wrong answer on a
 * wordy question also fits the maths explanations: an author's choice, to be tried with learners.
 */
function readingLoad(probes: readonly Probe[], observations: readonly Observation[]): Lead | null {
  const byId = new Map(probes.map((p) => [p.id, p]));
  const seen = new Set<string>();
  let wordyWrong = 0;
  let plainRight = 0;
  let plainWrong = 0;
  const wordyKinds = new Set<string>();
  for (const o of observations) {
    const p = byId.get(o.probeId);
    if (!p || seen.has(o.questionKey) || !independence(o.facts).independent) continue;
    seen.add(o.questionKey);
    const right = o.response === "correct";
    if (p.languageLoad === "high" && !right) {
      wordyWrong++;
      wordyKinds.add(p.id);
    } else if (p.languageLoad === "low") right ? plainRight++ : plainWrong++;
  }
  return wordyWrong >= 3 && wordyKinds.size >= 2 && plainRight >= 2 && plainWrong === 0
    ? { kind: "reading-load", wordyWrong, plainRight }
    : null;
}
