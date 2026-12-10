/**
 * Check a hidden test set's FORMAT without revealing its contents, and print its seal.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/hidden-set-check.ts data/simulation/hidden/set-1.json
 *
 * Prints only: counts, the SHA-256 fingerprint, and (if invalid) where the format is wrong.
 * It never prints learner settings or expected conclusions, and never runs the simulation.
 * Internal development and testing only.
 */
import { readFileSync } from "node:fs";
import { fingerprint } from "@/simulation/frozen/manifest";
import { hiddenSetSchema, summary, toMember } from "@/simulation/hidden/schema";

const path = process.argv[2];
if (!path) {
  console.error("Give the path of the hidden set.");
  process.exit(2);
}
const parsed = hiddenSetSchema.safeParse(JSON.parse(readFileSync(path, "utf8")));
if (!parsed.success) {
  console.error("Format problems:");
  for (const i of parsed.error.issues.slice(0, 25))
    console.error(`  ${i.path.join(".") || "(top)"}: ${i.message}`);
  if (parsed.error.issues.length > 25)
    console.error(`  ... and ${parsed.error.issues.length - 25} more`);
  process.exit(1);
}
for (const l of parsed.data.learners) toMember(l); // every learner can be built
console.log(
  JSON.stringify({ ok: true, ...summary(parsed.data), sha256: fingerprint(path) }, null, 2),
);
