import { describe, expect, it } from "vitest";
import { mayResetPreviewDatabase } from "./preview-reset";

const refused = "ImportConflictError: Import refused: 82 item(s) would have their wording changed.";

describe("mayResetPreviewDatabase", () => {
  it("resets a preview database when the import refused changed wording", () => {
    expect(mayResetPreviewDatabase("preview", refused)).toBe(true);
  });

  it("never resets production or a build outside Vercel", () => {
    expect(mayResetPreviewDatabase("production", refused)).toBe(false);
    expect(mayResetPreviewDatabase("development", refused)).toBe(false);
    expect(mayResetPreviewDatabase(undefined, refused)).toBe(false);
  });

  it("never resets for any other seed failure", () => {
    expect(mayResetPreviewDatabase("preview", "Error: P1001: Can't reach database server")).toBe(
      false,
    );
    expect(mayResetPreviewDatabase("preview", "")).toBe(false);
  });
});
