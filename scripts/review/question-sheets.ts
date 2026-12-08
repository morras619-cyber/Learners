/**
 * Writes a review sheet for every question file:
 *   npm run review:questions
 * (docs/review/questions/<subject>-gradeN.md; a test checks they are up to date).
 */
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { questionFiles } from "@/db/seed";
import { readQuestionFile } from "@/questions/import";
import { questionSheet, sheetPath } from "@/questions/review-sheet";
import { readWrittenFile, writtenFiles } from "@/questions/import-written";
import { writtenSheet, writtenSheetPath } from "@/questions/written-sheet";

const written: string[] = [];
for (const source of questionFiles()) {
  const file = readQuestionFile(source);
  const sheet = sheetPath(file);
  writeFileSync(sheet, questionSheet(file, source));
  written.push(sheet);
}
// Written answers for practice tests (Stage 46).
for (const source of writtenFiles()) {
  const { file, passages } = readWrittenFile(source);
  const sheet = writtenSheetPath(file);
  writeFileSync(sheet, writtenSheet(file, source, passages));
  written.push(sheet);
}
execFileSync("npx", ["prettier", "--write", ...written], { stdio: "inherit" });
console.log(`Wrote ${written.join(", ")}`);
