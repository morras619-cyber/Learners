/**
 * Writes the synthetic learner simulation report (S1) and its baseline of known failures.
 *
 *   npm run sim:report
 *
 * Internal development and testing only: made-up learners, no database, no outside services.
 * The baseline records today's known failures so a later change in Learners' behaviour shows up
 * in the tests; update it only after the founder has seen the change.
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { evaluate, fingerprints } from "@/simulation/evaluate/evaluate";
import { buildReport } from "@/simulation/report/report";
import { runAll } from "@/simulation/run";

const runs = runAll();
const results = evaluate(runs);
writeFileSync("docs/review/simulation/fractions-report.md", buildReport(runs, results));
writeFileSync(
  "data/simulation/baseline.json",
  `${JSON.stringify(
    {
      note: "Known failures of the S1 simulation (expectation, learner, skill). Written by npm run sim:report. A test fails if this list changes: update it only after the founder has seen why.",
      fingerprints: fingerprints(results),
    },
    null,
    2,
  )}\n`,
);
execFileSync(
  "npx",
  [
    "prettier",
    "--write",
    "docs/review/simulation/fractions-report.md",
    "data/simulation/baseline.json",
  ],
  {
    stdio: "inherit",
  },
);
console.log(
  `Wrote docs/review/simulation/fractions-report.md and data/simulation/baseline.json (${fingerprints(results).length} known failures).`,
);
