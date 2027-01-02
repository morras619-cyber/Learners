/**
 * MIF2 r2: reading ACROSS the taxonomy for one child. Inactive: no app code calls it.
 *
 *  1. Which prerequisites are shown to be IN PLACE (on their own questions only).
 *  2. Every manifestation is read (./reader.ts), so several difficulties can be open at once.
 *     Answers shared with a prerequisite count only once that prerequisite is in place.
 *  3. For each manifestation with a prerequisite: the ORIGIN question (./origin.ts).
 *  4. Each underlying difficulty is summarised from its manifestations. A summary adds no
 *     evidence: an answer counts only for the probes it was given on.
 *  5. Language: the contrast sets (./contrast.ts) are the only evidence for LANG-001 and
 *     OPS-001, and a vocabulary finding sits beside WP-001's own reading, never added to it.
 *  6. Leads, never findings: two rivals both strong ("cannot tell apart yet"), one underlying
 *     difficulty showing in two topics, and the reading-load pattern (r1 defect R6: it now uses the
 *     same quarantine, eligibility, grade and first-sight rules as the reader).
 */
import { independence } from "@/learning/independence";
import { readManifestation, type Observation, type ReadingR2, type Stage } from "./reader";
import { inPlace, readOrigin, type OriginReading } from "./origin";
import {
  readContrasts,
  type ContrastAnswer,
  type ContrastReading,
  type ContrastSet,
} from "./contrast";
import { eligible, type Mode, type TaxonomyR2 } from "./taxonomy";

export type LeadR2 =
  | { kind: "cannot-tell-apart"; a: string; b: string }
  | { kind: "same-underlying-in-two-topics"; underlying: string; manifestations: string[] }
  | { kind: "reading-load"; wordyWrong: number; plainRight: number };

export type UnderlyingSummary = {
  underlying: string;
  strongest: Stage;
  /** Manifestations at possible or beyond. */
  showing: string[];
};

export type AcrossR2 = {
  readings: ReadingR2[];
  origins: OriginReading[];
  underlying: UnderlyingSummary[];
  language: ContrastReading;
  leads: LeadR2[];
};

const RANK: Record<Stage, number> = {
  "not supported": 0,
  "no conclusion": 1,
  resolved: 2,
  possible: 3,
  likely: 4,
  persistent: 5,
};
const STRONG: readonly Stage[] = ["likely", "persistent"];

export type AcrossOptions = {
  grade?: number;
  mode?: Mode;
  contrastAnswers?: readonly ContrastAnswer[];
  contrastSets?: readonly ContrastSet[];
};

export function readAcrossR2(
  t: TaxonomyR2,
  observations: readonly Observation[],
  opts: AcrossOptions = {},
): AcrossR2 {
  const ctx = { grade: opts.grade, mode: opts.mode ?? "simulation" };
  const owners = new Map(t.errorPatterns.map((e) => [e.code, e.of]));
  // "In place" needs right answers after the last gap answer on its own questions, and the
  // prerequisite not itself reading likely or persistent. Removing one can change a dependant's
  // reading, so this is settled by repeating until nothing changes (the chains are short).
  const placed = new Set(
    t.manifestations.filter((m) => inPlace(m.id, t.probes, observations, ctx)).map((m) => m.id),
  );
  const language = readContrasts(
    opts.contrastAnswers ?? [],
    opts.contrastSets ?? [],
    ctx.mode,
    opts.grade,
  );
  const readAll = () =>
    t.manifestations.map((m) => {
      const r = readManifestation(m.id, t.probes, observations, {
        ...ctx,
        stillDevelopingUntilGrade: m.development.stillDevelopingUntilGrade,
        rivals: m.rivals.map((x) => x.id),
        prerequisites: m.prerequisites.map((p) => p.id),
        prerequisitesInPlace: [...placed],
        owners,
      });
      // Contrast-only manifestations take their stage from the contrast sets alone.
      if (m.contrastOnly && language.manifestation === m.id && language.stage !== "no conclusion")
        return {
          ...r,
          stage: language.stage,
          why: [...r.why, `from the contrast sets: ${language.explanation}`, ...language.why],
        };
      return r;
    });
  let readings = readAll();
  for (let round = 0; round < t.manifestations.length; round++) {
    const strong = readings.filter(
      (r) => placed.has(r.manifestationId) && STRONG.includes(r.stage),
    );
    if (!strong.length) break;
    strong.forEach((r) => placed.delete(r.manifestationId));
    readings = readAll();
  }
  const byId = new Map(readings.map((r) => [r.manifestationId, r]));
  const origins: OriginReading[] = [];
  for (const m of t.manifestations)
    for (const p of m.prerequisites) {
      const o = readOrigin(
        byId.get(m.id)!,
        byId.get(p.id)!,
        t.probes,
        observations,
        ctx,
        placed.has(p.id),
      );
      if (o.origin !== "not applicable") origins.push(o);
    }
  const underlying = t.underlying.map((u) => {
    const rs = u.manifestations.map((id) => byId.get(id)!).filter(Boolean);
    const strongest = rs.reduce<Stage>(
      (s, r) => (RANK[r.stage] > RANK[s] ? r.stage : s),
      "not supported",
    );
    return {
      underlying: u.id,
      strongest,
      showing: rs.filter((r) => RANK[r.stage] >= RANK.possible).map((r) => r.manifestationId),
    };
  });
  const leads: LeadR2[] = [];
  const pairs = new Set<string>();
  for (const m of t.manifestations) {
    if (!STRONG.includes(byId.get(m.id)!.stage)) continue;
    for (const r of m.rivals) {
      const other = byId.get(r.id);
      if (!other || !STRONG.includes(other.stage)) continue;
      const [a, b] = [m.id, r.id].sort();
      if (pairs.has(a + b)) continue;
      pairs.add(a + b);
      leads.push({ kind: "cannot-tell-apart", a, b });
    }
  }
  for (const u of t.underlying) {
    const strong = u.manifestations.filter((id) => STRONG.includes(byId.get(id)!.stage));
    if (strong.length >= 2)
      leads.push({
        kind: "same-underlying-in-two-topics",
        underlying: u.id,
        manifestations: strong,
      });
  }
  const lead = readingLoad(t, observations, ctx);
  if (lead) leads.push(lead);
  return { readings, origins, underlying, language, leads };
}

/**
 * The reading-load lead (LANG-001's old r1 signal): wrong on at least 3 high-reading questions of
 * at least 2 kinds, right on at least 2 low-reading ones, never wrong on a low-reading one. The
 * same rules as the reader decide what counts. A lead to try the contrast sets, never a finding.
 */
function readingLoad(
  t: TaxonomyR2,
  observations: readonly Observation[],
  ctx: { grade?: number; mode: Mode },
): LeadR2 | null {
  const byId = new Map(t.probes.map((p) => [p.id, p]));
  const seen = new Set<string>();
  let wordyWrong = 0;
  let plainRight = 0;
  let plainWrong = 0;
  const kinds = new Set<string>();
  for (const o of [...observations].sort((a, b) => a.at.getTime() - b.at.getTime())) {
    const first = !seen.has(o.questionKey);
    seen.add(o.questionKey);
    const p = byId.get(o.probeId);
    if (!p || !first || !eligible(p, ctx.mode) || !independence(o.facts).independent) continue;
    if (ctx.grade !== undefined && p.grade > ctx.grade) continue;
    const right = o.response === "correct";
    if (p.languageLoad === "high" && !right) {
      wordyWrong++;
      kinds.add(p.id);
    } else if (p.languageLoad === "low") {
      if (right) plainRight++;
      else plainWrong++;
    }
  }
  return wordyWrong >= 3 && kinds.size >= 2 && plainRight >= 2 && plainWrong === 0
    ? { kind: "reading-load", wordyWrong, plainRight }
    : null;
}
