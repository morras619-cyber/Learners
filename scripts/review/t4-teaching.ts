/**
 * teach-4 stage report: teaching engine version 4 against version 3, version 2 and the baseline,
 * with three- and six-week windows, on the founder's eight measures, the four investigations
 * (forgetting, needless "not yet", explanation B, question burden), subgroups and unresolved
 * cases. Judged against each made-up learner's hidden truth.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/t4-teaching.ts                  # development
 *   npx tsx --tsconfig tsconfig.json scripts/review/t4-teaching.ts --hidden teach-4  # ONCE
 *
 * The hidden run checks the seal, refuses a second run (data/simulation/hidden/<set>-run.json),
 * records the fingerprints of the frozen engine files and prints only totals.
 * Simulation only.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fingerprint } from "@/simulation/frozen/manifest";
import { RESPONSES, type TeachProfile } from "@/simulation/teach/learner";
import { DEV_SEEDS, devPopulation, devPopulationWide } from "@/simulation/teach/population";
import { runOne, tally, type EngineChoice, type Outcome } from "@/simulation/teach/evaluate";
import { ENGINE_V4_RULES, type V4Result } from "@/simulation/teach/engine-v4";
import { teachSetSchema, toProfile, type TeachSetLearner } from "@/simulation/teach/schema";

const hiddenAt = process.argv.indexOf("--hidden");
const hidden = hiddenAt >= 0;
const setName = process.argv[hiddenAt + 1] ?? "";
if (hidden && !/^teach-\d+$/.test(setName)) throw new Error("Name the set, e.g. --hidden teach-4.");
const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : "-");
const frac = (a: number, b: number) => `${a} of ${b} (${pct(a, b)})`;
const row = (c: (string | number)[]) => `| ${c.join(" | ")} |`;
const SIX = 42;

const ENGINES = {
  "v4, 3 weeks": { version: 4 },
  "v4, 6 weeks": { version: 4, window: SIX },
  "v3, 3 weeks": { version: 3 },
  "v3, 6 weeks": { version: 3, window: SIX },
  v2: { version: 2 },
} satisfies Record<string, EngineChoice>;
type Name = keyof typeof ENGINES;
const NAMES = Object.keys(ENGINES) as Name[];
type Pair = { p: TeachProfile; o: Outcome; expect?: TeachSetLearner["expect"] };

function runAll(
  learners: { p: TeachProfile; expect?: TeachSetLearner["expect"] }[],
  seeds: readonly number[],
) {
  const res = {} as Record<Name, Pair[]>;
  for (const n of NAMES)
    res[n] = learners.flatMap(({ p, expect }) =>
      seeds.map((s) => ({ p, expect, o: runOne(p, s, ENGINES[n]) })),
    );
  return res;
}

const T = (xs: Pair[], f: (x: Pair) => boolean = () => true) => tally(xs.filter(f).map((x) => x.o));
const type = (r: string) => (x: Pair) => x.o.response === r;
const capableNotYet = (xs: Pair[]) =>
  xs.filter((x) => x.o.engine.notYetConfirmed && x.o.truth.engineWeekAfter).length;
const falseForgotten = (xs: Pair[]) =>
  xs.reduce(
    (a, x) =>
      a + x.o.engine.laterChecks.filter((c, i) => !c.shown && x.o.truth.engineLaterTrue[i]).length,
    0,
  );

function measures(R: Record<Name, Pair[]>): string[] {
  const line = (label: string, f: (xs: Pair[]) => string, base = "-") =>
    row([label, ...NAMES.map((n) => f(R[n])), base]);
  const b = T(R["v4, 3 weeks"]);
  const g = T(R["v4, 3 weeks"], type("guided-practice"));
  return [
    "## The founder's eight measures, each on its own",
    "",
    "Every column uses the same learner runs (same learners, same seeds) and the same definitions. Only the engine, or its teaching window, differs. **'Decisions'** counts every time an engine concluded 'can do it alone', including a first conclusion later followed by forgetting (section 'Reconciliation' in `t4-investigation.md`); **'final'** is the count used in earlier reports.",
    "",
    row(["Measure (target)", ...NAMES, "Baseline"]),
    row(["---", ...NAMES.map(() => "---"), "---"]),
    line(
      "1. False independence, all decisions (below 5%)",
      (x) => frac(T(x).wrongDecisions, T(x).decisions),
      frac(b.baseWrongUnderstood, b.baseVerified),
    ),
    line("1b. False independence, final state (as before)", (x) =>
      frac(T(x).engineWrongUnderstood, T(x).engineVerified),
    ),
    line(
      "2. Guided-practice learners: understand a week after teaching",
      (x) => frac(T(x, type("guided-practice")).engineWeekAfter, T(x, type("guided-practice")).n),
      frac(g.baseWeekAfter, g.n),
    ),
    line("2b. Guided-practice learners referred", (x) =>
      frac(T(x, type("guided-practice")).referred, T(x, type("guided-practice")).n),
    ),
    line("3. Gradual improvers referred (none)", (x) =>
      frac(T(x, type("gradual")).referred, T(x, type("gradual")).n),
    ),
    line("3b. Gradual improvers: confirmed / not yet", (x) => {
      const t = T(x, type("gradual"));
      return `${t.engineVerified} / ${t.notYetConfirmed} of ${t.n}`;
    }),
    line("4. Never improve: referred (fitting)", (x) => {
      const t = T(x, type("never"));
      return `${t.referred} of ${t.n} (${t.referredFitting})`;
    }),
    line("4b. Missed referrals, all learners", (x) => frac(T(x).missedReferral, T(x).n)),
    line(
      "4c. Referrals that did not fit (learner could do it alone)",
      (x) => `${T(x).referred - T(x).referredFitting} of ${T(x).referred}`,
    ),
    line("5. 'After another' learners: B credited", (x) =>
      frac(T(x, type("after-another")).workedB, T(x, type("after-another")).n),
    ),
    line("5b. B credited for other types (should be rare)", (x) =>
      String(T(x, (y) => y.o.response !== "after-another").workedB),
    ),
    line("6. Forgetters: found and taught again", (x) =>
      frac(T(x, type("forgets")).engineRetaught, T(x, type("forgets")).n),
    ),
    line("6b. Later checks: truly forgotten, found", (x) =>
      frac(T(x).laterForgottenFound, T(x).laterTrulyForgotten),
    ),
    line("6c. Later checks: 'remembers' when forgotten", (x) =>
      frac(T(x).engineWrongRetained, T(x).engineRetainedShown),
    ),
    line(
      "7. Questions per learner",
      (x) => String(Math.round(T(x).engineQuestions / T(x).n)),
      String(Math.round(b.baseQuestions / b.n)),
    ),
    line(
      "8. 'Not yet confirmed' (of those, could do it alone a week later)",
      (x) => `${T(x).notYetConfirmed} (${capableNotYet(x)})`,
    ),
  ];
}

function investigations(R: Record<Name, Pair[]>): string[] {
  const out: string[] = ["## The four investigations", "", "### 1. Forgetting", ""];
  out.push(
    row([
      "Engine",
      "Forgetters (forget within 7 days): taught again",
      "Forgetters (forget after more than 7 days): taught again",
      "Truly forgotten at a later check: found",
      "False alarm: 'forgotten' but remembered",
    ]),
    row(["---", "---", "---", "---", "---"]),
    ...NAMES.map((n) => {
      const f = (x: Pair) => x.o.response === "forgets";
      const early = T(R[n], (x) => f(x) && x.p.forgetAfterDays <= 7);
      const late = T(R[n], (x) => f(x) && x.p.forgetAfterDays > 7);
      return row([
        n,
        frac(early.engineRetaught, early.n),
        frac(late.engineRetaught, late.n),
        frac(T(R[n]).laterForgottenFound, T(R[n]).laterTrulyForgotten),
        String(falseForgotten(R[n])),
      ]);
    }),
    "",
    "### 2. 'Not yet confirmed' for learners who could do it alone",
    "",
    row(["Engine", ...RESPONSES, "all"]),
    row(["---", ...RESPONSES.map(() => "---"), "---"]),
    ...NAMES.map((n) =>
      row([n, ...RESPONSES.map((r) => capableNotYet(R[n].filter(type(r)))), capableNotYet(R[n])]),
    ),
    "",
    "### 3. Is explanation B the cause?",
    "",
    "Truth: in these made-up learners only the 'after another' type is helped by B itself. Precision: of the runs where B was credited, how many were such learners. Version 4 also says 'improved, but B is not shown to be the cause' when the child was already improving with A.",
    "",
    row([
      "Engine",
      "B credited",
      "Of which B truly the cause",
      "'After another' runs credited",
      "'B not shown to be the cause'",
    ]),
    row(["---", "---", "---", "---", "---"]),
    ...NAMES.map((n) => {
      const t = T(R[n]);
      const notShown = R[n].filter(
        (x) =>
          (x.o.engine as Partial<V4Result>).bEffect === "improved, B not shown to be the cause",
      ).length;
      return row([
        n,
        t.bCredited,
        frac(t.bCreditedTrue, t.bCredited),
        frac(T(R[n], type("after-another")).workedB, T(R[n], type("after-another")).n),
        n.startsWith("v4") ? notShown : "-",
      ]);
    }),
    "",
    "### 4. Question burden (questions per learner, by type)",
    "",
    row(["Engine", ...RESPONSES, "all"]),
    row(["---", ...RESPONSES.map(() => "---"), "---"]),
    ...NAMES.map((n) =>
      row([
        n,
        ...RESPONSES.map((r) => {
          const t = T(R[n], type(r));
          return Math.round(t.engineQuestions / Math.max(1, t.n));
        }),
        Math.round(T(R[n]).engineQuestions / T(R[n]).n),
      ]),
    ),
  );
  return out;
}

function subgroups(R: Record<Name, Pair[]>): string[] {
  const groups: [string, (x: Pair) => boolean][] = [
    ["Careless (slip 0.1 or more)", (x) => x.p.slip >= 0.1],
    ["Careful (slip below 0.1)", (x) => x.p.slip < 0.1],
    ["Guess a lot (0.5 or more)", (x) => x.p.guesses >= 0.5],
    ["Mix-up rarely shows (below 0.5)", (x) => x.p.mixUpShows < 0.5],
    [
      "Slow (6 or more steps; gradual and guided)",
      (x) =>
        (x.o.response === "gradual" || x.o.response === "guided-practice") && x.p.stepsNeeded >= 6,
    ],
  ];
  const v4 = R["v4, 3 weeks"];
  const v3 = R["v3, 3 weeks"];
  return [
    "## Subgroups (version 4 three weeks; version 3 three weeks in brackets)",
    "",
    row([
      "Subgroup",
      "Runs",
      "Wrong decisions",
      "Not yet, though capable",
      "Understand a week after teaching",
      "Referred",
    ]),
    row(["---", "---", "---", "---", "---", "---"]),
    ...groups.map(([label, f]) => {
      const a = T(v4, f);
      const c = T(v3, f);
      return row([
        label,
        a.n,
        `${a.wrongDecisions} of ${a.decisions} (${c.wrongDecisions} of ${c.decisions})`,
        `${capableNotYet(v4.filter(f))} (${capableNotYet(v3.filter(f))})`,
        `${pct(a.engineWeekAfter, a.n)} (${pct(c.engineWeekAfter, c.n)})`,
        `${a.referred} (${c.referred})`,
      ]);
    }),
  ];
}

function unresolved(R: Record<Name, Pair[]>): string[] {
  const v4 = R["v4, 3 weeks"];
  const reasons: Record<string, number> = {};
  for (const x of v4)
    if (x.o.engine.referred)
      reasons[x.o.engine.referred.why] = (reasons[x.o.engine.referred.why] ?? 0) + 1;
  const ny = v4.filter((x) => x.o.engine.notYetConfirmed);
  return [
    "## Unresolved cases and referrals (version 4, three weeks)",
    "",
    `'Not yet confirmed' at the end: ${ny.length} runs (${RESPONSES.map((r) => `${r} ${ny.filter(type(r)).length}`).join(", ")}). Of these, ${ny.filter((x) => x.o.truth.engineWeekAfter).length} could in fact do it alone a week later.`,
    "",
    "Referral reasons (runs):",
    "",
    ...Object.entries(reasons)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `- ${k}: ${v}`),
  ];
}

const lines: string[] = [];
let outFile = "docs/review/simulation/phase3/t4-results.md";
const settings = [
  "",
  "## Version 4 settings",
  "",
  "```json",
  JSON.stringify(ENGINE_V4_RULES, null, 2),
  "```",
];
if (!hidden) {
  const learners = [...devPopulation(), ...devPopulationWide()].map((p) => ({ p }));
  const R = runAll(learners, DEV_SEEDS);
  lines.push(
    "# Teaching engine version 4: development results",
    "",
    `Generated by \`scripts/review/t4-teaching.ts\`. ${learners.length} made-up development learners (the first development population and a wider one with forgetting after up to 10 days and slips up to 0.2) x ${DEV_SEEDS.length} seeds = ${R.v2.length} runs per engine. Version 4 was tuned on these; sealed hidden set teach-4 is the real test. **Simulated learners only. Investigation; not active.**`,
    "",
    ...measures(R),
    "",
    ...investigations(R),
    "",
    ...subgroups(R),
    "",
    ...unresolved(R),
    ...settings,
  );
} else {
  const path = `data/simulation/hidden/${setName}.json`;
  const seal = JSON.parse(readFileSync(`data/simulation/hidden/${setName}.seal.json`, "utf8"));
  const runFile = `data/simulation/hidden/${setName}-run.json`;
  if (existsSync(runFile)) throw new Error(`Hidden set ${setName} has already been run once.`);
  if (fingerprint(path) !== seal.sha256) throw new Error("The hidden set does not match its seal.");
  const set = teachSetSchema.parse(JSON.parse(readFileSync(path, "utf8")));
  const R = runAll(
    set.learners.map((l) => ({ p: toProfile(l), expect: l.expect })),
    set.seeds,
  );
  writeFileSync(
    runFile,
    JSON.stringify(
      {
        set: setName,
        engineVersion: 4,
        sha256: seal.sha256,
        engineFiles: Object.fromEntries(
          [
            "engine.ts",
            "engine-v3.ts",
            "engine-v4.ts",
            "learner.ts",
            "questions.ts",
            "evaluate.ts",
          ].map((f) => [f, fingerprint(`src/simulation/teach/${f}`)]),
        ),
        ranOn: new Date().toISOString().slice(0, 10),
        runs: R["v4, 3 weeks"].length,
      },
      null,
      2,
    ) + "\n",
  );
  const agree = { reach: 0, referral: 0, forget: 0, b: 0, bN: 0, n: 0 };
  const disagree: Record<string, number> = {};
  const miss = (k: string) => (disagree[k] = (disagree[k] ?? 0) + 1);
  for (const { o, expect } of R["v4, 3 weeks"]) {
    if (!expect) continue;
    agree.n++;
    const reach = o.engine.verifiedDay !== null && !o.engine.referred ? "yes" : "no";
    const ref = o.engine.referred ? "needed" : "not needed";
    const forget = o.engine.retaught ? "yes" : "no";
    if (reach === expect.reachesIndependent) agree.reach++;
    else miss(`${o.response}: reaches alone, expected ${expect.reachesIndependent}`);
    if (ref === expect.referral) agree.referral++;
    else miss(`${o.response}: referral, expected ${expect.referral}`);
    if (forget === expect.forgetsAndNeedsReteaching) agree.forget++;
    else miss(`${o.response}: taught again, expected ${expect.forgetsAndNeedsReteaching}`);
    if (expect.explanationBHelps && o.engine.explanationsTried.includes("B")) {
      agree.bN++;
      const said = o.engine.worked === "B" ? "yes" : "no";
      if (said === expect.explanationBHelps) agree.b++;
      else miss(`${o.response}: B credited, expected ${expect.explanationBHelps}`);
    }
  }
  outFile = `docs/review/simulation/phase3/t4-hidden-${setName}-results.md`;
  lines.push(
    `# Teaching engine version 4: the one run on sealed hidden set ${setName}`,
    "",
    `Generated by \`scripts/review/t4-teaching.ts --hidden ${setName}\`, once, with version 4 frozen (file fingerprints in \`${runFile}\`). Set ${setName} (fingerprint \`${seal.sha256}\`), written independently (${set.author}): ${set.learners.length} made-up learners x ${set.seeds.length} seeds = ${R.v2.length} runs per engine. Every engine ran on the same runs in this one pass. Totals only. **Simulated learners only. Investigation; not active.**`,
    "",
    ...measures(R),
    "",
    ...investigations(R),
    "",
    ...subgroups(R),
    "",
    ...unresolved(R),
    "",
    "## Against the independent author's expectations (version 4, three weeks)",
    "",
    row(["Expectation", "Engine agrees"]),
    row(["---", "---"]),
    row(["Reaches understanding alone", frac(agree.reach, agree.n)]),
    row(["Parent or teacher needed", frac(agree.referral, agree.n)]),
    row(["Forgets and needs teaching again", frac(agree.forget, agree.n)]),
    row(["B itself helps (runs where B was tried)", frac(agree.b, agree.bN)]),
    "",
    "Where they disagree (runs):",
    "",
    ...Object.entries(disagree)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `- ${k}: ${v}`),
    ...settings,
  );
}
writeFileSync(outFile, lines.join("\n") + "\n");
execFileSync("npx", ["prettier", "--write", outFile], { stdio: "ignore" });
console.log(`Wrote ${outFile}`);
