/**
 * MIF2 r2: score a held-out difficulty set against the r2 reader (simulation only; nothing in the
 * app calls this). Usage:
 *   npx tsx --tsconfig tsconfig.json scripts/review/difficulty-heldout-score-r2.ts <cases.json> [field]
 * `field` picks the expected stage to score against (default "stage"; set 4 also has
 * "teacherStage"). The scoring policy is docs/standards/difficulty-scoring-policy-r2.md, frozen with
 * the reader before set 5 was commissioned (freeze r2).
 *
 * Two false-positive figures are kept apart (founder, MIF2 r2):
 *  - false-positive RATE: positives among readings expected NOT positive, FP / (FP + TN). This is
 *    the conventional figure the "at most 5% false positives" target is judged on;
 *  - false DISCOVERY proportion: incorrect conclusions among all positive conclusions,
 *    FP / (TP + FP) = 1 - precision. The precision target (95%) already bounds it at 5%.
 */
import { readFileSync } from "node:fs";
import { readAcrossR2, type AcrossR2 } from "@/teaching/difficulty/r2/across";
import {
  readContrastFile,
  type ContrastAnswer,
  type Representation,
} from "@/teaching/difficulty/r2/contrast";
import type { Observation } from "@/teaching/difficulty/r2/reader";
import { eligible, readTaxonomyR2 } from "@/teaching/difficulty/r2/taxonomy";
import type { AnswerFacts } from "@/learning/independence";

type Obs = {
  day: number;
  probeId: string;
  questionKey: string;
  response: string;
  facts: AnswerFacts;
};
type CObs = {
  day: number;
  set: string;
  representation: Representation;
  response: string;
  facts: AnswerFacts;
};
type Exp = {
  stage: string;
  stillDeveloping?: boolean;
  origin?: { prerequisite: string; origin: string };
  [field: string]: unknown;
};
type Case = {
  id: string;
  scenario?: string;
  grade?: number;
  observations: Obs[];
  contrastAnswers?: CObs[];
  expected: Record<string, Exp>;
  language?: { explanation: string | null; stage: string };
  profile?: { responses: Record<string, string>; target: Record<string, string> };
};

const t = readTaxonomyR2();
const sets = readContrastFile().sets;
const probeById = new Map(t.probes.map((p) => [p.id, p]));
const cases = (JSON.parse(readFileSync(process.argv[2], "utf8")) as { cases: Case[] }).cases;
const FIELD = process.argv[3] ?? "stage";
const POS = ["likely", "persistent"];
const OPEN = ["no conclusion", "possible"];
const DEF = ["likely", "persistent", "resolved", "not supported"];
const when = (day: number, i: number) => new Date(Date.UTC(2026, 10, day, 7, 0, i));
const toObs = (os: Obs[]): Observation[] => os.map((o, i) => ({ ...o, at: when(o.day, i) }));
const toC = (cs: CObs[] = []): ContrastAnswer[] =>
  cs.map((c, i) => ({ ...c, at: when(c.day, 500 + i) }));
const read = (c: Case, obs: Observation[]): AcrossR2 =>
  readAcrossR2(t, obs, {
    grade: c.grade,
    contrastAnswers: toC(c.contrastAnswers),
    contrastSets: sets,
  });

const k = {
  n: 0,
  exact: 0,
  tp: 0,
  fp: 0,
  fn: 0,
  tn: 0,
  uncExp: 0,
  uncOk: 0,
  resExp: 0,
  resOk: 0,
  resPremature: 0,
  devN: 0,
  devOk: 0,
  defExp: 0,
  defOk: 0,
  defGot: 0,
  openN: 0,
  informative: 0,
  aboveGrade: 0,
  oriN: 0,
  oriOk: 0,
  causal: 0,
  coexistAsCause: 0,
  langN: 0,
  langOk: 0,
  obs: 0,
};
const byScenario = new Map<string, [number, number]>();
for (const c of cases) {
  const obs = toObs(c.observations);
  k.obs += obs.length;
  const a = read(c, obs);
  // Every proposal counts: readings, origins and the contrast sets (review of r2, finding 9).
  const above = (g: number | undefined) => c.grade !== undefined && (g ?? 0) > c.grade;
  for (const r of a.readings)
    if (r.nextProbe && above(probeById.get(r.nextProbe)?.grade)) k.aboveGrade++;
  for (const o of a.origins)
    if (o.nextProbe && above(probeById.get(o.nextProbe)?.grade)) k.aboveGrade++;
  if (a.language.next && above(sets.find((s) => s.id === a.language.next!.set)?.grade))
    k.aboveGrade++;
  for (const o of a.origins) if (o.causeEstablished !== false) k.causal++;
  for (const [id, e] of Object.entries(c.expected)) {
    const r = a.readings.find((x) => x.manifestationId === id);
    const want = (e[FIELD] as string | undefined) ?? e.stage;
    // An expected reading the reader does not know is a broken case file, never a silent skip.
    if (!r) throw new Error(`case ${c.id}: unknown manifestation ${id}`);
    k.n++;
    const same = r.stage === want;
    if (same) k.exact++;
    const s = byScenario.get(c.scenario ?? "?") ?? [0, 0];
    s[1]++;
    if (same) s[0]++;
    byScenario.set(c.scenario ?? "?", s);
    const ep = POS.includes(want);
    const gp = POS.includes(r.stage);
    if (ep && gp) k.tp++;
    else if (!ep && gp) k.fp++;
    else if (ep && !gp) k.fn++;
    else k.tn++;
    if (OPEN.includes(want)) {
      k.uncExp++;
      if (OPEN.includes(r.stage)) k.uncOk++;
    }
    if (DEF.includes(want)) {
      k.defExp++;
      if (DEF.includes(r.stage)) k.defOk++;
    }
    if (DEF.includes(r.stage)) k.defGot++;
    if (want === "resolved") {
      k.resExp++;
      if (r.stage === "resolved") k.resOk++;
    } else if (r.stage === "resolved") k.resPremature++;
    if (e.stillDeveloping !== undefined) {
      k.devN++;
      if (r.stillDeveloping === e.stillDeveloping) k.devOk++;
    }
    if (r.stage === "possible") {
      k.openN++;
      if (r.nextProbe) k.informative++;
    }
    let oriNote = "";
    if (e.origin) {
      k.oriN++;
      const o = a.origins.find(
        (x) => x.manifestationId === id && x.prerequisite === e.origin!.prerequisite,
      );
      const got = o?.origin ?? "not applicable";
      if (got === e.origin.origin) k.oriOk++;
      if (e.origin.origin === "both present" && got === "prerequisite gap") k.coexistAsCause++;
      oriNote = ` origin expected: ${e.origin.origin} got: ${got}`;
    }
    console.log(
      same ? "AGREE " : "DIFFER",
      c.id,
      c.scenario ?? "",
      id,
      "expected:",
      want,
      "got:",
      r.stage,
      r.notRuledOut.length ? "open: " + r.notRuledOut.join(",") : "",
      oriNote,
    );
  }
  if (c.language) {
    k.langN++;
    const ok =
      a.language.explanation === c.language.explanation && a.language.stage === c.language.stage;
    if (ok) k.langOk++;
    console.log(
      ok ? "AGREE " : "DIFFER",
      c.id,
      "language expected:",
      c.language.explanation,
      c.language.stage,
      "got:",
      a.language.explanation,
      a.language.stage,
    );
  }
}

// ---- Diagnostic efficiency: adaptive questioning against a fixed order, on profile cases ----
function simulate(c: Case, choose: (a: AcrossR2, asked: Set<string>) => string | null) {
  const obs = toObs(c.observations);
  const asked = new Set(obs.map((o) => o.probeId));
  let day = Math.max(0, ...c.observations.map((o) => o.day));
  let questions = 0;
  const done = (a: AcrossR2) =>
    Object.entries(c.profile!.target).every(
      ([id, st]) => a.readings.find((r) => r.manifestationId === id)?.stage === st,
    );
  let a = read(c, obs);
  for (let sitting = 0; sitting < 4 && !done(a); sitting++) {
    day++;
    for (let q = 0; q < 2; q++) {
      const p = choose(a, asked);
      if (!p) break;
      asked.add(p);
      obs.push({
        at: when(day, 1000 + questions),
        probeId: p,
        questionKey: `${c.id}-sim-${questions}`,
        response: c.profile!.responses[p] ?? "correct",
        facts: { attempt: "first" },
      });
      questions++;
      a = read(c, obs);
    }
  }
  return { reached: done(a), questions };
}
const adaptive = (a: AcrossR2, asked: Set<string>) => {
  for (const o of a.origins) if (o.nextProbe) return o.nextProbe;
  const order = ["persistent", "likely", "possible", "no conclusion"];
  const open = a.readings
    .filter((r) => r.nextProbe)
    .sort((x, y) => order.indexOf(x.stage) - order.indexOf(y.stage));
  return open.find((r) => !asked.has(r.nextProbe!))?.nextProbe ?? open[0]?.nextProbe ?? null;
};
const fixedOrder = (grade: number | undefined) => (_a: AcrossR2, asked: Set<string>) =>
  t.probes.find(
    (p) =>
      !asked.has(p.id) && eligible(p, "simulation") && (grade === undefined || p.grade <= grade),
  )?.id ?? null;
const prof = cases.filter((c) => c.profile);
const eff = { n: prof.length, aReached: 0, aQ: 0, fReached: 0, fQ: 0 };
for (const c of prof) {
  const x = simulate(c, adaptive);
  const y = simulate(c, fixedOrder(c.grade));
  if (x.reached) eff.aReached++;
  if (y.reached) eff.fReached++;
  eff.aQ += x.questions;
  eff.fQ += y.questions;
  console.log(
    `EFFICIENCY ${c.id} adaptive: ${x.reached ? "reached" : "not reached"} in ${x.questions}; fixed order: ${y.reached ? "reached" : "not reached"} in ${y.questions}`,
  );
}

const pct = (a: number, b: number) => (b ? `${a}/${b} (${Math.round((100 * a) / b)}%)` : "n/a");
const ratio = (a: number, b: number) => (b ? a / b : null);
console.log("\n--- scores (policy r2) ---");
console.log("readings scored", k.n, "; field", FIELD);
console.log("exact stage agreement", pct(k.exact, k.n));
console.log(
  "precision (likely/persistent)",
  pct(k.tp, k.tp + k.fp),
  "; recall",
  pct(k.tp, k.tp + k.fn),
);
console.log("false-positive RATE, FP / (FP + TN)", pct(k.fp, k.fp + k.tn));
console.log("false DISCOVERY proportion, FP / (TP + FP) = 1 - precision", pct(k.fp, k.tp + k.fp));
console.log("appropriate uncertainty (expected open, reader open)", pct(k.uncOk, k.uncExp));
console.log(
  "coverage: expected definite conclusions reached",
  pct(k.defOk, k.defExp),
  "; readings with any definite conclusion",
  pct(k.defGot, k.n),
);
console.log("resolution", pct(k.resOk, k.resExp), "; premature 'resolved'", k.resPremature);
console.log(
  "stillDeveloping matches",
  pct(k.devOk, k.devN),
  "; proposed questions above the child's grade",
  k.aboveGrade,
);
console.log(
  "efficiency: answers per case",
  (k.obs / Math.max(1, cases.length)).toFixed(1),
  "; 'possible' readings with an informative next question",
  pct(k.informative, k.openN),
);
console.log(
  "efficiency (profile cases): adaptive reached the target",
  pct(eff.aReached, eff.n),
  "with",
  eff.n ? (eff.aQ / eff.n).toFixed(1) : "n/a",
  "questions per case; fixed order",
  pct(eff.fReached, eff.n),
  "with",
  eff.n ? (eff.fQ / eff.n).toFixed(1) : "n/a",
);
console.log(
  "prerequisite reasoning: origin agreement",
  pct(k.oriOk, k.oriN),
  "; coexistence read as a gap",
  k.coexistAsCause,
  "; causal claims",
  k.causal,
);
console.log("language contrasts: explanation and stage agreement", pct(k.langOk, k.langN));
// With an empty denominator a target is "n/a", never met by default.
const T = (x: number | null, ok: (v: number) => boolean) =>
  x === null ? "n/a" : ok(x) ? "meets" : "BELOW";
console.log(
  `provisional engineering targets (internal, not validated effectiveness): precision>=95% ${T(ratio(k.tp, k.tp + k.fp), (v) => v >= 0.95)}; recall>=85% ${T(ratio(k.tp, k.tp + k.fn), (v) => v >= 0.85)}; FP rate<=5% ${T(ratio(k.fp, k.fp + k.tn), (v) => v <= 0.05)}; uncertainty>=95% ${T(ratio(k.uncOk, k.uncExp), (v) => v >= 0.95)}`,
);
console.log("by scenario:", [...byScenario].map(([s, [x, y]]) => `${s} ${x}/${y}`).join("; "));
