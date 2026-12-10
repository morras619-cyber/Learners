/**
 * Freeze, or check, the current frozen version of the simulated diagnostic system (see CURRENT in
 * src/simulation/frozen/manifest.ts).
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/dx-freeze.ts          check (default)
 *   npx tsx --tsconfig tsconfig.json scripts/review/dx-freeze.ts --write  record fingerprints
 *
 * --write records the CURRENT version and refuses to overwrite an existing manifest: a freeze is
 * recorded once. A new version needs a founder decision and its own entry in MANIFESTS.
 * Internal development and testing only.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import {
  buildManifest,
  changedSince,
  CURRENT,
  MANIFEST_PATH,
  type Manifest,
} from "@/simulation/frozen/manifest";

if (process.argv.includes("--write")) {
  if (existsSync(MANIFEST_PATH)) {
    console.error(`${MANIFEST_PATH} already exists. A freeze is recorded once; not overwriting.`);
    process.exit(1);
  }
  const m = buildManifest(new Date().toISOString().slice(0, 10), CURRENT);
  mkdirSync(dirname(MANIFEST_PATH), { recursive: true });
  writeFileSync(MANIFEST_PATH, JSON.stringify(m, null, 2) + "\n");
  execFileSync("npx", ["prettier", "--write", MANIFEST_PATH], { stdio: "ignore" });
  console.log(
    `Froze ${Object.keys(m.files).length} files and ${Object.keys(m.results).length} result files in ${MANIFEST_PATH}.`,
  );
} else {
  const m = JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) as Manifest;
  const changed = changedSince(m);
  if (changed.length) {
    console.error(`Frozen system has CHANGED since ${m.frozenOn}:\n  ${changed.join("\n  ")}`);
    process.exit(1);
  }
  console.log(`Frozen system intact: ${Object.keys(m.files).length} files match ${m.frozenOn}.`);
}
