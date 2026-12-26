/**
 * Run the FROZEN diagnostic system (DX v2) ONCE on a sealed hidden test set, and record everything.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/hidden-run.ts
 *       the one real run on hidden set 1 (refuses if it has already run)
 *   npx tsx --tsconfig tsconfig.json scripts/review/hidden-run.ts --dry-run <practice-set.json>
 *       rehearse on a made-up practice set; output goes to the scratch folder given by
 *       DRY_RUN_OUT; refuses the sealed set
 *
 * Before running, it checks the frozen system's fingerprints and the hidden set's seal. Founder,
 * 10 December 2026: run once, no rule changes, keep every individual result.
 * Internal development and testing only.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RUN_SEEDS } from "@/simulation/run";
import { s1Members, scenarioMembers, stressMembers } from "@/simulation/dx/population";
import { diagnose, runCalendar } from "@/simulation/dx/run";
import { changedSince, fingerprint, MANIFESTS, type Manifest } from "@/simulation/frozen/manifest";
import { hiddenSetSchema, type HiddenSet } from "@/simulation/hidden/schema";
import {
  burden,
  checkExpectations,
  consistency,
  measure,
  multiple,
  outcomeOf,
  runSet,
  stats,
  type Check,
  type Measures,
  type Run,
} from "@/simulation/hidden/evaluate";
import type { Method } from "@/simulation/dx/evaluate/accuracy";
import { DEFAULT_TRAITS } from "@/simulation/dx/learner/dx-learner";

const SEAL = "data/simulation/hidden/set-1.seal.json";
const RESULTS_JSON = "data/simulation/hidden/set-1-results.json";
const REPORT = "docs/review/simulation/hidden-test/set-1-results.md";

const dry = process.argv.includes("--dry-run");
const seal = JSON.parse(readFileSync(SEAL, "utf8")) as { file: string; sha256: string };

// ---- integrity checks
// Hidden set 1 belongs to v2: it runs only on exactly that version (see V2_COMMIT).
const manifest = JSON.parse(readFileSync(MANIFESTS.v2, "utf8")) as Manifest;
const changed = changedSince(manifest);
if (changed.length) {
  console.error(`Frozen system has changed; not running:\n  ${changed.join("\n  ")}`);
  process.exit(1);
}
let setPath: string;
let outJson: string;
let outReport: string;
if (dry) {
  setPath = process.argv[process.argv.indexOf("--dry-run") + 1];
  const outDir = process.env.DRY_RUN_OUT;
  if (!setPath || !outDir) {
    console.error("Dry run needs a practice-set path and DRY_RUN_OUT.");
    process.exit(2);
  }
  if (fingerprint(setPath) === seal.sha256 || setPath.includes("hidden/set-")) {
    console.error("Refusing: a dry run must never use the sealed hidden set.");
    process.exit(1);
  }
  mkdirSync(outDir, { recursive: true });
  outJson = join(outDir, "results.json");
  outReport = join(outDir, "results.md");
} else {
  setPath = seal.file;
  outJson = RESULTS_JSON;
  outReport = REPORT;
  if (
    existsSync(RESULTS_JSON) ||
    existsSync(REPORT) ||
    existsSync("data/simulation/hidden/set-1-run.json")
  ) {
    console.error("Hidden set 1 has already been run once. Not running again.");
    process.exit(1);
  }
  if (fingerprint(setPath) !== seal.sha256) {
    console.error("Hidden set 1 does not match its seal. Not running.");
    process.exit(1);
  }
}
const set: HiddenSet = hiddenSetSchema.parse(JSON.parse(readFileSync(setPath, "utf8")));
const startedAt = new Date().toISOString();

// ---- the run (frozen system, unchanged)
const runs: Run[] = runSet(set);
const dxRuns = runs.map((r) => r.run);

// ---- comparison populations, same frozen system and same units
const cal = (m: {
  profile: Parameters<typeof runCalendar>[0];
  traits: Parameters<typeof runCalendar>[2];
}) => RUN_SEEDS.map((s) => diagnose(runCalendar(m.profile, s, m.traits)));
const compare: { name: string; runs: ReturnType<typeof cal> }[] = [
  { name: "S1 population (development)", runs: s1Members().flatMap(cal) },
  { name: "S1 guessers, new guess styles (development)", runs: stressMembers().flatMap(cal) },
  { name: "DX scenarios (development)", runs: scenarioMembers().flatMap(cal) },
  { name: "Hidden set 1 (unseen)", runs: dxRuns },
];
const METHODS = ["R0", "DX"] as const satisfies readonly Method[];

// ---- scoring
const checks: Record<Method, Check[]> = {
  R0: runs.flatMap((r) => checkExpectations(r, "R0")),
  DX: runs.flatMap((r) => checkExpectations(r, "DX")),
  "R0 Brain only": [],
  "R0 no-familiar": [],
};
const multi = multiple(runs);
const load = burden(runs);
const cons = consistency(runs, set.seeds);
const guessersNoMixUp = runs.filter((r) => r.learner.guesser && !r.learner.beliefs.length);
const guessersMixUp = runs.filter((r) => r.learner.guesser && r.learner.beliefs.length);
const others = runs.filter((r) => !r.learner.guesser && r.learner.beliefs.length);

// ---- report helpers
const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : "n/a");
const f1 = (x: number) => x.toFixed(1);
const row = (cells: (string | number)[]) => `| ${cells.join(" | ")} |`;
const settings = (l: HiddenSet["learners"][number]) => {
  const parts: string[] = [];
  for (const [d, v] of Object.entries(l.dims)) if (v && v !== "mid") parts.push(`${d} ${v}`);
  for (const k of ["memoriser", "guesser", "altForms", "careless", "learnsFromHelp"] as const)
    if (l[k]) parts.push(k);
  if (l.forgetsAfterDays !== null) parts.push(`forgets after ${l.forgetsAfterDays} days`);
  if (l.notTaught.length) parts.push(`not taught ${l.notTaught.join(", ")}`);
  for (const [k, v] of Object.entries(l.traits))
    if (v !== undefined && v !== false && v !== DEFAULT_TRAITS[k as keyof typeof DEFAULT_TRAITS])
      parts.push(`${k} ${v}`);
  return parts.join("; ") || "all mid, no behaviours";
};
function measureRows(m: Measures) {
  return [
    pct(m.falseDays, m.learnerDays),
    f1((100 * m.falseLikely) / m.learnerDays),
    pct(m.heldDays.correct, m.heldDays.total),
    pct(m.heldDays.unresolved, m.heldDays.total),
    pct(m.heldDays.noticedOnly, m.heldDays.total),
    pct(m.heldDays.missed, m.heldDays.total),
  ];
}
function checkTable(cs: Check[]) {
  const kinds = ["false diagnosis", "found in time", "never likely", "end outcome"] as const;
  return kinds.map((k) => {
    const of = cs.filter((c) => c.kind === k);
    return row([
      k,
      of.length,
      of.filter((c) => c.ok).length,
      pct(of.filter((c) => c.ok).length, of.length),
    ]);
  });
}

const L: string[] = [];
const push = (...xs: string[]) => L.push(...xs);

push(
  `# Hidden test set 1: results of the one run on the frozen diagnostic system`,
  ``,
  dry
    ? `**DRY RUN on a made-up practice set. Not the hidden set.**`
    : `Run once on ${startedAt.slice(0, 10)}. Founder approval, 10 December 2026 (Grade 6 fractions milestone, phase 2).`,
  ``,
  `Simulation only: made-up learners, no real child. These are simulation results, not evidence about real children. The test learners were written independently of the diagnostic rules, but they use the same simulated-learner model the rules were developed with.`,
  ``,
  `## 0. Integrity`,
  ``,
  `- Frozen system: all ${Object.keys(manifest.files).length} fingerprinted files matched before the run (manifest of ${manifest.frozenOn}). No rule, question, threshold or learner behaviour was changed.`,
  `- Hidden set: ${dry ? "(practice set)" : `matched its seal (SHA-256 ${seal.sha256.slice(0, 16)}...) before the run`}. ${set.learners.length} learners x ${set.seeds.length} seeds (${set.seeds.join(", ")}) = ${runs.length} runs.`,
  `- Run once. The script refuses a second run once these results exist. Every individual result is kept in \`${dry ? "results.json" : RESULTS_JSON}\`.`,
  ``,
  `## 1. Units and denominators`,
  ``,
  `Every rate below is a share of a stated unit, so populations of different sizes can be compared:`,
  ``,
  `- **learner-day:** one learner, one seed, one calendar day (days 0, 1, 2, 3, 4, 12). False diagnoses are counted per learner-day.`,
  `- **held mix-up-day:** one mix-up the learner truly holds and shows that day (taught, not forgotten, not dropped through help). Each is classed as correctly identified (likely), unresolved (worth investigating or insufficient evidence), noticed only (observed) or missed (nothing raised).`,
  `- **end mix-up:** the same, on day 12 only.`,
  `- **expectation check:** one of the independent author's expectations, for one seed.`,
  ``,
  `"R0" is the current Learners rules, read from the same runs; it can only say "likely" or nothing. "DX" is the frozen proposed model.`,
  ``,
);

// headline
const H = { R0: measure(dxRuns, "R0"), DX: measure(dxRuns, "DX") };
push(
  `## 2. Headline results on hidden set 1`,
  ``,
  `${H.DX.runs} runs, ${H.DX.learnerDays} learner-days, ${H.DX.heldDays.total} held mix-up-days, ${H.DX.end.total} end mix-ups.`,
  ``,
  row([
    "Method",
    "Learner-days with a false diagnosis",
    "False 'likely' per 100 learner-days",
    "Held mix-up-days: identified",
    "unresolved",
    "noticed only",
    "missed",
  ]),
  row(["---", "---", "---", "---", "---", "---", "---"]),
  ...METHODS.map((m) => row([m, ...measureRows(H[m])])),
  ``,
  `At the end (day 12), held mix-ups (DX): identified ${pct(H.DX.end.correct, H.DX.end.total)}, unresolved ${pct(H.DX.end.unresolved, H.DX.end.total)}, noticed only ${pct(H.DX.end.noticedOnly, H.DX.end.total)}, missed ${pct(H.DX.end.missed, H.DX.end.total)} (of ${H.DX.end.total}).`,
  ``,
  `Raw counts (DX): ${H.DX.falseDays} learner-days with a false diagnosis; ${H.DX.falseLikely} false "likely"; held mix-up-days ${H.DX.heldDays.correct} identified, ${H.DX.heldDays.unresolved} unresolved, ${H.DX.heldDays.noticedOnly} noticed only, ${H.DX.heldDays.missed} missed.`,
  ``,
);

// comparison
push(
  `## 3. Comparison with the development populations (same units)`,
  ``,
  `All rows use the frozen system and the same units. The populations differ in make-up (for example, the share of learners who hold mix-ups, and how hard they are to see), so a difference between rows is partly a difference in the learners.`,
  ``,
  row([
    "Population",
    "Method",
    "Runs",
    "Learner-days",
    "False-diagnosis learner-days",
    "False 'likely' per 100 learner-days",
    "Held mix-up-days",
    "identified",
    "unresolved",
    "noticed only",
    "missed",
  ]),
  row(["---", "---", "---", "---", "---", "---", "---", "---", "---", "---", "---"]),
);
for (const p of compare)
  for (const m of METHODS) {
    const x = measure(p.runs, m);
    const [fd, fl, ...held] = measureRows(x);
    push(row([p.name, m, x.runs, x.learnerDays, fd, fl, x.heldDays.total, ...held]));
  }
push(``);

// expectations
push(
  `## 4. The independent author's expectations`,
  ``,
  `"false diagnosis" is checked automatically for every run (nothing not held that day is ever "likely"). The others are the author's written expectations.`,
  ``,
);
for (const m of METHODS)
  push(
    `**${m}**`,
    ``,
    row(["Check", "Checks", "Met", "Share met"]),
    row(["---", "---", "---", "---"]),
    ...checkTable(checks[m]),
    ``,
  );

// multiple
const multiShowing = multi.filter((x) => x.showing >= 2);
push(
  `## 5. Several mix-ups in the same learner`,
  ``,
  `${new Set(multi.map((x) => x.id)).size} learners hold two or more mix-ups (${multi.length} runs). In ${multiShowing.length} runs, two or more of them showed on some day.`,
  ``,
  row(["Runs where, of the mix-ups that showed...", "Runs"]),
  row(["---", "---"]),
  row(["all were identified (likely)", multiShowing.filter((x) => x.found === x.showing).length]),
  row([
    "some but not all were identified",
    multiShowing.filter((x) => x.found > 0 && x.found < x.showing).length,
  ]),
  row(["none was identified", multiShowing.filter((x) => x.found === 0).length]),
  ``,
  row(["Learner", "Seed", "Mix-up", "Days it showed", "Strongest outcome while held"]),
  row(["---", "---", "---", "---", "---"]),
  ...multi.flatMap((x) => x.per.map((p) => row([x.id, x.seed, p.mixUp, p.showedOnDays, p.best]))),
  ``,
);

// guessing
const gN = measure(
  guessersNoMixUp.map((r) => r.run),
  "DX",
);
const gM = measure(
  guessersMixUp.map((r) => r.run),
  "DX",
);
const oM = measure(
  others.map((r) => r.run),
  "DX",
);
const gNR0 = measure(
  guessersNoMixUp.map((r) => r.run),
  "R0",
);
push(
  `## 6. Guessing`,
  ``,
  row([
    "Group (DX unless stated)",
    "Runs",
    "Learner-days with a false diagnosis",
    "Held mix-up-days",
    "identified",
    "unresolved",
    "noticed only",
    "missed",
  ]),
  row(["---", "---", "---", "---", "---", "---", "---", "---"]),
  row([
    "Guessers holding no mix-up",
    gN.runs,
    `${gN.falseDays} of ${gN.learnerDays} (${pct(gN.falseDays, gN.learnerDays)})`,
    "-",
    "-",
    "-",
    "-",
    "-",
  ]),
  row([
    "Guessers holding no mix-up, current rules (R0)",
    gNR0.runs,
    `${gNR0.falseDays} of ${gNR0.learnerDays} (${pct(gNR0.falseDays, gNR0.learnerDays)})`,
    "-",
    "-",
    "-",
    "-",
    "-",
  ]),
  row([
    "Guessers holding mix-ups",
    gM.runs,
    `${gM.falseDays} of ${gM.learnerDays} (${pct(gM.falseDays, gM.learnerDays)})`,
    gM.heldDays.total,
    ...measureRows(gM).slice(2),
  ]),
  row([
    "Non-guessers holding mix-ups",
    oM.runs,
    `${oM.falseDays} of ${oM.learnerDays} (${pct(oM.falseDays, oM.learnerDays)})`,
    oM.heldDays.total,
    ...measureRows(oM).slice(2),
  ]),
  ``,
);

// burden
const pr = stats(load.perRun);
const cq = stats(load.calendar);
const tl = stats(load.toLikely);
const tu = stats(load.toUnresolved);
push(
  `## 7. Question burden`,
  ``,
  `Calendar questions are the same for every learner (the six days of practice). Confirmation questions are the extra ones the diagnostic system asks.`,
  ``,
  row(["Measure", "Count", "Mean", "Median", "Most"]),
  row(["---", "---", "---", "---", "---"]),
  row(["Calendar questions per run", cq.n, f1(cq.mean), cq.median, cq.max]),
  row([
    "Confirmation questions per run (all mix-ups, 6 days)",
    pr.n,
    f1(pr.mean),
    pr.median,
    pr.max,
  ]),
  row([
    "Confirmation questions for one mix-up, up to its first 'likely'",
    tl.n,
    f1(tl.mean),
    tl.median,
    tl.max,
  ]),
  row([
    "Confirmation questions for one mix-up left unresolved at the end",
    tu.n,
    f1(tu.mean),
    tu.median,
    tu.max,
  ]),
  ``,
);

// consistency
const consMix = cons.filter((c) => !c.mixUp.startsWith("("));
const consFd = cons.filter((c) => c.mixUp.startsWith("("));
push(
  `## 8. Consistency across the three seeds`,
  ``,
  `A seed changes the numbers in the questions and the learner's chance events (slips, misreadings, guesses). A consistent system reaches the same conclusion for the same learner.`,
  ``,
  `- Day-12 outcome identical on all ${set.seeds.length} seeds: ${consMix.filter((c) => c.same).length} of ${consMix.length} learner mix-ups (${pct(consMix.filter((c) => c.same).length, consMix.length)}).`,
  `- False-diagnosis result identical on all seeds: ${consFd.filter((c) => c.same).length} of ${consFd.length} learners.`,
  ``,
  row(["Learner", "Mix-up", `Day-12 outcome by seed (${set.seeds.join(", ")})`]),
  row(["---", "---", "---"]),
  ...cons.filter((c) => !c.same).map((c) => row([c.id, c.mixUp, c.ends.join(" / ")])),
  ``,
);

// cannot express
push(
  `## 9. Behaviours the simulation cannot represent (not counted)`,
  ``,
  `The author wanted these but the learner model cannot express them. They were not run, and are counted neither as successes nor as failures.`,
  ``,
  ...(set.cannotExpress.length
    ? set.cannotExpress.map((c, i) => `${i + 1}. **${c.behaviour}** ${c.why}`)
    : ["(none)"]),
  ``,
);

// failures
const failed = checks.DX.filter((c) => !c.ok);
push(
  `## 10. Every expectation check the frozen system (DX) did not meet`,
  ``,
  `${failed.length} of ${checks.DX.length} checks.`,
  ``,
  row(["Learner", "Seed", "Check", "Mix-up", "What happened"]),
  row(["---", "---", "---", "---", "---"]),
  ...failed.map((c) => row([c.id, c.seed, c.kind, c.mixUp, c.detail])),
  ``,
);

// per learner
push(
  `## 11. Every learner`,
  ``,
  `The author's description, settings and reasoning, as written before the run, and the frozen system's day-12 outcome for each mix-up held, by seed.`,
  ``,
);
for (const l of set.learners) {
  const rs = runs.filter((r) => r.learner.id === l.id);
  const lc = checks.DX.filter((c) => c.id === l.id);
  push(
    `### ${l.id} (${l.group})`,
    ``,
    `- Author's note: ${l.note}`,
    `- Settings: ${settings(l)}`,
    `- Mix-ups held at the start: ${l.beliefs.join(", ") || "none"}`,
    `- Author's reasoning: ${l.expect.rationale}`,
    `- Expectation checks met (DX): ${lc.filter((c) => c.ok).length} of ${lc.length}`,
  );
  for (const r of rs) {
    const last = r.run.days[r.run.days.length - 1];
    const ends = Object.entries(last.dx)
      .map(([c, o]) => `${c} ${o}`)
      .join(", ");
    const held = l.beliefs.map((b) => `${b} ${outcomeOf(last.dx, b)}`).join(", ");
    push(
      `- Seed ${r.run.seed}: day 12 ${ends || "nothing raised"}${held ? ` (held: ${held})` : ""}`,
    );
  }
  push(``);
}

push(
  `## 12. What this run does and does not show`,
  ``,
  `- It tests the frozen diagnostic rules on learners and expected conclusions written independently of those rules.`,
  `- It does not test whether the simulated learners behave like real children: they use the same behaviour model the rules were developed with.`,
  `- The behaviours in section 9 are untested.`,
  `- These are simulation results. Nothing here has been checked with real children or teachers.`,
  ``,
);

// ---- write
const full = {
  set: set.set,
  ranOn: startedAt,
  dryRun: dry,
  frozenManifest: MANIFESTS.v2,
  sealSha256: dry ? null : seal.sha256,
  seeds: set.seeds,
  runs: runs.map(({ learner, run }) => ({
    id: learner.id,
    seed: run.seed,
    days: run.days.map((d) => ({
      day: d.day,
      held: d.held,
      forgotten: d.forgotten,
      dx: d.dx,
      r0Brain: d.r0Brain,
      r0Topic: d.r0Topic,
      confirmationQuestions: d.probesAsked,
    })),
    codes: Object.fromEntries(
      Object.values(run.codes).map((s) => [
        s.code,
        {
          outcome: s.outcome,
          rounds: s.rounds,
          confirmationQuestions: s.probes.length,
          alternatives: s.alternatives,
          trace: s.trace,
        },
      ]),
    ),
  })),
  checks: { DX: checks.DX, R0: checks.R0 },
  multiple: multi,
  consistency: cons,
};
writeFileSync(outJson, JSON.stringify(full) + "\n");
writeFileSync(outReport, L.join("\n"));
execFileSync("npx", ["prettier", "--write", outReport], { stdio: "ignore" });
const record = {
  set: set.set,
  ranOn: startedAt,
  dryRun: dry,
  frozenFilesMatched: Object.keys(manifest.files).length,
  hiddenSetSha256: fingerprint(setPath),
  results: { [outJson]: fingerprint(outJson), [outReport]: fingerprint(outReport) },
};
const recordPath = dry
  ? join(process.env.DRY_RUN_OUT!, "run.json")
  : "data/simulation/hidden/set-1-run.json";
writeFileSync(recordPath, JSON.stringify(record, null, 2) + "\n");
console.log(`Wrote ${outReport}, ${outJson} and ${recordPath}.`);
