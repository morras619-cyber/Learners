/**
 * Freezing a tested version of the simulated diagnostic system.
 *
 * Founder, 10 December 2026, Grade 6 fractions milestone, phase 1. Before the hidden tests,
 * the diagnostic rules, questions, settings and everything they depend on are frozen. Each
 * file's fingerprint (SHA-256 of its exact bytes) is recorded, so anyone can check later that
 * the hidden test ran on exactly this version.
 *
 * The file list is worked out from the code itself: start from the frozen system's entry files
 * and follow every import (code and JSON) inside the project. Outside packages are pinned
 * through package-lock.json.
 *
 * Internal development and testing only. Reads files; changes nothing.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

export type Manifest = {
  label: string;
  frozenOn: string;
  note: string;
  entries: string[];
  /** Files the frozen system's code and data are built from: path -> SHA-256. */
  files: Record<string, string>;
  /** Recorded results of the frozen version, kept unchanged: path -> SHA-256. */
  results: Record<string, string>;
};

/** Where the frozen system starts. Everything these import is frozen with them. */
export const DX_V2_ENTRIES = [
  "src/simulation/dx/run.ts",
  "src/simulation/dx/population.ts",
  "src/simulation/dx/report.ts",
  "src/simulation/dx/evaluate/accuracy.ts",
  "src/simulation/dx/evaluate/comprehension.ts",
  "src/simulation/dx/evaluate/mastery.ts",
  "src/simulation/dx/system/followups.ts",
  "src/simulation/dx/dx.test.ts",
  "src/simulation/simulation.test.ts",
];

/** Pins outside packages (zod and the rest) and the scripts that produce the results. */
export const DX_V2_EXTRA = [
  "package-lock.json",
  "tsconfig.json",
  "scripts/review/dx-report.ts",
  "scripts/review/simulation-report.ts",
];

/** The recorded S1 and DX results. They must never change. */
export const DX_V2_RESULTS = [
  "data/simulation/baseline.json",
  "docs/review/simulation/dx-report.md",
  "docs/review/simulation/fractions-report.md",
];

export const MANIFEST_PATH = "data/simulation/frozen/dx-v2-manifest.json";

const IMPORT = /(?:import|export)\s[^;]*?from\s+"([^"]+)"|import\s+"([^"]+)"/g;

function resolve(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = join("src", spec.slice(2));
  else if (spec.startsWith(".")) base = normalize(join(dirname(from), spec));
  else return null; // an outside package or node: pinned by package-lock.json
  for (const c of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")]) {
    if (existsSync(c) && !c.endsWith("/") && /\.(ts|tsx|json)$/.test(c)) return c;
  }
  throw new Error(`Cannot find ${spec} imported from ${from}`);
}

/** Every project file reachable from the entry files, sorted. */
export function closure(entries: string[]): string[] {
  const seen = new Set<string>();
  const todo = [...entries];
  while (todo.length) {
    const f = todo.pop()!;
    if (seen.has(f)) continue;
    seen.add(f);
    if (f.endsWith(".json")) continue;
    for (const m of readFileSync(f, "utf8").matchAll(IMPORT)) {
      const r = resolve(f, m[1] ?? m[2]);
      if (r && !seen.has(r)) todo.push(r);
    }
  }
  return [...seen].sort();
}

export function fingerprint(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function hashAll(paths: string[]): Record<string, string> {
  return Object.fromEntries([...new Set(paths)].sort().map((p) => [p, fingerprint(p)]));
}

export function buildManifest(frozenOn: string): Manifest {
  return {
    label: "DX v2 (diagnostic accuracy investigation, proposed rules)",
    frozenOn,
    note: "Frozen before the first hidden test (Grade 6 fractions milestone, phase 1). Improvements are built in a separate folder; these files stay as they are.",
    entries: DX_V2_ENTRIES,
    files: hashAll([...closure(DX_V2_ENTRIES), ...DX_V2_EXTRA]),
    results: hashAll(DX_V2_RESULTS),
  };
}

/** Files whose fingerprint differs from the manifest, or that are missing. Empty = intact. */
export function changedSince(m: Manifest): string[] {
  const all = { ...m.files, ...m.results };
  const changed = Object.entries(all)
    .filter(([p, h]) => !existsSync(p) || fingerprint(p) !== h)
    .map(([p]) => p);
  // A new import pulled into the frozen system also counts as a change.
  const now = closure(m.entries).filter((p) => !(p in m.files));
  return [...changed, ...now.map((p) => `${p} (newly imported)`)];
}
