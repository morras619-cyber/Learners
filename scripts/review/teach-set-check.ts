/**
 * Check the TEACHING hidden set's format without revealing its contents, and print its seal.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/teach-set-check.ts data/simulation/hidden/teach-1.json
 *
 * Prints only counts, the SHA-256 fingerprint and (if invalid) where the format is wrong.
 * Internal development and testing only.
 */
import { readFileSync } from "node:fs";
import { fingerprint } from "@/simulation/frozen/manifest";
import { teachSetSchema, teachSummary, toProfile } from "@/simulation/teach/schema";

const path = process.argv[2];
if (!path) {
  console.error("Give the path of the teaching hidden set.");
  process.exit(2);
}
const parsed = teachSetSchema.safeParse(JSON.parse(readFileSync(path, "utf8")));
if (!parsed.success) {
  console.error("Format problems:");
  for (const i of parsed.error.issues.slice(0, 25))
    console.error(`  ${i.path.join(".") || "(top)"}: ${i.message}`);
  process.exit(1);
}
for (const l of parsed.data.learners) toProfile(l);
console.log(
  JSON.stringify({ ok: true, ...teachSummary(parsed.data), sha256: fingerprint(path) }, null, 2),
);
