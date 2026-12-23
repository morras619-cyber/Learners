/**
 * CRA5E.2: evidence paths on verification records (numeric scopes, learning skills, skill links).
 *
 * The database CHECK accepts only the SHAPE of a complete repository file path (EVIDENCE_PATH_PATTERN,
 * identical to the SQL). It cannot see the repository, so the writer (the CRA6 import) must also
 * call `checkEvidencePath`, which confirms the file really exists, is a regular file, and does not
 * lead outside the repository through a symbolic link.
 */
import { lstatSync, realpathSync } from "node:fs";
import path from "node:path";

/** Same regular expression as the SQL CHECKs in docs/specs/cra5e1/proposed-*.sql. */
export const EVIDENCE_PATH_PATTERN =
  /^(docs|data)\/([A-Za-z0-9_-][A-Za-z0-9_.-]*\/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*\.[A-Za-z0-9]+$/;
export const EVIDENCE_PATH_MAX_LENGTH = 300;

export type EvidenceCheck = { ok: true } | { ok: false; reason: string };

/** Pattern and length only: what the database itself enforces. */
export function evidencePathShapeOk(p: string): boolean {
  return p.length <= EVIDENCE_PATH_MAX_LENGTH && EVIDENCE_PATH_PATTERN.test(p);
}

/** Full check against a repository root: shape, exists, regular file, stays inside the root. */
export function checkEvidencePath(p: string, repoRoot: string): EvidenceCheck {
  if (!evidencePathShapeOk(p)) {
    return { ok: false, reason: "not a complete docs/ or data/ file path" };
  }
  const root = realpathSync(repoRoot);
  const full = path.join(root, p);
  let real: string;
  try {
    real = realpathSync(full);
  } catch {
    return { ok: false, reason: "file does not exist" };
  }
  if (real !== root && !real.startsWith(root + path.sep)) {
    return { ok: false, reason: "path leads outside the repository" };
  }
  if (!lstatSync(real).isFile()) return { ok: false, reason: "not a regular file" };
  return { ok: true };
}
