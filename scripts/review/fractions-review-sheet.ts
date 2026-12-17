/**
 * Writes the teacher review sheet for the fractions learning loop:
 *   npm run review:sheet
 * (docs/review/fractions-loop-content.md; a test checks it is up to date).
 */
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { readDiagnosticFile } from "@/diagnosis/import";
import { reviewSheet } from "@/diagnosis/review-sheet";

export const SOURCE = "data/diagnostics/grade6_fractions.json";
export const SHEET = "docs/review/fractions-loop-content.md";

writeFileSync(SHEET, reviewSheet(readDiagnosticFile(SOURCE), SOURCE));
execFileSync("npx", ["prettier", "--write", SHEET], { stdio: "inherit" });
console.log(`Wrote ${SHEET}`);
