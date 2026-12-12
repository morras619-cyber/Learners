import { describe, expect, it } from "vitest";
import { connectionCheck, databaseLabel, databaseWritesAllowed } from "./database-branches";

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

describe("the two database addresses point at the same database", () => {
  const pooled =
    "postgresql://u:secret@ep-cool-river-123-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require";
  const direct =
    "postgresql://u:secret@ep-cool-river-123.eu-central-1.aws.neon.tech/neondb?sslmode=require";

  it("yes for Neon's pooled and direct address of one database, and prints no address", () => {
    const c = connectionCheck({ DATABASE_URL: pooled, DATABASE_URL_UNPOOLED: direct });
    expect(c.ok).toBe(true);
    expect(c.line).not.toMatch(/ep-|secret|neon\.tech|neondb/);
  });

  it("no for another endpoint, another database name, a pooled 'direct' address or a missing one", () => {
    const other = direct.replace("ep-cool-river-123", "ep-other-456");
    expect(connectionCheck({ DATABASE_URL: pooled, DATABASE_URL_UNPOOLED: other }).ok).toBe(false);
    const otherDb = direct.replace("/neondb", "/otherdb");
    expect(connectionCheck({ DATABASE_URL: pooled, DATABASE_URL_UNPOOLED: otherDb }).ok).toBe(
      false,
    );
    expect(connectionCheck({ DATABASE_URL: pooled, DATABASE_URL_UNPOOLED: pooled }).ok).toBe(false);
    expect(connectionCheck({ DATABASE_URL: pooled }).ok).toBe(false);
    expect(connectionCheck({ DATABASE_URL: pooled, DATABASE_URL_UNPOOLED: "not a url" }).ok).toBe(
      false,
    );
  });
});
