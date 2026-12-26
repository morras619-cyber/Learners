/**
 * Writes the diagnostic accuracy investigation (DX) results.
 *
 *   npm run sim:dx
 *
 * Internal development and testing only: made-up learners, no database, no outside services.
 * S1's report and baseline are not touched: DX is a separately identified evaluation revision.
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { buildDxReport } from "@/simulation/dx/report";

const path = "docs/review/simulation/dx-report.md";
writeFileSync(path, buildDxReport());
execFileSync("npx", ["prettier", "--write", path], { stdio: "inherit" });
console.log(`Wrote ${path}.`);
