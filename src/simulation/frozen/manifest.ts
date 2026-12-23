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
 * VERSIONS. Never re-record an existing manifest. A new frozen version needs a founder decision
 * and its own file; the old one stays as history.
 *   v2   frozen 10 December 2026, before the first hidden test (hidden set 1 ran on it). Its
 *        files are reproducible at commit V2_COMMIT.
 *   v2.1 "curriculum corrections" (founder approval, 10 December 2026; CAPS review in
 *        docs/review/integration/i3-teacher-review.md): corrected worked-step wording, Afrikaans
 *        KABV terms and the coin explanation. The recorded results are unchanged. Recorded on
 *        12 December 2026, so it also holds later approved app changes inside the frozen files
 *        (buddy names, place-value wording keys, the image tool in package-lock.json); the list
 *        is in frozen.test.ts.
 *   v2.2 "teaching and evidence integrity" (MIF1.2, founder approval 20 December 2026): the Brain
 *        (src/learning/brain.ts) marks a first try after teaching of the skill that South African
 *        day (help: that session) as "after teaching". Only brain.ts differs from v2.1. The recorded results
 *        are unchanged (regenerated and identical): the simulated calendar never puts teaching and
 *        the child's own work on the same day, so the new rule is tested by
 *        src/learning/brain-after-teaching.test.ts, not by these results.
 *   v2.3 "Wraggies brand name" (founder approval 22 December 2026, a strictly limited branding
 *        exception): one child-facing line in src/i18n/en.ts and one in src/i18n/af.ts say
 *        "Wraggies Kids" instead of "Learners Kids". Only those two files differ from v2.2.
 *
 * Internal development and testing only. Reads files; changes nothing.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

export type Manifest = {
  label: string;
  /** Absent in v2 (the first freeze). */
  version?: FrozenVersion;
  /** The version this one replaces, the founder decision behind it, and where that version is. */
  supersedes?: FrozenVersion;
  decision?: string;
  v2Commit?: string;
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

/** Every frozen version, oldest first. Each has its own manifest file, recorded once. */
export const MANIFESTS = {
  v2: "data/simulation/frozen/dx-v2-manifest.json",
  "v2.1": "data/simulation/frozen/dx-v2.1-manifest.json",
  "v2.2": "data/simulation/frozen/dx-v2.2-manifest.json",
  "v2.3": "data/simulation/frozen/dx-v2.3-manifest.json",
} as const;
export type FrozenVersion = keyof typeof MANIFESTS;
export const CURRENT: FrozenVersion = "v2.3";
/** The current frozen version's manifest. */
export const MANIFEST_PATH = MANIFESTS[CURRENT];

/** The v2 manifest file's own fingerprint and the commit where v2's files are as recorded. */
export const V2_MANIFEST_SHA256 =
  "1a2d71ef7ffadaf34c55ef16a3188c4f7829ba40b838cc286c3a89e37760aeb7";
export const V2_COMMIT = "14d4e11481a957e7b08257abb7e5248ff42f3c3d";
/** The v2.1 manifest file's own fingerprint: kept as history from v2.2 on. */
export const V2_1_MANIFEST_SHA256 =
  "2e8e71b6e5ab2e0b9cf70c4bfff58f0d04d8ed190c2604b3c3710e2a98dc97e4";

/** The v2.2 manifest file's own fingerprint: kept as history from v2.3 on. */
export const V2_2_MANIFEST_SHA256 =
  "44b2edc70501fc7acd13a60c7fc5061a1100c0b4e93805f41d8fd85695a92ef7";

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

export function buildManifest(frozenOn: string, version: FrozenVersion = CURRENT): Manifest {
  const files = hashAll([...closure(DX_V2_ENTRIES), ...DX_V2_EXTRA]);
  const results = hashAll(DX_V2_RESULTS);
  if (version === "v2")
    return {
      label: "DX v2 (diagnostic accuracy investigation, proposed rules)",
      frozenOn,
      note: "Frozen before the first hidden test (Grade 6 fractions milestone, phase 1). Improvements are built in a separate folder; these files stay as they are.",
      entries: DX_V2_ENTRIES,
      files,
      results,
    };
  if (version === "v2.3")
    return {
      label: "DX v2.3 (Wraggies brand name)",
      version,
      supersedes: "v2.2",
      decision:
        'Founder, 22 December 2026: a strictly limited branding exception. Change "Learners Kids" to "Wraggies Kids" in the two frozen English and Afrikaans text files, preserving all other wording, educational logic, assessment rules and frozen content.',
      v2Commit: V2_COMMIT,
      frozenOn,
      note: "v2.2 with one child-facing line changed in src/i18n/en.ts and one in src/i18n/af.ts (the iPhone home-screen hint). The recorded results are unchanged. Hidden set 1 ran on v2, not on this version.",
      entries: DX_V2_ENTRIES,
      files,
      results,
    };
  if (version === "v2.2")
    return {
      label: "DX v2.2 (teaching and evidence integrity)",
      version,
      supersedes: "v2.1",
      decision:
        "Founder, 20 December 2026 (MIF1.2): the Brain marks a first try after teaching of the skill (a lesson, hints practice or a journey sitting earlier that South African day; help earlier in the same session) as after teaching, and the frozen version is re-recorded, keeping v2 and v2.1 as history.",
      v2Commit: V2_COMMIT,
      frozenOn,
      note: "v2.1 with one change in src/learning/brain.ts (afterTeachingFlags; patterns and mix-ups also read answers whose only support is after teaching). The recorded results are unchanged: the simulated calendar never puts teaching and the child's own work on the same day. Hidden set 1 ran on v2, not on this version.",
      entries: DX_V2_ENTRIES,
      files,
      results,
    };
  return {
    label: "DX v2.1 (curriculum corrections)",
    version,
    supersedes: "v2",
    decision:
      "Founder, 10 December 2026: fix the CAPS review errors and record a new frozen version, keeping v2 as history.",
    v2Commit: V2_COMMIT,
    frozenOn,
    note: "The same diagnostic rules as v2 with corrected wording (worked steps, Afrikaans KABV terms, the coin explanation). The recorded results are unchanged. Hidden set 1 ran on v2, not on this version.",
    entries: DX_V2_ENTRIES,
    files,
    results,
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
