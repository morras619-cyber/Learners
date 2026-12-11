import { describe, expect, it } from "vitest";
import { previewErrorText } from "./PreviewError";

describe("previewErrorText (server errors shown on the preview only)", () => {
  it("shows the error's name and message", () => {
    expect(previewErrorText(new TypeError("x is undefined"))).toMatch(/^TypeError: x is undefined/);
  });

  it("never shows a database or other address", () => {
    const err = new Error(
      "Can't reach database server at postgresql://user:secret@db.example.com:5432/learners",
    );
    const text = previewErrorText(err);
    expect(text).not.toContain("secret");
    expect(text).not.toContain("db.example.com");
    expect(text).toContain("[address hidden]");
  });

  it("copes with things that are not errors", () => {
    expect(previewErrorText("plain text")).toBe("plain text");
  });
});
