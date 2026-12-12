/**
 * One fingerprint (SHA-256) of everything the curriculum import depends on (Phase 0, founder
 * approval 12 December 2026). If a database already holds the same fingerprint, a build skips
 * the import, so it does not download every stored question again.
 *
 * The fingerprint covers, so that no real change can be missed:
 * - every file under data/ (except data/simulation, which the import never reads);
 * - every source file the seed script loads, found by esbuild following the imports, so a
 *   change to any importer or rule it uses counts;
 * - the database schema and migrations;
 * - whether the import runs in production mode (drafts are updated in place elsewhere).
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { build } from "esbuild";

/** Change this to force every database to re-import once (for example after an import bug). */
export const FINGERPRINT_RULES_VERSION = "1";

const SKIPPED_DATA_DIRS = ["data/simulation"];

/** All files under `dir`, as sorted paths relative to `root`, leaving out `skip` folders. */
export function listFiles(root: string, dir: string, skip: string[] = []): string[] {
  const out: string[] = [];
  const walk = (rel: string) => {
    if (skip.includes(rel)) return;
    for (const entry of readdirSync(join(root, rel), { withFileTypes: true })) {
      const child = `${rel}/${entry.name}`;
      if (entry.isDirectory()) walk(child);
      else if (entry.isFile()) out.push(child);
    }
  };
  walk(dir);
  return out.sort();
}

/** Every project source file the seed script loads (node_modules left out). */
export async function seedSourceFiles(root: string, entry = "scripts/db/seed.ts") {
  const result = await build({
    absWorkingDir: root,
    entryPoints: [entry],
    bundle: true,
    write: false,
    metafile: true,
    platform: "node",
    format: "esm",
    packages: "external",
    tsconfig: join(root, "tsconfig.json"),
    logLevel: "silent",
  });
  return Object.keys(result.metafile.inputs)
    .map((p) => relative(root, join(root, p)).split("\\").join("/"))
    .filter((p) => !p.includes("node_modules"))
    .sort();
}

/** Hashes the named files (path and contents) plus a short description of the run. */
export function hashFiles(root: string, files: string[], extra: string): string {
  const hash = createHash("sha256");
  hash.update(`rules:${FINGERPRINT_RULES_VERSION}\n${extra}\n`);
  for (const file of [...new Set(files)].sort()) {
    hash.update(`${file}\n`);
    hash.update(readFileSync(join(root, file)));
    hash.update("\n");
  }
  return hash.digest("hex");
}

export async function contentFingerprint(root: string, opts: { isProduction: boolean }) {
  const files = [
    ...listFiles(root, "data", SKIPPED_DATA_DIRS),
    ...listFiles(root, "prisma"),
    ...(await seedSourceFiles(root)),
  ];
  return hashFiles(root, files, `production:${opts.isProduction}`);
}
