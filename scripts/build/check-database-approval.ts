/**
 * Used by the "Database changes" GitHub workflow before it changes anything (A2 preparation):
 * the founder's approval file must name the exact content version this commit would import for
 * the chosen target. Reads files only; never connects to a database.
 *
 *   npx tsx scripts/build/check-database-approval.ts preview|production
 */
import { approvalDecision, readApproval } from "./database-approval";
import { contentFingerprint } from "../db/content-fingerprint";

async function main() {
  const mode = process.argv[2];
  if (mode !== "preview" && mode !== "production") {
    console.error("Give the target: preview or production.");
    process.exit(2);
  }
  const version = await contentFingerprint(process.cwd(), { isProduction: mode === "production" });
  console.log(`Content version (${mode}): ${version}`);
  const gate = approvalDecision(readApproval(), mode, version);
  if (!gate.approved) {
    console.error(`Refused, nothing changed: ${gate.reason}.`);
    process.exit(1);
  }
  console.log(`Approved: ${gate.reason}.`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
