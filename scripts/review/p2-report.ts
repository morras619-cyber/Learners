/**
 * Phase 3, priority 2 (Grade 6 fractions milestone): adaptive follow-up against fixed rounds, on
 * the same learners and in the same units as the hidden-set report, with the trade-off between
 * identification, false diagnoses, unresolved cases and question burden.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/p2-report.ts
 *
 * Writes docs/review/simulation/phase3/p2-results.md. Hidden set 1 is a DEVELOPMENT set now
 * (labelled "seen"). Internal development and testing only. Made-up learners.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { RUN_SEEDS } from "@/simulation/run";
import { s1Members, scenarioMembers, stressMembers } from "@/simulation/dx/population";
import { runCalendar, type Calendar, type DxRun } from "@/simulation/dx/run";
import { activeBeliefs } from "@/simulation/dx/evaluate/accuracy";
import type { Belief } from "@/simulation/learner/profile";
import { hiddenSetSchema, toMember, type HiddenLearner } from "@/simulation/hidden/schema";
import {
  checkExpectations,
  measure,
  multiple,
  outcomeOf,
  stats,
} from "@/simulation/hidden/evaluate";
import { diagnose3, type Options3 } from "@/simulation/dx3/run3";
import { ADAPTIVE, type AdaptiveRules } from "@/simulation/dx3/system/adaptive";
import type { Judge } from "@/simulation/dx3/system/model3";
import { BANK_FROZEN, BANK_P1, coreOnly } from "@/simulation/dx3/system/questions";

const PERCENT_CODES = new Set(["PERCENT_AS_PLAIN_NUMBER", "PERCENT_FROM_DIGITS"]);
const judgeFor = (c: string): Judge => (PERCENT_CODES.has(c) ? "pattern" : "frozen");
const CORE = coreOnly(BANK_P1);

export const VARIANTS: { name: string; why: string; opts: Options3 }[] = [
  {
    name: "A frozen",
    why: "frozen questions, frozen judge, fixed rounds (DX v2)",
    opts: { bank: BANK_FROZEN },
  },
  {
    name: "C fixed rounds",
    why: "priority 1 working version: new percentage questions (ordering included), pattern judge for percentages, fixed rounds judged one at a time",
    opts: { bank: BANK_P1, judgeFor },
  },
  {
    name: "E adaptive, core",
    why: "adaptive follow-up; core questions only (the percentage ordering, a teacher-check question, left out)",
    opts: { bank: CORE, judgeFor, adaptive: ADAPTIVE },
  },
  {
    name: "F adaptive + ordering",
    why: "as E, with the teacher-check percentage ordering question",
    opts: { bank: BANK_P1, judgeFor, adaptive: ADAPTIVE },
  },
];

const SWEEP: { name: string; rules: Partial<AdaptiveRules> }[] = [
  { name: "proposed (5 per mix-up a day, 8 a day, 30 a run, stop below 0.1)", rules: {} },
  { name: "4 per mix-up a day, 6 a day", rules: { perCodePerDay: 4, perDay: 6 } },
  {
    name: "4 per mix-up a day, 6 a day, stop below 0.2 (first proposal)",
    rules: { perCodePerDay: 4, perDay: 6, minChance: 0.2 },
  },
  { name: "3 per mix-up a day", rules: { perCodePerDay: 3 } },
  { name: "run cap 20", rules: { perRun: 20 } },
  { name: "stop sooner (below 0.2)", rules: { minChance: 0.2 } },
  { name: "stop sooner (below 0.3)", rules: { minChance: 0.3 } },
  { name: "stop after 2 unsettled answers", rules: { maxUninformative: 2 } },
  { name: "evidence kept 3 days", rules: { evidenceDays: 3 } },
];

type Pop = { name: string; cals: { cal: Calendar; learner?: HiddenLearner }[] };
const cal = (m: { profile: Calendar["profile"]; traits: Calendar["traits"] }) =>
  RUN_SEEDS.map((s) => ({ cal: runCalendar(m.profile, s, m.traits) }));
const seal = JSON.parse(readFileSync("data/simulation/hidden/set-1.seal.json", "utf8"));
const hidden = hiddenSetSchema.parse(JSON.parse(readFileSync(seal.file, "utf8")));
const POPS: Pop[] = [
  { name: "S1 population", cals: s1Members().flatMap(cal) },
  { name: "S1 guessers, new guess styles", cals: stressMembers().flatMap(cal) },
  { name: "DX scenarios", cals: scenarioMembers().flatMap(cal) },
  {
    name: "Hidden set 1 (seen: now development)",
    cals: hidden.learners.flatMap((l) => {
      const { profile, traits } = toMember(l);
      return hidden.seeds.map((s) => ({ cal: runCalendar(profile, s, traits), learner: l }));
    }),
  },
];
const HP = POPS[3];

const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : "n/a");
const row = (cells: (string | number)[]) => `| ${cells.join(" | ")} |`;
const perRun = (r: DxRun) => r.days.reduce((n, d) => n + d.probesAsked, 0);

function byMixUp(runs: DxRun[]) {
  const out = new Map<
    Belief,
    { total: number; likely: number; unresolved: number; missed: number }
  >();
  for (const run of runs)
    for (const d of run.days)
      for (const b of activeBeliefs(run, d)) {
        const t = out.get(b) ?? { total: 0, likely: 0, unresolved: 0, missed: 0 };
        const o = outcomeOf(d.dx, b);
        t.total++;
        if (o === "likely") t.likely++;
        else if (o === "insufficient" || o === "worth_investigating") t.unresolved++;
        else t.missed++;
        out.set(b, t);
      }
  return out;
}

/** Questions about a mix-up up to its first "likely" (per run and mix-up). */
function toLikely(runs: DxRun[]): number[] {
  const out: number[] = [];
  for (const run of runs)
    for (const s of Object.values(run.codes)) {
      const first = run.days.find((d) => d.dx[s.code] === "likely")?.day;
      if (first !== undefined && s.probes.length)
        out.push(s.probes.filter((p) => p.day <= first).length);
    }
  return out;
}

function summary(runs: DxRun[]) {
  const m = measure(runs, "DX");
  const per = runs.map(perRun);
  const days = runs.flatMap((r) => r.days.map((d) => d.probesAsked));
  return {
    m,
    per: stats(per),
    over30: per.filter((x) => x > 30).length,
    maxDay: Math.max(...days),
  };
}

const t0 = Date.now();
const results = new Map<string, Map<string, DxRun[]>>();
for (const v of VARIANTS) {
  const m = new Map<string, DxRun[]>();
  for (const p of POPS)
    m.set(
      p.name,
      p.cals.map((c) => diagnose3(c.cal, v.opts)),
    );
  results.set(v.name, m);
}
const allRuns = (name: string) => POPS.flatMap((p) => results.get(name)!.get(p.name)!);

const L: string[] = [];
L.push(
  "# Phase 3, priority 2: adaptive follow-up, against fixed rounds",
  "",
  "Simulation only: made-up learners. Generated by `scripts/review/p2-report.ts`. Units as in the hidden-set report: **learner-day** (one learner, one seed, one day) for false diagnoses; **held mix-up-day** (a mix-up truly held and showing that day) for identified, unresolved (worth investigating or insufficient evidence) and missed (nothing, or only observed). **Confirmation questions** are the extra questions the diagnosis asks, on top of the calendar's practice questions.",
  "",
  "Hidden set 1 has been run once and read; it is now a development set (labelled **seen**). Only a fresh hidden set 2 can judge the final result. No chance or weight in this report is a real-world confidence level.",
  "",
  "## Variants",
  "",
  ...VARIANTS.map((v) => `- **${v.name}**: ${v.why}.`),
  "",
  "## 1. The trade-off, all populations together",
  "",
  row([
    "Variant",
    "False-diagnosis learner-days",
    "Held mix-up-days",
    "identified",
    "unresolved",
    "missed (incl. noticed only)",
    "Questions per run: mean",
    "median",
    "most",
    "most in one day",
    "Runs over 30",
  ]),
  row(Array(11).fill("---")),
);
for (const v of VARIANTS) {
  const { m, per, over30, maxDay } = summary(allRuns(v.name));
  L.push(
    row([
      v.name,
      `${m.falseDays} of ${m.learnerDays}`,
      m.heldDays.total,
      pct(m.heldDays.correct, m.heldDays.total),
      pct(m.heldDays.unresolved, m.heldDays.total),
      pct(m.heldDays.missed + m.heldDays.noticedOnly, m.heldDays.total),
      per.mean.toFixed(1),
      per.median,
      per.max,
      maxDay,
      over30,
    ]),
  );
}
L.push("");

L.push(
  "## 2. By population",
  "",
  row([
    "Population",
    "Variant",
    "False-diagnosis learner-days",
    "identified",
    "unresolved",
    "missed",
    "Questions per run: mean / most",
  ]),
  row(Array(7).fill("---")),
);
for (const p of POPS)
  for (const v of VARIANTS) {
    const runs = results.get(v.name)!.get(p.name)!;
    const { m, per } = summary(runs);
    L.push(
      row([
        p.name,
        v.name,
        `${m.falseDays} of ${m.learnerDays} (${pct(m.falseDays, m.learnerDays)})`,
        pct(m.heldDays.correct, m.heldDays.total),
        pct(m.heldDays.unresolved, m.heldDays.total),
        pct(m.heldDays.missed + m.heldDays.noticedOnly, m.heldDays.total),
        `${per.mean.toFixed(1)} / ${per.max}`,
      ]),
    );
  }
L.push("");

L.push(
  "## 3. By mix-up (all populations together)",
  "",
  "Share of held mix-up-days identified / unresolved / missed.",
  "",
  row(["Mix-up", ...VARIANTS.map((v) => v.name)]),
  row(["---", ...VARIANTS.map(() => "---")]),
);
const mix = new Map(VARIANTS.map((v) => [v.name, byMixUp(allRuns(v.name))]));
for (const b of [...mix.get(VARIANTS[0].name)!.keys()].sort())
  L.push(
    row([
      b,
      ...VARIANTS.map((v) => {
        const t = mix.get(v.name)!.get(b)!;
        return `${pct(t.likely, t.total)} / ${pct(t.unresolved, t.total)} / ${pct(t.missed, t.total)}`;
      }),
    ]),
  );
L.push("");

L.push(
  "## 4. Questions until a mix-up is identified",
  "",
  row(["Variant", "Mix-ups identified (run x mix-up)", "questions to identify: median", "most"]),
  row(Array(4).fill("---")),
);
for (const v of VARIANTS) {
  const s = stats(toLikely(allRuns(v.name)));
  L.push(row([v.name, s.n, s.median, s.max]));
}
L.push("");

L.push(
  "## 5. Learners holding several mix-ups (hidden set 1, seen)",
  "",
  "Runs where the learner holds two or more mix-ups; of the mix-ups that showed at all, how many were identified at least once.",
  "",
  row(["Variant", "Runs", "all found", "some found", "none found", "Mix-ups found / showing"]),
  row(Array(6).fill("---")),
);
for (const v of VARIANTS) {
  const runs = results.get(v.name)!.get(HP.name)!;
  const mm = multiple(runs.map((run, i) => ({ learner: HP.cals[i].learner!, run })));
  const showing = mm.filter((x) => x.showing > 0);
  L.push(
    row([
      v.name,
      showing.length,
      showing.filter((x) => x.found === x.showing).length,
      showing.filter((x) => x.found > 0 && x.found < x.showing).length,
      showing.filter((x) => x.found === 0).length,
      `${showing.reduce((n, x) => n + x.found, 0)} / ${showing.reduce((n, x) => n + x.showing, 0)}`,
    ]),
  );
}
L.push("");

L.push(
  "## 6. Hidden set 1 expectations (seen)",
  "",
  row(["Variant", "No false diagnosis", "Found in time", "Never likely", "End outcome"]),
  row(Array(5).fill("---")),
);
for (const v of VARIANTS) {
  const runs = results.get(v.name)!.get(HP.name)!;
  const checks = runs.flatMap((run, i) =>
    checkExpectations({ learner: HP.cals[i].learner!, run }, "DX"),
  );
  const k = (kind: string) => {
    const of = checks.filter((c) => c.kind === kind);
    return `${of.filter((c) => c.ok).length} of ${of.length}`;
  };
  L.push(
    row([v.name, k("false diagnosis"), k("found in time"), k("never likely"), k("end outcome")]),
  );
}
L.push("");

L.push(
  "## 7. Adaptive settings: the trade-off (variant F's questions, all populations)",
  "",
  "Each row changes one setting from the proposal. None of these is tuned on hidden set 2, which does not exist yet.",
  "",
  row([
    "Setting",
    "False-diagnosis learner-days",
    "identified",
    "unresolved",
    "Questions per run: mean",
    "most",
    "most in one day",
  ]),
  row(Array(7).fill("---")),
);
for (const s of SWEEP) {
  const opts: Options3 = { bank: BANK_P1, judgeFor, adaptive: { ...ADAPTIVE, ...s.rules } };
  const runs = POPS.flatMap((p) => p.cals.map((c) => diagnose3(c.cal, opts)));
  const { m, per, maxDay } = summary(runs);
  L.push(
    row([
      s.name,
      `${m.falseDays} of ${m.learnerDays}`,
      pct(m.heldDays.correct, m.heldDays.total),
      pct(m.heldDays.unresolved, m.heldDays.total),
      per.mean.toFixed(1),
      per.max,
      maxDay,
    ]),
  );
}
L.push("");

mkdirSync("docs/review/simulation/phase3", { recursive: true });
const path = "docs/review/simulation/phase3/p2-results.md";
writeFileSync(path, L.join("\n"));
execFileSync("npx", ["prettier", "--write", path], { stdio: "ignore" });
console.log(`Wrote ${path} in ${Math.round((Date.now() - t0) / 1000)} s.`);
