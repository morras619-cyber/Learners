/**
 * T2 report: the teaching engine against the baseline ("help, then try again"), per response
 * type, judged against each made-up learner's hidden truth.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/t2-teaching.ts            # development set
 *   npx tsx --tsconfig tsconfig.json scripts/review/t2-teaching.ts --hidden teach-2   # ONCE per set
 *   add --engine 3 to judge version 3 (the founder's eight measures, three- and six-week windows,
 *   compared with version 2 and the baseline in the same run)
 *
 * The hidden run checks the seal, refuses to run a set twice (data/simulation/hidden/<set>-run.json),
 * and compares the engine with the independent author's expectations. It prints only totals.
 * Writes docs/review/simulation/phase3/t2-results.md (development) or t2-hidden-results.md.
 * Simulation only.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fingerprint } from "@/simulation/frozen/manifest";
import { RESPONSES } from "@/simulation/teach/learner";
import { DEV_SEEDS, devPopulation } from "@/simulation/teach/population";
import { runOne, tally, type Outcome } from "@/simulation/teach/evaluate";
import { ENGINE_RULES } from "@/simulation/teach/engine";
import { ENGINE_V3_RULES } from "@/simulation/teach/engine-v3";
import { checkPool } from "@/simulation/teach/questions";
import { MISCONCEPTIONS } from "@/diagnosis/generators";
import { teachSetSchema, toProfile } from "@/simulation/teach/schema";

const hiddenAt = process.argv.indexOf("--hidden");
const hidden = hiddenAt >= 0;
const setName = process.argv[hiddenAt + 1] ?? "";
if (hidden && !/^teach-\d+$/.test(setName)) throw new Error("Name the set, e.g. --hidden teach-2.");
const engineAt = process.argv.indexOf("--engine");
const version = engineAt >= 0 ? Number(process.argv[engineAt + 1]) : 2;
if (version !== 2 && version !== 3) throw new Error("--engine must be 2 or 3.");
const SIX_WEEKS = 42;
const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : "-");
const frac = (a: number, b: number) => `${a} of ${b} (${pct(a, b)})`;
const row = (c: (string | number)[]) => `| ${c.join(" | ")} |`;

function tables(all: Outcome[]): string[] {
  const out: string[] = [];
  out.push(
    "### Reaching independent understanding, and whether it was true",
    "",
    row([
      "Response type",
      "Learners",
      "Engine: verified alone",
      "Engine: wrong 'understood'",
      "Baseline: 'can do it alone'",
      "Baseline: wrong",
      "Truly understands a week after teaching: engine / baseline",
    ]),
    row(["---", "---", "---", "---", "---", "---", "---"]),
  );
  for (const r of [...RESPONSES, "all"] as const) {
    const t = tally(all.filter((o) => r === "all" || o.response === r));
    out.push(
      row([
        r === "all" ? "**all**" : r,
        t.n,
        pct(t.engineVerified, t.n),
        frac(t.engineWrongUnderstood, t.engineVerified),
        pct(t.baseVerified, t.n),
        frac(t.baseWrongUnderstood, t.baseVerified),
        `${pct(t.engineWeekAfter, t.n)} / ${pct(t.baseWeekAfter, t.n)}`,
      ]),
    );
  }
  out.push(
    "",
    "### How the engine taught: what worked, fading, copying, later checks, referrals, effort",
    "",
    row([
      "Response type",
      "Worked: A / B / practice",
      "Copying named",
      "Later check passed (wrong)",
      "Taught again",
      "Referred (fitting)",
      "Missed referral",
      "Questions: engine / baseline",
    ]),
    row(["---", "---", "---", "---", "---", "---", "---", "---"]),
  );
  for (const r of [...RESPONSES, "all"] as const) {
    const t = tally(all.filter((o) => r === "all" || o.response === r));
    out.push(
      row([
        r === "all" ? "**all**" : r,
        `${t.workedA} / ${t.workedB} / ${t.workedPractice}`,
        t.copyingNoticed,
        `${t.engineRetainedShown} (${t.engineWrongRetained})`,
        t.engineRetaught,
        `${t.referred} (${t.referredFitting})`,
        t.missedReferral,
        `${Math.round(t.engineQuestions / t.n)} / ${Math.round(t.baseQuestions / t.n)}`,
      ]),
    );
  }
  return out;
}

/** The founder's eight measures (10 December 2026), each reported on its own. */
function measures(v2: Outcome[], v3: Outcome[], v3six: Outcome[]): string[] {
  const of = (xs: Outcome[], r?: string) => tally(xs.filter((o) => !r || o.response === r));
  const cols = (f: (xs: Outcome[]) => string) => [f(v3), f(v3six), f(v2)];
  const late = (xs: Outcome[], window: number) => {
    const l = xs.filter(
      (o) =>
        o.engine.verifiedDay !== null &&
        o.engine.verifiedDay >= window - 3 &&
        o.engine.verifiedDay < window,
    );
    return frac(l.filter((o) => o.truth.engineVerifiedTrue === false).length, l.length) + " wrong";
  };
  const out = [
    "## The founder's eight measures, each on its own",
    "",
    `Columns: version 3 with the three-week limit (${ENGINE_V3_RULES.window} days), version 3 given six weeks (${SIX_WEEKS} days, to see what happens when a learner needs longer), and version 2. The baseline ("help, then try again") is shown where it applies. Each measure is judged against the made-up learners' hidden truth, which no engine sees.`,
    "",
    row(["Measure (target)", "v3, three weeks", "v3, six weeks", "v2", "Baseline"]),
    row(["---", "---", "---", "---", "---"]),
  ];
  const b = of(v3);
  out.push(
    row([
      "1. False independence: 'can do it alone' that was not true (below 5%)",
      ...cols((x) => frac(of(x).engineWrongUnderstood, of(x).engineVerified)),
      frac(b.baseWrongUnderstood, b.baseVerified),
    ]),
    row([
      "2. Guided-practice learners: truly understand a week after teaching (better than v2)",
      ...cols((x) => frac(of(x, "guided-practice").engineWeekAfter, of(x, "guided-practice").n)),
      frac(of(v3, "guided-practice").baseWeekAfter, of(v3, "guided-practice").n),
    ]),
    row([
      "2b. Guided-practice learners referred (should be few)",
      ...cols((x) => frac(of(x, "guided-practice").referred, of(x, "guided-practice").n)),
      "-",
    ]),
    row([
      "3. Gradual improvers referred too early (none)",
      ...cols((x) => frac(of(x, "gradual").referred, of(x, "gradual").n)),
      "-",
    ]),
    row([
      "3b. Gradual improvers: confirmed / 'not yet confirmed'",
      ...cols(
        (x) =>
          `${of(x, "gradual").engineVerified} / ${of(x, "gradual").notYetConfirmed} of ${of(x, "gradual").n}`,
      ),
      "-",
    ]),
    row([
      "4. Learners who never improve: referred (all), and the referral fitted",
      ...cols(
        (x) =>
          `${frac(of(x, "never").referred, of(x, "never").n)}; fitting ${of(x, "never").referredFitting}`,
      ),
      "-",
    ]),
    row([
      "4b. All learners: missed referrals (not referred, not 'not yet', and cannot do it a week later)",
      ...cols((x) => frac(of(x).missedReferral, of(x).n)),
      "-",
    ]),
    row([
      "5. Explanation B: 'after another' learners for whom B was found to work",
      ...cols((x) => frac(of(x, "after-another").workedB, of(x, "after-another").n)),
      "-",
    ]),
    row([
      "5b. Explanation B credited for other learner types (should be rare)",
      ...cols((x) => String(tally(x.filter((o) => o.response !== "after-another")).workedB)),
      "-",
    ]),
    row([
      "6. Forgetters: forgetting found and taught again",
      ...cols((x) => frac(of(x, "forgets").engineRetaught, of(x, "forgets").n)),
      "-",
    ]),
    row([
      "6b. Later check said 'remembers' when it was not true (all learners)",
      ...cols((x) => frac(of(x).engineWrongRetained, of(x).engineRetainedShown)),
      "-",
    ]),
    row([
      "7. Question burden: questions per learner on average (reasonable)",
      ...cols((x) => String(Math.round(of(x).engineQuestions / of(x).n))),
      String(Math.round(b.baseQuestions / b.n)),
    ]),
    row([
      "8. Time ran out: 'not yet confirmed' (and of those, truly not yet able a week later)",
      ...cols((x) => `${of(x).notYetConfirmed} (${of(x).notYetTrue})`),
      "-",
    ]),
    row([
      "8b. Confirmed in the last three days before the limit: wrong (no artificial success)",
      late(v3, ENGINE_V3_RULES.window),
      late(v3six, SIX_WEEKS),
      late(v2, ENGINE_RULES.lastTeachingDay),
      "-",
    ]),
  );
  return out;
}

const lines: string[] = [];
let outFile = "docs/review/simulation/phase3/t2-results.md";
const rulesJson = () => JSON.stringify(version === 3 ? ENGINE_V3_RULES : ENGINE_RULES, null, 2);
if (!hidden && version === 3) {
  const pop = devPopulation();
  const v3 = pop.flatMap((p) => DEV_SEEDS.map((s) => runOne(p, s, { version: 3 })));
  const v3six = pop.flatMap((p) =>
    DEV_SEEDS.map((s) => runOne(p, s, { version: 3, window: SIX_WEEKS })),
  );
  const v2 = pop.flatMap((p) => DEV_SEEDS.map((s) => runOne(p, s)));
  outFile = "docs/review/simulation/phase3/t2-v3-results.md";
  lines.push(
    "# Teaching engine version 3: development results",
    "",
    `Generated by \`scripts/review/t2-teaching.ts --engine 3\`. ${pop.length} made-up learners x ${DEV_SEEDS.length} seeds = ${v3.length} runs per engine. Version 3 was tuned on these; sealed hidden set teach-3 is the real test. **Simulated learners only. Investigation, not activated.**`,
    "",
    ...measures(v2, v3, v3six),
    "",
    "## Version 3 in detail (three weeks)",
    "",
    ...tables(v3),
    "",
    "### Engine settings (provisional)",
    "",
    "```json",
    rulesJson(),
    "```",
  );
} else if (!hidden) {
  const all = devPopulation().flatMap((p) => DEV_SEEDS.map((s) => runOne(p, s)));
  lines.push(
    "# Teaching engine (T2): development results",
    "",
    `Generated by \`scripts/review/t2-teaching.ts\`. ${devPopulation().length} made-up learners (7 response types x 6 mix-ups x 3 settings) x ${DEV_SEEDS.length} seeds = ${all.length} runs. The engine was tuned on these; the sealed hidden set is the real test. **Simulated learners only: this tests the engine's decisions, not whether any explanation teaches a real child.**`,
    "",
    "'Wrong understood': the engine (or baseline) concluded the learner could do it alone, but the learner's hidden truth says it could not that day. 'Fitting' referral: the learner really could not do it alone when the parent or teacher was called in. 'Missed referral': not referred, yet not able to do it alone a week after teaching ended.",
    "",
    ...tables(all),
    "",
    "### Check questions per mix-up",
    "",
    "Question kinds the engine checks with (rated supporting or better for that mix-up in at least half of their number choices by the unchanged quality check). WEAK: none reaches that, so weaker kinds are used.",
    "",
    row(["Mix-up", "Check kinds", "Unfamiliar-story kinds"]),
    row(["---", "---", "---"]),
    ...MISCONCEPTIONS.map((c) => {
      const p = checkPool(c);
      return row([
        c,
        `${p.weakOnly ? "**WEAK** " : ""}${p.kinds.map((k) => `${k.form} (${k.skill})`).join(", ")}`,
        p.application.map((k) => k.form).join(", "),
      ]);
    }),
    "",
    "### Engine settings (provisional)",
    "",
    "```json",
    JSON.stringify(ENGINE_RULES, null, 2),
    "```",
  );
} else {
  const path = `data/simulation/hidden/${setName}.json`;
  const seal = JSON.parse(readFileSync(`data/simulation/hidden/${setName}.seal.json`, "utf8"));
  const runFile = `data/simulation/hidden/${setName}-run.json`;
  if (existsSync(runFile)) throw new Error(`Hidden set ${setName} has already been run once.`);
  if (fingerprint(path) !== seal.sha256)
    throw new Error("The teaching hidden set does not match its seal.");
  const set = teachSetSchema.parse(JSON.parse(readFileSync(path, "utf8")));
  const all: Outcome[] = [];
  const v2: Outcome[] = [];
  const v3six: Outcome[] = [];
  const agree = { reach: 0, referral: 0, forget: 0, n: 0 };
  const disagree: Record<string, number> = {};
  for (const l of set.learners)
    for (const s of set.seeds) {
      const o = runOne(toProfile(l), s, { version });
      all.push(o);
      if (version === 3) {
        v2.push(runOne(toProfile(l), s));
        v3six.push(runOne(toProfile(l), s, { version: 3, window: SIX_WEEKS }));
      }
      agree.n++;
      const reach = o.engine.verifiedDay !== null && !o.engine.referred ? "yes" : "no";
      const ref = o.engine.referred ? "needed" : "not needed";
      const forget = o.engine.retaught ? "yes" : "no";
      if (reach === l.expect.reachesIndependent) agree.reach++;
      else
        disagree[`${l.response}: reaches alone, expected ${l.expect.reachesIndependent}`] =
          (disagree[`${l.response}: reaches alone, expected ${l.expect.reachesIndependent}`] ?? 0) +
          1;
      if (ref === l.expect.referral) agree.referral++;
      else
        disagree[`${l.response}: referral, expected ${l.expect.referral}`] =
          (disagree[`${l.response}: referral, expected ${l.expect.referral}`] ?? 0) + 1;
      if (forget === l.expect.forgetsAndNeedsReteaching) agree.forget++;
      else
        disagree[`${l.response}: taught again, expected ${l.expect.forgetsAndNeedsReteaching}`] =
          (disagree[
            `${l.response}: taught again, expected ${l.expect.forgetsAndNeedsReteaching}`
          ] ?? 0) + 1;
    }
  writeFileSync(
    runFile,
    JSON.stringify(
      {
        set: setName,
        engineVersion: version === 3 ? 3 : ENGINE_RULES.changes.length,
        sha256: seal.sha256,
        // The engine is frozen for this run: its file fingerprints are recorded.
        engineFiles: Object.fromEntries(
          ["engine.ts", "engine-v3.ts", "learner.ts", "questions.ts", "evaluate.ts"].map((f) => [
            f,
            fingerprint(`src/simulation/teach/${f}`),
          ]),
        ),
        ranOn: new Date().toISOString().slice(0, 10),
        runs: all.length,
      },
      null,
      2,
    ) + "\n",
  );
  outFile = `docs/review/simulation/phase3/t2-hidden-${setName}-results.md`;
  lines.push(
    `# Teaching engine (T2): the one run on sealed hidden set ${setName}`,
    "",
    `Generated by \`scripts/review/t2-teaching.ts --hidden ${setName}\`, once, with engine version ${version === 3 ? 3 : ENGINE_RULES.changes.length}. Set ${setName} (fingerprint \`${seal.sha256}\`), written independently (${set.author}): ${set.learners.length} made-up learners x ${set.seeds.length} seeds = ${all.length} runs. The engine was not changed after this run. Totals only. **Simulated learners only.**`,
    "",
    ...(version === 3 ? [...measures(v2, all, v3six), ""] : []),
    version === 3
      ? "## Version 3 (three weeks) against each learner's hidden truth"
      : "## Against each learner's hidden truth",
    "",
    ...tables(all),
    "",
    "## Against the independent author's expectations",
    "",
    "The author wrote, from their own judgement and before the engine existed, what a sound teaching process should conclude. 'Reaches alone' counts the engine verifying independent understanding without a referral.",
    "",
    row(["Expectation", "Engine agrees"]),
    row(["---", "---"]),
    row(["Reaches understanding alone", frac(agree.reach, agree.n)]),
    row(["Parent or teacher needed", frac(agree.referral, agree.n)]),
    row(["Forgets and needs teaching again", frac(agree.forget, agree.n)]),
    "",
    "Where they disagree (runs):",
    "",
    ...Object.entries(disagree)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `- ${k}: ${v}`),
    ...(version === 3
      ? ["", "### Engine settings (frozen for this run)", "", "```json", rulesJson(), "```"]
      : []),
  );
}
writeFileSync(outFile, lines.join("\n") + "\n");
execFileSync("npx", ["prettier", "--write", outFile], { stdio: "ignore" });
console.log(`Wrote ${outFile}`);
