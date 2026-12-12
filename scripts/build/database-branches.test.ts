import { describe, expect, it } from "vitest";
import { databaseLabel, databaseWritesAllowed } from "./database-branches";

describe("which builds may change the shared database", () => {
  it("allows integration and main on Vercel", () => {
    for (const b of ["integration", "main"]) {
      expect(databaseWritesAllowed({ VERCEL: "1", VERCEL_GIT_COMMIT_REF: b }).allowed).toBe(true);
    }
  });

  it("refuses every other branch, including the phone app's, and an unknown branch", () => {
    for (const b of ["learners-mobile-development", "claude/x", "feature", undefined]) {
      expect(databaseWritesAllowed({ VERCEL: "1", VERCEL_GIT_COMMIT_REF: b }).allowed).toBe(false);
    }
  });

  it("leaves local builds alone", () => {
    expect(databaseWritesAllowed({}).allowed).toBe(true);
  });

  it("labels a database without its login or password", () => {
    const label = databaseLabel(
      "postgresql://user:secret@ep-abc.example.com/neondb?sslmode=require",
    );
    expect(label).toBe("host ep-abc.example.com, database neondb");
    expect(label).not.toContain("secret");
    expect(label).not.toContain("user");
  });
});
