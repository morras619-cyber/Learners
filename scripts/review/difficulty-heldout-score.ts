/**
 * MIF2: score a held-out difficulty set against the reader (simulation only; nothing in the app
 * calls this). Usage: npx tsx --tsconfig tsconfig.json scripts/review/difficulty-heldout-score.ts
 * data/simulation/difficulty/heldout-cases-4.json [teacher]. With "teacher", the case author's
 * teacher stage is used instead of the literal policy stage. Fixed before set 4 was seen; the
 * only changes since are typing and the argument in place of an environment variable.
 */
import { readFileSync } from "node:fs";
import { readAcross } from "@/teaching/difficulty/across";
import type { Observation } from "@/teaching/difficulty/hypotheses";
import { readTaxonomy, allProbes } from "@/teaching/difficulty/taxonomy";

type Exp = { stage: string; stillDeveloping: boolean };
type Case = {
  id: string;
  scenario?: string;
  grade?: number;
  observations: (Omit<Observation, "at"> & { day: number })[];
  expected: Record<string, Exp>;
};
const t = readTaxonomy();
const probeGrade = new Map(allProbes(t).map((p) => [p.id, p.grade]));
const cases = (JSON.parse(readFileSync(process.argv[2], "utf8")) as { cases: Case[] }).cases;
const FIELD = process.argv[3] === "teacher" ? "teacherStage" : "stage";
for (const c of cases)
  for (const e of Object.values(c.expected))
    (e as Record<string, unknown>).stage = (e as Record<string, unknown>)[FIELD] ?? e.stage;
const POS = ["likely", "persistent"],
  OPEN = ["no conclusion", "possible"];
let defExp = 0,
  defOk = 0,
  defGot = 0,
  negExp = 0,
  n = 0,
  exact = 0,
  tp = 0,
  fp = 0,
  fn = 0,
  uncExp = 0,
  uncOk = 0,
  resExp = 0,
  resOk = 0,
  resPremature = 0,
  devN = 0,
  devOk = 0,
  aboveGrade = 0,
  openN = 0,
  proposed = 0,
  obsTotal = 0;
const byScenario = new Map<string, [number, number]>();
for (const c of cases) {
  obsTotal += c.observations.length;
  const obs: Observation[] = c.observations.map((o, i) => ({
    ...o,
    at: new Date(Date.UTC(2026, 10, o.day, 7, 0, i)),
  }));
  const { readings } = readAcross(t, obs, c.grade);
  for (const r of readings) {
    if (r.nextProbe && c.grade !== undefined && (probeGrade.get(r.nextProbe) ?? 0) > c.grade)
      aboveGrade++;
  }
  for (const [id, e] of Object.entries(c.expected)) {
    const r = readings.find((x) => x.difficultyId === id);
    if (!r) {
      console.log("UNKNOWN", c.id, id);
      continue;
    }
    n++;
    const same = r.stage === e.stage;
    if (same) exact++;
    const s = byScenario.get(c.scenario ?? "?") ?? [0, 0];
    s[1]++;
    if (same) s[0]++;
    byScenario.set(c.scenario ?? "?", s);
    const ep = POS.includes(e.stage),
      gp = POS.includes(r.stage);
    const DEF = ["likely", "persistent", "resolved", "not supported"];
    if (!ep) negExp++;
    if (DEF.includes(e.stage)) {
      defExp++;
      if (DEF.includes(r.stage)) defOk++;
    }
    if (DEF.includes(r.stage)) defGot++;
    if (ep && gp) tp++;
    else if (!ep && gp) fp++;
    else if (ep && !gp) fn++;
    if (OPEN.includes(e.stage)) {
      uncExp++;
      if (OPEN.includes(r.stage)) uncOk++;
    }
    if (e.stage === "resolved") {
      resExp++;
      if (r.stage === "resolved") resOk++;
    } else if (r.stage === "resolved") resPremature++;
    devN++;
    if (r.stillDeveloping === e.stillDeveloping) devOk++;
    if (OPEN.includes(r.stage) && r.stage === "possible") {
      openN++;
      if (r.nextProbe) proposed++;
    }
    console.log(
      same ? "AGREE " : "DIFFER",
      c.id,
      c.scenario ?? "",
      id,
      "expected:",
      e.stage,
      "got:",
      r.stage,
      r.notRuledOut.length ? "open: " + r.notRuledOut.join(",") : "",
    );
  }
}
const pct = (a: number, b: number) => (b ? `${a}/${b} (${Math.round((100 * a) / b)}%)` : "n/a");
console.log("\n--- scores ---");
console.log("exact stage agreement", pct(exact, n));
console.log(
  "targeted-teaching conclusions (likely/persistent): precision",
  pct(tp, tp + fp),
  "recall",
  pct(tp, tp + fn),
  "false positives",
  fp,
);
console.log(
  "appropriate uncertainty (expected no conclusion/possible, reader also open)",
  pct(uncOk, uncExp),
);
console.log("resolution accuracy", pct(resOk, resExp), "premature 'resolved'", resPremature);
console.log(
  "developmental: stillDeveloping matches",
  pct(devOk, devN),
  "; proposed questions above the child's grade",
  aboveGrade,
);
console.log(
  "efficiency: answers per case",
  (obsTotal / cases.length).toFixed(1),
  "; 'possible' readings with a next separating question",
  pct(proposed, openN),
);
const fpRate = negExp ? fp / negExp : 0;
console.log(
  "coverage: expected definite conclusions the reader also reached",
  pct(defOk, defExp),
  "; readings with any definite conclusion",
  pct(defGot, n),
);
console.log("false-positive rate (positives among expected non-positives)", pct(fp, negExp));
const prec = tp + fp ? tp / (tp + fp) : 1,
  rec = tp + fn ? tp / (tp + fn) : 1,
  unc = uncExp ? uncOk / uncExp : 1;
const T = (ok: boolean) => (ok ? "meets" : "BELOW");
console.log(
  `provisional engineering targets (internal, not validated effectiveness): precision>=95% ${T(prec >= 0.95)}; recall>=85% ${T(rec >= 0.85)}; FP<=5% ${T(fpRate <= 0.05)}; uncertainty>=95% ${T(unc >= 0.95)}`,
);
console.log("by scenario:", [...byScenario].map(([k, [a, b]]) => `${k} ${a}/${b}`).join("; "));
