/**
 * Database approval gate (founder, 12 December 2026).
 *
 * A Vercel build may change the shared database (migrations, curriculum import, demo data) only
 * when deploy/database-approval.json names the exact content version the build would import,
 * and that version was first checked against the hosted database with the read-only preflight
 * (scripts/db/preflight-questions.ts prints it). Any other build stops before touching the
 * database and before deploying, so a push can never import content nobody has verified.
 *
 * The content version is the content fingerprint (scripts/db/content-fingerprint.ts): it covers
 * every data file, the schema and migrations, and every importer source file. Interface-only
 * changes do not change it, so they need no new approval. The approval file is outside data/
 * and outside the importer, so approving does not change the version it approves.
 */
import { readFileSync } from "node:fs";

export const APPROVAL_FILE = "deploy/database-approval.json";

export type DatabaseApproval = {
  note: string;
  /** Approved content version per import mode ("preview" or "production"), or null. */
  approved: { preview: string | null; production: string | null };
  /** How and when it was verified (free text, no secrets). */
  verified: { preview: string | null; production: string | null };
};

export function readApproval(path = APPROVAL_FILE): DatabaseApproval | null {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as DatabaseApproval;
  } catch {
    return null; // missing or damaged: nothing is approved
  }
}

export function approvalDecision(
  approval: DatabaseApproval | null,
  mode: "preview" | "production",
  contentVersion: string,
): { approved: boolean; reason: string } {
  const approved = approval?.approved?.[mode] ?? null;
  if (!approved)
    return {
      approved: false,
      reason: `no ${mode} content version is approved yet (${APPROVAL_FILE})`,
    };
  if (approved !== contentVersion)
    return {
      approved: false,
      reason: `content version ${contentVersion.slice(0, 12)} is not the approved ${approved.slice(0, 12)}; run the read-only preflight against the hosted database and approve it first`,
    };
  return { approved: true, reason: `content version ${contentVersion.slice(0, 12)} approved` };
}
