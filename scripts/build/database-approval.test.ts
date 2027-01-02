import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  APPROVAL_FILE,
  approvalDecision,
  readApproval,
  type DatabaseApproval,
} from "./database-approval";

const V = "a".repeat(64);
const approval = (preview: string | null): DatabaseApproval => ({
  note: "",
  approved: { preview, production: null },
  verified: { preview: null, production: null },
});

describe("database approval gate", () => {
  it("the committed file approves nothing until the hosted preflight has passed", () => {
    const committed = readApproval(APPROVAL_FILE);
    expect(committed).not.toBeNull();
    expect(approvalDecision(committed, "preview", V).approved).toBe(false);
    expect(approvalDecision(committed, "production", V).approved).toBe(false);
  });

  it("allows only the exact approved content version, for its own mode", () => {
    expect(approvalDecision(approval(V), "preview", V).approved).toBe(true);
    expect(approvalDecision(approval(V), "preview", "b".repeat(64)).approved).toBe(false);
    expect(approvalDecision(approval(V), "production", V).approved).toBe(false);
  });

  it("treats a missing or damaged file as not approved", () => {
    const dir = mkdtempSync(join(tmpdir(), "approval-"));
    expect(approvalDecision(readApproval(join(dir, "none.json")), "preview", V).approved).toBe(
      false,
    );
    writeFileSync(join(dir, "bad.json"), "<<<<<<< HEAD");
    expect(approvalDecision(readApproval(join(dir, "bad.json")), "preview", V).approved).toBe(
      false,
    );
  });
});
