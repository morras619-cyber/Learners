import { describe, expect, it } from "vitest";
import {
  escapeHtml,
  existingAccountEmail,
  passwordChangedEmail,
  passwordResetEmail,
  renderEmail,
  verificationEmail,
} from "./mail-templates";

const all = [
  verificationEmail("http://localhost:3000/api/auth/verify-email?token=abc&callbackURL=%2Faccount"),
  existingAccountEmail(),
  passwordResetEmail("http://localhost:3000/reset-password?token=abc", 60),
  passwordChangedEmail("http://localhost:3000"),
];

describe("email templates", () => {
  it("every email has a subject, plain text and simple HTML", () => {
    for (const m of all) {
      expect(m.subject.length).toBeGreaterThan(5);
      expect(m.text.length).toBeGreaterThan(20);
      expect(m.html.startsWith("<!DOCTYPE html>")).toBe(true);
    }
  });

  it("loads nothing from other sites: no pictures, scripts, styles or fonts", () => {
    for (const m of all) {
      expect(m.html).not.toMatch(/<img|<script|<link|@import|url\(/i);
    }
  });

  it("puts the link first in the text, on its own line, and the same link in the HTML", () => {
    const m = passwordResetEmail("http://localhost:3000/reset-password?token=abc", 60);
    expect(m.text.match(/http\S+/)![0]).toBe("http://localhost:3000/reset-password?token=abc");
    expect(m.text).toContain("\nhttp://localhost:3000/reset-password?token=abc\n");
    expect(m.html).toContain('href="http://localhost:3000/reset-password?token=abc"');
    expect(m.text).toContain("60 minutes");
  });

  it("escapes HTML in every piece of text", () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;",
    );
    const m = renderEmail("S <b>", "H <i>", [{ kind: "p", text: "<script>" }]);
    expect(m.html).not.toContain("<script>");
    expect(m.html).not.toContain("<b>");
  });

  it("keeps the subjects other code relies on", () => {
    expect(all[0].subject).toBe("Confirm your email for Learners");
    expect(all[1].subject).toBe("Someone tried to create a Learners account with your email");
  });
});
