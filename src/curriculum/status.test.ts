import { describe, expect, it } from "vitest";
import { ALLOWED_TRANSITIONS, StatusChangeSchema, visibleStatuses } from "./status";

describe("content status rules", () => {
  it("learners see only approved content unless drafts are allowed", () => {
    expect(visibleStatuses(false)).toEqual(["approved"]);
    expect(visibleStatuses(true)).toEqual(
      expect.arrayContaining(["approved", "in_review", "draft"]),
    );
  });

  it("never shows retired content, even with drafts allowed", () => {
    expect(visibleStatuses(true)).not.toContain("retired");
  });

  it("content cannot jump from draft straight to approved", () => {
    expect(ALLOWED_TRANSITIONS.draft).toEqual(["in_review"]);
    expect(ALLOWED_TRANSITIONS.retired).not.toContain("approved");
  });

  it("rejects unknown statuses and content types", () => {
    const id = "00000000-0000-4000-8000-000000000000";
    expect(StatusChangeSchema.safeParse({ type: "topic", id, to: "published" }).success).toBe(
      false,
    );
    expect(StatusChangeSchema.safeParse({ type: "user", id, to: "draft" }).success).toBe(false);
    expect(StatusChangeSchema.safeParse({ type: "topic", id: "1", to: "draft" }).success).toBe(
      false,
    );
  });
});
